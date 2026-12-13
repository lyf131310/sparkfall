// Sparkfall — bootstrap and screen flow: the title, the map, combat,
// rewards, events, rest, shop, deck view and the end screens.
// One delegated click listener drives everything; keys 1-9 play cards,
// Enter ends the turn, Esc closes the deck view.

import { CONFIG } from './config.js';
import { pick, randInt, shuffle } from './random.js';
import { cardName, cardsByRarity, makeCard } from './cards.js';
import { relicDef, relicPool } from './relics.js';
import { ENCOUNTERS } from './enemies.js';
import { EVENTS } from './events.js';
import { newRun, newCombat, addRelic, addGold, battleGold, hasRelic, heal, randomRewardCard } from './state.js';
import { startCombat, playCard, endPlayerTurn, canPlay, needsTarget } from './combat.js';
import { markAvailable, nodeById, startNodes } from './mapgen.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';
import * as R from './render.js';

const app = {
  screen: 'title',
  run: null,
  combat: null,
  reward: null,
  event: null,
  eventOutcome: null,
  shop: null,
  restPicking: false,
  currentNode: null,
  deckReturn: 'title',
};

const root = document.getElementById('app');

function render() {
  const a = app;
  let html = '';
  switch (a.screen) {
    case 'title': html = R.renderTitle(); break;
    case 'howto': html = R.renderHowTo(); break;
    case 'map': html = R.renderMap(a.run); break;
    case 'combat': html = R.renderCombat(a.run, a.combat); break;
    case 'reward': html = R.renderReward(a.run, a.reward); break;
    case 'event': html = R.renderEvent(a.run, a.event, a.eventOutcome); break;
    case 'rest': html = R.renderRest(a.run, { picking: a.restPicking }); break;
    case 'shop': html = R.renderShop(a.run, a.shop); break;
    case 'deck': html = R.renderDeckView(a.run, !!(a.shop && a.shop.removing)); break;
    case 'end': html = R.renderEnd(a.run, a.run.won); break;
    default: html = R.renderTitle();
  }
  root.innerHTML = html;
  window.scrollTo(0, 0);
}

// ---- run lifecycle ----

function startRun(seed) {
  const s = seed ?? Math.floor(Math.random() * 2147483647);
  app.run = newRun(s);
  for (const n of startNodes(app.run.map)) n.available = true;
  app.currentNode = null;
  app.screen = 'map';
  sfx.turn();
  render();
}

function completeNode() {
  const run = app.run;
  if (app.currentNode) {
    markAvailable(run.map, app.currentNode.id);
    app.currentNode = null;
  }
  run.floor += 1;
  app.screen = 'map';
  render();
}

// ---- entering rooms ----

function enterNode(id) {
  const run = app.run;
  const node = nodeById(run.map, id);
  if (!node || !node.available || node.done) return;
  app.currentNode = node;
  sfx.click();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    const table = ENCOUNTERS[node.kind];
    const ids = pick(run.rng, table);
    app.combat = newCombat(run, node.kind, ids);
    startCombat(app.combat);
    app.screen = 'combat';
  } else if (node.kind === 'event') {
    app.event = pick(run.rng, EVENTS);
    app.eventOutcome = null;
    app.screen = 'event';
  } else if (node.kind === 'rest') {
    app.restPicking = false;
    app.screen = 'rest';
  } else if (node.kind === 'shop') {
    app.shop = buildShop(run);
    app.screen = 'shop';
  } else if (node.kind === 'treasure') {
    openTreasure(run);
    return;
  }
  render();
}

function openTreasure(run) {
  const pool = relicPool(run.relics);
  const gold = randInt(run.rng, CONFIG.rewards.treasureGoldMin, CONFIG.rewards.treasureGoldMax);
  addGold(run, gold);
  let text = `Behind a loose stone you find a cache: ${gold} gold.`;
  if (pool.length) {
    const relic = pick(run.rng, pool);
    addRelic(run, relic);
    text += ` And a ${relicDef(relic).name}, still warm.`;
    sfx.relic();
  } else {
    sfx.coin();
  }
  app.event = { title: 'Treasure Cache', text, choices: [] };
  app.eventOutcome = text;
  app.screen = 'event';
  render();
}

