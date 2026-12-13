// Midnight Crumb — renderer, input, particles and sound cues.
// The engine (game.js) owns every rule; this file only draws and listens.
import { createGame, FLOORS } from './game.js';
import { CARD_BY_ID, RELIC_BY_ID, cardCost, cardFx, cardName, cardText } from './data.js';
import { icon, cardArt, relicArt, spiritArt, bakerArt, buildingArt } from './art.js';
import { sfx, isMuted, toggleMute } from './audio.js';
import { seedFromUrl } from './rng.js';
import { setupShot } from './shots.js';

const G = createGame(seedFromUrl());
window.__game = G; // handy for playtests and curious bakers
const stage = document.getElementById('stage');
const screenEl = document.getElementById('screen');
const floatersEl = document.getElementById('floaters');

// ---- the bakery backdrop: shelves, jars, lanterns, a moonlit window --------
function backdropSvg() {
  const jars = [];
  const jarColors = ['#c2456e', '#e8a13c', '#7fc8a9', '#7fa8c9', '#b97ac9', '#e8732c'];
  for (let shelf = 0; shelf < 2; shelf++) {
    const y = 150 + shelf * 92;
    for (let i = 0; i < 6; i++) {
      const x = 36 + i * 52 + (shelf ? 14 : 0);
      const h = 40 + ((i * 17 + shelf * 29) % 22);
      const col = jarColors[(i + shelf * 3) % jarColors.length];
      jars.push(`<g opacity=".92"><rect x="${x}" y="${y - h}" width="34" height="${h}" rx="7" fill="${col}" opacity=".8"/>
        <rect x="${x + 3}" y="${y - h + 7}" width="9" height="${h - 16}" rx="4" fill="#fff" opacity=".28"/>
        <rect x="${x - 2}" y="${y - h - 8}" width="38" height="10" rx="4" fill="#8a5a33"/></g>`);
    }
    jars.push(`<rect x="22" y="${y + 2}" width="330" height="11" rx="4" fill="#5a3a24"/>
      <rect x="22" y="${y + 2}" width="330" height="4" rx="2" fill="#8a5f3a"/>`);
  }
  const lanterns = [150, 420, 700, 980, 1180].map((x, i) => {
    const drop = 58 + (i % 3) * 34;
    return `<g><line x1="${x}" y1="0" x2="${x}" y2="${drop}" stroke="#1d0f30" stroke-width="3"/>
      <circle cx="${x}" cy="${drop + 30}" r="46" fill="url(#glow)"/>
      <rect x="${x - 21}" y="${drop}" width="42" height="56" rx="20" fill="${i % 2 ? '#e8732c' : '#f2994a'}"/>
      <path d="M${x - 10} ${drop + 2} v52 M${x} ${drop} v56 M${x + 10} ${drop + 2} v52" stroke="#b9541e" stroke-width="3" fill="none"/>
      <rect x="${x - 12}" y="${drop - 8}" width="24" height="9" rx="3" fill="#4a2d18"/>
      <circle cx="${x}" cy="${drop + 28}" r="11" fill="#ffe9a8"/>
      <path d="M${x} ${drop + 56} v16" stroke="#c2456e" stroke-width="4" stroke-linecap="round"/></g>`;
  }).join('');
  const stars = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 173) % 1280, y = (i * 97) % 330, r = 1 + (i % 3) * 0.7;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3d6" opacity="${0.25 + (i % 5) * 0.13}"/>`;
  }).join('');
  const loaves = [0, 1, 2, 3].map(i => {
    const x = 1010 + i * 62;
    return `<g><ellipse cx="${x}" cy="352" rx="27" ry="17" fill="#c98d4e"/>
      <path d="M${x - 14} 342 l8 8 M${x} 339 l8 8" stroke="#9c6633" stroke-width="4" stroke-linecap="round"/></g>`;
  }).join('');
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2c1a44"/><stop offset=".55" stop-color="#3d2358"/><stop offset="1" stop-color="#241432"/>
      </linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#f7c948" stop-opacity=".5"/><stop offset="1" stop-color="#f7c948" stop-opacity="0"/></radialGradient>
      <radialGradient id="ovenGlow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#f2994a" stop-opacity=".55"/><stop offset="1" stop-color="#f2994a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="counter" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7d4f27"/><stop offset=".12" stop-color="#5f3a1e"/><stop offset="1" stop-color="#33200f"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#wall)"/>
    ${stars}
    <g><rect x="952" y="64" width="272" height="252" rx="130" fill="#1a2a52" stroke="#5a3a24" stroke-width="12"/>
      <circle cx="1148" cy="132" r="34" fill="#fdf0c8"/><circle cx="1134" cy="122" r="30" fill="#1a2a52" opacity=".35"/>
      <path d="M1088 64 v252 M952 190 h272" stroke="#5a3a24" stroke-width="9"/>
      <path d="M952 300 q68-34 136 0 q68-34 136 0 v16 H952Z" fill="#241432"/></g>
    ${jars.join('')}
    <rect x="986" y="368" width="262" height="11" rx="4" fill="#5a3a24"/>
    ${loaves}
    <ellipse cx="640" cy="560" rx="620" ry="240" fill="url(#ovenGlow)"/>
    <rect x="0" y="512" width="1280" height="208" fill="url(#counter)"/>
    <rect x="0" y="512" width="1280" height="7" fill="#a9743f"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${i * 256}" y1="519" x2="${i * 256 - 60}" y2="720" stroke="#2c1a0c" stroke-width="4" opacity=".6"/>`).join('')}
    ${lanterns}
    <rect width="1280" height="720" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="26" opacity=".5"/>
  </svg>`;
}
document.getElementById('backdrop').innerHTML = backdropSvg();

// ---- small helpers ----------------------------------------------------------
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
function richText(text) {
  return esc(text)
    .replace(/\b(Plating|Sugar Rush|Caramelized|Sour|Exhaust|Oven Heat)\b/g, '<b>$1</b>')
    .replace(/(\d+)/g, '<b>$1</b>');
}
function cardHtml(inst, { cls = '', attrs = '', keyHint = '' } = {}) {
  const def = CARD_BY_ID[inst.id];
  return `<div class="card ${def.type} rarity-${def.rarity} ${cls}" ${attrs} role="button" tabindex="-1"
      aria-label="${esc(cardName(inst))}: ${esc(cardText(inst))}">
    <div class="cost">${cardCost(inst)}</div>${keyHint}
    <div class="cname">${esc(cardName(inst))}</div>
    <div class="art">${cardArt(def.art)}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${richText(cardText(inst))}</div>
  </div>`;
}
function relicChips() {
  if (!G.run) return '';
  return G.run.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-chip" data-tip="${esc(r.name)} — ${esc(r.text)}">${relicArt(r.art)}</div>`;
  }).join('');
}
function topbar() {
  if (!G.run) return '';
  const r = G.run;
  return `<div id="topbar">
    <div class="brand">Midnight Crumb<small>The Night Bakery</small></div>
    <span class="pill hp">${icon('heart')} ${r.hp}/${r.maxhp}</span>
    <span class="pill crumbs">${icon('crumb')} ${r.crumbs} Crumbs</span>
    <span class="pill floor">${icon('moon')} Stall ${Math.max(1, r.floor)} / ${FLOORS}</span>
    <span class="pill"><button data-action="deck" title="View your Recipe Book (D)">${icon('book')} Recipe Book · ${r.deck.length}</button></span>
    <div id="relicbar">${relicChips()}
      <button class="icon-btn" data-action="help" title="How to play (?)">?</button>
      <button class="icon-btn" data-action="mute" title="Sound on/off (M)">${icon(isMuted() ? 'mute' : 'sound')}</button>
    </div>
  </div>`;
}
function statusChips({ block = 0, sugar = 0, sour = 0, caram = 0 }) {
  const chips = [];
  if (block > 0) chips.push(`<span class="chip plating">${icon('shield')} ${block} Plating</span>`);
  if (sugar > 0) chips.push(`<span class="chip sugar">${icon('sugar')} ${sugar} Sugar Rush</span>`);
  if (sour > 0) chips.push(`<span class="chip sour">${icon('sour')} ${sour} Sour</span>`);
  if (caram > 0) chips.push(`<span class="chip caram">${icon('caram')} ${caram} Caramelized</span>`);
  return chips.join('');
}
function intentHtml(foe) {
  const move = G.intentOf(foe);
  if (move.k === 'atk' || move.k === 'multi') {
    const d = G.intentDamage(foe);
    return `<div class="intent atk" title="Intent: attack">${icon('sword')} ${d.per}${d.hits > 1 ? ` × ${d.hits}` : ''}</div>`;
  }
  if (move.k === 'block') return `<div class="intent block" title="Intent: gain Plating">${icon('shield')} ${move.n}</div>`;
  if (move.k === 'buff') return `<div class="intent buff" title="Intent: grow stronger">${icon('buff')} Buff</div>`;
  const label = { sour: 'Sour', caram: 'Caramel', jam: 'Jam' }[move.s];
  return `<div class="intent debuff" title="Intent: ${label}">${icon('debuff')} ${label}</div>`;
}

