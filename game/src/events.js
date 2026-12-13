// Sparkfall — roadside events: short choices with real trade-offs.
// An event: { id, title, text, choices: [{ label, hint, apply }] }.
// `apply` receives the run and returns a short outcome line for the log.
// Effects use only the run's own fields, so events stay easy to test.

export const EVENTS = [
  {
    id: 'oldFurnace',
    title: 'The Old Furnace',
    text: 'A cold furnace squats in the tunnel, its door hanging open. Inside, the fire-bricks still hold a little heat — enough to temper a blade, if you are willing to bleed for it.',
    choices: [
      {
        label: 'Temper a card in the heat',
        hint: 'Upgrade a random card. Lose 6 HP.',
        apply: (run) => {
          const upgradable = run.deck.filter((c) => !c.upgraded);
          if (!upgradable.length) return 'No card left to temper.';
          const card = upgradable[Math.floor(Math.random() * upgradable.length)];
          card.upgraded = true;
          run.hp = Math.max(1, run.hp - 6);
          return `You temper ${cardNameOf(card)} in the furnace heat. It comes out sharper. (−6 HP)`;
        },
      },
      {
        label: 'Warm your hands and move on',
        hint: 'Heal 8 HP.',
        apply: (run) => {
          const healed = Math.min(run.maxHp - run.hp, 8);
          run.hp += healed;
          return `The last warmth of the furnace settles into your bones. (+${healed} HP)`;
        },
      },
    ],
  },
  {
    id: 'wanderingTinker',
    title: 'The Wandering Tinker',
    text: 'A tinker with a cart of brass and copper blocks the tunnel. "Relics, friend. Found, not stolen. Mostly." She taps a cracked lens. "Sixty gold. Take it or leave it."',
    choices: [
      {
        label: 'Buy the cracked lens',
        hint: 'Pay 60 gold. Gain a random relic.',
        apply: (run) => {
          if (run.gold < 60) return 'You count your coins. Not enough.';
          const pool = run.relicPool();
          if (!pool.length) return 'She has nothing you do not already own.';
          run.gold -= 60;
          const relic = pool[Math.floor(Math.random() * pool.length)];
          run.relics.push(relic);
          return `You pay 60 gold and take the ${relicNameOf(relic)}.`;
        },
      },
      {
        label: 'Keep walking',
        hint: 'Nothing happens.',
        apply: () => 'The tinker shrugs and waves you on. "Your loss, keeper."',
      },
    ],
  },
  {
    id: 'emberShrine',
    title: 'Ember Shrine',
    text: 'A small shrine of stacked coals glows in a side pocket of the tunnel. Someone still tends it. A bowl of ash, a bowl of embers, and a scrap of paper: "Take warmth, leave warmth."',
    choices: [
      {
        label: 'Kneel and rest',
        hint: 'Heal 12 HP.',
        apply: (run) => {
          const healed = Math.min(run.maxHp - run.hp, 12);
          run.hp += healed;
          return `The shrine's warmth seeps into you. (+${healed} HP)`;
        },
      },
      {
        label: 'Leave 20 gold as an offering',
        hint: 'Pay 20 gold. Gain 6 Max HP.',
        apply: (run) => {
          if (run.gold < 20) return 'You have less than 20 gold to give.';
          run.gold -= 20;
          run.maxHp += 6;
          run.hp += 6;
          return 'The embers flare, just once, as if in thanks. (+6 Max HP)';
        },
      },
    ],
  },
  {
    id: 'lostMiner',
    title: 'The Lost Miner',
    text: 'A miner sits against the wall, lamp dead, pick across his knees. "I can\'t find the way out," he says. "I\'ll trade you — a card for a little of your gold? Or take this dead weight off me."',
    choices: [
      {
        label: 'Buy a card from his pack',
        hint: 'Pay 30 gold. Gain a random card.',
        apply: (run) => {
          if (run.gold < 30) return 'You count your coins. Not enough.';
          run.gold -= 30;
          const card = run.randomRewardCard();
          run.deck.push(card);
          return `He sells you ${cardNameOf(card)} for 30 gold.`;
        },
      },
      {
        label: 'Help him lighten his pack',
        hint: 'Remove a card from your deck.',
        apply: (run) => {
          if (run.deck.length <= 5) return 'Your deck is already light enough.';
          const idx = Math.floor(Math.random() * run.deck.length);
          const removed = run.deck.splice(idx, 1)[0];
          return `You take ${cardNameOf(removed)} off his hands — and out of your deck.`;
        },
      },
      {
        label: 'Leave him to the dark',
        hint: 'Nothing happens.',
        apply: () => 'You step past him. His lamp stays dark behind you.',
      },
    ],
  },
  {
    id: 'cursedCandle',
    title: 'The Cursed Candle',
    text: 'A black candle burns with a blue flame in a niche. The wax smells of cold iron. A voice, or the wind: "Take the light. It only costs a little of you."',
    choices: [
      {
        label: 'Take the candle',
        hint: 'Gain a random relic. Lose 5 Max HP.',
        apply: (run) => {
          const pool = run.relicPool();
          if (!pool.length) return 'The flame gutters. Nothing left to take.';
          run.maxHp = Math.max(10, run.maxHp - 5);
          run.hp = Math.min(run.hp, run.maxHp);
          const relic = pool[Math.floor(Math.random() * pool.length)];
          run.relics.push(relic);
          return `The candle's light sinks into your chest. You gain ${relicNameOf(relic)}. (−5 Max HP)`;
        },
      },
      {
        label: 'Blow it out',
        hint: 'Gain 25 gold.',
        apply: (run) => {
          run.gold += 25;
          return 'You blow the candle out. Something in the dark drops a coin purse as it flees. (+25 gold)';
        },
      },
    ],
  },
  {
    id: 'collapsedShaft',
    title: 'Collapsed Shaft',
    text: 'The tunnel ahead has caved in. Through the rubble you can see a glint — a strongbox, half-buried. Digging it out will take time, and time down here is never free.',
    choices: [
      {
        label: 'Dig out the strongbox',
        hint: 'Gain 45 gold. Lose 5 HP.',
        apply: (run) => {
          run.gold += 45;
          run.hp = Math.max(1, run.hp - 5);
          return 'You haul the strongbox free, scraping your hands on the rubble. (+45 gold, −5 HP)';
        },
      },
      {
        label: 'Climb over and move on',
        hint: 'Nothing happens.',
        apply: () => 'You pick your way over the rubble and leave the glint behind.',
      },
    ],
  },
];

// Helpers are injected by state.js (they need the live card/relic tables).
let _cardName = (c) => c.id;
let _relicName = (id) => id;

export function bindEventHelpers(cardName, relicName) {
  _cardName = cardName;
  _relicName = relicName;
}

function cardNameOf(card) {
  return _cardName(card);
}

function relicNameOf(id) {
  return _relicName(id);
}
