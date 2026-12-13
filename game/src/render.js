// Sparkfall — the renderer: every screen as DOM.
// It builds HTML strings and hands them to main.js, which owns the single
// delegated click listener. The renderer never holds game logic.

import { cardCost, cardName, cardRarity, cardText, cardType } from './cards.js';
import { relicDef } from './relics.js';
import { intentText } from './combat.js';
import { enemyArt, icon } from './art.js';
import { nodeById } from './mapgen.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---- shared pieces ----

export function topBar(run) {
  const hpPct = Math.round((run.hp / run.maxHp) * 100);
  const relics = run.relics.map((id) => {
    const r = relicDef(id);
    return `<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">${esc(r.name)}</span>`;
  }).join('');
  return `<header class="topbar">
    <div class="tb-player"><span class="tb-name">Wren the Sparkkeeper</span>
      <span class="tb-hp">${icon('hp', 16)} ${run.hp}/${run.maxHp}</span>
      <span class="hpbar"><span style="width:${hpPct}%"></span></span>
    </div>
    <div class="tb-right">
      <span class="tb-gold">${icon('gold', 16)} ${run.gold}</span>
      <span class="tb-floor">Floor ${run.floor + 1}</span>
      <span class="tb-deck" data-action="view-deck" title="View deck">Deck ${run.deck.length}</span>
      <span class="tb-relics">${relics || '<span class="tb-none">No relics yet</span>'}</span>
    </div>
  </header>`;
}

export function cardHtml(card, opts = {}) {
  const type = cardType(card);
  const cost = opts.cost !== undefined ? opts.cost : cardCost(card);
  const playable = opts.playable !== false;
  const selected = opts.selected ? ' selected' : '';
  const cls = `card card-${type}${playable ? '' : ' unplayable'}${selected}`;
  const extra = opts.attrs || '';
  return `<div class="${cls}" ${extra}>
    <div class="card-cost">${cost}</div>
    <div class="card-name">${esc(cardName(card))}</div>
    <div class="card-art art-${type}">${icon(type, 34)}</div>
    <div class="card-text">${esc(cardText(card))}</div>
    <div class="card-foot"><span>${type}</span><span>${opts.rarity || ''}</span></div>
  </div>`;
}

function statusChips(entity) {
  const chips = [];
  if (entity.strength > 0) chips.push(`<span class="chip chip-str">STR ${entity.strength}</span>`);
  if (entity.weak > 0) chips.push(`<span class="chip chip-weak">Weak ${entity.weak}</span>`);
  if (entity.vulnerable > 0) chips.push(`<span class="chip chip-vuln">Vuln ${entity.vulnerable}</span>`);
  if (entity.burn > 0) chips.push(`<span class="chip chip-burn">${icon('burn', 12)} ${entity.burn}</span>`);
  return chips.join('');
}

// ---- screens ----

export function renderTitle() {
  return `<div class="screen title-screen">
    <div class="title-flame">${icon('burn', 64)}</div>
    <h1 class="game-title">SPARKFALL</h1>
    <p class="game-sub">A roguelike deckbuilder in the Emberdeep</p>
    <p class="game-story">The furnaces went cold. The cinders woke up. You are Wren, last
    sparkkeeper of the Emberdeep — descend thirteen floors, build a deck
    from the cards you find, and put out the Hollow Furnace.</p>
    <div class="title-btns">
      <button class="btn btn-big" data-action="start-run">Descend</button>
      <button class="btn" data-action="how-to">How to play</button>
    </div>
    <p class="title-hint">Mouse &amp; keyboard. Click a card, then an enemy. End Turn when done.</p>
  </div>`;
}

export function renderHowTo() {
  return `<div class="screen howto-screen">
    <h2>How to play</h2>
    <ul>
      <li><b>Map:</b> pick the next room. Battles, elites, shops, rest sites, events and treasure — then the boss.</li>
      <li><b>Combat:</b> you have 3 Energy a turn. Click a card to play it; attacks need a target. Click End Turn and the enemies act — their intents are shown above them.</li>
      <li><b>Block</b> absorbs damage and fades at the start of your turn. <b>Burn</b> hurts at the start of a turn. <b>Weak</b> cuts damage by 25%, <b>Vulnerable</b> raises damage taken by 50%.</li>
      <li><b>After a battle:</b> take gold and choose a new card. Elites drop relics. Rest sites heal or upgrade a card.</li>
      <li><b>Win:</b> beat the Hollow Furnace on the last floor.</li>
    </ul>
    <button class="btn btn-big" data-action="start-run">Descend</button>
    <button class="btn" data-action="back-title">Back</button>
  </div>`;
}