// ---- screens ----------------------------------------------------------------
function titleScreen() {
  const best = G.best;
  return `<div class="title-screen">
    <div class="moon-badge">${icon('moon')} &nbsp;A roguelike deckbuilder, served warm&nbsp; ${icon('moon')}</div>
    <h1 class="title">Midnight <span class="accent">Crumb</span></h1>
    <p class="subtitle">You are the baker of the last lit stall in the night market. Hungry little
      spirits drift in before dawn — feed them recipes, or be eaten out of house and home.
      Nine stalls stand between you and <b>The Hollow Feast</b>.</p>
    <button class="btn big" data-action="start">Light the oven — start the night</button>
    <div class="howto">
      <span><b>Click</b> a recipe to play it</span>
      <span><span class="kbd">1</span>–<span class="kbd">9</span> select · <span class="kbd">Space</span> end turn</span>
      <span><span class="kbd">D</span> Recipe Book · <span class="kbd">M</span> mute</span>
    </div>
    <div class="title-meta">
      <span>Seed ${G.seed} (add ?seed= to replay a night)</span>
      ${best.runs ? `<span>· Nights baked: ${best.runs} · Dawns reached: ${best.wins} · Deepest stall: ${best.bestFloor}/${FLOORS}</span>` : ''}
    </div>
  </div>`;
}

// Predicted HP loss if the selected recipe is played on this spirit right
// now — same arithmetic as the engine's playCard/damageEnemy, so the preview
// (aim arc, ghost HP bar, lethal marker) never lies to the baker.
function previewDamage(inst, foe) {
  const c = G.combat, fx = cardFx(inst);
  if (!fx.dmg || foe.hp <= 0) return null;
  const hits = fx.hits || 1;
  let blockLeft = foe.block, total = 0;
  for (let h = 0; h < hits; h++) {
    let dmg = fx.dmg + c.sugar;
    if (G.run.relics.includes('star-anise') && foe.tier !== 'normal') dmg += 3;
    if (h === 0 && !c.firstAttackDone && G.run.relics.includes('wooden-spoon')) dmg += 5;
    if (c.sour > 0) dmg = Math.floor(dmg * 0.75);
    if (foe.caram > 0) dmg = Math.floor(dmg * 1.5);
    const blocked = Math.min(blockLeft, dmg);
    blockLeft -= blocked;
    total += dmg - blocked;
  }
  return {
    total, hits, lethal: total >= foe.hp,
    combo: foe.caram > 0 ? 'Caramelized ×1.5' : c.sugar > 0 ? `Sugar Rush +${c.sugar}` : '',
  };
}