function buildShop(run) {
  const cards = ['common', 'common', 'common', 'uncommon', 'rare'].map((rarity) => {
    const id = pick(run.rng, cardsByRarity(rarity));
    return { card: makeCard(id), price: CONFIG.shop.cardPrice[rarity], sold: false };
  });
  const pool = shuffle(run.rng, relicPool(run.relics)).slice(0, 2);
  const relics = pool.map((id) => ({
    id,
    def: relicDef(id),
    price: randInt(run.rng, CONFIG.shop.relicPriceMin, CONFIG.shop.relicPriceMax),
    sold: false,
  }));
  return { cards, relics, removing: false };
}

// ---- combat outcomes ----

function afterCombat() {
  const combat = app.combat;
  const run = app.run;
  if (combat.phase === 'lost') {
    run.over = true;
    run.won = false;
    sfx.lose();
    app.screen = 'end';
    render();
    return;
  }
  if (combat.phase !== 'won') return;
  const kind = combat.kind;
  const gold = battleGold(run, kind);
  addGold(run, gold);
  sfx.coin();
  let note = '';
  if (kind === 'elite') {
    const pool = relicPool(run.relics);
    if (pool.length) {
      const relic = pick(run.rng, pool);
      addRelic(run, relic);
      note = `Elite slain — relic found: ${relicDef(relic).name}.`;
      sfx.relic();
    }
  }
  if (hasRelic(run, 'luckyCinder')) {
    addGold(run, 12);
    note += ' Lucky Cinder: +12 gold.';
  }
  if (hasRelic(run, 'emberHeart')) {
    const healed = heal(run, 6);
    if (healed > 0) note += ` Ember Heart heals ${healed}.`;
  }
  if (kind === 'boss') {
    run.won = true;
    run.over = true;
    sfx.win();
    app.screen = 'end';
    render();
    return;
  }
  app.reward = { gold, cards: randomRewardCard(run, CONFIG.rewards.cardChoices), note };
  app.screen = 'reward';
  render();
}

// ---- clicks ----

function onCardClick(index) {
  const combat = app.combat;
  if (!combat || combat.phase !== 'player') return;
  const card = combat.hand[index];
  if (!card) return;
  if (combat.selectedCard === index) {
    combat.selectedCard = null;
    render();
    return;
  }
  const alive = combat.enemies.filter((e) => e.alive);
  if (needsTarget(combat, card) && alive.length > 1) {
    if (!canPlay(combat, card)) return;
    combat.selectedCard = index;
    combat.log.push(`Choose a target for ${cardName(card)}.`);
    render();
    return;
  }
  const target = needsTarget(combat, card)
    ? combat.enemies.indexOf(alive[0])
    : 0;
  if (playCard(combat, index, target)) {
    afterCombatOrRender();
  }
}

function onEnemyClick(index) {
  const combat = app.combat;
  if (!combat || combat.phase !== 'player' || combat.selectedCard === null) return;
  const enemy = combat.enemies[index];
  if (!enemy || !enemy.alive) return;
  if (playCard(combat, combat.selectedCard, index)) {
    afterCombatOrRender();
  }
}

function afterCombatOrRender() {
  if (app.combat.phase === 'won' || app.combat.phase === 'lost') {
    afterCombat();
  } else {
    render();
  }
}

function onEndTurn() {
  const combat = app.combat;
  if (!combat || combat.phase !== 'player') return;
  endPlayerTurn(combat);
  afterCombatOrRender();
}

