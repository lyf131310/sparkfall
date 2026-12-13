// Sparkfall — run state: everything a run remembers between screens.
// The run is plain data; screens read it, the combat engine mutates it,
// and the renderer draws it. Nothing here touches the DOM.

import { CONFIG, RARITY_WEIGHTS } from './config.js';
import { makeRng, pick, pickWeighted, randInt, shuffle } from './random.js';
import { cardName, cardsByRarity, makeCard, starterDeck } from './cards.js';
import { relicDef, relicPool } from './relics.js';
import { generateMap } from './mapgen.js';
import { bindEventHelpers } from './events.js';
import { spawnEnemy, nextIntent } from './enemies.js';

bindEventHelpers(cardName, (id) => relicDef(id).name);

let nextRunId = 1;

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    id: nextRunId++,
    seed,
    rng,
    hp: CONFIG.player.maxHp,
    maxHp: CONFIG.player.maxHp,
    gold: CONFIG.player.startGold,
    deck: starterDeck(),
    relics: [],
    map: generateMap(rng),
    floor: 0,
    kills: 0,
    damageDealt: 0,
    cardsPlayed: 0,
    won: false,
    over: false,
    log: [],
  };
  // Relic helpers the events use, bound to this run.
  run.relicPool = () => relicPool(run.relics);
  run.randomRewardCard = () => randomRewardCard(run, 1)[0];
  return run;
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function addRelic(run, id) {
  if (!run.relics.includes(id)) {
    run.relics.push(id);
    if (id === 'heavyBoots') {
      run.maxHp += relicDef(id).value;
      run.hp += relicDef(id).value;
    }
    run.log.push(`Found relic: ${relicDef(id).name}.`);
  }
}

export function addGold(run, amount) {
  run.gold += amount;
}

export function heal(run, amount) {
  const healed = Math.min(run.maxHp - run.hp, amount);
  run.hp += healed;
  return healed;
}

// Offer `n` distinct cards for a reward, weighted by rarity.
export function randomRewardCard(run, n) {
  const count = n + (hasRelic(run, 'brassLens') ? 1 : 0);
  const picked = [];
  const seen = new Set();
  let guard = 0;
  while (picked.length < count && guard < 60) {
    guard += 1;
    const rarity = pickWeighted(run.rng, RARITY_WEIGHTS);
    const id = pick(run.rng, cardsByRarity(rarity));
    if (seen.has(id)) continue;
    seen.add(id);
    picked.push(makeCard(id));
  }
  return picked;
}

export function battleGold(run, kind) {
  const r = CONFIG.rewards;
  if (kind === 'elite') return randInt(run.rng, r.eliteGoldMin, r.eliteGoldMax);
  if (kind === 'boss') return randInt(run.rng, r.bossGoldMin, r.bossGoldMax);
  return randInt(run.rng, r.battleGoldMin, r.battleGoldMax);
}

export function shuffleDeck(run) {
  return shuffle(run.rng, run.deck);
}

// ---- combat state ----

export function newCombat(run, encounterKind, enemyIds) {
  const combat = {
    run,
    kind: encounterKind,
    enemies: enemyIds.map((id) => {
      const e = spawnEnemy(id, run.rng);
      e.intent = nextIntent(e, run.rng);
      return e;
    }),
    drawPile: shuffle(run.rng, run.deck.map((c) => ({ ...c }))),
    discardPile: [],
    exhaustPile: [],
    hand: [],
    energy: CONFIG.player.energyPerTurn,
    maxEnergy: CONFIG.player.energyPerTurn,
    block: 0,
    strength: 0,
    weak: 0,
    vulnerable: 0,
    burn: 0,
    powers: [],
    turn: 0,
    phase: 'player', // 'player' | 'enemy' | 'won' | 'lost'
    selectedCard: null,
    firstAttackDone: false,
    firstCardPlayed: false,
    playedThisCombat: 0,
    floats: [],
    log: [],
  };
  return combat;
}