function combatScreen() {
  const c = G.combat, r = G.run;
  const alive = c.foes.filter(f => f.hp > 0);
  const targeting = G.selectedCard >= 0 && !!c.hand[G.selectedCard];
  const isBossFight = c.foes.some(f => f.tier === 'boss');
  const previewFoe = targeting
    ? (alive.find(f => f.uid === G.previewUid) || alive[0]) : null;
  const preview = previewFoe ? previewDamage(c.hand[G.selectedCard], previewFoe) : null;
  const foes = c.foes.map(foe => {
    const pv = targeting ? previewDamage(c.hand[G.selectedCard], foe) : null;
    const isPreview = previewFoe && foe.uid === previewFoe.uid;
    const ghost = pv && pv.total > 0
      ? `<div class="ghost" style="left:${Math.max(0, (foe.hp - pv.total) / foe.maxhp * 100)}%; width:${Math.min(foe.hp, pv.total) / foe.maxhp * 100}%"></div>` : '';
    const badge = pv ? `<div class="preview-badge ${pv.lethal ? 'lethal' : ''} ${isPreview ? 'main' : ''}">
        −${pv.total} HP${pv.hits > 1 ? ` · ${pv.hits} hits` : ''}${pv.lethal ? ' · LETHAL' : ''}${isPreview && pv.combo ? `<small>${pv.combo}</small>` : ''}</div>` : '';
    return `
    <div class="foe ${foe.tier === 'boss' ? 'boss' : ''} ${foe.hp <= 0 ? 'dead' : ''} ${targeting && foe.hp > 0 ? 'targetable' : ''} ${isPreview ? 'preview-target' : ''}"
         data-uid="${foe.uid}" data-action="foe" title="${esc(foe.blurb)}">
      ${foe.hp > 0 ? intentHtml(foe) : ''}
      ${isPreview ? '<div class="reticle"></div>' : ''}
      ${spiritArt(foe.look, foe.uid)}
      ${badge}
      <div class="nameplate">${foe.tier !== 'normal' ? `<span class="tier">${foe.tier === 'boss' ? 'The Final Course' : 'Elite Spirit'}</span>` : ''}${esc(foe.name)}</div>
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, foe.hp / foe.maxhp * 100)}%"></div>${ghost}
        <div class="num">${Math.max(0, foe.hp)} / ${foe.maxhp}${pv && pv.total > 0 ? ` → ${Math.max(0, foe.hp - pv.total)}` : ''}</div></div>
      <div class="status-row">${statusChips(foe)}</div>
    </div>`;
  }).join('');
  // Aiming arc from the raised selected card to the previewed spirit.
  let aimArc = '';
  if (targeting && previewFoe) {
    const nCards = c.hand.length;
    const cardX = 640 + (G.selectedCard - (nCards - 1) / 2) * 102;
    const cardY = 448;
    const widths = c.foes.map(f => f.tier === 'boss' ? 436 : 196);
    const totalW = widths.reduce((a, b) => a + b, 0) + (c.foes.length - 1) * 26;
    let fx0 = 1280 - (isBossFight ? 18 : 54) - totalW;
    let foeX = 0, foeY = 0;
    c.foes.forEach((f, i) => {
      if (f.uid === previewFoe.uid) {
        foeX = fx0 + widths[i] / 2;
        foeY = f.tier === 'boss' ? 238 : 252;
      }
      fx0 += widths[i] + 26;
    });
    const midX = (cardX + foeX) / 2, midY = Math.min(cardY, foeY) - 150;
    aimArc = `<svg class="aim-arc" viewBox="0 0 1280 664" preserveAspectRatio="none" aria-hidden="true">
      <path d="M${cardX} ${cardY} Q${midX} ${midY} ${foeX} ${foeY}" fill="none"
        stroke="rgba(60,24,4,.55)" stroke-width="9" stroke-linecap="round"/>
      <path class="aim-dash" d="M${cardX} ${cardY} Q${midX} ${midY} ${foeX} ${foeY}" fill="none"
        stroke="#ffd98a" stroke-width="5" stroke-linecap="round" stroke-dasharray="13 11"/>
      <circle cx="${cardX}" cy="${cardY}" r="9" fill="#ffd98a" stroke="#6e3410" stroke-width="3"/>
      <circle cx="${foeX}" cy="${foeY}" r="17" fill="none" stroke="#ff5a4e" stroke-width="5"/>
      <circle cx="${foeX}" cy="${foeY}" r="4.5" fill="#ff5a4e"/>
    </svg>`;
  }
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4.6;
    const lift = Math.abs(i - mid) * Math.abs(i - mid) * 2.6;
    const playable = G.canPlay(i);
    return cardHtml(inst, {
      cls: `${playable ? '' : 'unplayable'} ${G.selectedCard === i ? 'selected' : ''}`,
      attrs: `data-action="card" data-idx="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px); z-index:${5 + i}"`,
      keyHint: `<span class="kbd keyhint">${i + 1}</span>`,
    });
  }).join('');
  const powers = c.powers.map(p => {
    const names = { starter: 'Sourdough Starter', 'starter+': 'Sourdough Starter+', aura: 'Cinnamon Aura', 'aura+': 'Cinnamon Aura+', lamp: 'Butter Lamp', 'lamp+': 'Butter Lamp+', clock: 'The Jam Clock', oven: 'Eternal Oven' };
    return `<span class="chip sugar">${icon('buff')} ${names[p] || p}</span>`;
  }).join('');
  const pips = Array.from({ length: Math.max(3, c.heat) }, (_, i) =>
    `<span class="pip ${i < c.heat ? 'on' : ''}"></span>`).join('');
  return `${topbar()}
  <div class="combat-field ${isBossFight ? 'boss-fight' : ''}" id="field">
    ${isBossFight ? '<div class="boss-rain"></div><div class="boss-glow"></div>' : ''}
    <div class="combat-log">${G.log.slice(0, 4).map(line => `<div>${esc(line)}</div>`).join('')}</div>
    ${targeting && previewFoe ? `<div class="target-banner ${preview && preview.lethal ? 'lethal' : ''}">${esc(cardName(c.hand[G.selectedCard]))} → ${esc(previewFoe.name)}${preview ? ` · −${preview.total} HP${preview.lethal ? ' · LETHAL' : ''}` : ''} — click to serve, Esc to hold</div>` : ''}
    ${aimArc}
    <div class="powers-row">${powers}</div>
    <div class="baker-wrap" data-uid="player">
      ${bakerArt()}
      <div class="nameplate">You, the Baker</div>
      <div class="hpbar"><div class="fill player" style="width:${r.hp / r.maxhp * 100}%"></div>
        <div class="num">${r.hp} / ${r.maxhp}</div></div>
      <div class="status-row">${statusChips(c)}${c.jamNext ? `<span class="chip jammed">${icon('jammed')} Jammed −${c.jamNext} draw</span>` : ''}</div>
    </div>
    <div class="foes">${foes}</div>
    <div class="hand-zone">
      <div class="oven-dial" title="Oven Heat — your energy each turn">
        <div class="dial"><div class="heat-num"><b>${c.heat}</b><span>Oven Heat</span></div></div>
        <div class="pips">${pips}</div>
      </div>
      <div class="pile draw" title="Recipe Book — your draw pile">
        <div class="stack">${icon('book')}<span class="count">${c.drawPile.length}</span></div>
        <div class="label">Recipe Book</div>
      </div>
      <div class="hand">${hand || '<div class="subtitle" style="padding-bottom:90px">Your hands are empty. End the turn, baker.</div>'}</div>
      <div class="pile discard" title="Crumb Bin — your discard pile">
        <div class="stack">${icon('bin')}<span class="count">${c.discard.length}</span></div>
        <div class="label">Crumb Bin</div>
      </div>
      <div class="end-turn">
        <button class="btn" data-action="end-turn">End Turn ${icon('moon')}</button>
        <div class="hint">Turn ${c.turn} · <span class="kbd">Space</span></div>
      </div>
    </div>
  </div>`;
}

