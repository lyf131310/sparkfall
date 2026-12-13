// Sparkfall — every enemy in the Emberdeep.
// An enemy is data: hp range, a move list, and a pattern that picks its
// next move. Moves: { kind, value, times, status, amount }.
//   kind: 'attack' | 'block' | 'strength' | 'weak' | 'burn' | 'vulnerable'
// Intents are shown to the player before the enemy acts.

export const ENEMIES = {
  cinderMite: {
    name: 'Cinder Mite', hp: [16, 20], art: 'mite', tier: 'normal',
    moves: [
      { kind: 'attack', value: 5 },
      { kind: 'attack', value: 7 },
      { kind: 'block', value: 6 },
    ],
    pattern: 'cycle',
  },
  ashRat: {
    name: 'Ash Rat', hp: [20, 24], art: 'rat', tier: 'normal',
    moves: [
      { kind: 'attack', value: 6, times: 2 },
      { kind: 'attack', value: 8 },
      { kind: 'weak', value: 1 },
    ],
    pattern: 'cycle',
  },
  gloomWisp: {
    name: 'Gloom Wisp', hp: [13, 17], art: 'wisp', tier: 'normal',
    moves: [
      { kind: 'attack', value: 4 },
      { kind: 'burn', value: 2 },
      { kind: 'attack', value: 6 },
    ],
    pattern: 'cycle',
  },
  sootImp: {
    name: 'Soot Imp', hp: [18, 22], art: 'imp', tier: 'normal',
    moves: [
      { kind: 'attack', value: 5, times: 2 },
      { kind: 'block', value: 9 },
      { kind: 'attack', value: 9 },
    ],
    pattern: 'cycle',
  },
  cinderHound: {
    name: 'Cinder Hound', hp: [24, 28], art: 'hound', tier: 'normal',
    moves: [
      { kind: 'attack', value: 7 },
      { kind: 'attack', value: 10 },
      { kind: 'strength', value: 2 },
    ],
    pattern: 'cycle',
  },
  emberBat: {
    name: 'Ember Bat', hp: [15, 19], art: 'bat', tier: 'normal',
    moves: [
      { kind: 'attack', value: 3, times: 3 },
      { kind: 'attack', value: 6 },
      { kind: 'vulnerable', value: 1 },
    ],
    pattern: 'cycle',
  },
  furnaceGuard: {
    name: 'Furnace Guard', hp: [44, 48], art: 'guard', tier: 'elite',
    moves: [
      { kind: 'attack', value: 9 },
      { kind: 'block', value: 12 },
      { kind: 'attack', value: 6, times: 2 },
      { kind: 'strength', value: 3 },
    ],
    pattern: 'cycle',
  },
  ashMatriarch: {
    name: 'Ash Matriarch', hp: [48, 54], art: 'matriarch', tier: 'elite',
    moves: [
      { kind: 'attack', value: 7, times: 2 },
      { kind: 'burn', value: 3 },
      { kind: 'attack', value: 13 },
      { kind: 'block', value: 10 },
    ],
    pattern: 'cycle',
  },
  hollowFurnace: {
    name: 'The Hollow Furnace', hp: [88, 92], art: 'furnace', tier: 'boss',
    moves: [
      { kind: 'attack', value: 10 },
      { kind: 'attack', value: 6, times: 2 },
      { kind: 'strength', value: 3 },
      { kind: 'burn', value: 3 },
      { kind: 'attack', value: 16 },
      { kind: 'block', value: 14 },
    ],
    pattern: 'cycle',
  },
};

// Encounter tables: which enemies appear in each room kind.
export const ENCOUNTERS = {
  battle: [
    ['cinderMite', 'ashRat'],
    ['gloomWisp', 'sootImp'],
    ['cinderHound'],
    ['emberBat', 'cinderMite'],
    ['ashRat', 'gloomWisp'],
    ['sootImp', 'emberBat'],
    ['cinderHound', 'ashRat'],
  ],
  elite: [
    ['furnaceGuard'],
    ['ashMatriarch'],
    ['furnaceGuard', 'cinderMite'],
  ],
  boss: [['hollowFurnace']],
};

export function enemyDef(id) {
  return ENEMIES[id];
}

// Build a live enemy instance with rolled HP.
export function spawnEnemy(id, rng) {
  const def = ENEMIES[id];
  const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
  return {
    id,
    name: def.name,
    art: def.art,
    tier: def.tier,
    maxHp: hp,
    hp,
    block: 0,
    strength: 0,
    weak: 0,
    vulnerable: 0,
    burn: 0,
    moveIndex: 0,
    intent: null,
    alive: true,
  };
}

// Choose the enemy's next intent from its pattern.
export function nextIntent(enemy, rng) {
  const def = ENEMIES[enemy.id];
  if (def.pattern === 'cycle') {
    const move = def.moves[enemy.moveIndex % def.moves.length];
    enemy.moveIndex += 1;
    return move;
  }
  return def.moves[0];
}