export function renderMap(run) {
  const map = run.map;
  const edges = [];
  for (const n of map.nodes) {
    for (const link of n.links) {
      const t = nodeById(map, link);
      if (t) edges.push(`<line x1="${n.x}" y1="${n.y}" x2="${t.x}" y2="${t.y}" class="map-edge${n.done ? ' done' : ''}"/>`);
    }
  }
  const nodes = map.nodes.map((n) => {
    const cls = ['map-node', `node-${n.kind}`];
    if (n.done) cls.push('done');
    if (n.available) cls.push('available');
    const label = { battle: '✕', elite: '☠', event: '?', shop: '◆', rest: '✚', treasure: '●', boss: '♛' }[n.kind] || '•';
    const action = n.available ? ` data-action="node" data-id="${n.id}"` : '';
    return `<g class="${cls.join(' ')}"${action}><circle cx="${n.x}" cy="${n.y}" r="17"/><text x="${n.x}" y="${n.y + 5}">${label}</text></g>`;
  }).join('');
  const legend = `<div class="map-legend">
    <span>✕ Battle</span><span>☠ Elite</span><span>? Event</span><span>◆ Shop</span>
    <span>✚ Rest</span><span>● Treasure</span><span>♛ Boss</span>
  </div>`;
  return `<div class="screen map-screen">
    ${topBar(run)}
    <h2>Choose your path</h2>
    <svg class="map-svg" viewBox="0 0 1160 340">${edges.join('')}${nodes}</svg>
    ${legend}
    <p class="map-hint">Click a glowing room to enter it.</p>
  </div>`;
}

export function renderCombat(run, combat) {
  const floats = combat.floats.splice(0);
  const floatFor = (target) => floats
    .filter((f) => f.target === target)
    .map((f) => `<span class="float float-${f.kind}">${f.kind === 'damage' ? '−' : f.kind === 'heal' ? '+' : ''}${f.amount}</span>`)
    .join('');

  const enemies = combat.enemies.map((e, i) => {
    const hpPct = Math.round((e.hp / e.maxHp) * 100);
    return `<div class="enemy${e.alive ? '' : ' dead'}" data-action="enemy" data-index="${i}">
      <div class="enemy-intent">${e.alive ? esc(intentText(e.intent)) : 'Defeated'}</div>
      <div class="enemy-art">${enemyArt(e.art, 110)}</div>
      <div class="enemy-name">${esc(e.name)}</div>
      <div class="enemy-hpbar"><span style="width:${hpPct}%"></span></div>
      <div class="enemy-hp">${e.hp}/${e.maxHp}${e.block > 0 ? ` · 🛡${e.block}` : ''}</div>
      <div class="enemy-status">${statusChips(e)}</div>
      <div class="float-layer">${floatFor(e)}</div>
    </div>`;
  }).join('');

  const powers = combat.powers.map((p) => `<span class="chip chip-power">${esc(p.id)} ${p.value}</span>`).join('');
  const hand = combat.hand.map((card, i) => {
    const cost = combat.firstCardPlayed ? cardCost(card) : Math.max(0, cardCost(card) - (run.relics.includes('swiftBoots') ? 1 : 0));
    const playable = combat.phase === 'player' && cost <= combat.energy;
    return cardHtml(card, {
      cost,
      playable,
      selected: combat.selectedCard === i,
      attrs: `data-action="play-card" data-index="${i}"`,
    });
  }).join('');

  return `<div class="screen combat-screen">
    ${topBar(run)}
    <div class="combat-top">
      <div class="enemies">${enemies}</div>
    </div>
    <div class="player-row">
      <div class="player-panel">
        <div class="player-name">Wren ${icon('hp', 15)} ${run.hp}/${run.maxHp}</div>
        <div class="player-block">🛡 Block ${combat.block}</div>
        <div class="player-status">${statusChips(combat)}${powers}</div>
        <div class="float-layer">${floatFor('player')}</div>
      </div>
      <div class="energy">
        <div class="energy-orb">${icon('energy', 22)} ${combat.energy}/${combat.maxEnergy}</div>
        <div class="turn-label">Turn ${combat.turn}</div>
      </div>
      <div class="piles">
        <div class="pile" title="Draw pile">Draw<br><b>${combat.drawPile.length}</b></div>
        <div class="pile" title="Discard pile">Discard<br><b>${combat.discardPile.length}</b></div>
        <div class="pile" title="Exhaust pile">Exhaust<br><b>${combat.exhaustPile.length}</b></div>
      </div>
      <button class="btn btn-end" data-action="end-turn" ${combat.phase === 'player' ? '' : 'disabled'}>End Turn</button>
    </div>
    <div class="hand">${hand || '<p class="hand-empty">No cards in hand.</p>'}</div>
    <div class="combat-log">${combat.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
  </div>`;
}

export function renderReward(run, reward) {
  const cards = reward.cards.map((card, i) => cardHtml(card, {
    rarity: cardRarity(card),
    attrs: `data-action="reward-card" data-index="${i}"`,
  })).join('');
  return `<div class="screen reward-screen">
    ${topBar(run)}
    <h2>Victory — choose a card</h2>
    <p class="reward-gold">+${reward.gold} gold &nbsp;·&nbsp; ${reward.note || ''}</p>
    <div class="reward-cards">${cards}</div>
    <button class="btn" data-action="reward-skip">Skip</button>
  </div>`;
}