const NODE_META = {
  battle: ['battle', 'Hungry Spirits'], elite: ['elite', 'Elite Spirit'], boss: ['boss', 'The Hollow Feast'],
  shop: ['shop', 'Night Market'], rest: ['rest', 'Warm Hearth'], event: ['event', 'A Happening'],
};
// The midnight town behind the map: rooftops, lit windows, street lamps and
// a cobbled lane, so the route reads as a walk through town, not a graph.
function townSvg() {
  const roofs = [];
  const cols = ['#2c1e44', '#241838', '#33224e', '#2a1c40'];
  for (let i = 0; i < 11; i++) {
    const x = i * 122 - 30, w = 118, h = 120 + ((i * 53) % 90);
    const y = 664 - h;
    roofs.push(`<g fill="${cols[i % cols.length]}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}"/>
      <path d="M${x - 8} ${y} L${x + w / 2} ${y - 44 - (i % 3) * 14} L${x + w + 8} ${y}Z"/></g>`);
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 3; wx++) {
      if ((i * 7 + wy * 3 + wx) % 3 === 0) continue;
      roofs.push(`<rect x="${x + 16 + wx * 34}" y="${y + 22 + wy * 40}" width="15" height="20" rx="6"
        fill="#f7c948" opacity="${0.35 + ((i + wx + wy) % 3) * 0.22}"/>`);
    }
  }
  const lamps = [90, 330, 570, 810, 1050, 1230].map(x => `<g>
    <line x1="${x}" y1="664" x2="${x}" y2="566" stroke="#160b24" stroke-width="6"/>
    <circle cx="${x}" cy="552" r="34" fill="url(#glow)"/>
    <rect x="${x - 11}" y="536" width="22" height="30" rx="10" fill="#f2994a"/>
    <circle cx="${x}" cy="551" r="6.5" fill="#ffe9a8"/></g>`).join('');
  const cobbles = Array.from({ length: 42 }, (_, i) => {
    const x = (i * 173) % 1280, y = 606 + ((i * 37) % 52);
    return `<ellipse cx="${x}" cy="${y}" rx="${17 + (i % 3) * 6}" ry="6.5" fill="rgba(247,234,210,.10)"/>`;
  }).join('');
  return `<svg class="town" viewBox="0 0 1280 664" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect width="1280" height="664" fill="rgba(16,22,52,.88)"/>
    <circle cx="1152" cy="86" r="40" fill="#fdf0c8" opacity=".92"/>
    <circle cx="1136" cy="76" r="34" fill="#1a2a52" opacity=".4"/>
    ${roofs.join('')}
    <rect x="0" y="596" width="1280" height="68" fill="#241432"/>
    ${cobbles}${lamps}
  </svg>`;
}

