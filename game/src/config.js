// Sparkfall — balance and tuning constants.
// One place for every number the designers argue about.

export const CONFIG = {
  player: {
    name: 'Wren',
    title: 'Sparkkeeper of the Emberdeep',
    maxHp: 72,
    startGold: 99,
    energyPerTurn: 3,
    cardsPerTurn: 5,
  },

  // Map: one column per step down the mine. Each column lists the node
  // kinds that may appear there; the generator picks 2-3 of them.
  mapColumns: [
    ['battle'],
    ['battle', 'event'],
    ['battle', 'shop'],
    ['battle', 'event'],
    ['elite', 'rest'],
    ['battle', 'event'],
    ['battle', 'treasure'],
    ['rest', 'shop'],
    ['battle', 'event'],
    ['elite', 'battle'],
    ['battle', 'treasure'],
    ['rest', 'battle'],
    ['boss'],
  ],

  rewards: {
    battleGoldMin: 14,
    battleGoldMax: 26,
    eliteGoldMin: 28,
    eliteGoldMax: 42,
    bossGoldMin: 60,
    bossGoldMax: 90,
    treasureGoldMin: 40,
    treasureGoldMax: 70,
    cardChoices: 3,
  },

  shop: {
    cardsForSale: 5,
    relicsForSale: 2,
    removeCost: 75,
    cardPrice: { common: 48, uncommon: 72, rare: 108 },
    relicPriceMin: 140,
    relicPriceMax: 190,
  },

  rest: {
    healFraction: 0.3,
  },

  combat: {
    // Burn ticks at the start of the afflicted creature's turn.
    burnTickAtTurnStart: true,
  },
};

// Card rarity weights used when a reward offers new cards.
export const RARITY_WEIGHTS = { common: 62, uncommon: 29, rare: 9 };

// How many cards of each rarity the shop stocks.
export const SHOP_RARITY_MIX = ['common', 'common', 'common', 'uncommon', 'rare'];
