// Midnight Crumb engine: run state, the branching night-market map, combat,
// rewards, shop, rest and events. Pure logic — rendering lives in main.js,
// and every interesting moment is queued on G.events for sound + floaters.
import { CARDS, CARD_BY_ID, REWARD_POOL, ENEMIES, ENEMY_BY_ID, RELICS, RELIC_BY_ID, EVENTS, cardFx, cardCost, cardName } from './data.js';
import { makeRng } from './rng.js';

export const FLOORS = 9;
const NODE_WEIGHTS = [
  [['battle', 1]],
  [['battle', 62], ['event', 24], ['rest', 14]],
  [['battle', 55], ['event', 22], ['shop', 23]],
  [['battle', 58], ['elite', 18], ['event', 24]],
  [['battle', 50], ['shop', 20], ['rest', 16], ['event', 14]],
  [['battle', 52], ['elite', 22], ['event', 26]],
  [['battle', 46], ['elite', 20], ['shop', 18], ['event', 16]],
  [['rest', 62], ['shop', 38]],
  [['boss', 1]],
];

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: 'rolling-pin', up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: 'apron-guard', up: false });
  deck.push({ id: 'warm-milk', up: false });
  return deck;
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < FLOORS; row++) {
    const count = row === FLOORS - 1 ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      nodes.push({
        id: `n${row}-${col}`, row, col,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * col) / (count - 1) + (rng.next() - 0.5) * 0.05,
        type: rng.weighted(NODE_WEIGHTS[row]),
        next: [],
      });
    }
    // Guarantee the night has shape: a shop early, an elite mid-run, rest before the boss.
    if (row === 2 && !nodes.some(n => n.type === 'shop')) nodes[rng.int(0, count - 1)].type = 'shop';
    if (row === 5 && !nodes.some(n => n.type === 'elite')) nodes[rng.int(0, count - 1)].type = 'elite';
    if (row === 7) nodes[0].type = 'rest';
    rows.push(nodes);
  }
  for (let row = 0; row < FLOORS - 1; row++) {
    const here = rows[row], below = rows[row + 1];
    for (const node of here) {
      const sorted = below.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.62)) node.next.push(sorted[1].id);
      if (sorted[2] && rng.chance(0.16)) node.next.push(sorted[2].id);
    }
    // No orphan stalls: every node below needs at least one path leading to it.
    for (const target of below) {
      if (!here.some(n => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
    for (const node of here) node.next = [...new Set(node.next)];
  }
  return rows;
}

export function createGame(seed) {
  const rng = makeRng(seed);
  const G = {
    seed, rng,
    screen: 'title', // title | map | combat | reward | shop | rest | event | victory | defeat
    events: [],      // {kind, ...} drained by the renderer for sound/floaters/shake
    log: [],
    run: null, combat: null, reward: null, shop: null, event: null, eventResult: null,
    restMode: null, selectedCard: -1, overlay: null, // overlay: 'deck' | 'help' | 'upgrade' | 'remove'
    best: loadBest(),
  };

  const emit = (kind, data = {}) => G.events.push({ kind, ...data });
  const say = text => { G.log.unshift(text); G.log = G.log.slice(0, 6); };
  const hasRelic = id => G.run.relics.includes(id);

  function loadBest() {
    try { return JSON.parse(localStorage.getItem('midnight-crumb-best')) || { runs: 0, wins: 0, bestFloor: 0 }; }
    catch { return { runs: 0, wins: 0, bestFloor: 0 }; }
  }
  function saveBest(won) {
    G.best.runs += 1;
    if (won) G.best.wins += 1;
    G.best.bestFloor = Math.max(G.best.bestFloor, G.run.floor);
    try { localStorage.setItem('midnight-crumb-best', JSON.stringify(G.best)); } catch { /* ignore */ }
  }

  G.startRun = () => {
    G.run = {
      hp: 72, maxhp: 72, crumbs: 60,
      deck: starterDeck(), relics: ['copper-kettle'],
      map: generateMap(rng), nodeId: null, visited: [], floor: 0,
      stats: { turns: 0, cards: 0, damage: 0, fed: 0, crumbsEarned: 0, combats: 0 },
      removals: 0,
    };
    G.combat = null; G.reward = null; G.shop = null; G.event = null;
    G.screen = 'map';
    say('The lanterns are lit. Nine stalls stand between you and dawn.');
    emit('ding');
  };

  G.nodeById = id => {
    for (const row of G.run.map) for (const n of row) if (n.id === id) return n;
    return null;
  };
  G.reachable = () => {
    if (!G.run.nodeId) return G.run.map[0].map(n => n.id);
    return G.nodeById(G.run.nodeId).next;
  };

  G.enterNode = id => {
    if (!G.reachable().includes(id)) return false;
    const node = G.nodeById(id);
    G.run.nodeId = id;
    G.run.visited.push(id);
    G.run.floor = node.row + 1;
    emit('click');
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
    else if (node.type === 'shop') openShop();
    else if (node.type === 'rest') { G.screen = 'rest'; G.restMode = null; }
    else if (node.type === 'event') {
      G.event = rng.pick(EVENTS);
      G.eventResult = null;
      G.screen = 'event';
    }
    return true;
  };

  // ---- combat -------------------------------------------------------------
  function spawnEnemy(defId, floorScale) {
    const def = ENEMY_BY_ID[defId];
    const hp = rng.int(def.hp[0], def.hp[1]) + (def.tier === 'normal' ? floorScale : 0);
    return {
      defId, name: def.name, tier: def.tier, look: def.look, blurb: def.blurb,
      hp, maxhp: hp, block: 0, sugar: 0, sour: 0, caram: 0,
      moves: def.moves, moveIdx: rng.int(0, def.moves.length - 1),
      uid: Math.floor(rng.next() * 1e9),
    };
  }

  function startCombat(kind) {
    const floor = G.run.floor;
    const normals = ENEMIES.filter(e => e.tier === 'normal').map(e => e.id);
    const elites = ENEMIES.filter(e => e.tier === 'elite').map(e => e.id);
    let foes;
    if (kind === 'boss') foes = [spawnEnemy('hollow-feast', 0)];
    else if (kind === 'elite') {
      foes = [spawnEnemy(rng.pick(elites), 0)];
      if (floor >= 6 && rng.chance(0.5)) foes.push(spawnEnemy(rng.pick(normals), 4));
    } else {
      const count = floor <= 1 ? rng.int(1, 2) : floor <= 4 ? 2 : rng.int(2, 3);
      foes = [];
      for (let i = 0; i < count; i++) foes.push(spawnEnemy(rng.pick(normals), Math.floor(floor * 1.4)));
    }
    G.combat = {
      kind, foes, turn: 0, heat: 0, block: hasRelic('oven-glove') ? 6 : 0,
      sugar: hasRelic('moon-sugar') ? 1 : 0, sour: 0, caram: 0, jamNext: 0,
      drawPile: rng.shuffle(G.run.deck.map(c => ({ ...c }))),
      hand: [], discard: [], exhaust: [], powers: [],
      cardsThisCombat: 0, firstAttackDone: false, over: false,
    };
    G.run.stats.combats += 1;
    G.screen = 'combat';
    G.selectedCard = -1;
    say(kind === 'boss' ? 'The Hollow Feast takes its seat.' : kind === 'elite' ? 'Something grand and hungry approaches…' : 'Hungry spirits drift in from the market dark.');
    startTurn(true);
  }

  function drawCards(n) {
    const c = G.combat;
    for (let i = 0; i < n; i++) {
      if (c.drawPile.length === 0) {
        if (c.discard.length === 0) break;
        c.drawPile = rng.shuffle(c.discard);
        c.discard = [];
        say('You shuffle the Crumb Bin back into the Recipe Book.');
      }
      if (c.hand.length >= 10) break;
      c.hand.push(c.drawPile.pop());
    }
    emit('draw');
  }

  function startTurn(first = false) {
    const c = G.combat;
    c.turn += 1;
    G.run.stats.turns += 1;
    if (!first) c.block = 0;
    // Lasting kitchen enchantments tick before anything else.
    for (const p of c.powers) {
      if (p === 'starter') c.block += 3;
      if (p === 'starter+') c.block += 5;
      if (p === 'lamp') healPlayer(2);
      if (p === 'lamp+') healPlayer(3);
      if (p === 'aura' || p === 'aura+') {
        const dmg = p === 'aura+' ? 5 : 3;
        for (const foe of c.foes) if (foe.hp > 0) damageEnemy(foe, dmg, true);
      }
    }
    c.heat = 3 + (c.powers.includes('oven') ? 1 : 0) + (first && hasRelic('copper-kettle') ? 1 : 0);
    let draw = 5 + (c.powers.includes('clock') ? 1 : 0) + (first && hasRelic('silver-whisk') ? 1 : 0);
    if (c.jamNext > 0) { draw = Math.max(1, draw - c.jamNext); c.jamNext = 0; say('Jammed! The oven door sticks — you draw fewer recipes.'); }
    drawCards(draw);
    emit('turn');
    checkCombatEnd();
  }

  function healPlayer(n) {
    const before = G.run.hp;
    G.run.hp = Math.min(G.run.maxhp, G.run.hp + n);
    if (G.run.hp > before) emit('heal', { target: 'player', amount: G.run.hp - before });
  }

  // Raw damage into a spirit: Plating first, Caramelized makes it stick harder.
  function damageEnemy(foe, amount, ignoreStatuses = false) {
    if (foe.hp <= 0 || amount <= 0) return;
    let dmg = amount;
    if (!ignoreStatuses && foe.caram > 0) dmg = Math.floor(dmg * 1.5);
    const blocked = Math.min(foe.block, dmg);
    foe.block -= blocked;
    const dealt = dmg - blocked;
    foe.hp -= dealt;
    G.run.stats.damage += dealt;
    emit('hit', { target: foe.uid, amount: dealt, blocked, big: dealt >= 14 });
    if (foe.hp <= 0) {
      G.run.stats.fed += 1;
      emit('spiritDown', { target: foe.uid, name: foe.name });
      say(`${foe.name} sighs happily and dissolves into warm crumbs.`);
    }
  }

  function damagePlayer(amount, source) {
    const c = G.combat;
    let dmg = amount;
    if (c.caram > 0) dmg = Math.floor(dmg * 1.5);
    const blocked = Math.min(c.block, dmg);
    c.block -= blocked;
    const dealt = dmg - blocked;
    G.run.hp -= dealt;
    emit('hurt', { target: 'player', amount: dealt, blocked, big: dealt >= 14 });
    if (dealt > 0) say(`${source} bites through for ${dealt}.`);
    if (G.run.hp <= 0) { G.run.hp = 0; endRun(false); }
  }

  G.canPlay = handIdx => {
    const c = G.combat;
    if (!c || c.over || G.screen !== 'combat') return false;
    const inst = c.hand[handIdx];
    return !!inst && cardCost(inst) <= c.heat;
  };
  G.needsTarget = inst => {
    const fx = cardFx(inst);
    return (fx.dmg || fx.sourE || fx.caramE) && !fx.aoe && G.combat.foes.filter(f => f.hp > 0).length > 1;
  };

  G.playCard = (handIdx, targetUid) => {
    const c = G.combat;
    if (!G.canPlay(handIdx)) return false;
    const inst = c.hand[handIdx];
    const def = CARD_BY_ID[inst.id];
    const fx = cardFx(inst);
    let target = c.foes.find(f => f.uid === targetUid && f.hp > 0)
      || c.foes.find(f => f.hp > 0);
    c.heat -= cardCost(inst);
    c.hand.splice(handIdx, 1);
    c.cardsThisCombat += 1;
    G.run.stats.cards += 1;
    G.selectedCard = -1;
    emit('card', { name: cardName(inst) });

    if (fx.power) {
      c.powers.push(fx.power);
      emit('power');
      say(`${def.name} settles over the kitchen like a warm spell.`);
    }
    if (fx.dmg) {
      const targets = fx.aoe ? c.foes.filter(f => f.hp > 0) : [target].filter(Boolean);
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        for (const foe of targets) {
          let dmg = fx.dmg + c.sugar;
          if (hasRelic('star-anise') && foe.tier !== 'normal') dmg += 3;
          if (!c.firstAttackDone && hasRelic('wooden-spoon')) dmg += 5;
          if (c.sour > 0) dmg = Math.floor(dmg * 0.75);
          damageEnemy(foe, Math.max(0, dmg));
        }
        c.firstAttackDone = true;
      }
    }
    if (fx.sourE && target) { target.sour += fx.sourE; emit('debuff', { target: target.uid }); }
    if (fx.caramE && target) { target.caram += fx.caramE; emit('debuff', { target: target.uid }); }
    if (fx.block) { c.block += fx.block; emit('block', { target: 'player' }); }
    if (fx.sugar) c.sugar += fx.sugar;
    if (fx.sourSelf) c.sour += fx.sourSelf;
    if (fx.heat) c.heat += fx.heat;
    if (fx.heal) healPlayer(fx.heal);
    if (fx.draw) drawCards(fx.draw);
    if (hasRelic('pepper-mill') && c.cardsThisCombat % 3 === 0) {
      const alive = c.foes.filter(f => f.hp > 0);
      if (alive.length) { say('The Pepper Mill grinds on its own.'); damageEnemy(rng.pick(alive), 4, true); }
    }
    if (fx.exhaust || fx.power) c.exhaust.push(inst); else c.discard.push(inst);
    checkCombatEnd();
    return true;
  };

  G.endTurn = () => {
    const c = G.combat;
    if (!c || c.over || G.screen !== 'combat') return;
    G.selectedCard = -1;
    c.discard.push(...c.hand);
    c.hand = [];
    if (c.sour > 0) c.sour -= 1;
    if (c.caram > 0) c.caram -= 1;
    emit('enemyTurn');
    for (const foe of c.foes) {
      if (foe.hp <= 0 || G.screen !== 'combat') continue;
      foe.block = 0;
      const move = foe.moves[foe.moveIdx % foe.moves.length];
      foe.moveIdx += 1;
      actEnemy(foe, move);
      if (foe.sour > 0) foe.sour -= 1;
      if (foe.caram > 0) foe.caram -= 1;
      if (G.run.hp <= 0) return;
    }
    if (G.screen === 'combat') startTurn();
  };

  function actEnemy(foe, move) {
    const c = G.combat;
    const strike = base => {
      let dmg = base + foe.sugar;
      if (foe.sour > 0) dmg = Math.floor(dmg * 0.75);
      damagePlayer(Math.max(0, dmg), foe.name);
    };
    if (move.k === 'atk') strike(move.n);
    else if (move.k === 'multi') for (let i = 0; i < move.h && G.run.hp > 0; i++) strike(move.n);
    else if (move.k === 'block') { foe.block += move.n; emit('block', { target: foe.uid }); }
    else if (move.k === 'buff') { foe.sugar += 2; emit('buff', { target: foe.uid }); say(`${foe.name} grows bolder (+2 Sugar Rush).`); }
    else if (move.k === 'debuff') {
      if (move.s === 'sour') { c.sour += 2; say(`${foe.name} sours your palate (2 Sour).`); }
      if (move.s === 'caram') { c.caram += 2; say(`${foe.name} coats you in caramel (2 Caramelized).`); }
      if (move.s === 'jam') { c.jamNext += 2; say(`${foe.name} jams the oven door (draw 2 fewer).`); }
      emit('debuff', { target: 'player' });
    }
  }

  function checkCombatEnd() {
    const c = G.combat;
    if (!c || c.over || G.screen !== 'combat') return;
    if (c.foes.every(f => f.hp <= 0)) {
      c.over = true;
      if (hasRelic('jam-jar')) healPlayer(3);
      if (c.kind === 'boss') { endRun(true); return; }
      let crumbs = c.kind === 'elite' ? rng.int(38, 55) : rng.int(14, 26) + G.run.floor * 2;
      if (hasRelic('honey-dip')) crumbs = Math.floor(crumbs * 1.25);
      G.run.crumbs += crumbs;
      G.run.stats.crumbsEarned += crumbs;
      const choices = rollCardChoices(hasRelic('crumb-magnet') ? 4 : 3);
      let relic = null;
      if (c.kind === 'elite') relic = rollRelic();
      if (relic) gainRelic(relic);
      G.reward = { crumbs, choices, relic, kind: c.kind };
      G.screen = 'reward';
      emit('ding');
      emit('coin');
      say(`The stall is quiet again. +${crumbs} Crumbs.`);
    }
  }

  function endRun(won) {
    G.screen = won ? 'victory' : 'defeat';
    if (G.combat) G.combat.over = true;
    saveBest(won);
    emit(won ? 'victory' : 'defeat');
  }

  // ---- rewards, charms, shop, rest, events --------------------------------
  function rollCardChoices(n, rareOnly = false) {
    const pool = rareOnly ? REWARD_POOL.filter(c => c.rarity === 'rare') : REWARD_POOL;
    const picks = [];
    let guard = 0;
    while (picks.length < n && guard++ < 200) {
      const rarity = rareOnly ? 'rare' : rng.weighted([['common', 58], ['uncommon', 32], ['rare', 10]]);
      const ofRarity = pool.filter(c => c.rarity === rarity && !picks.includes(c.id));
      if (ofRarity.length) picks.push(rng.pick(ofRarity).id);
    }
    return picks.map(id => ({ id, up: false }));
  }
  function rollRelic() {
    const unowned = RELICS.filter(r => !G.run.relics.includes(r.id));
    return unowned.length ? rng.pick(unowned).id : null;
  }
  function gainRelic(id) {
    if (!id || G.run.relics.includes(id)) return;
    G.run.relics.push(id);
    if (id === 'flour-sack') { G.run.maxhp += 8; healPlayer(8); }
    emit('relic', { name: RELIC_BY_ID[id].name });
    say(`Kitchen charm gained: ${RELIC_BY_ID[id].name}.`);
  }
  G.gainRelic = gainRelic;

  G.pickReward = idx => {
    if (G.screen !== 'reward') return;
    if (idx >= 0 && G.reward.choices[idx]) {
      G.run.deck.push({ ...G.reward.choices[idx] });
      say(`${cardName(G.reward.choices[idx])} is written into the Recipe Book.`);
      emit('card');
    }
    G.reward = null;
    G.screen = 'map';
  };

  function price(base) {
    return Math.max(1, Math.round(base * (hasRelic('recipe-ribbon') ? 0.8 : 1)));
  }
  function openShop() {
    const cards = rollCardChoices(3).map(inst => ({
      inst, price: price({ common: rng.int(42, 58), uncommon: rng.int(68, 88), rare: rng.int(120, 155) }[CARD_BY_ID[inst.id].rarity]),
      sold: false,
    }));
    const relicId = rollRelic();
    G.shop = {
      cards,
      relic: relicId ? { id: relicId, price: price(rng.int(130, 165)), sold: false } : null,
      removePrice: price(60 + G.run.removals * 25),
      removed: false,
    };
    G.screen = 'shop';
    say('The Night Market stall glows. "Recipes, charms, and forgetting — all fairly priced."');
  }
  G.buyCard = i => {
    const item = G.shop.cards[i];
    if (!item || item.sold || G.run.crumbs < item.price) return false;
    G.run.crumbs -= item.price;
    item.sold = true;
    G.run.deck.push({ ...item.inst });
    emit('coin');
    return true;
  };
  G.buyRelic = () => {
    const item = G.shop.relic;
    if (!item || item.sold || G.run.crumbs < item.price) return false;
    G.run.crumbs -= item.price;
    item.sold = true;
    gainRelic(item.id);
    emit('coin');
    return true;
  };
  G.removeCard = deckIdx => {
    if (G.shop.removed || G.run.crumbs < G.shop.removePrice) return false;
    G.run.crumbs -= G.shop.removePrice;
    G.shop.removed = true;
    G.run.removals += 1;
    const [gone] = G.run.deck.splice(deckIdx, 1);
    say(`${cardName(gone)} is gently forgotten.`);
    emit('coin');
    return true;
  };
  G.leaveShop = () => { G.shop = null; G.screen = 'map'; };

  G.restHealAmount = () => Math.floor(G.run.maxhp * 0.3 * (hasRelic('dawn-bell') ? 1.5 : 1));
  G.restHeal = () => {
    healPlayer(G.restHealAmount());
    emit('heal', { target: 'player' });
    G.screen = 'map';
  };
  G.restUpgrade = deckIdx => {
    const inst = G.run.deck[deckIdx];
    if (!inst || inst.up) return false;
    inst.up = true;
    say(`${cardName(inst)} — annotated in gold ink.`);
    emit('power');
    G.screen = 'map';
    return true;
  };

  G.chooseEvent = idx => {
    const choice = G.event.choices[idx];
    if (!choice) return;
    const fx = choice.fx;
    const notes = [];
    if (fx.loseCrumbs && G.run.crumbs < fx.loseCrumbs) { G.eventResult = 'You pat your pockets. Not enough Crumbs — the moment passes.'; return; }
    if (fx.heal) { healPlayer(fx.heal); notes.push(`Healed ${fx.heal} HP.`); }
    if (fx.hurt) { G.run.hp = Math.max(1, G.run.hp - fx.hurt); notes.push(`Lost ${fx.hurt} HP.`); }
    if (fx.crumbs) { G.run.crumbs += fx.crumbs; G.run.stats.crumbsEarned += fx.crumbs; notes.push(`+${fx.crumbs} Crumbs.`); }
    if (fx.loseCrumbs) { G.run.crumbs -= fx.loseCrumbs; notes.push(`-${fx.loseCrumbs} Crumbs.`); }
    if (fx.maxhp) { G.run.maxhp += fx.maxhp; healPlayer(fx.maxhp); notes.push(`+${fx.maxhp} Max HP.`); }
    if (fx.card || fx.rareCard) {
      const [inst] = rollCardChoices(1, !!fx.rareCard);
      G.run.deck.push(inst);
      notes.push(`${cardName(inst)} added to your Recipe Book.`);
    }
    if (fx.relic) {
      const id = rollRelic();
      if (id) { gainRelic(id); notes.push(`Charm gained: ${RELIC_BY_ID[id].name}.`); }
      else { G.run.crumbs += 40; notes.push('No charms left in the night — +40 Crumbs instead.'); }
    }
    if (fx.upgrade) {
      const plain = G.run.deck.filter(c => !c.up);
      if (plain.length) { const inst = rng.pick(plain); inst.up = true; notes.push(`${cardName(inst)} upgraded.`); }
    }
    if (fx.remove) {
      const idx2 = G.run.deck.findIndex(c => CARD_BY_ID[c.id].rarity === 'starter');
      if (idx2 >= 0) { const [gone] = G.run.deck.splice(idx2, 1); notes.push(`${cardName(gone)} removed.`); }
    }
    G.eventResult = notes.join(' ') || 'The night keeps its secrets.';
    emit('coin');
  };
  G.leaveEvent = () => { G.event = null; G.eventResult = null; G.screen = 'map'; };

  G.intentOf = foe => foe.moves[foe.moveIdx % foe.moves.length];
  G.intentDamage = foe => {
    const move = G.intentOf(foe);
    if (move.k !== 'atk' && move.k !== 'multi') return null;
    let dmg = move.n + foe.sugar;
    if (foe.sour > 0) dmg = Math.floor(dmg * 0.75);
    return { per: Math.max(0, dmg), hits: move.k === 'multi' ? move.h : 1 };
  };

  return G;
}

export { CARDS, ENEMIES, RELICS };