function mapScreen() {
  const r = G.run;
  const reachable = new Set(G.reachable());
  const pos = node => ({ x: node.x * 100, y: 5 + (FLOORS - 1 - node.row) / (FLOORS - 1) * 87 });
  let paths = '';
  for (const row of r.map) for (const node of row) for (const nextId of node.next) {
    const a = pos(node), b = pos(G.nodeById(nextId));
    const live = reachable.has(nextId) && (r.nodeId === node.id || !r.nodeId);
    const walked = r.visited.includes(node.id) && r.visited.includes(nextId);
    // Cobblestone lane under a dashed centre line; live routes glow amber.
    paths += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" vector-effect="non-scaling-stroke"
        stroke="${live ? 'rgba(242,153,74,.5)' : 'rgba(16,8,28,.72)'}" stroke-width="${live ? 13 : 10}" stroke-linecap="round"/>
      <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" vector-effect="non-scaling-stroke"
        stroke="${live ? '#ffb03a' : walked ? '#a8d88a' : 'rgba(247,234,210,.5)'}" stroke-width="${live ? 4.2 : 2.6}"
        stroke-dasharray="${live ? '1 9' : walked ? 'none' : '5 7'}" stroke-linecap="round" opacity="${live ? 1 : .85}"/>`;
  }
  const nodes = r.map.flat().map(node => {
    const p = pos(node);
    const [ic, label] = NODE_META[node.type];
    const cls = [node.type,
      r.visited.includes(node.id) ? 'visited' : '',
      r.nodeId === node.id ? 'current' : '',
      reachable.has(node.id) ? 'reachable' : ''].join(' ');
    return `<button class="map-node ${cls}" style="left:${p.x}%; top:${p.y}%"
      data-action="node" data-id="${node.id}" ${reachable.has(node.id) ? '' : 'disabled'}
      title="${label} — stall ${node.row + 1}">${buildingArt(node.type, node.row * 3 + node.col)}
      <span class="node-badge">${icon(ic)}</span><span class="nlabel">${label}</span></button>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([, [ic, label]]) =>
    `<span>${icon(ic)}${label}</span>`).join('');
  return `${topbar()}
  <div class="map-screen">
    ${townSvg()}
    <div class="map-title"><h2>The Lantern Street</h2>
      <p>${r.nodeId ? 'Choose the next shop on your way to dawn.' : 'Pick your first shop, baker. The night is young and hungry.'}</p></div>
    <div class="map-legend">${legend}</div>
    <div class="map-board"><svg class="paths" viewBox="0 0 100 100" preserveAspectRatio="none">${paths}</svg>${nodes}</div>
  </div>`;
}

function rewardScreen() {
  const rw = G.reward;
  const cards = rw.choices.map((inst, i) =>
    cardHtml(inst, { cls: 'pickable', attrs: `data-action="reward" data-idx="${i}"` })).join('');
  const relic = rw.relic ? `<span class="pill crumbs">${icon('buff')} Charm gained: ${esc(RELIC_BY_ID[rw.relic].name)}</span>` : '';
  return `${topbar()}
  <div class="center-screen">
    <h2>${rw.kind === 'elite' ? 'A Grand Spirit, Satisfied' : 'The Stall Is Quiet Again'}</h2>
    <div class="reward-banner">
      <span class="pill crumbs">${icon('crumb')} +${rw.crumbs} Crumbs</span>${relic}
    </div>
    <p class="sub">Choose one recipe to write into your Recipe Book — or leave the page blank.</p>
    <div class="card-row">${cards}</div>
    <button class="btn ghost" data-action="reward" data-idx="-1">Skip — keep the book lean</button>
  </div>`;
}

function shopScreen() {
  const s = G.shop, r = G.run;
  const cardsWithPrices = s.cards.map((item, i) => {
    const html = cardHtml(item.inst, {
      cls: `${item.sold ? 'soldout' : 'pickable'}`,
      attrs: `data-action="buy-card" data-idx="${i}" style="overflow:visible"`,
    });
    const tag = `<span class="price-tag ${r.crumbs < item.price && !item.sold ? 'cant' : ''}">${item.sold ? 'Sold' : `${item.price} Crumbs`}</span>`;
    return `<div class="shop-item"><div style="position:relative">${html}${tag}</div></div>`;
  }).join('');
  const relic = s.relic ? `
    <div class="shop-item"><div style="position:relative">
      <div class="relic-card ${s.relic.sold ? 'soldout' : ''}" data-action="buy-relic" role="button"
           style="cursor:${s.relic.sold ? 'default' : 'pointer'}">
        <div class="art">${relicArt(RELIC_BY_ID[s.relic.id].art)}</div>
        <h3>${esc(RELIC_BY_ID[s.relic.id].name)}</h3>
        <p>${esc(RELIC_BY_ID[s.relic.id].text)}</p>
      </div>
      <span class="price-tag" style="position:absolute;bottom:-15px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:4px 14px;border-radius:999px;font-weight:900;font-size:14.5px;color:#3a2108;background:linear-gradient(180deg,#ffd98a,#f2994a);border:2px solid #6e3410">
        ${s.relic.sold ? 'Sold' : `${s.relic.price} Crumbs`}</span>
    </div></div>` : '';
  return `${topbar()}
  <div class="center-screen">
    <h2>The Night Market Stall</h2>
    <p class="sub">“Recipes, charms, and forgetting — all fairly priced, baker.” You carry <b>${r.crumbs} Crumbs</b>.</p>
    <div class="shop-row"><div class="card-row" style="padding:0 0 20px">${cardsWithPrices}</div>${relic}</div>
    <div style="display:flex; gap:14px">
      <button class="btn ghost" data-action="remove-open" ${s.removed || r.crumbs < s.removePrice ? 'disabled' : ''}>
        ${icon('bin')} Forget a recipe — ${s.removed ? 'done tonight' : `${s.removePrice} Crumbs`}</button>
      <button class="btn" data-action="leave-shop">Back to the street ${icon('moon')}</button>
    </div>
  </div>`;
}

