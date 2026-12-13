// Sparkfall — relics: passive treasures that change how a run plays.
// `hook` names the moment the engine calls the relic; the engine reads
// `value` and applies the relic's effect there.

export const RELICS = {
  emberHeart: {
    name: 'Ember Heart', flavor: 'It still beats, warm as a coal.',
    hook: 'afterBattle', text: 'Heal 6 HP after each battle.',
    value: 6,
  },
  whetstone: {
    name: 'Whetstone', flavor: 'Every edge it touches comes back hungry.',
    hook: 'firstAttack', text: 'Your first Attack each combat deals +4 damage.',
    value: 4,
  },
  cinderCharm: {
    name: 'Cinder Charm', flavor: 'A coal that never quite goes out.',
    hook: 'combatStart', text: 'Start each combat with 6 Block.',
    value: 6,
  },
  sparkLantern: {
    name: 'Spark Lantern', flavor: 'Its light shows the first step clearly.',
    hook: 'combatStartDraw', text: 'Draw 1 extra card on the first turn of combat.',
    value: 1,
  },
  moltenCore: {
    name: 'Molten Core', flavor: 'Burns applied by your cards gain +1 Burn.',
    hook: 'burnBonus', text: 'Your Burn applies +1 Burn.',
    value: 1,
  },
  heavyBoots: {
    name: 'Heavy Boots', flavor: 'Sturdy enough to walk through a furnace.',
    hook: 'maxHp', text: '+8 Max HP.',
    value: 8,
  },
  luckyCinder: {
    name: 'Lucky Cinder', flavor: 'A lucky spark, still glowing.',
    hook: 'afterBattleGold', text: 'Gain 12 gold after each battle.',
    value: 12,
  },
  swiftBoots: {
    name: 'Swift Boots', flavor: 'Worn by a courier who outran the fire.',
    hook: 'firstCardDiscount', text: 'The first card you play each combat costs 1 less.',
    value: 1,
  },
  guardTotem: {
    name: 'Guard Totem', flavor: 'It watches the door while you sleep.',
    hook: 'lowHpBlock', text: 'When you fall below half HP, gain 8 Block.',
    value: 8,
  },
  brassLens: {
    name: 'Brass Lens', flavor: 'The mine reveals its odds to a patient eye.',
    hook: 'rewardChoice', text: 'Card rewards offer 1 extra choice.',
    value: 1,
  },
};

export function relicDef(id) {
  return RELICS[id];
}

export function allRelicIds() {
  return Object.keys(RELICS);
}

// Relics the shop and treasure can offer (excludes ones already owned).
export function relicPool(owned) {
  return allRelicIds().filter((id) => !owned.includes(id));
}
