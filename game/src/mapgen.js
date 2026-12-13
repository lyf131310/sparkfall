// Sparkfall — the descent map: a branching graph of rooms.
// Columns run left to right down the mine. Each node links forward to one
// or two nodes in the next column; the player may only step to a linked
// node. The last column is always the boss.

import { CONFIG } from './config.js';
import { pick, shuffle } from './random.js';

// A node: { id, col, row, kind, x, y, links: [nodeId], done, available }
export function generateMap(rng) {
  const columns = CONFIG.mapColumns;
  const nodes = [];
  let id = 0;

  columns.forEach((kinds, col) => {
    const isBoss = col === columns.length - 1;
    const count = isBoss ? 1 : 2 + (rng() < 0.5 ? 1 : 0);
    const chosen = isBoss ? ['boss'] : shuffle(rng, kinds).slice(0, count);
    chosen.forEach((kind, row) => {
      nodes.push({
        id: id++,
        col,
        row,
        kind,
        x: 60 + col * 82,
        y: 60 + row * 110 + (count === 2 ? 55 : 0),
        links: [],
        done: false,
        available: false,
      });
    });
  });

  // Link each node to the next column: every node gets at least one link
  // forward, and every next-column node gets at least one link back.
  for (let col = 0; col < columns.length - 1; col++) {
    const from = nodes.filter((n) => n.col === col);
    const to = nodes.filter((n) => n.col === col + 1);
    for (const f of from) {
      const t = pick(rng, to);
      if (!f.links.includes(t.id)) f.links.push(t.id);
      if (rng() < 0.35 && to.length > 1) {
        const t2 = pick(rng, to.filter((n) => n.id !== t.id));
        if (t2 && !f.links.includes(t2.id)) f.links.push(t2.id);
      }
    }
    for (const t of to) {
      const hasLink = from.some((f) => f.links.includes(t.id));
      if (!hasLink) {
        const f = pick(rng, from);
        if (!f.links.includes(t.id)) f.links.push(t.id);
      }
    }
  }

  return { nodes, columns: columns.length };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

export function startNodes(map) {
  return map.nodes.filter((n) => n.col === 0);
}

// After clearing a node, the linked nodes become available.
export function markAvailable(map, nodeId) {
  const node = nodeById(map, nodeId);
  if (!node) return;
  node.done = true;
  for (const linkId of node.links) {
    const next = nodeById(map, linkId);
    if (next) next.available = true;
  }
}

export function isRunComplete(map) {
  const boss = map.nodes.find((n) => n.kind === 'boss');
  return !!boss && boss.done;
}