function restScreen() {
  const heal = G.restHealAmount();
  return `${topbar()}
  <div class="center-screen">
    <h2>The Warm Hearth</h2>
    <p class="sub">A brazier, a bench, and ten quiet minutes while the street holds its breath.
      Your HP is ${G.run.hp}/${G.run.maxhp}.</p>
    <div class="choice-list">
      <button class="choice" data-action="rest-heal">
        <span class="cicon">${icon('heart')}</span>
        <span><b>Rest by the fire</b><span>Heal ${heal} HP and watch the lanterns sway.</span></span>
      </button>
      <button class="choice" data-action="upgrade-open">
        <span class="cicon">${icon('buff')}</span>
        <span><b>Annotate a recipe</b><span>Upgrade one card in your Recipe Book, in gold ink.</span></span>
      </button>
    </div>
  </div>`;
}

function eventScreen() {
  const ev = G.event;
  const body = G.eventResult
    ? `<p class="sub" style="font-size:18px; color:#fff3d6">${esc(G.eventResult)}</p>
       <button class="btn" data-action="leave-event">Walk on ${icon('moon')}</button>`
    : `<div class="choice-list">${ev.choices.map((ch, i) => `
        <button class="choice" data-action="event" data-idx="${i}">
          <span class="cicon">${icon('event')}</span>
          <span><b>${esc(ch.label)}</b><span>${esc(ch.sub)}</span></span>
        </button>`).join('')}</div>`;
  return `${topbar()}
  <div class="center-screen" style="gap:14px">
    <div class="event-art">${cardArt(ev.art)}</div>
    <h2 style="font-size:36px">${esc(ev.title)}</h2>
    <p class="sub">${esc(ev.body)}</p>
    ${body}
  </div>`;
}

function endScreen(won) {
  const r = G.run, s = r.stats;
  return `${topbar()}
  <div class="center-screen">
    <div class="moon-badge" style="font-size:13px; letter-spacing:4px; text-transform:uppercase; color:#ffd98a; font-weight:800">
      ${won ? `${icon('sun')} Dawn breaks over the market ${icon('sun')}` : `${icon('moon')} The lanterns go out ${icon('moon')}`}</div>
    <h2 style="font-size:56px">${won ? 'The Hollow Feast Is Fed' : 'Eaten Out of House and Home'}</h2>
    <p class="sub">${won
      ? 'The great empty banquet sighs, full at last, and folds itself into the morning mist. You hang the OPEN sign. Somewhere, a cat is asleep on your warmest shelf.'
      : `The spirits were hungrier than the oven was hot. The street keeps your recipes safe until tomorrow night, baker.`}</p>
    <div class="stats-grid">
      <div class="stat"><b>${r.floor}/${FLOORS}</b><span>Stalls reached</span></div>
      <div class="stat"><b>${s.fed}</b><span>Spirits fed</span></div>
      <div class="stat"><b>${s.cards}</b><span>Recipes played</span></div>
      <div class="stat"><b>${s.damage}</b><span>Damage dealt</span></div>
      <div class="stat"><b>${s.crumbsEarned}</b><span>Crumbs earned</span></div>
      <div class="stat"><b>${r.deck.length}</b><span>Recipes in book</span></div>
    </div>
    <div style="display:flex; gap:14px; align-items:center">
      <button class="btn big" data-action="start">${won ? 'Bake another night' : 'Light the oven again'}</button>
      <span class="subtitle" style="font-size:14px">Seed ${G.seed} · Dawns reached: ${G.best.wins}/${G.best.runs}</span>
    </div>
  </div>`;
}

function overlayHtml() {
  if (!G.overlay) return '';
  if (G.overlay === 'help') {
    return `<div class="overlay"><h2>How the Night Works</h2>
      <p class="sub">Feed every spirit on the street before dawn — or be the final course.</p>
      <div class="panel" style="width:720px; font-size:15.5px; line-height:1.75; color:#f2e4f7">
        <p><b style="color:#ffd98a">Combat.</b> Each turn you gain <b>3 Oven Heat</b> and draw 5 recipes.
        Click a card (or press <span class="kbd">1</span>–<span class="kbd">9</span>) to play it; attacks ask you to
        click a spirit when several are hungry. <span class="kbd">Space</span> ends your turn. The badge above a
        spirit is its <b>intent</b> — plan your Plating around it.</p>
        <p><b style="color:#ffd98a">Seasonings.</b> <b>Sugar Rush</b> makes attacks hit harder. <b>Sour</b> makes the
        afflicted deal 25% less. <b>Caramelized</b> makes the afflicted take 50% more. <b>Jammed</b> shrinks your next draw.</p>
        <p><b style="color:#ffd98a">The street.</b> Nine stalls: battles, elites with kitchen charms, the Night Market,
        warm hearths, happenings — and at the end, <b>The Hollow Feast</b>. Same seed, same night: share yours.</p>
      </div>
      <div class="close-row"><button class="btn" data-action="close-overlay">Back to the bakery</button></div></div>`;
  }
  const mode = G.overlay; // deck | upgrade | remove
  const titles = {
    deck: ['Your Recipe Book', `${G.run.deck.length} recipes · click anywhere outside a card, or press Esc, to close`],
    upgrade: ['Annotate a Recipe', 'Choose one recipe to upgrade in gold ink'],
    remove: ['Forget a Recipe', 'Choose one recipe to tear out of the book'],
  };
  const cards = G.run.deck.map((inst, i) => {
    const pickable = mode === 'deck' || (mode === 'upgrade' ? !inst.up : true);
    return cardHtml(inst, {
      cls: `${mode !== 'deck' && pickable ? 'pickable' : 'static'} ${mode === 'upgrade' && inst.up ? 'soldout' : ''}`,
      attrs: mode !== 'deck' && pickable ? `data-action="${mode}-pick" data-idx="${i}"` : '',
    });
  }).join('');
  return `<div class="overlay"><h2>${titles[mode][0]}</h2><p class="sub">${titles[mode][1]}</p>
    <div class="deck-grid">${cards}</div>
    <div class="close-row"><button class="btn ghost" data-action="close-overlay">Close <span class="kbd">Esc</span></button></div></div>`;
}

