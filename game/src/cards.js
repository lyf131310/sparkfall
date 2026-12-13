// Sparkfall — every card in the game.
// A card is data: the combat engine reads `fx` and applies it, so adding a
// card never means touching the engine. `up` is the upgraded version's fx.
//
// fx fields (all optional):
//   damage, hits      — deal `damage` x `hits` times to the target (or all)
//   block             — gain block
//   draw, energy      — draw cards / gain energy
//   burn, vulnerable, weak, strength — apply that many stacks to the target
//   selfBurn etc. use `self` prefix for the player: selfStrength, selfBlock
//   aoe               — damage/burn hit every enemy instead of one target
//   pierce            — damage ignores block
//   heal              — restore HP
//   exhaust           — goes to exhaust instead of discard after play

export const CARDS = {
  emberSlash: {
    name: 'Ember Slash', cost: 1, type: 'attack', rarity: 'common',
    text: 'Deal 6 damage.', upText: 'Deal 9 damage.',
    fx: { damage: 6 }, up: { damage: 9 },
  },
  sparkDart: {
    name: 'Spark Dart', cost: 0, type: 'attack', rarity: 'common',
    text: 'Deal 4 damage. Draw 1 card.', upText: 'Deal 6 damage. Draw 1 card.',
    fx: { damage: 4, draw: 1 }, up: { damage: 6, draw: 1 },
  },
  cinderGuard: {
    name: 'Cinder Guard', cost: 1, type: 'skill', rarity: 'common',
    text: 'Gain 5 Block.', upText: 'Gain 8 Block.',
    fx: { block: 5 }, up: { block: 8 },
  },
  sear: {
    name: 'Sear', cost: 1, type: 'attack', rarity: 'common',
    text: 'Deal 7 damage. Apply 2 Burn.', upText: 'Deal 9 damage. Apply 3 Burn.',
    fx: { damage: 7, burn: 2 }, up: { damage: 9, burn: 3 },
  },
  doubleCut: {
    name: 'Double Cut', cost: 1, type: 'attack', rarity: 'common',
    text: 'Deal 5 damage twice.', upText: 'Deal 6 damage twice.',
    fx: { damage: 5, hits: 2 }, up: { damage: 6, hits: 2 },
  },
  heavyBrand: {
    name: 'Heavy Brand', cost: 2, type: 'attack', rarity: 'common',
    text: 'Deal 12 damage.', upText: 'Deal 16 damage.',
    fx: { damage: 12 }, up: { damage: 16 },
  },
  kindle: {
    name: 'Kindle', cost: 1, type: 'skill', rarity: 'common',
    text: 'Apply 3 Burn.', upText: 'Apply 5 Burn.',
    fx: { burn: 3 }, up: { burn: 5 },
  },
  bulwark: {
    name: 'Bulwark', cost: 2, type: 'skill', rarity: 'common',
    text: 'Gain 9 Block.', upText: 'Gain 12 Block.',
    fx: { block: 9 }, up: { block: 12 },
  },
  cinderFlurry: {
    name: 'Cinder Flurry', cost: 1, type: 'attack', rarity: 'uncommon',
    text: 'Deal 3 damage to ALL enemies 3 times.', upText: 'Deal 4 damage to ALL enemies 3 times.',
    fx: { damage: 3, hits: 3, aoe: true }, up: { damage: 4, hits: 3, aoe: true },
  },
  fanFlames: {
    name: 'Fan the Flames', cost: 1, type: 'attack', rarity: 'uncommon',
    text: 'Deal 4 damage to ALL enemies. Apply 1 Burn to ALL enemies.',
    upText: 'Deal 6 damage to ALL enemies. Apply 2 Burn to ALL enemies.',
    fx: { damage: 4, burn: 1, aoe: true }, up: { damage: 6, burn: 2, aoe: true },
  },
  piercingEmber: {
    name: 'Piercing Ember', cost: 1, type: 'attack', rarity: 'uncommon',
    text: 'Deal 8 damage. Ignores Block.', upText: 'Deal 11 damage. Ignores Block.',
    fx: { damage: 8, pierce: true }, up: { damage: 11, pierce: true },
  },
  smokeVeil: {
    name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'uncommon',
    text: 'Gain 6 Block. Draw 1 card.', upText: 'Gain 8 Block. Draw 2 cards.',
    fx: { block: 6, draw: 1 }, up: { block: 8, draw: 2 },
  },
  stoke: {
    name: 'Stoke', cost: 0, type: 'skill', rarity: 'uncommon',
    text: 'Gain 2 Energy. Draw 1 card. Exhaust.', upText: 'Gain 2 Energy. Draw 2 cards. Exhaust.',
    fx: { energy: 2, draw: 1, exhaust: true }, up: { energy: 2, draw: 2, exhaust: true },
  },
  backdraft: {
    name: 'Backdraft', cost: 2, type: 'attack', rarity: 'uncommon',
    text: 'Deal damage equal to twice the target\u2019s Burn.',
    upText: 'Deal damage equal to three times the target\u2019s Burn.',
    fx: { burnMultiplier: 2 }, up: { burnMultiplier: 3 },
  },
  secondWind: {
    name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon',
    text: 'Heal 4 HP. Draw 1 card.', upText: 'Heal 7 HP. Draw 1 card.',
    fx: { heal: 4, draw: 1 }, up: { heal: 7, draw: 1 },
  },
  focusFlame: {
    name: 'Focus Flame', cost: 1, type: 'power', rarity: 'uncommon',
    text: 'Gain 2 Strength.', upText: 'Gain 3 Strength.',
    fx: { selfStrength: 2 }, up: { selfStrength: 3 },
  },
  shatter: {
    name: 'Shatter', cost: 2, type: 'attack', rarity: 'uncommon',
    text: 'Deal 10 damage. Apply 2 Vulnerable.', upText: 'Deal 13 damage. Apply 3 Vulnerable.',
    fx: { damage: 10, vulnerable: 2 }, up: { damage: 13, vulnerable: 3 },
  },
  ashfall: {
    name: 'Ashfall', cost: 1, type: 'skill', rarity: 'uncommon',
    text: 'Apply 1 Weak to ALL enemies. Gain 4 Block.',
    upText: 'Apply 2 Weak to ALL enemies. Gain 5 Block.',
    fx: { weak: 1, block: 4, aoe: true }, up: { weak: 2, block: 5, aoe: true },
  },
  moltenSkin: {
    name: 'Molten Skin', cost: 1, type: 'power', rarity: 'rare',
    text: 'At the start of your turn, gain 4 Block.',
    upText: 'At the start of your turn, gain 6 Block.',
    fx: { power: 'moltenSkin', powerValue: 4 }, up: { power: 'moltenSkin', powerValue: 6 },
  },
  flameTongue: {
    name: 'Flame Tongue', cost: 2, type: 'power', rarity: 'rare',
    text: 'At the start of your turn, deal 4 damage to ALL Burning enemies.',
    upText: 'At the start of your turn, deal 6 damage to ALL Burning enemies.',
    fx: { power: 'flameTongue', powerValue: 4 }, up: { power: 'flameTongue', powerValue: 6 },
  },
  inferno: {
    name: 'Inferno', cost: 3, type: 'attack', rarity: 'rare',
    text: 'Deal 16 damage to ALL enemies. Apply 3 Burn to ALL enemies.',
    upText: 'Deal 20 damage to ALL enemies. Apply 4 Burn to ALL enemies.',
    fx: { damage: 16, burn: 3, aoe: true }, up: { damage: 20, burn: 4, aoe: true },
  },
  emberstorm: {
    name: 'Emberstorm', cost: 2, type: 'attack', rarity: 'rare',
    text: 'Deal 5 damage 4 times to a random enemy.',
    upText: 'Deal 6 damage 5 times to a random enemy.',
    fx: { damage: 5, hits: 4, randomTarget: true }, up: { damage: 6, hits: 5, randomTarget: true },
  },
  heartforge: {
    name: 'Heartforge', cost: 2, type: 'power', rarity: 'rare',
    text: 'Gain 1 Energy every turn. Lose 3 max HP.',
    upText: 'Gain 1 Energy every turn. Lose 2 max HP.',
    fx: { power: 'heartforge', powerValue: 1, maxHpLoss: 3 },
    up: { power: 'heartforge', powerValue: 1, maxHpLoss: 2 },
  },
  quench: {
    name: 'Quench', cost: 0, type: 'skill', rarity: 'rare',
    text: 'Remove all Burn from yourself. Gain Block equal to Burn removed x2. Exhaust.',
    upText: 'Remove all Burn from yourself. Gain Block equal to Burn removed x3. Exhaust.',
    fx: { quench: 2, exhaust: true }, up: { quench: 3, exhaust: true },
  },
};

// A card instance in a deck: { id, upgraded }.
export function makeCard(id, upgraded = false) {
  return { id, upgraded };
}

export function cardDef(card) {
  return CARDS[card.id];
}

export function cardFx(card) {
  const def = CARDS[card.id];
  return card.upgraded ? { ...def.fx, ...def.up } : def.fx;
}

export function cardName(card) {
  const def = CARDS[card.id];
  return def.name + (card.upgraded ? '+' : '');
}

export function cardText(card) {
  const def = CARDS[card.id];
  return card.upgraded ? def.upText : def.text;
}

export function cardCost(card) {
  return CARDS[card.id].cost;
}

export function cardType(card) {
  return CARDS[card.id].type;
}

export function cardRarity(card) {
  return CARDS[card.id].rarity;
}

export function cardsByRarity(rarity) {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
}

// The deck Wren starts with.
export function starterDeck() {
  const ids = [
    'emberSlash', 'emberSlash', 'emberSlash', 'emberSlash',
    'cinderGuard', 'cinderGuard', 'cinderGuard',
    'sparkDart', 'sparkDart',
    'stoke',
  ];
  return ids.map((id) => makeCard(id));
}
