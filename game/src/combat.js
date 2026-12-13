// Sparkfall — the combat engine: turns, cards, damage, intents, powers.
// Pure logic: it mutates the combat state and records what happened in
// `combat.floats` (damage numbers, blocks, heals) for the renderer to show.
// It never touches the DOM.

import { cardFx, cardCost, cardType } from './cards.js';
import { nextIntent } from './enemies.js';
import { hasRelic, heal } from './state.js';
import { sfx } from './audio.js';

let floatId = 1;

function float(combat, kind, target, amount) {
  combat.floats.push({ id: floatId++, kind, target, amount });
}

// ---- damage ----

// Player's outgoing damage: strength adds, Weak cuts 25%, target's
// Vulnerable adds 50%. Burn-multiplier cards use the target's Burn instead.
export function attackDamage(combat, fx, target) {
  if (fx.burnMultiplier) {
    let dmg = target.burn * fx.burnMultiplier;
    if (target.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
    return Math.max(0, dmg);
  }
  let dmg = fx.damage + combat.strength;
  if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (target.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function dealDamageToEnemy(combat, enemy, raw, pierce) {
  let remaining = raw;
  if (!pierce && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) float(combat, 'block', enemy, absorbed);
  }
  if (remaining > 0) {
    enemy.hp -= remaining;
    combat.run.damageDealt += remaining;
    float(combat, 'damage', enemy, remaining);
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      enemy.alive = false;
      combat.run.kills += 1;
      float(combat, 'death', enemy, 0);
    }
  }
  return remaining;
}

function dealDamageToPlayer(combat, raw) {
  let remaining = raw;
  if (combat.vulnerable > 0) remaining = Math.floor(remaining * 1.5);
  if (combat.block > 0) {
    const absorbed = Math.min(combat.block, remaining);
    combat.block -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) float(combat, 'block', 'player', absorbed);
  }
  if (remaining > 0) {
    combat.run.hp -= remaining;
    float(combat, 'damage', 'player', remaining);
    sfx.hurt();
    checkLowHpBlock(combat);
    if (combat.run.hp <= 0) {
      combat.run.hp = 0;
      combat.phase = 'lost';
    }
  }
  return remaining;
}

function checkLowHpBlock(combat) {
  if (!hasRelic(combat.run, 'guardTotem') || combat.totemUsed) return;
  if (combat.run.hp > 0 && combat.run.hp < combat.run.maxHp / 2) {
    combat.totemUsed = true;
    combat.block += 8;
    float(combat, 'block', 'player', 8);
    combat.log.push('Guard Totem flares: +8 Block.');
  }
}

// ---- drawing ----