function render() {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    shop: shopScreen, rest: restScreen, event: eventScreen,
    victory: () => endScreen(true), defeat: () => endScreen(false),
  };
  screenEl.innerHTML = (screens[G.screen] || titleScreen)() + overlayHtml();
}

// ---- floaters, shake, particles ---------------------------------------------
function anchorOf(uid) {
  const el = screenEl.querySelector(`[data-uid="${uid}"]`);
  if (!el) return { x: 640, y: 300 };
  const s = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = s.width / 1280;
  return { x: (r.left + r.width / 2 - s.left) / scale, y: (r.top + r.height * 0.34 - s.top) / scale };
}
function floater(x, y, text, color, size = 30) {
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.cssText = `left:${x + (Math.random() * 44 - 22)}px; top:${y}px; color:${color}; font-size:${size}px`;
  floatersEl.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

const pCanvas = document.getElementById('particles');
const pCtx = pCanvas.getContext('2d');
const motes = Array.from({ length: 46 }, () => ({
  x: Math.random() * 1280, y: Math.random() * 720, r: 1 + Math.random() * 2.4,
  vy: -0.14 - Math.random() * 0.3, vx: (Math.random() - 0.5) * 0.22, a: 0.16 + Math.random() * 0.4,
}));
let bursts = [];
function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2, sp = 0.6 + Math.random() * 2.6;
    bursts.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 0.8, r: 1.6 + Math.random() * 3, life: 1, color });
  }
}
function particleLoop() {
  pCtx.clearRect(0, 0, 1280, 720);
  for (const m of motes) {
    m.x += m.vx; m.y += m.vy;
    if (m.y < -6) { m.y = 726; m.x = Math.random() * 1280; }
    if (m.x < -6) m.x = 1286; if (m.x > 1286) m.x = -6;
    pCtx.globalAlpha = m.a;
    pCtx.fillStyle = '#ffd98a';
    pCtx.beginPath(); pCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2); pCtx.fill();
  }
  bursts = bursts.filter(b => b.life > 0);
  for (const b of bursts) {
    b.x += b.vx; b.y += b.vy; b.vy += 0.045; b.life -= 0.022;
    pCtx.globalAlpha = Math.max(0, b.life);
    pCtx.fillStyle = b.color;
    pCtx.beginPath(); pCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2); pCtx.fill();
  }
  pCtx.globalAlpha = 1;
  requestAnimationFrame(particleLoop);
}
requestAnimationFrame(particleLoop);

function drainEvents() {
  for (const ev of G.events.splice(0)) {
    if (ev.kind === 'hit') {
      const a = anchorOf(ev.target);
      if (ev.amount > 0) floater(a.x, a.y, `−${ev.amount}`, ev.big ? '#ffb03a' : '#fff3d6', ev.big ? 42 : 31);
      else if (ev.blocked) floater(a.x, a.y, 'Plated!', '#bcd8ea', 22);
      burst(a.x, a.y + 30, '#f7ead2', ev.big ? 26 : 14);
      sfx.hit(ev.big);
      const el = screenEl.querySelector(`[data-uid="${ev.target}"]`);
      if (el) { el.classList.remove('hit-flash'); void el.offsetWidth; el.classList.add('hit-flash'); }
      if (ev.big) shake();
    } else if (ev.kind === 'hurt') {
      const a = anchorOf('player');
      if (ev.amount > 0) floater(a.x, a.y, `−${ev.amount}`, '#ff8fa8', ev.big ? 42 : 31);
      else if (ev.blocked) floater(a.x, a.y, 'Plated!', '#bcd8ea', 22);
      burst(a.x, a.y + 30, '#f2a7b8', 14);
      sfx.hurt();
      if (ev.big) shake();
    } else if (ev.kind === 'heal') {
      const a = anchorOf('player');
      if (ev.amount) floater(a.x, a.y, `+${ev.amount}`, '#a8d88a', 28);
      burst(a.x, a.y + 40, '#a8d88a', 12);
      sfx.heal();
    } else if (ev.kind === 'block') { sfx.block(); }
    else if (ev.kind === 'card') { sfx.card(); }
    else if (ev.kind === 'draw') { sfx.draw(); }
    else if (ev.kind === 'spiritDown') {
      const a = anchorOf(ev.target);
      burst(a.x, a.y + 40, '#ffd98a', 34);
      floater(a.x, a.y - 16, 'Fed!', '#ffd98a', 30);
      sfx.spiritDown();
    } else if (ev.kind === 'debuff') { const a = anchorOf(ev.target); burst(a.x, a.y + 26, '#cfe3a8', 10); }
    else if (ev.kind === 'buff') { const a = anchorOf(ev.target); burst(a.x, a.y + 26, '#c9a8e0', 12); }
    else if (ev.kind === 'ding') { sfx.ding(); }
    else if (ev.kind === 'coin') { sfx.coin(); }
    else if (ev.kind === 'power' || ev.kind === 'relic') { sfx.power(); }
    else if (ev.kind === 'victory') { sfx.victory(); burst(640, 300, '#ffd98a', 60); }
    else if (ev.kind === 'defeat') { sfx.defeat(); }
    else if (ev.kind === 'click') { sfx.click(); }
    else if (ev.kind === 'turn') { sfx.turn(); }
  }
}
function shake() {
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
  setTimeout(() => stage.classList.remove('shake'), 420);
}
function act(fn) { fn(); render(); drainEvents(); }

