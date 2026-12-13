// Sparkfall — all artwork is inline SVG drawn in code: no image files,
// no network, every creature an original shape in the ember palette.
// `enemyArt(art, size)` returns an SVG string for an enemy id.

function svgOpen(size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">`;
}

function flame(cx, cy, s, color) {
  // A simple teardrop flame.
  return `<path d="M ${cx} ${cy - 16 * s} C ${cx + 10 * s} ${cy - 2 * s} ${cx + 9 * s} ${cy + 8 * s} ${cx} ${cy + 10 * s} C ${cx - 9 * s} ${cy + 8 * s} ${cx - 10 * s} ${cy - 2 * s} ${cx} ${cy - 16 * s} Z" fill="${color}"/>`;
}

function eyes(cx, cy, gap, r, color = '#ffe9a8') {
  return `<circle cx="${cx - gap}" cy="${cy}" r="${r}" fill="${color}"/><circle cx="${cx + gap}" cy="${cy}" r="${r}" fill="${color}"/><circle cx="${cx - gap}" cy="${cy}" r="${r / 2.2}" fill="#1a0d08"/><circle cx="${cx + gap}" cy="${cy}" r="${r / 2.2}" fill="#1a0d08"/>`;
}

const ART = {
  mite: (s) => `${svgOpen(s)}
    <ellipse cx="50" cy="62" rx="26" ry="20" fill="#7a4a2b"/>
    <ellipse cx="50" cy="58" rx="20" ry="14" fill="#9c6238"/>
    <circle cx="50" cy="38" r="14" fill="#7a4a2b"/>
    ${eyes(50, 38, 6, 3.4)}
    <path d="M30 50 L14 40 M30 58 L12 58 M30 66 L14 76 M70 50 L86 40 M70 58 L88 58 M70 66 L86 76" stroke="#5c3620" stroke-width="3" stroke-linecap="round"/>
    ${flame(50, 26, 0.5, '#ff9d2e')}
  </svg>`,

  rat: (s) => `${svgOpen(s)}
    <path d="M28 78 Q20 40 50 34 Q80 40 72 78 Q60 88 50 88 Q40 88 28 78 Z" fill="#8a7a6a"/>
    <circle cx="38" cy="30" r="9" fill="#8a7a6a"/><circle cx="62" cy="30" r="9" fill="#8a7a6a"/>
    <circle cx="38" cy="30" r="4.5" fill="#e8a0a0"/><circle cx="62" cy="30" r="4.5" fill="#e8a0a0"/>
    <ellipse cx="50" cy="58" rx="18" ry="20" fill="#a08a76"/>
    ${eyes(50, 48, 7, 3.2)}
    <path d="M72 80 Q92 82 90 62" stroke="#8a7a6a" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${flame(50, 22, 0.45, '#ff9d2e')}
  </svg>`,

  wisp: (s) => `${svgOpen(s)}
    ${flame(50, 52, 1.5, '#b678ff')}
    ${flame(50, 52, 1.0, '#d9a7ff')}
    ${flame(50, 52, 0.55, '#f3e3ff')}
    ${eyes(50, 52, 7, 3.6)}
    <path d="M38 82 Q44 74 50 82 Q56 74 62 82" stroke="#b678ff" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`,

  imp: (s) => `${svgOpen(s)}
    <path d="M36 34 L28 14 L44 28 Z" fill="#c0392b"/><path d="M64 34 L72 14 L56 28 Z" fill="#c0392b"/>
    <circle cx="50" cy="48" r="20" fill="#d94f3d"/>
    <ellipse cx="50" cy="76" rx="18" ry="14" fill="#b03a2c"/>
    ${eyes(50, 46, 8, 3.6)}
    <path d="M42 60 Q50 66 58 60" stroke="#5c1a10" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${flame(50, 24, 0.5, '#ff9d2e')}
  </svg>`,

  hound: (s) => `${svgOpen(s)}
    <path d="M30 44 L22 22 L40 34 Z" fill="#5b4636"/><path d="M70 44 L78 22 L60 34 Z" fill="#5b4636"/>
    <ellipse cx="50" cy="62" rx="24" ry="20" fill="#6e5844"/>
    <circle cx="50" cy="42" r="17" fill="#6e5844"/>
    <ellipse cx="50" cy="52" rx="9" ry="7" fill="#4a382a"/>
    <circle cx="50" cy="50" r="3" fill="#1a0d08"/>
    <circle cx="40" cy="38" r="3.4" fill="#ff5a2e"/><circle cx="60" cy="38" r="3.4" fill="#ff5a2e"/>
    <circle cx="40" cy="38" r="1.5" fill="#ffe9a8"/><circle cx="60" cy="38" r="1.5" fill="#ffe9a8"/>
    ${flame(50, 22, 0.55, '#ff9d2e')}
  </svg>`,

  bat: (s) => `${svgOpen(s)}
    <path d="M48 50 Q28 22 8 34 Q22 40 26 52 Q16 50 12 58 Q28 62 44 58 Z" fill="#4a3b5e"/>
    <path d="M52 50 Q72 22 92 34 Q78 40 74 52 Q84 50 88 58 Q72 62 56 58 Z" fill="#4a3b5e"/>
    <circle cx="50" cy="52" r="14" fill="#5e4a78"/>
    <path d="M44 42 L40 30 L48 38 Z" fill="#5e4a78"/><path d="M56 42 L60 30 L52 38 Z" fill="#5e4a78"/>
    ${eyes(50, 52, 5.5, 3)}
    ${flame(50, 26, 0.45, '#ff9d2e')}
  </svg>`,

  guard: (s) => `${svgOpen(s)}
    <rect x="30" y="34" width="40" height="48" rx="6" fill="#6b7280"/>
    <rect x="30" y="34" width="40" height="10" rx="5" fill="#4b5563"/>
    <rect x="38" y="14" width="24" height="22" rx="6" fill="#7c8798"/>
    <rect x="44" y="22" width="12" height="4" rx="2" fill="#ff5a2e"/>
    <circle cx="50" cy="56" r="9" fill="#ff9d2e"/>
    <circle cx="50" cy="56" r="5" fill="#ffd166"/>
    <path d="M30 44 L18 52 M70 44 L82 52" stroke="#4b5563" stroke-width="5" stroke-linecap="round"/>
    ${flame(50, 10, 0.5, '#ff9d2e')}
  </svg>`,

  matriarch: (s) => `${svgOpen(s)}
    <path d="M30 40 L24 18 L40 30 Z" fill="#7a5a8a"/><path d="M70 40 L76 18 L60 30 Z" fill="#7a5a8a"/>
    <path d="M42 26 L50 8 L58 26 Z" fill="#9c6bb0"/>
    <ellipse cx="50" cy="64" rx="28" ry="22" fill="#8a6a9c"/>
    <circle cx="50" cy="42" r="18" fill="#8a6a9c"/>
    ${eyes(50, 42, 7.5, 3.6)}
    <path d="M40 56 Q50 62 60 56" stroke="#4a2c58" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${flame(50, 20, 0.55, '#ff9d2e')}
  </svg>`,

  furnace: (s) => `${svgOpen(s)}
    <rect x="24" y="26" width="52" height="58" rx="6" fill="#3f3a45"/>
    <rect x="18" y="18" width="64" height="12" rx="4" fill="#2c2833"/>
    <rect x="34" y="48" width="32" height="26" rx="4" fill="#1a0d08"/>
    ${flame(50, 66, 1.1, '#ff7a1a')}
    ${flame(50, 66, 0.7, '#ffc93d')}
    <circle cx="40" cy="40" r="4" fill="#ff5a2e"/><circle cx="60" cy="40" r="4" fill="#ff5a2e"/>
    <circle cx="40" cy="40" r="1.8" fill="#ffe9a8"/><circle cx="60" cy="40" r="1.8" fill="#ffe9a8"/>
    <path d="M24 84 L18 92 M76 84 L82 92" stroke="#2c2833" stroke-width="5" stroke-linecap="round"/>
  </svg>`,
};