export function drawCards(combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = combat.run.rng
        ? shuffleWith(combat.run.rng, combat.discardPile)
        : combat.discardPile.slice();
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

import { shuffle } from './random.js';
function shuffleWith(rng, arr) {
  return shuffle(rng, arr);
}

// ---- turns ----

export function startCombat(combat) {
  combat.floats = [];
  combat.totemUsed = false;
  combat.firstAttackDone = false;
  combat.firstCardPlayed = false;
  if (hasRelic(combat.run, 'cinderCharm')) {
    combat.block += 6;
    combat.log.push('Cinder Charm: +6 Block.');
  }
  startPlayerTurn(combat, true);
}

export function startPlayerTurn(combat, first = false) {
  combat.phase = 'player';
  combat.turn += 1;
  combat.block = 0;
  combat.energy = maxEnergy(combat);
  combat.selectedCard = null;

  // Burn ticks at the start of your turn.
  if (combat.burn > 0) {
    const dmg = combat.burn;
    combat.run.hp = Math.max(0, combat.run.hp - dmg);
    float(combat, 'burn', 'player', dmg);
    combat.log.push(`Burn sears you for ${dmg}.`);
    if (combat.run.hp <= 0) {
      combat.phase = 'lost';
      return;
    }
  }

  // Powers that fire at the start of your turn.
  for (const power of combat.powers) {
    if (power.id === 'moltenSkin') {
      combat.block += power.value;
      float(combat, 'block', 'player', power.value);
    }
    if (power.id === 'flameTongue') {
      for (const e of combat.enemies) {
        if (e.alive && e.burn > 0) dealDamageToEnemy(combat, e, power.value, true);
      }
    }
  }

  let draw = 5;
  if (first && hasRelic(combat.run, 'sparkLantern')) draw += 1;
  drawCards(combat, draw);
  sfx.turn();
  checkWin(combat);
}

export function maxEnergy(combat) {
  let e = combat.maxEnergy;
  if (combat.powers.some((p) => p.id === 'heartforge')) e += 1;
  return e;
}

export function effectiveCost(combat, card) {
  let cost = cardCost(card);
  if (!combat.firstCardPlayed && hasRelic(combat.run, 'swiftBoots')) {
    cost = Math.max(0, cost - 1);
  }
  return cost;
}

// ---- playing cards ----

export function canPlay(combat, card) {
  return combat.phase === 'player' && effectiveCost(combat, card) <= combat.energy;
}

export function needsTarget(combat, card) {
  const fx = cardFx(card);
  if (fx.aoe || fx.randomTarget) return false;
  if (fx.damage || fx.burn || fx.vulnerable || fx.weak || fx.burnMultiplier) return true;
  return false;
}

export function playCard(combat, handIndex, targetIndex) {
  const card = combat.hand[handIndex];
  if (!card || !canPlay(combat, card)) return false;
  const fx = cardFx(card);
  const cost = effectiveCost(combat, card);
  combat.energy -= cost;
  combat.firstCardPlayed = true;
  combat.playedThisCombat += 1;
  combat.run.cardsPlayed += 1;

  // Remove from hand first so effects that draw cannot redraw it.
  combat.hand.splice(handIndex, 1);

  const targets = fx.aoe
    ? combat.enemies.filter((e) => e.alive)
    : fx.randomTarget
      ? [randomAliveEnemy(combat)]
      : [combat.enemies[targetIndex]].filter(Boolean);

  // Attacks.
  if (fx.damage || fx.burnMultiplier) {
    let firstHit = true;
    const hits = fx.hits || 1;
    for (const target of targets) {
      for (let h = 0; h < hits; h++) {
        if (!target.alive && !fx.burnMultiplier) break;
        let dmg = attackDamage(combat, fx, target);
        if (cardType(card) === 'attack' && !combat.firstAttackDone && hasRelic(combat.run, 'whetstone') && firstHit) {
          dmg += 4;
          combat.log.push('Whetstone: +4 damage.');
        }
        firstHit = false;
        dealDamageToEnemy(combat, target, dmg, !!fx.pierce);
      }
    }
    combat.firstAttackDone = true;
    sfx.hit();
  }

  // Status applications.
  for (const target of targets) {
    if (!target.alive) continue;
    if (fx.burn) {
      const bonus = hasRelic(combat.run, 'moltenCore') ? 1 : 0;
      target.burn += fx.burn + bonus;
      float(combat, 'burn', target, fx.burn + bonus);
    }
    if (fx.vulnerable) target.vulnerable += fx.vulnerable;
    if (fx.weak) target.weak += fx.weak;
  }

  // Self effects.
  if (fx.block) {
    combat.block += fx.block;
    float(combat, 'block', 'player', fx.block);
  }
  if (fx.selfStrength) {
    combat.strength += fx.selfStrength;
    combat.log.push(`Strength +${fx.selfStrength}.`);
  }
  if (fx.heal) {
    const healed = heal(combat.run, fx.heal);
    if (healed > 0) float(combat, 'heal', 'player', healed);
  }
  if (fx.quench) {
    const removed = combat.burn;
    combat.burn = 0;
    if (removed > 0) {
      const block = removed * fx.quench;
      combat.block += block;
      float(combat, 'block', 'player', block);
    }
  }
  if (fx.power) {
    const existing = combat.powers.find((p) => p.id === fx.power);
    if (existing) {
      existing.value = Math.max(existing.value, fx.powerValue);
    } else {
      combat.powers.push({ id: fx.power, value: fx.powerValue });
    }
    if (fx.power === 'heartforge' && fx.maxHpLoss) {
      combat.run.maxHp = Math.max(10, combat.run.maxHp - fx.maxHpLoss);
      combat.run.hp = Math.min(combat.run.hp, combat.run.maxHp);
    }
    combat.log.push(`Power: ${fx.power}.`);
  }
  if (fx.draw) drawCards(combat, fx.draw);
  if (fx.energy) combat.energy = Math.min(maxEnergy(combat) + 2, combat.energy + fx.energy);

  // Discard or exhaust.
  if (fx.exhaust) {
    combat.exhaustPile.push(card);
  } else {
    combat.discardPile.push(card);
  }

  sfx.playCard();
  combat.selectedCard = null;
  checkWin(combat);
  return true;
}

function randomAliveEnemy(combat) {
  const alive = combat.enemies.filter((e) => e.alive);
  if (!alive.length) return null;
  return alive[Math.floor(combat.run.rng() * alive.length)];
}

// ---- ending the turn: enemies act ----

export function endPlayerTurn(combat) {
  if (combat.phase !== 'player') return;
  combat.phase = 'enemy';
  combat.selectedCard = null;
  // Discard the hand.
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of combat.enemies) {
    if (!enemy.alive) continue;
    enemy.block = 0;
    // Burn ticks at the start of the enemy's turn.
    if (enemy.burn > 0) {
      dealDamageToEnemy(combat, enemy, enemy.burn, true);
      combat.log.push(`${enemy.name} burns for ${enemy.burn}.`);
      if (!enemy.alive) continue;
    }
    actEnemy(combat, enemy);
    if (combat.phase === 'lost') return;
    enemy.intent = nextIntent(enemy, combat.run.rng);
    // Weak and Vulnerable fade by one at the end of the turn.
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
  }

  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vulnerable > 0) combat.vulnerable -= 1;
  checkWin(combat);
  if (combat.phase === 'enemy') startPlayerTurn(combat);
}