document.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-action]');
  if (!t) return;
  const action = t.dataset.action;
  const idx = t.dataset.index !== undefined ? Number(t.dataset.index) : null;
  const run = app.run;

  switch (action) {
    case 'start-run': sfx.click(); startRun(); break;
    case 'how-to': app.screen = 'howto'; render(); break;
    case 'back-title': app.screen = 'title'; render(); break;
    case 'play-again': sfx.click(); startRun(); break;
    case 'node': enterNode(Number(t.dataset.id)); break;
    case 'play-card': onCardClick(idx); break;
    case 'enemy': onEnemyClick(idx); break;
    case 'end-turn': onEndTurn(); break;
    case 'reward-card': {
      const card = app.reward.cards[idx];
      if (card) {
        run.deck.push(card);
        sfx.coin();
      }
      completeNode();
      break;
    }
    case 'reward-skip': completeNode(); break;
    case 'event-choice': {
      const choice = app.event.choices[idx];
      if (choice) {
        app.eventOutcome = choice.apply(run);
        sfx.click();
        render();
      }
      break;
    }
    case 'event-done': completeNode(); break;
    case 'rest-heal': {
      const healed = heal(run, Math.floor(run.maxHp * CONFIG.rest.healFraction));
      run.log.push(`Rested. Healed ${healed}.`);
      sfx.heal();
      completeNode();
      break;
    }
    case 'rest-upgrade': app.restPicking = true; render(); break;
    case 'rest-upgrade-pick': {
      const card = run.deck[idx];
      if (card && !card.upgraded) {
        card.upgraded = true;
        sfx.relic();
      }
      completeNode();
      break;
    }
    case 'rest-leave': completeNode(); break;
    case 'shop-buy-card': {
      const item = app.shop.cards[idx];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        run.deck.push(item.card);
        item.sold = true;
        sfx.coin();
        render();
      }
      break;
    }
    case 'shop-buy-relic': {
      const item = app.shop.relics[idx];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        addRelic(run, item.id);
        item.sold = true;
        sfx.relic();
        render();
      }
      break;
    }
    case 'shop-remove': {
      if (run.gold < CONFIG.shop.removeCost || run.deck.length <= 5) break;
      app.shop.removing = true;
      app.deckReturn = 'shop';
      app.screen = 'deck';
      render();
      break;
    }
    case 'shop-leave': completeNode(); break;
    case 'view-deck': app.deckReturn = app.screen; app.screen = 'deck'; render(); break;
    case 'deck-close': {
      if (app.shop) app.shop.removing = false;
      app.screen = app.deckReturn || 'map';
      render();
      break;
    }
    default: break;
  }
});

// Clicking a card in the deck view while shop-removing removes that card.
document.addEventListener('click', (ev) => {
  if (app.screen !== 'deck' || !app.shop || !app.shop.removing) return;
  const cardEl = ev.target.closest('.deck-grid .card');
  if (!cardEl) return;
  const grid = cardEl.parentElement;
  const idx = Array.from(grid.children).indexOf(cardEl);
  const run = app.run;
  if (idx >= 0 && idx < run.deck.length && run.gold >= CONFIG.shop.removeCost) {
    const removed = run.deck.splice(idx, 1)[0];
    run.gold -= CONFIG.shop.removeCost;
    app.shop.removing = false;
    sfx.coin();
    run.log.push(`Removed ${cardName(removed)} from the deck.`);
    app.screen = 'shop';
    render();
  }
});

// Keyboard: 1-9 play hand cards, Enter/Space ends the turn, Esc closes deck.
document.addEventListener('keydown', (ev) => {
  if (app.screen === 'combat' && app.combat) {
    if (ev.key >= '1' && ev.key <= '9') {
      onCardClick(Number(ev.key) - 1);
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      onEndTurn();
    }
  } else if (ev.key === 'Escape' && app.screen === 'deck') {
    app.screen = app.deckReturn || 'map';
    render();
  }
});

// ---- boot ----

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    const staged = stageShot(shot);
    Object.assign(app, staged);
    render();
    return;
  }
  const seed = params.get('seed');
  if (seed) {
    startRun(Number(seed));
    return;
  }
  render();
}

boot();