export function enemyArt(art, size = 110) {
  const draw = ART[art] || ART.mite;
  return draw(size);
}

// Small icons for cards, statuses and buttons.
export function icon(kind, size = 18) {
  const s = size;
  const open = `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">`;
  switch (kind) {
    case 'attack':
      return `${open}<path d="M5 19 L16 8 M14 4 L20 4 L20 10 M16 8 L19 5" stroke="#ff9d2e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    case 'skill':
      return `${open}<path d="M12 3 L19 6 V11 C19 16 15.5 19.5 12 21 C8.5 19.5 5 16 5 11 V6 Z" stroke="#6ec6ff" stroke-width="2" stroke-linejoin="round"/></svg>`;
    case 'power':
      return `${open}<path d="M12 3 L14.5 8.5 L20 9 L16 13 L17.5 19 L12 16 L6.5 19 L8 13 L4 9 L9.5 8.5 Z" stroke="#ffd166" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    case 'energy':
      return `${open}<path d="M13 2 L5 13 H11 L10 22 L19 10 H13 Z" fill="#ffd166"/></svg>`;
    case 'hp':
      return `${open}<path d="M12 21 C6 16 3 12.5 3 9 C3 6 5.5 4 8 4 C10 4 11.5 5 12 6.5 C12.5 5 14 4 16 4 C18.5 4 21 6 21 9 C21 12.5 18 16 12 21 Z" fill="#ff5a6e"/></svg>`;
    case 'gold':
      return `${open}<circle cx="12" cy="12" r="9" fill="#ffd166"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#b8860b" stroke-width="1.6"/><path d="M12 8.5 V15.5 M9.5 10 H14.5" stroke="#b8860b" stroke-width="1.4" stroke-linecap="round"/></svg>`;
    case 'burn':
      return `${open}<path d="M12 3 C15 8 18 10.5 18 14 A6 6 0 1 1 6 14 C6 10.5 9 8 12 3 Z" fill="#ff7a1a"/></svg>`;
    case 'block':
      return `${open}<path d="M12 3 L19 6 V11 C19 16 15.5 19.5 12 21 C8.5 19.5 5 16 5 11 V6 Z" fill="#6ec6ff"/></svg>`;
    default:
      return `${open}<circle cx="12" cy="12" r="8" stroke="#ccc" stroke-width="2"/></svg>`;
  }
}