function actEnemy(combat, enemy) {
  const move = enemy.intent;
  if (!move) return;
  const intentLabel = intentText(move);
  combat.log.push(`${enemy.name}: ${intentLabel}.`);
  if (move.kind === 'attack') {
    let dmg = move.value + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    const times = move.times || 1;
    for (let i = 0; i < times; i++) {
      dealDamageToPlayer(combat, dmg);
      if (combat.phase === 'lost') return;
    }
  } else if (move.kind === 'block') {
    enemy.block += move.value;
    float(combat, 'block', enemy, move.value);
  } else if (move.kind === 'strength') {
    enemy.strength += move.value;
  } else if (move.kind === 'weak') {
    combat.weak += move.value;
    combat.log.push(`You are Weak (${move.value}).`);
  } else if (move.kind === 'burn') {
    combat.burn += move.value;
    float(combat, 'burn', 'player', move.value);
    combat.log.push(`You are Burning (${move.value}).`);
  } else if (move.kind === 'vulnerable') {
    combat.vulnerable += move.value;
    combat.log.push(`You are Vulnerable (${move.value}).`);
  }
  sfx.hit();
}

// ---- win / lose ----

export function checkWin(combat) {
  if (combat.phase === 'lost') return;
  if (combat.enemies.every((e) => !e.alive)) {
    combat.phase = 'won';
    sfx.win();
  }
}

// Human-readable intent, shown above each enemy.
export function intentText(move) {
  if (!move) return '';
  switch (move.kind) {
    case 'attack': {
      const times = move.times || 1;
      return times > 1 ? `Attack ${move.value} x${times}` : `Attack ${move.value}`;
    }
    case 'block': return `Block ${move.value}`;
    case 'strength': return `Strength +${move.value}`;
    case 'weak': return `Apply Weak ${move.value}`;
    case 'burn': return `Apply Burn ${move.value}`;
    case 'vulnerable': return `Apply Vulnerable ${move.value}`;
    default: return move.kind;
  }
}
