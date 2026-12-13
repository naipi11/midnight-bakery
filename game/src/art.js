// All artwork is drawn here as inline SVG — spirits, recipe illustrations,
// intent badges and market-stall icons. No images, no emoji, no network.

const esc = s => String(s);

// ---- little UI icons (24×24) ----------------------------------------------
const ICONS = {
  sword: '<path d="M4 20 L15.5 8.5 M13 4 l7 7 -3.2 1.2 L12 7.4 Z" fill="currentColor"/><path d="M3 17 l4 4 M6.5 13.5 l4 4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  shield: '<path d="M12 2.5 L20 5.5 V12 c0 5-3.4 8.2-8 9.5 C7.4 20.2 4 17 4 12 V5.5 Z" fill="currentColor"/><path d="M12 5.2 L17.2 7.2 V12 c0 3.6-2.2 6-5.2 7.1 C8.9 18 6.8 15.6 6.8 12 V7.2 Z" fill="rgba(255,255,255,.28)"/>',
  buff: '<path d="M12 3 l2.2 5.6 L20 10 l-5.8 1.4 L12 17 l-2.2-5.6 L4 10 l5.8-1.4 Z" fill="currentColor"/><circle cx="19" cy="18" r="1.8" fill="currentColor"/><circle cx="5" cy="19" r="1.4" fill="currentColor"/>',
  debuff: '<path d="M12 3 c3.4 4.4 6 7.6 6 11 a6 6 0 1 1 -12 0 c0-3.4 2.6-6.6 6-11Z" fill="currentColor"/><circle cx="9.6" cy="14.4" r="1.5" fill="rgba(255,255,255,.45)"/>',
  flame: '<path d="M12 2.5 c1 4.2 5.5 6.4 5.5 11 a5.5 5.5 0 1 1 -11 0 c0-2.2 1-3.9 2.2-5.6.4 1.2 1.1 2 2 2.5C10.3 7.6 10.9 4.8 12 2.5Z" fill="currentColor"/>',
  heart: '<path d="M12 20.5 C6 16.2 3.4 13 3.4 9.4 A4.6 4.6 0 0 1 12 6.6 a4.6 4.6 0 0 1 8.6 2.8 c0 3.6-2.6 6.8-8.6 11.1Z" fill="currentColor"/>',
  crumb: '<circle cx="12" cy="12" r="8.6" fill="currentColor"/><circle cx="9" cy="9.4" r="1.5" fill="rgba(90,50,10,.5)"/><circle cx="14.6" cy="13.8" r="1.3" fill="rgba(90,50,10,.5)"/><circle cx="11" cy="15.4" r="1" fill="rgba(90,50,10,.5)"/>',
  book: '<path d="M5 3.5 h13 a1.5 1.5 0 0 1 1.5 1.5 v15 H6.5 A1.5 1.5 0 0 1 5 18.5 Z" fill="currentColor"/><path d="M5 18.5 A1.5 1.5 0 0 1 6.5 17 h13" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.6"/><path d="M9 8 h7 M9 11.4 h5" stroke="rgba(255,255,255,.65)" stroke-width="1.8" stroke-linecap="round"/>',
  bin: '<path d="M5 7 h14 l-1.6 13 a2 2 0 0 1 -2 1.8 H8.6 a2 2 0 0 1 -2-1.8 Z" fill="currentColor"/><path d="M3.6 7 h16.8 M9.4 7 V4.6 a1.6 1.6 0 0 1 1.6-1.6 h2 a1.6 1.6 0 0 1 1.6 1.6 V7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  moon: '<path d="M20 14.5 A8.6 8.6 0 1 1 9.5 4 a7 7 0 0 0 10.5 10.5Z" fill="currentColor"/>',
  sun: '<circle cx="12" cy="12" r="4.6" fill="currentColor"/><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.4 5.4l2.1 2.1M16.5 16.5l2.1 2.1M18.6 5.4l-2.1 2.1M7.5 16.5l-2.1 2.1"/></g>',
  shop: '<path d="M4 9.5 L5.6 4 h12.8 L20 9.5 a3.1 3.1 0 0 1 -6.2 0 a3.1 3.1 0 0 1 -6.2 0 a3.1 3.1 0 0 1 -6.2 0Z" fill="currentColor"/><path d="M5.6 13.4 V20 h12.8 v-6.6 a4.6 4.6 0 0 1 -12.8 0Z" fill="currentColor" opacity=".72"/>',
  rest: '<path d="M3 19 a9 9 0 0 1 18 0Z" fill="currentColor"/><path d="M12 5.5 c.7 2.6 3.4 3.9 3.4 6.7 a3.4 3.4 0 1 1 -6.8 0 c0-1.4.6-2.4 1.3-3.4.3.7.7 1.2 1.2 1.5-.2-1.6.1-3.4.9-4.8Z" fill="rgba(255,255,255,.55)"/>',
  event: '<path d="M9.5 15.5 a4.8 4.8 0 1 1 5 0 c-.9.7-1.5 1.3-1.5 2.5 h-2 c0-1.2-.6-1.8-1.5-2.5Z" fill="currentColor"/><rect x="10" y="19.4" width="4" height="2.2" rx="1" fill="currentColor"/>',
  elite: '<path d="M4 18.5 L2.8 7 l6 4.4 L12 4.6 l3.2 6.8 6-4.4 L20 18.5 Z" fill="currentColor"/><rect x="4" y="19.6" width="16" height="2" rx="1" fill="currentColor"/>',
  boss: '<path d="M3.5 17.5 a8.5 8.5 0 0 1 17 0Z" fill="currentColor"/><circle cx="12" cy="7.2" r="1.9" fill="currentColor"/><rect x="2.4" y="18.6" width="19.2" height="2.2" rx="1.1" fill="currentColor"/>',
  battle: '<path d="M5 3.5 v17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5 4.5 h12.5 l-3.4 4 3.4 4 H5Z" fill="currentColor"/>',
  sound: '<path d="M4 9.5 v5 h3.6 L13 19 V5 L7.6 9.5Z" fill="currentColor"/><path d="M16 8.8 a4.6 4.6 0 0 1 0 6.4 M18.4 6.2 a8.4 8.4 0 0 1 0 11.6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  mute: '<path d="M4 9.5 v5 h3.6 L13 19 V5 L7.6 9.5Z" fill="currentColor"/><path d="M16.4 9.6 l5 5 M21.4 9.6 l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  sugar: '<path d="M12 2.8 l1.9 4.9 5.3.4 -4 3.4 1.3 5.1 -4.5-2.8 -4.5 2.8 1.3-5.1 -4-3.4 5.3-.4Z" fill="currentColor"/>',
  sour: '<circle cx="11" cy="13" r="7.6" fill="currentColor"/><path d="M13.5 6.2 C14.8 3.8 17.4 3 19.6 3.6 c-.2 2.4-1.8 4.3-4.2 4.7Z" fill="currentColor" opacity=".75"/><circle cx="8.6" cy="11" r="1.6" fill="rgba(255,255,255,.4)"/>',
  caram: '<path d="M5 8 h14 v4.5 c0 3.6-2.8 5-4.6 3.2-1.6-1.6-3.2-.8-4.4.8C8.4 18.7 5 17.6 5 14Z" fill="currentColor"/>',
  jammed: '<rect x="5" y="9" width="14" height="10" rx="2.4" fill="currentColor"/><path d="M8.4 9 V6.8 a3.6 3.6 0 0 1 7.2 0 V9" stroke="currentColor" stroke-width="2.4" fill="none"/>',
};
export function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.buff}</svg>`;
}

// ---- recipe-card illustrations (120×84) ------------------------------------
// Each motif is a little still life on the card's painted backdrop.
const M = {
  pin: '<rect x="18" y="34" width="84" height="17" rx="8.5" fill="#d9a05f"/><rect x="18" y="34" width="84" height="6" rx="3" fill="#edc48c"/><rect x="6" y="39" width="14" height="7" rx="3.5" fill="#9c6633"/><rect x="100" y="39" width="14" height="7" rx="3.5" fill="#9c6633"/><ellipse cx="60" cy="64" rx="34" ry="5" fill="rgba(70,35,10,.25)"/>',
  apron: '<path d="M46 14 h28 l4 18 8 34 a4 4 0 0 1 -4 5 H38 a4 4 0 0 1 -4-5 l8-34Z" fill="#7fa8c9"/><path d="M46 14 a14 9 0 0 0 28 0" fill="none" stroke="#5b84a8" stroke-width="4"/><rect x="48" y="48" width="24" height="15" rx="3" fill="#a9c8e2"/><path d="M34 40 h52" stroke="#f2d492" stroke-width="4" stroke-linecap="round"/>',
  milk: '<path d="M42 24 h34 l-3 44 a5 5 0 0 1 -5 4.6 H50 a5 5 0 0 1 -5-4.6Z" fill="#fdf6e9"/><path d="M43.6 33 h30.8 l-1.8 26 H45.4Z" fill="#fffdf6"/><path d="M76 32 a11 11 0 1 1 -1 21" fill="none" stroke="#e8dcc4" stroke-width="5"/><path d="M52 14 c-2-4 2-5 0-9 M64 14 c-2-4 2-5 0-9" stroke="#cfd8ea" stroke-width="3" fill="none" stroke-linecap="round"/>',
  flour: '<path d="M38 30 q22-14 44 0 l4 38 a5 5 0 0 1 -5 5.6 H39 a5 5 0 0 1 -5-5.6Z" fill="#e9dcc3"/><path d="M38 30 q22-14 44 0 l1.4 12 H36.6Z" fill="#fbf4e2"/><circle cx="60" cy="52" r="9" fill="#c96f4a"/><path d="M60 45 v14 M53.5 48.5 l13 7 M66.5 48.5 l-13 7" stroke="#f7e3c8" stroke-width="2.4" stroke-linecap="round"/><circle cx="30" cy="24" r="3" fill="#fff" opacity=".8"/><circle cx="92" cy="20" r="2.4" fill="#fff" opacity=".7"/>',
  baguette: '<g transform="rotate(-16 60 44)"><rect x="14" y="32" width="92" height="22" rx="11" fill="#d99a4e"/><rect x="14" y="32" width="92" height="8" rx="4" fill="#efbc77"/><path d="M36 36 l7 9 M56 36 l7 9 M76 36 l7 9" stroke="#b5772f" stroke-width="4" stroke-linecap="round"/></g>',
  whisk: '<path d="M60 8 v16" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><g fill="none" stroke="#b9c4d6" stroke-width="3.4"><path d="M60 24 C42 34 40 58 60 74 C80 58 78 34 60 24Z"/><path d="M60 24 C50 36 49 58 60 74 C71 58 70 36 60 24Z"/><path d="M60 24 v50"/></g>',
  jam: '<rect x="40" y="26" width="40" height="46" rx="7" fill="#c2456e"/><rect x="40" y="26" width="40" height="14" rx="7" fill="#e06a8f"/><rect x="36" y="15" width="48" height="12" rx="4" fill="#f2d492"/><path d="M48 44 q4 10-2 14 M72 44 q-4 10 2 14" stroke="#a63d63" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="60" cy="55" r="6" fill="#f7c9d8"/>',
  pepper: '<path d="M48 20 h24 l3 12 H45Z" fill="#6e4f2a"/><path d="M45 32 h30 l-4 34 a6 6 0 0 1 -6 5.4 h-10 a6 6 0 0 1 -6-5.4Z" fill="#a9743f"/><circle cx="55" cy="48" r="3" fill="#3c2a18"/><circle cx="66" cy="56" r="2.6" fill="#3c2a18"/><circle cx="58" cy="63" r="2.2" fill="#3c2a18"/><path d="M88 30 l3 7 M96 42 l-6 3 M84 50 l7 2" stroke="#e8b04b" stroke-width="3.4" stroke-linecap="round"/>',
  skillet: '<circle cx="50" cy="44" r="28" fill="#3d3a4a"/><circle cx="50" cy="44" r="21" fill="#57536b"/><rect x="74" y="39" width="36" height="9" rx="4.5" fill="#2c2a38"/><circle cx="44" cy="40" r="8" fill="#f7e8c9"/><circle cx="44" cy="40" r="3.6" fill="#e8a13c"/><circle cx="58" cy="52" r="6" fill="#f7e8c9"/><circle cx="58" cy="52" r="2.8" fill="#e8a13c"/>',
  dough: '<ellipse cx="60" cy="56" rx="36" ry="17" fill="#f2ddba"/><ellipse cx="60" cy="48" rx="30" ry="15" fill="#f9ecd2"/><path d="M42 44 q18-8 36 0" stroke="#e0c491" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="74" rx="40" ry="4.6" fill="rgba(70,35,10,.22)"/>',
  sugar: '<path d="M34 62 a26 20 0 0 1 52 0Z" fill="#fff7fa"/><path d="M42 54 a18 13 0 0 1 30-6" fill="none" stroke="#f3c6da" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="66" rx="38" ry="6" fill="#d9b8cc"/><path d="M30 30 l2.4 6 6 2.4 -6 2.4 L30 47 l-2.4-6.2 -6-2.4 6-2.4Z M92 22 l1.8 4.6 4.6 1.8 -4.6 1.8 L92 35 l-1.8-4.8 -4.6-1.8 4.6-1.8Z" fill="#f7d774"/>',
  flame: '<path d="M60 8 c3 14 18 20 18 36 a18 18 0 1 1 -36 0 c0-7.4 3.4-13 7.4-18.6 1.4 4 3.6 6.6 6.6 8.2C54.6 25 56.4 15.8 60 8Z" fill="#e8732c"/><path d="M60 34 c1.8 7.6 9.4 10.6 9.4 18.6 a9.4 9.4 0 1 1 -18.8 0 c0-4 1.8-7 3.8-10 .8 2.2 2 3.6 3.6 4.4C57.4 42.4 58.2 37.6 60 34Z" fill="#f7c948"/>',
  spoon: '<ellipse cx="46" cy="30" rx="15" ry="19" transform="rotate(-24 46 30)" fill="#c98d4e"/><ellipse cx="46" cy="30" rx="9" ry="13" transform="rotate(-24 46 30)" fill="#e2ac6d"/><path d="M56 44 L92 72" stroke="#9c6633" stroke-width="8" stroke-linecap="round"/>',
  mitts: '<path d="M40 22 a15 15 0 0 1 30 0 v20 a13 13 0 0 1 10 12.6 c0 5-4 8.4-9 8.4 H42 a9 9 0 0 1 -9-9 V34 a12 12 0 0 1 7-12Z" fill="#c9603f" transform="translate(4 2)"/><path d="M37 62 h42 v10 H37Z" fill="#f2d492"/><path d="M46 34 q8 6 16 0 M46 46 q8 6 16 0" stroke="#e89a7c" stroke-width="3.6" fill="none" stroke-linecap="round"/>',
  counter: '<rect x="16" y="46" width="88" height="9" rx="3" fill="#9c6633"/><rect x="22" y="55" width="8" height="20" fill="#7d4f27"/><rect x="90" y="55" width="8" height="20" fill="#7d4f27"/><rect x="30" y="24" width="17" height="22" rx="3" fill="#bcd8d2"/><rect x="52" y="18" width="17" height="28" rx="3" fill="#e8a2b8"/><rect x="74" y="28" width="17" height="18" rx="3" fill="#f2d492"/><rect x="30" y="24" width="17" height="6" fill="#8fb8ae"/><rect x="52" y="18" width="17" height="6" fill="#c96f92"/><rect x="74" y="28" width="17" height="6" fill="#d9b35f"/>',
  croissant: '<path d="M22 56 C16 36 34 20 60 20 C86 20 104 36 98 56 C92 70 76 62 74 50 C72 40 48 40 46 50 C44 62 28 70 22 56Z" fill="#d99a4e"/><path d="M40 30 C36 42 38 52 44 58 M80 30 C84 42 82 52 76 58 M60 24 v22" stroke="#b5772f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 38 C40 28 80 28 90 38" stroke="#efbc77" stroke-width="5" fill="none" stroke-linecap="round"/>',
  berry: '<circle cx="46" cy="50" r="17" fill="#5b4b9e"/><circle cx="72" cy="44" r="19" fill="#6f5bb5"/><circle cx="60" cy="64" r="15" fill="#4c3f8a"/><circle cx="66" cy="37" r="5" fill="#a99ae0"/><circle cx="41" cy="44" r="4" fill="#8d7cc9"/><path d="M72 25 C76 15 86 12 94 15 c-1 8-7 13-15 13Z" fill="#5d9e6e"/>',
  caramel: '<path d="M28 26 h64 v16 c0 12-9 15-15 9-5.4-5.4-10-2.4-14 2.6-5 6.2-14 4.6-17-2.4-2.6-6-8-7-12-3.4C29.4 52.4 28 48 28 42Z" fill="#c97b2d"/><path d="M28 26 h64 v8 H28Z" fill="#e8a13c"/><ellipse cx="60" cy="70" rx="36" ry="5" fill="rgba(70,35,10,.22)"/>',
  loaf: '<path d="M24 62 V40 a36 20 0 0 1 72 0 v22Z" fill="#c98d4e"/><path d="M24 44 a36 20 0 0 1 72 0 l-2 8 H26Z" fill="#e2ac6d"/><path d="M42 36 l8 8 M60 33 l8 8 M78 36 l8 8" stroke="#9c6633" stroke-width="4.4" stroke-linecap="round"/><rect x="18" y="62" width="84" height="7" rx="3.5" fill="#8a5a33"/>',
  bowls: '<path d="M18 44 h38 a19 15 0 0 1 -38 0Z" fill="#7fa8c9"/><ellipse cx="37" cy="44" rx="19" ry="4.6" fill="#fdf6e9"/><path d="M64 52 h38 a19 15 0 0 1 -38 0Z" fill="#c9603f"/><ellipse cx="83" cy="52" rx="19" ry="4.6" fill="#f7c948"/><path d="M42 20 h34 a17 13 0 0 1 -34 0Z" fill="#5d9e6e"/><ellipse cx="59" cy="20" rx="17" ry="4" fill="#e8a2b8"/>',
  glaze: '<path d="M30 58 a30 22 0 0 1 60 0Z" fill="#e8a13c"/><path d="M30 58 a30 22 0 0 1 60 0 l-6 4 c-4-6-10-3-13 2-3.4 5.6-9 5-12 0-2.8-4.6-8-6-12-2-3.6 3.6-9 4-13 0Z" fill="#f7c948"/><ellipse cx="60" cy="66" rx="40" ry="6" fill="#d9c9ae"/><circle cx="48" cy="44" r="3.4" fill="#fff3d6"/>',
  jar: '<rect x="40" y="24" width="40" height="48" rx="8" fill="#e9dcc3"/><path d="M40 40 h40 v24 a8 8 0 0 1 -8 8 H48 a8 8 0 0 1 -8-8Z" fill="#d9c9a3"/><rect x="36" y="14" width="48" height="12" rx="4" fill="#8a5a33"/><circle cx="52" cy="54" r="4" fill="#fbf4e2"/><circle cx="68" cy="60" r="3" fill="#fbf4e2"/><circle cx="63" cy="47" r="2.4" fill="#fbf4e2"/>',
  honeycomb: '<g fill="#e8a13c" stroke="#c97b2d" stroke-width="2.6"><path d="M60 14 l15 8.6 v17.2 L60 48.4 45 39.8 V22.6Z"/><path d="M32 32 l15 8.6 v17.2 L32 66.4 17 57.8 V40.6Z"/><path d="M88 32 l15 8.6 v17.2 L88 66.4 73 57.8 V40.6Z"/><path d="M60 50 l15 8.6 v17.2 L60 84.4 45 75.8 V58.6Z" transform="translate(0 -8)"/></g><path d="M60 24 c2 6 8 8.6 8 14 a8 8 0 1 1 -16 0 c0-5.4 6-8 8-14Z" fill="#f7c948"/>',
  cinnamon: '<g transform="rotate(-18 48 44)"><rect x="38" y="16" width="17" height="56" rx="8" fill="#9c5a2e"/><path d="M46 20 v48" stroke="#7d4520" stroke-width="4" stroke-linecap="round"/></g><g transform="rotate(14 74 44)"><rect x="66" y="14" width="17" height="56" rx="8" fill="#b06a35"/><path d="M74 18 v48" stroke="#8a5024" stroke-width="4" stroke-linecap="round"/></g><path d="M26 24 l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2Z M98 52 l1.8 4.4 4.4 1.8 -4.4 1.8 L98 64.4 96.2 60 91.8 58.2 96.2 56.4Z" fill="#e8b04b"/>',
  lamp: '<path d="M44 70 h32 l-4-34 H48Z" fill="#c97b2d"/><path d="M60 10 c2.4 9.6 12 13.4 12 24 a12 12 0 1 1 -24 0 c0-5 2.4-8.8 5-12.6 1 2.8 2.6 4.6 4.6 5.6C56.4 21 57.6 15 60 10Z" fill="#f7c948"/><rect x="38" y="70" width="44" height="6" rx="3" fill="#8a5a33"/>',
  cake: '<rect x="26" y="56" width="68" height="16" rx="3" fill="#e8a2b8"/><rect x="34" y="40" width="52" height="16" rx="3" fill="#f7c9d8"/><rect x="43" y="25" width="34" height="15" rx="3" fill="#fdf0f4"/><path d="M26 56 q8 8 14 0 q7 8 14 0 q7 8 13 0 q7 8 14 0 q6 7 13 0" fill="none" stroke="#c2456e" stroke-width="4"/><circle cx="60" cy="17" r="6" fill="#c2456e"/><path d="M60 11 C63 6 68 5 71 7 c-1 4-4.6 6.4-9 6Z" fill="#5d9e6e"/><rect x="18" y="72" width="84" height="5" rx="2.5" fill="#d9c9ae"/>',
  feast: '<path d="M22 58 a38 30 0 0 1 76 0Z" fill="#cfd8ea"/><path d="M30 50 a30 22 0 0 1 34-20" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/><circle cx="60" cy="24" r="6" fill="#e8b04b"/><rect x="14" y="58" width="92" height="7" rx="3.5" fill="#9aa7c4"/><path d="M34 14 c-2-4 2-5 0-9 M86 14 c-2-4 2-5 0-9" stroke="#cfd8ea" stroke-width="3" fill="none" stroke-linecap="round"/>',
  souffle: '<path d="M38 38 h44 l-4 34 a5 5 0 0 1 -5 4.4 H47 a5 5 0 0 1 -5-4.4Z" fill="#7fa8c9"/><path d="M40 38 a20 16 0 0 1 40 0Z" fill="#f2ddba"/><path d="M48 30 a13 10 0 0 1 20-4" fill="none" stroke="#fbf4e2" stroke-width="4.4" stroke-linecap="round"/><path d="M44 52 h32 M45.4 62 h29.2" stroke="#5b84a8" stroke-width="3.6" stroke-linecap="round"/><circle cx="86" cy="18" r="9" fill="#f7d774"/>',
  comet: '<circle cx="78" cy="34" r="17" fill="#f7c948"/><circle cx="72" cy="28" r="5" fill="#ffe9a8"/><path d="M64 44 L18 72 M70 50 L34 74 M58 38 L16 52" stroke="#e8732c" stroke-width="6" stroke-linecap="round" opacity=".85"/><path d="M30 16 l1.8 4.6 4.6 1.8 -4.6 1.8 L30 28.8 28.2 24.2 23.6 22.4 28.2 20.6Z" fill="#fff3d6"/>',
  clock: '<circle cx="60" cy="44" r="30" fill="#fdf6e9"/><circle cx="60" cy="44" r="30" fill="none" stroke="#c2456e" stroke-width="6"/><path d="M60 44 V28 M60 44 l11 7" stroke="#6e4f2a" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="44" r="4" fill="#c2456e"/><path d="M60 18 v5 M60 65 v5 M34 44 h5 M81 44 h5" stroke="#d9a0b4" stroke-width="3.6" stroke-linecap="round"/>',
  oven: '<rect x="28" y="14" width="64" height="60" rx="8" fill="#4a3b5c"/><rect x="38" y="32" width="44" height="32" rx="6" fill="#2c2138"/><path d="M60 40 c1.8 7 9 9.8 9 16.4 a9 9 0 1 1 -18 0 c0-3.8 1.8-6.8 3.8-9.6.8 2 2 3.4 3.4 4.2C57.4 47.4 58.2 43.2 60 40Z" fill="#f2994a"/><circle cx="42" cy="23" r="3.4" fill="#e8b04b"/><circle cx="60" cy="23" r="3.4" fill="#e8b04b"/><circle cx="78" cy="23" r="3.4" fill="#e8b04b"/>',
  cloche: '<path d="M24 60 a36 28 0 0 1 72 0Z" fill="#e8b04b"/><path d="M32 52 a28 20 0 0 1 30-18" fill="none" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="28" r="5.6" fill="#c97b2d"/><rect x="16" y="60" width="88" height="7" rx="3.5" fill="#9c6633"/><path d="M60 12 v6" stroke="#c97b2d" stroke-width="4" stroke-linecap="round"/>',
  tart: '<path d="M24 52 a36 24 0 0 0 72 0Z" fill="#d99a4e"/><ellipse cx="60" cy="52" rx="36" ry="10" fill="#e2ac6d"/><circle cx="44" cy="46" r="9" fill="#5b4b9e"/><circle cx="62" cy="40" r="10" fill="#6f5bb5"/><circle cx="78" cy="47" r="8.4" fill="#4c3f8a"/><circle cx="59" cy="36" r="3.4" fill="#a99ae0"/><path d="M62 30 C66 21 75 18 82 21 c-1 7-6 11-13 11Z" fill="#5d9e6e"/>',
  avalanche: '<path d="M14 72 L44 26 L60 48 L76 20 L106 72Z" fill="#e9dcc3"/><path d="M44 26 L52 38 L44 44 L36 38Z M76 20 L84 32 L76 38 L68 32Z" fill="#fffdf6"/><circle cx="34" cy="62" r="5" fill="#c98d4e"/><circle cx="86" cy="64" r="6" fill="#c98d4e"/><circle cx="62" cy="68" r="4.4" fill="#d9a05f"/>',
  brioche: '<ellipse cx="60" cy="58" rx="34" ry="17" fill="#d99a4e"/><circle cx="60" cy="38" r="17" fill="#e2ac6d"/><circle cx="60" cy="24" r="10" fill="#efbc77"/><path d="M38 52 q22 10 44 0" stroke="#b5772f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M96 16 a11 11 0 1 0 6 19 a13 13 0 0 1 -6-19Z" fill="#f7d774"/>',
  kettle: '<path d="M38 38 a22 20 0 0 1 44 0 l3 26 a6 6 0 0 1 -6 6.8 H41 a6 6 0 0 1 -6-6.8Z" fill="#b87333"/><path d="M82 44 L102 32 l4 8 -20 12Z" fill="#9c5f28"/><path d="M44 30 a18 14 0 0 1 32 0" fill="none" stroke="#7d4a1e" stroke-width="5"/><rect x="52" y="12" width="16" height="8" rx="3" fill="#7d4a1e"/><path d="M98 24 c-2-4 2-5 0-9" stroke="#cfd8ea" stroke-width="3" fill="none" stroke-linecap="round"/>',
  ribbon: '<path d="M60 40 C40 18 20 24 24 40 C27 53 46 54 60 44 C74 54 93 53 96 40 C100 24 80 18 60 40Z" fill="#c2456e"/><circle cx="60" cy="42" r="8" fill="#a63d63"/><path d="M54 48 L44 74 l10-5 6 7Z M66 48 L76 74 l-10-5 -6 7Z" fill="#e06a8f"/>',
  magnet: '<path d="M38 14 v30 a22 22 0 0 0 44 0 V14 H66 v30 a6 6 0 0 1 -12 0 V14Z" fill="#c2454e"/><rect x="38" y="14" width="16" height="14" fill="#e9e2d5"/><rect x="66" y="14" width="16" height="14" fill="#e9e2d5"/><circle cx="30" cy="66" r="4" fill="#d9a05f"/><circle cx="90" cy="66" r="4" fill="#d9a05f"/><circle cx="60" cy="78" r="3.4" fill="#d9a05f"/>',
  bell: '<path d="M60 12 a26 26 0 0 1 26 26 c0 14 4 18 8 22 H26 c4-4 8-8 8-22 a26 26 0 0 1 26-26Z" fill="#e8b04b"/><circle cx="60" cy="68" r="7" fill="#c97b2d"/><circle cx="60" cy="10" r="5" fill="#c97b2d"/><path d="M44 34 a17 17 0 0 1 8-12" fill="none" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/>',
  star: '<path d="M60 10 l7.6 15.4 17 2.5 -12.3 12 2.9 16.9 L60 48.8 44.8 56.8 47.7 39.9 35.4 27.9 l17-2.5Z" fill="#c97b2d"/><circle cx="60" cy="36" r="7" fill="#8a5024"/><path d="M60 10 v14 M82 26 L68 36 M74 55 L63 42 M46 55 L57 42 M38 26 L52 36" stroke="#e8a13c" stroke-width="3.4" stroke-linecap="round"/>',
  cat: '<circle cx="60" cy="50" r="27" fill="#e8944a"/><path d="M40 34 L34 14 l18 10 M80 34 L86 14 L68 24" fill="#e8944a"/><path d="M41 30 L38 20 l10 6 M79 30 l3-10 -10 6" fill="#f7c9a8"/><circle cx="50" cy="48" r="3.4" fill="#3c2a18"/><circle cx="70" cy="48" r="3.4" fill="#3c2a18"/><path d="M57 57 q3 2.6 6 0 M60 54 v3" stroke="#3c2a18" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M30 54 H14 M32 61 L17 66 M90 54 h16 M88 61 l15 5" stroke="#f2ddba" stroke-width="2.6" stroke-linecap="round"/>',
  fountain: '<path d="M54 66 V38 h12 v28Z" fill="#9aa7c4"/><path d="M26 66 h68 a34 14 0 0 1 -68 0Z" fill="#7d8cae"/><ellipse cx="60" cy="66" rx="34" ry="7" fill="#bcd8ea"/><path d="M60 38 C46 26 34 30 30 42 M60 38 C74 26 86 30 90 42 M60 38 V20" stroke="#bcd8ea" stroke-width="4.4" fill="none" stroke-linecap="round"/><circle cx="60" cy="16" r="5" fill="#e8b04b"/>',
  lantern: '<rect x="42" y="22" width="36" height="44" rx="16" fill="#f2994a"/><path d="M50 24 v40 M60 22 v44 M70 24 v40" stroke="#d97a2b" stroke-width="3.4"/><rect x="50" y="14" width="20" height="8" rx="3" fill="#6e4f2a"/><rect x="50" y="66" width="20" height="8" rx="3" fill="#6e4f2a"/><path d="M60 74 v8" stroke="#c2456e" stroke-width="3.4" stroke-linecap="round"/><circle cx="60" cy="44" r="9" fill="#ffe9a8"/>',
};
export function cardArt(name) {
  return `<svg class="card-art-svg" viewBox="0 0 120 84" aria-hidden="true">${M[name] || M.dough}</svg>`;
}
export function relicArt(name) { return cardArt(name); }

// ---- spirits (200×215) ------------------------------------------------------
function bodyPath(kind) {
  switch (kind) {
    case 'tall': return 'M100 18 C66 18 52 52 52 96 L52 168 q12-13 24 0 q12-13 24 0 q12-13 24 0 q12-13 24 0 L148 96 C148 52 134 18 100 18Z';
    case 'drop': return 'M100 12 C78 44 48 76 48 116 a52 50 0 0 0 104 0 C152 76 122 44 100 12Z';
    case 'wide': return 'M100 34 C58 34 34 66 34 108 L34 164 q13-14 26 0 q13-14 26 0 q14-14 28 0 q13-14 26 0 q13-14 26 0 L166 108 C166 66 142 34 100 34Z';
    case 'boss': return 'M100 26 C52 26 26 64 26 112 L26 176 q14-15 28 0 q14-15 28 0 q15-15 30 0 q15-15 30 0 q14-15 28 0 q14-15 28 0 L174 112 C174 64 148 26 100 26Z';
    default: return 'M100 24 C64 24 42 56 42 100 L42 166 q12-13 24 0 q12-13 24 0 q12-13 24 0 q12-13 24 0 q11-12 20-2 L158 100 C158 56 136 24 100 24Z';
  }
}
function eyes(kind, trim) {
  if (kind === 'sleepy') return `<path d="M64 96 q10 8 20 0 M116 96 q10 8 20 0" stroke="#3a2c44" stroke-width="5.4" fill="none" stroke-linecap="round"/><circle cx="58" cy="112" r="8" fill="#f2a7b8" opacity=".65"/><circle cx="142" cy="112" r="8" fill="#f2a7b8" opacity=".65"/>`;
  if (kind === 'mischief') return `<path d="M62 88 l22 6 M138 88 l-22 6" stroke="#3a2c44" stroke-width="5" stroke-linecap="round"/><circle cx="74" cy="102" r="6.4" fill="#3a2c44"/><circle cx="126" cy="102" r="6.4" fill="#3a2c44"/><path d="M84 126 q16 12 32 0" stroke="#3a2c44" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (kind === 'hollow') return `<ellipse cx="72" cy="98" rx="11" ry="15" fill="#2c1e3e"/><ellipse cx="128" cy="98" rx="11" ry="15" fill="#2c1e3e"/><circle cx="72" cy="102" r="3.4" fill="#f7c948"/><circle cx="128" cy="102" r="3.4" fill="#f7c948"/><ellipse cx="100" cy="134" rx="13" ry="17" fill="#2c1e3e"/>`;
  return `<circle cx="74" cy="98" r="7.4" fill="#3a2c44"/><circle cx="126" cy="98" r="7.4" fill="#3a2c44"/><circle cx="76.6" cy="95" r="2.4" fill="#fff"/><circle cx="128.6" cy="95" r="2.4" fill="#fff"/><circle cx="56" cy="114" r="8" fill="#f2a7b8" opacity=".6"/><circle cx="144" cy="114" r="8" fill="#f2a7b8" opacity=".6"/><ellipse cx="100" cy="120" rx="6.4" ry="8" fill="#3a2c44" opacity=".85"/>`;
}
function accessory(acc, trim) {
  switch (acc) {
    case 'tuft': return `<path d="M100 26 C92 8 74 6 66 14 C80 14 88 22 92 30 M100 24 C104 6 120 2 130 8 C118 12 110 20 106 30" fill="${trim}"/>`;
    case 'bowtie': return `<path d="M100 140 L76 128 v24Z M100 140 L124 128 v24Z" fill="${trim}"/><circle cx="100" cy="140" r="7" fill="#3a2c44"/><path d="M58 62 q-16-20-30-16 q8 16 24 22 M142 62 q16-20 30-16 q-8 16-24 22" fill="#efe9f7" opacity=".85"/>`;
    case 'horns': return `<path d="M64 44 C48 30 46 12 56 4 C58 20 66 30 78 36Z M136 44 C152 30 154 12 144 4 C142 20 134 30 122 36Z" fill="${trim}"/>`;
    case 'spout': return `<path d="M150 84 L188 60 l8 12 -38 30Z" fill="${trim}"/><path d="M52 80 a24 24 0 0 0 2 40" fill="none" stroke="${trim}" stroke-width="9"/><circle cx="100" cy="30" r="10" fill="${trim}"/><path d="M182 44 c-3-6 3-8 0-14" stroke="#cfd8ea" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'cracks': return `<path d="M58 60 l14 12 -8 12 M142 56 l-12 14 9 10 M96 40 l6 14 -8 8" stroke="${trim}" stroke-width="4.4" fill="none" stroke-linecap="round"/><rect x="66" y="140" width="68" height="14" rx="7" fill="${trim}" opacity=".55"/>`;
    case 'wings': return `<path d="M50 84 C24 66 8 74 6 92 C20 92 30 100 36 112 C40 100 46 92 54 90Z M150 84 C176 66 192 74 194 92 C180 92 170 100 164 112 C160 100 154 92 146 90Z" fill="#ffffff" opacity=".75"/><path d="M100 30 l4 10 10 1.4 -7.4 7 1.8 10.4 L100 54 91.6 58.8 93.4 48.4 86 41.4 96 40Z" fill="#f7c948"/>`;
    case 'hood': return `<path d="M100 10 C62 10 44 44 46 84 L62 78 C62 50 76 30 100 30 C124 30 138 50 138 78 L154 84 C156 44 138 10 100 10Z" fill="${trim}"/><circle cx="100" cy="146" r="12" fill="#cfe3b8"/><path d="M100 134 C104 124 114 120 122 123 c-1 8-6.4 13-14 14Z" fill="${trim}"/>`;
    case 'lantern': return `<g><rect x="146" y="96" width="38" height="48" rx="17" fill="#f2994a"/><path d="M156 98 v44 M165 96 v48 M174 98 v44" stroke="#d97a2b" stroke-width="3.4"/><rect x="155" y="88" width="20" height="8" rx="3" fill="#6e4f2a"/><circle cx="165" cy="120" r="9" fill="#ffe9a8"/></g>`;
    case 'crown': return `<path d="M64 40 L56 8 l26 16 L100 2 l18 22 L144 8 l-8 32Z" fill="#e8b04b"/><circle cx="82" cy="30" r="4.6" fill="#c2456e"/><circle cx="100" cy="26" r="5.4" fill="#7fa8c9"/><circle cx="118" cy="30" r="4.6" fill="#c2456e"/><path d="M62 150 q38 16 76 0 l-6 20 H68Z" fill="${trim}" opacity=".8"/>`;
    case 'sack': return `<path d="M138 118 q34 4 34 34 q0 26-30 26 q-26 0-26-26 q0-28 22-34Z" fill="#a9743f"/><path d="M140 118 q10-12 24-8" stroke="#7d4f27" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="146" cy="150" r="5" fill="#d9a05f"/><circle cx="160" cy="162" r="4" fill="#d9a05f"/>`;
    case 'cloche': return `<path d="M52 44 a48 34 0 0 1 96 0Z" fill="#cfd8ea"/><path d="M64 36 a36 24 0 0 1 40-22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/><circle cx="100" cy="6" r="7" fill="#e8b04b"/><rect x="42" y="44" width="116" height="8" rx="4" fill="#9aa7c4"/>`;
    default: return '';
  }
}
// The Hollow Feast, redrawn as the game's signature monster: a giant
// three-tier caramel-lava cake whose cracked sugar shell splits open into a
// glowing oven mouth. Wide silhouette, readable at thumbnail size.
export function bossArt() {
  const drip = (x, y, w, col) => {
    let d = `M${x} ${y} h${w} v10 `;
    const n = 7;
    for (let i = n; i >= 1; i--) {
      const px = x + (w / n) * i;
      d += `q-${w / n / 2} ${12 + (i % 3) * 7} -${w / n} 0 `;
    }
    return `<path d="${d}Z" fill="${col}"/>`;
  };
  const crack = d => `<path d="${d}" fill="none" stroke="#ff7a1a" stroke-width="9" stroke-linecap="round" opacity=".38"/>
    <path d="${d}" fill="none" stroke="#ffc46b" stroke-width="3.6" stroke-linecap="round"/>`;
  const teethTop = [142, 162, 182, 202].map(x =>
    `<path d="M${x} 178 l9 24 l9-24Z" fill="#fdf0d2"/>`).join('');
  const teethBot = [150, 172, 194].map(x =>
    `<path d="M${x} 262 l9-20 l9 20Z" fill="#fdf0d2"/>`).join('');
  return `<svg class="spirit-svg boss-svg" viewBox="0 0 360 300" aria-hidden="true">
    <defs>
      <radialGradient id="bossMouth" cx=".5" cy=".78" r=".75">
        <stop offset="0" stop-color="#ffd98a"/><stop offset=".38" stop-color="#f27a1d"/>
        <stop offset=".72" stop-color="#8c2f0a"/><stop offset="1" stop-color="#2a0d05"/>
      </radialGradient>
      <linearGradient id="bossTier" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7a4222"/><stop offset="1" stop-color="#3c1c0e"/>
      </linearGradient>
    </defs>
    <ellipse cx="180" cy="284" rx="158" ry="14" fill="rgba(8,4,18,.55)"/>
    <path d="M66 196 C34 186 18 160 26 132 q22 8 34 30 q14-4 22 8Z" fill="#7a4222"/>
    <path d="M294 196 C326 186 342 160 334 132 q-22 8-34 30 q-14-4-22 8Z" fill="#5d2f1a"/>
    <g stroke="#d9dee8" stroke-width="7" stroke-linecap="round">
      <path d="M322 138 L344 74"/><path d="M330 80 l12-16 M340 84 l14-12 M320 74 l6-18"/>
    </g>
    <ellipse cx="180" cy="272" rx="164" ry="17" fill="#8a93a8"/>
    <ellipse cx="180" cy="266" rx="164" ry="16" fill="#c9d2e2"/>
    <rect x="42" y="206" width="276" height="62" rx="16" fill="url(#bossTier)"/>
    <rect x="68" y="150" width="224" height="62" rx="15" fill="url(#bossTier)"/>
    <rect x="96" y="96" width="168" height="60" rx="14" fill="url(#bossTier)"/>
    ${drip(96, 96, 168, '#f2a541')}
    ${drip(68, 150, 224, '#e8892c')}
    ${drip(42, 206, 276, '#d97a24')}
    ${crack('M112 118 l16 12 -9 13 l15 9')}
    ${crack('M248 112 l-14 14 10 11 -13 10')}
    ${crack('M84 176 l18 10 -8 14')}
    ${crack('M282 172 l-17 12 9 13')}
    ${crack('M66 232 l20 9 -9 15')}
    ${crack('M298 228 l-19 11 8 14')}
    <path d="M128 268 V196 a52 46 0 0 1 104 0 V268Z" fill="url(#bossMouth)" stroke="#2a0d05" stroke-width="5"/>
    <path d="M152 262 c6-26 20-34 28-52 c8 18 22 26 28 52Z" fill="#ffb03a" opacity=".9"/>
    <path d="M166 264 c4-16 10-22 14-32 c4 10 10 16 14 32Z" fill="#ffe9a8"/>
    ${teethTop}${teethBot}
    <path d="M112 108 l44 12 M248 108 l-44 12" stroke="#2a0d05" stroke-width="10" stroke-linecap="round"/>
    <circle cx="138" cy="134" r="14" fill="#ffd98a"/><circle cx="138" cy="134" r="6.5" fill="#5c1d05"/>
    <circle cx="222" cy="134" r="14" fill="#ffd98a"/><circle cx="222" cy="134" r="6.5" fill="#5c1d05"/>
    <path d="M180 96 C176 74 188 58 206 50" fill="none" stroke="#3f6d2a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="180" cy="82" r="21" fill="#b81f3a"/>
    <circle cx="172" cy="74" r="6.5" fill="#ff8fa8"/>
    <path d="M118 96 l-8-26 l20 12 l6-22 l12 20Z" fill="#f7e3c8"/>
    <path d="M242 96 l8-26 l-20 12 l-6-22 l-12 20Z" fill="#f7e3c8"/>
    <path d="M96 62 c-6-10 6-14 0-26 M264 62 c-6-10 6-14 0-26" fill="none" stroke="#cfd8ea" stroke-width="5" stroke-linecap="round" opacity=".75"/>
    <circle cx="58" cy="258" r="5" fill="#d9a05f"/><circle cx="306" cy="252" r="6" fill="#d9a05f"/>
    <circle cx="88" cy="276" r="4" fill="#d9a05f"/><circle cx="276" cy="278" r="4.4" fill="#d9a05f"/>
  </svg>`;
}

