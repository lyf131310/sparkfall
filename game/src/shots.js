// Sparkfall — screenshot staging: deterministic scenes for the entry's
// screenshots, built only from the game's own state machine and combat
// engine. A `?shot=<kind>` URL stages that scene; the screenshots are
// real renders of the game's own code in a browser.

import { newRun, newCombat, addRelic, randomRewardCard, battleGold } from './state.js';
import { startCombat, playCard, endPlayerTurn } from './combat.js';
import { ENCOUNTERS } from './enemies.js';
import { makeCard } from './cards.js';
import { markAvailable, startNodes } from './mapgen.js';

// A mid-game deck so the staged scenes show a built deck, not the starter.
function developDeck(run) {
  run.deck.push(makeCard('sear'), makeCard('cinderFlurry'), makeCard('fanFlames'));
  run.deck.push(makeCard('focusFlame'), makeCard('smokeVeil'), makeCard('shatter'));
  run.deck.push(makeCard('emberSlash', true), makeCard('cinderGuard', true));
  addRelic(run, 'emberHeart');
  addRelic(run, 'whetstone');
}

function playById(combat, id, target = 0) {
  const idx = combat.hand.findIndex((c) => c.id === id);
  if (idx < 0) return false;
  return playCard(combat, idx, target);
}

// Stage a combat and play a scripted opening so the board shows damage,
// block, spent energy and a fresh hand — a real fight, mid-turn.
function stageCombat(run, kind, enemyIds) {
  const combat = newCombat(run, kind, enemyIds);
  startCombat(combat);
  // Stage a known opening hand, then play it: the fight is real, the
  // opening is chosen so the screenshot shows the game at its best.
  const staged = ['emberSlash', 'cinderGuard', 'sear', 'sparkDart', 'fanFlames'];
  const stagedCards = staged.map((id) => makeCard(id));
  combat.drawPile.push(...combat.hand);
  combat.hand = stagedCards;
  playById(combat, 'emberSlash', 0);
  playById(combat, 'cinderGuard');
  endPlayerTurn(combat);
  return combat;
}

// Returns { screen, run, combat?, reward?, event?, shop? } for main.js.
export function stageShot(kind) {
  const run = newRun(1337);
  for (const n of startNodes(run.map)) n.available = true;

  if (kind === 'map') {
    return { screen: 'map', run };
  }

  if (kind === 'reward') {
    developDeck(run);
    const combat = newCombat(run, 'battle', ENCOUNTERS.battle[0]);
    startCombat(combat);
    for (const e of combat.enemies) { e.hp = 0; e.alive = false; }
    combat.phase = 'won';
    const gold = battleGold(run, 'battle');
    run.gold += gold;
    const reward = { gold, cards: randomRewardCard(run, 3), note: 'The way down is clear.' };
    return { screen: 'reward', run, reward };
  }

  if (kind === 'boss') {
    developDeck(run);
    // Walk the map to the boss: mark a chain of nodes done.
    let current = startNodes(run.map)[0];
    while (current && current.kind !== 'boss') {
      markAvailable(run.map, current.id);
      const next = current.links.map((id) => run.map.nodes.find((n) => n.id === id)).find((n) => n);
      current = next;
    }
    run.floor = 12;
    const combat = stageCombat(run, 'boss', ENCOUNTERS.boss[0]);
    return { screen: 'combat', run, combat };
  }

  // Default: 'cover' — a battle in full swing.
  developDeck(run);
  const combat = stageCombat(run, 'battle', ENCOUNTERS.battle[3]);
  return { screen: 'combat', run, combat };
}