// A played card flies from the hand toward its spirit before it resolves.
function playWithFlight(handIdx, targetUid) {
  const cardEl = screenEl.querySelector(`[data-action="card"][data-idx="${handIdx}"]`);
  const inst = G.combat.hand[handIdx];
  if (cardEl && inst) {
    const s = stage.getBoundingClientRect();
    const scale = s.width / 1280;
    const r = cardEl.getBoundingClientRect();
    const fly = document.createElement('div');
    fly.className = 'fly-card';
    fly.textContent = cardName(inst);
    fly.style.left = `${(r.left - s.left) / scale + 24}px`;
    fly.style.top = `${(r.top - s.top) / scale + 30}px`;
    stage.appendChild(fly);
    const dest = targetUid ? anchorOf(targetUid) : { x: 640, y: 330 };
    requestAnimationFrame(() => {
      fly.style.left = `${dest.x - 55}px`;
      fly.style.top = `${dest.y - 60}px`;
      fly.style.transform = 'scale(.55) rotate(6deg)';
      fly.style.opacity = '0';
    });
    setTimeout(() => fly.remove(), 560);
  }
  act(() => G.playCard(handIdx, targetUid));
}

// ---- input --------------------------------------------------------------------
screenEl.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) {
    if (G.overlay && e.target.classList.contains('overlay')) act(() => { G.overlay = null; });
    return;
  }
  const action = el.dataset.action;
  const idx = Number(el.dataset.idx);
  if (action === 'start') act(() => G.startRun());
  else if (action === 'node') act(() => G.enterNode(el.dataset.id));
  else if (action === 'card') {
    if (!G.canPlay(idx)) { sfx.click(); return; }
    const inst = G.combat.hand[idx];
    if (G.needsTarget(inst)) act(() => {
      G.selectedCard = G.selectedCard === idx ? -1 : idx;
      const first = G.combat.foes.find(f => f.hp > 0);
      G.previewUid = first ? first.uid : null;
      sfx.click();
    });
    else playWithFlight(idx, null);
  } else if (action === 'foe') {
    if (G.selectedCard >= 0) playWithFlight(G.selectedCard, Number(el.dataset.uid));
  } else if (action === 'end-turn') act(() => G.endTurn());
  else if (action === 'reward') act(() => G.pickReward(idx));
  else if (action === 'buy-card') act(() => G.buyCard(idx));
  else if (action === 'buy-relic') act(() => G.buyRelic());
  else if (action === 'remove-open') act(() => { G.overlay = 'remove'; });
  else if (action === 'remove-pick') act(() => { if (G.removeCard(idx)) G.overlay = null; });
  else if (action === 'leave-shop') act(() => G.leaveShop());
  else if (action === 'rest-heal') act(() => G.restHeal());
  else if (action === 'upgrade-open') act(() => { G.overlay = 'upgrade'; });
  else if (action === 'upgrade-pick') act(() => { if (G.restUpgrade(idx)) G.overlay = null; });
  else if (action === 'event') act(() => G.chooseEvent(idx));
  else if (action === 'leave-event') act(() => G.leaveEvent());
  else if (action === 'deck') act(() => { G.overlay = 'deck'; });
  else if (action === 'help') act(() => { G.overlay = 'help'; });
  else if (action === 'close-overlay') act(() => { G.overlay = null; });
  else if (action === 'mute') { toggleMute(); render(); }
});

// Hovering a spirit while a recipe is raised retargets the aim preview.
screenEl.addEventListener('mouseover', e => {
  if (G.selectedCard < 0 || G.screen !== 'combat') return;
  const el = e.target.closest('[data-action="foe"]');
  if (!el) return;
  const uid = Number(el.dataset.uid);
  if (uid !== G.previewUid) { G.previewUid = uid; render(); }
});

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    act(() => { if (G.overlay) G.overlay = null; else G.selectedCard = -1; });
    return;
  }
  if (e.key === 'm' || e.key === 'M') { toggleMute(); render(); return; }
  if (G.overlay) return;
  if ((e.key === 'd' || e.key === 'D') && G.run) { act(() => { G.overlay = 'deck'; }); return; }
  if (e.key === '?' && G.run) { act(() => { G.overlay = 'help'; }); return; }
  if (G.screen === 'title' && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    act(() => G.startRun());
    return;
  }
  if (G.screen !== 'combat') return;
  if (e.key === ' ' || e.key === 'e' || e.key === 'E') {
    e.preventDefault();
    act(() => G.endTurn());
    return;
  }
  const num = Number(e.key);
  if (num >= 1 && num <= 9) {
    const idx = num - 1;
    if (!G.canPlay(idx)) return;
    const inst = G.combat.hand[idx];
    if (G.needsTarget(inst)) act(() => {
      G.selectedCard = idx;
      const first = G.combat.foes.find(f => f.hp > 0);
      G.previewUid = first ? first.uid : null;
    });
    else playWithFlight(idx, null);
  }
});

// Fit the 1280×720 stage into any window, letterboxed.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// Boot: title screen, or a screenshot scene when ?shot= asks for one.
const shot = new URLSearchParams(location.search).get('shot');
if (shot && ['cover', 'map', 'reward', 'boss'].includes(shot)) setupShot(G, shot);
render();
G.events.length = 0;