// ---- midnight-town buildings for the map (96×84) ----------------------------
// Each map node is a little shopfront on the Lantern Street: flour shop,
// candy shop, market stall, hearth house, crooked lantern house, and the
// clock-tower bakery where the Hollow Feast waits.
const BUILDING_WALLS = ['#5a3d63', '#4c3a5e', '#63455a', '#3f4258', '#5e4632', '#473257'];
export function buildingArt(type, variant = 0) {
  const wall = BUILDING_WALLS[Math.abs(variant) % BUILDING_WALLS.length];
  const win = (x, y, w = 13, h = 16) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ffd98a"/>
     <path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke="#8a5a33" stroke-width="2"/>`;
  const door = (x = 41) =>
    `<path d="M${x} 80 V56 a7 7 0 0 1 14 0 V80Z" fill="#2c1a10"/>
     <path d="M${x} 80 V56 a7 7 0 0 1 14 0 V80" fill="none" stroke="#e8b04b" stroke-width="2.4"/>`;
  const base = `<ellipse cx="48" cy="81" rx="42" ry="4.4" fill="rgba(10,5,20,.5)"/>`;
  switch (type) {
    case 'boss': return `<svg class="building-svg boss-building" viewBox="0 0 96 96" aria-hidden="true">${base}
      <rect x="30" y="26" width="36" height="54" rx="4" fill="#4a2d4e"/>
      <rect x="14" y="52" width="20" height="28" rx="3" fill="#3c2545"/>
      <rect x="62" y="52" width="20" height="28" rx="3" fill="#3c2545"/>
      <path d="M10 54 L24 40 L38 54Z M58 54 L72 40 L86 54Z" fill="#8c3a4a"/>
      <path d="M26 28 L48 4 L70 28Z" fill="#8c3a4a"/>
      <circle cx="48" cy="2.6" r="3" fill="#e8b04b"/>
      <circle cx="48" cy="40" r="11.5" fill="#fdf0c8" stroke="#e8b04b" stroke-width="3"/>
      <path d="M48 40 V32 M48 40 l6 4" stroke="#6e3410" stroke-width="3" stroke-linecap="round"/>
      ${win(19, 60, 10, 12)}${win(67, 60, 10, 12)}
      <path d="M39 80 V64 a9 9 0 0 1 18 0 V80Z" fill="#f2994a"/>
      <path d="M39 80 V64 a9 9 0 0 1 18 0 V80" fill="none" stroke="#ffd98a" stroke-width="2.6"/>
      <rect x="33" y="54" width="30" height="7" rx="3.5" fill="#e8b04b"/></svg>`;
    case 'elite': return `<svg class="building-svg" viewBox="0 0 96 84" aria-hidden="true">${base}
      <rect x="24" y="30" width="48" height="50" rx="4" fill="#6e3a5e"/>
      <path d="M18 32 L48 10 L78 32Z" fill="#c2456e"/>
      <path d="M36 18 L34 6 l9 6 L48 2 l5 10 9-6 -2 12Z" fill="#e8b04b"/>
      ${win(30, 40)}${win(54, 40)}${door()}
      <circle cx="36" cy="66" r="6" fill="#f2a7b8"/><circle cx="62" cy="66" r="6" fill="#a8d8ea"/>
      <path d="M30 66 h12 M56 66 h12" stroke="#fff" stroke-width="2.4"/></svg>`;
    case 'shop': return `<svg class="building-svg" viewBox="0 0 96 84" aria-hidden="true">${base}
      <rect x="20" y="34" width="56" height="46" rx="4" fill="${wall}"/>
      <path d="M14 36 L24 18 h48 L82 36 a8 8 0 0 1 -13.6 0 a8 8 0 0 1 -13.6 0 a8 8 0 0 1 -13.6 0 a8 8 0 0 1 -13.6 0 a8 8 0 0 1 -13.6 0Z" fill="#3f7d74"/>
      <path d="M27 20 l-3 15 M41 20 l-1 15 M55 20 l1 15 M69 20 l3 15" stroke="#f7ead2" stroke-width="4"/>
      ${win(27, 46, 16, 18)}${door(56)}
      <rect x="12" y="68" width="14" height="12" rx="2" fill="#8a5a33"/>
      <circle cx="16" cy="66" r="4" fill="#d99a4e"/><circle cx="23" cy="66" r="4" fill="#c2456e"/></svg>`;
    case 'rest': return `<svg class="building-svg" viewBox="0 0 96 84" aria-hidden="true">${base}
      <rect x="22" y="36" width="52" height="44" rx="4" fill="#5e4632"/>
      <rect x="60" y="14" width="11" height="22" fill="#7d6a58"/>
      <path d="M65 10 c-4-6 4-8 0-14" fill="none" stroke="#cfd8ea" stroke-width="3.4" stroke-linecap="round" opacity=".8" transform="translate(0 8)"/>
      <path d="M14 38 L48 16 L82 38Z" fill="#8c4a2a"/>
      ${win(28, 46)}${door(54)}
      <path d="M35 66 c1.6 5 6.4 6.8 6.4 11 a6.4 6.4 0 1 1 -12.8 0 c0-2.6 1.2-4.8 2.6-6.6.5 1.4 1.3 2.4 2.4 3C33.4 70.4 34 67.8 35 66Z" fill="#f2994a"/></svg>`;
    case 'event': return `<svg class="building-svg" viewBox="0 0 96 84" aria-hidden="true">${base}
      <g transform="rotate(-3 48 80)"><rect x="26" y="32" width="44" height="48" rx="4" fill="#473257"/>
      <path d="M18 34 L48 12 L78 34Z" fill="#37204e"/>
      ${win(32, 42, 12, 14)}${door(52)}</g>
      <path d="M78 22 v10" stroke="#1d0f30" stroke-width="2.6"/>
      <rect x="68" y="32" width="20" height="26" rx="9" fill="#f2994a"/>
      <circle cx="78" cy="45" r="6" fill="#ffe9a8"/>
      <path d="M78 58 v7" stroke="#c2456e" stroke-width="3" stroke-linecap="round"/></svg>`;
    default: return `<svg class="building-svg" viewBox="0 0 96 84" aria-hidden="true">${base}
      <rect x="20" y="34" width="56" height="46" rx="4" fill="${wall}"/>
      <path d="M13 36 L48 15 L83 36Z" fill="#8c3a4a"/>
      <rect x="34" y="24" width="28" height="11" rx="3" fill="#f7ead2"/>
      <path d="M40 29.5 h16" stroke="#8c4a10" stroke-width="3" stroke-linecap="round"/>
      ${win(26, 46, 17, 18)}${door(56)}
      <ellipse cx="31" cy="58" rx="6" ry="3.6" fill="#d99a4e"/><ellipse cx="40" cy="58" rx="5" ry="3.2" fill="#c98d4e"/>
      <path d="M78 44 v22" stroke="#5a3a24" stroke-width="3.4"/>
      <path d="M78 45 h13 l-3.4 4.4 L91 54 H78Z" fill="#c2454e"/></svg>`;
  }
}

export function spiritArt(look, uid) {
  const { body, skin, trim, acc, eyes: eyeKind } = look;
  if (body === 'boss') return bossArt();
  const gid = `g${esc(uid)}`;
  return `<svg class="spirit-svg" viewBox="0 0 200 215" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${skin}"/><stop offset="1" stop-color="${trim}" stop-opacity=".82"/>
    </linearGradient></defs>
    <ellipse cx="100" cy="196" rx="58" ry="10" fill="rgba(20,8,32,.4)"/>
    <path d="${bodyPath(body)}" fill="url(#${gid})" stroke="${trim}" stroke-width="3.4" stroke-opacity=".5"/>
    <ellipse cx="100" cy="146" rx="34" ry="28" fill="#ffffff" opacity=".32"/>
    ${eyes(eyeKind, trim)}
    ${accessory(acc, trim)}
  </svg>`;
}

// The baker herself, seen from behind the counter: hat, bun, warm apron.
export function bakerArt() {
  return `<svg class="baker-svg" viewBox="0 0 200 215" aria-hidden="true">
    <ellipse cx="100" cy="198" rx="56" ry="10" fill="rgba(20,8,32,.4)"/>
    <path d="M52 196 C52 148 70 128 100 128 C130 128 148 148 148 196Z" fill="#7fa8c9"/>
    <path d="M72 196 C74 162 84 146 100 146 C116 146 126 162 128 196Z" fill="#fdf6e9"/>
    <path d="M84 150 h32 l3 26 H81Z" fill="#f2d492"/>
    <circle cx="100" cy="96" r="38" fill="#f3c9a5"/>
    <path d="M62 96 a38 38 0 0 1 76 0 l-4 26 a10 10 0 0 1 -12-4 l-2-22 H80 l-2 22 a10 10 0 0 1 -12 4Z" fill="#5a3a2a"/>
    <circle cx="100" cy="52" r="15" fill="#5a3a2a"/>
    <path d="M64 62 C52 38 68 18 88 22 C92 8 108 8 112 22 C132 18 148 38 136 62 C122 52 78 52 64 62Z" fill="#fffdf6"/>
    <rect x="62" y="58" width="76" height="13" rx="6.5" fill="#f2e4c8"/>
    <circle cx="86" cy="102" r="4.6" fill="#3a2c44"/><circle cx="114" cy="102" r="4.6" fill="#3a2c44"/>
    <circle cx="74" cy="114" r="7" fill="#f2a7b8" opacity=".7"/><circle cx="126" cy="114" r="7" fill="#f2a7b8" opacity=".7"/>
    <path d="M91 116 q9 7 18 0" stroke="#3a2c44" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M138 150 L176 118" stroke="#9c6633" stroke-width="9" stroke-linecap="round"/>
    <rect x="150" y="98" width="44" height="15" rx="7.5" transform="rotate(-38 172 105)" fill="#d9a05f"/>
  </svg>`;
}