export function renderEvent(run, event, outcome) {
  const choices = outcome ? '' : event.choices.map((c, i) => `
    <button class="btn btn-choice" data-action="event-choice" data-index="${i}">
      <b>${esc(c.label)}</b><span>${esc(c.hint)}</span>
    </button>`).join('');
  return `<div class="screen event-screen">
    ${topBar(run)}
    <h2>${esc(event.title)}</h2>
    <p class="event-text">${esc(event.text)}</p>
    ${outcome ? `<p class="event-outcome">${esc(outcome)}</p><button class="btn btn-big" data-action="event-done">Continue</button>` : `<div class="event-choices">${choices}</div>`}
  </div>`;
}

export function renderRest(run, state) {
  const healAmt = Math.floor(run.maxHp * 0.3);
  const upgradable = run.deck.filter((c) => !c.upgraded);
  const upgradeList = state.picking
    ? `<div class="upgrade-list">${upgradable.map((c, i) => cardHtml(c, { attrs: `data-action="rest-upgrade-pick" data-index="${run.deck.indexOf(c)}"` })).join('')}</div>`
    : '';
  return `<div class="screen rest-screen">
    ${topBar(run)}
    <h2>Rest site</h2>
    <p class="event-text">A quiet pocket off the main shaft. A bedroll, a small forge, and — for once — no teeth in the dark.</p>
    <div class="rest-choices">
      <button class="btn btn-big" data-action="rest-heal">Rest — heal ${healAmt} HP</button>
      <button class="btn btn-big" data-action="rest-upgrade" ${upgradable.length ? '' : 'disabled'}>Forge — upgrade a card</button>
    </div>
    ${upgradeList}
    <button class="btn" data-action="rest-leave">Leave</button>
  </div>`;
}

export function renderShop(run, shop) {
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item">${cardHtml(item.card, { rarity: cardRarity(item.card) })}
      <button class="btn" data-action="shop-buy-card" data-index="${i}" ${run.gold >= item.price && !item.sold ? '' : 'disabled'}>
        ${item.sold ? 'Sold' : `Buy — ${item.price}g`}</button>
    </div>`).join('');
  const relics = shop.relics.map((item, i) => `
    <div class="shop-relic">
      <b>${esc(item.def.name)}</b><span>${esc(item.def.text)}</span>
      <button class="btn" data-action="shop-buy-relic" data-index="${i}" ${run.gold >= item.price && !item.sold ? '' : 'disabled'}>
        ${item.sold ? 'Sold' : `Buy — ${item.price}g`}</button>
    </div>`).join('');
  return `<div class="screen shop-screen">
    ${topBar(run)}
    <h2>Tinker’s Shop</h2>
    <p class="reward-gold">Your gold: ${run.gold}</p>
    <h3>Cards</h3>
    <div class="shop-cards">${cards}</div>
    <h3>Relics</h3>
    <div class="shop-relics">${relics}</div>
    <div class="shop-actions">
      <button class="btn" data-action="shop-remove" ${run.gold >= 75 && run.deck.length > 5 ? '' : 'disabled'}>Remove a card — 75g</button>
      <button class="btn btn-big" data-action="shop-leave">Leave</button>
    </div>
  </div>`;
}

export function renderDeckView(run, removing = false) {
  const cards = run.deck.map((c) => cardHtml(c, { rarity: cardRarity(c) })).join('');
  return `<div class="screen deck-screen">
    ${topBar(run)}
    <h2>Your deck — ${run.deck.length} cards</h2>
    ${removing ? '<p class="deck-hint">Click a card to remove it from your deck (75g).</p>' : ''}
    <div class="deck-grid">${cards}</div>
    <button class="btn btn-big" data-action="deck-close">Close</button>
  </div>`;
}

export function renderEnd(run, won) {
  return `<div class="screen end-screen">
    <h1>${won ? 'The Furnace is out.' : 'The dark takes you.'}</h1>
    <p class="event-text">${won
      ? 'The Hollow Furnace sighs, collapses into cold ash, and for the first time in years the Emberdeep is quiet. Wren climbs out into the morning with a deck full of stories.'
      : 'Your spark gutters out on the stone. Somewhere above, another keeper lights a lantern and starts down.'}</p>
    <div class="end-stats">
      <div>Floors cleared: <b>${run.floor}</b></div>
      <div>Enemies defeated: <b>${run.kills}</b></div>
      <div>Damage dealt: <b>${run.damageDealt}</b></div>
      <div>Cards played: <b>${run.cardsPlayed}</b></div>
      <div>Relics: <b>${run.relics.length}</b></div>
    </div>
    <button class="btn btn-big" data-action="play-again">Run it back</button>
    <button class="btn" data-action="back-title">Title</button>
  </div>`;
}
