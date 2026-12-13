// Screenshot scenes (?shot=cover|map|reward|boss): each one puts the real
// game into a rich, honest mid-run state and lets the normal renderer draw it.
import { ENEMY_BY_ID } from './data.js';

function foe(G, defId, hp, extra = {}) {
  const def = ENEMY_BY_ID[defId];
  return {
    defId, name: def.name, tier: def.tier, look: def.look, blurb: def.blurb,
    hp, maxhp: def.hp[1] + (def.tier === 'normal' ? 6 : 0),
    block: 0, sugar: 0, sour: 0, caram: 0,
    moves: def.moves, moveIdx: 0, uid: 9000 + Math.floor(G.rng.next() * 900),
    ...extra,
  };
}
const inst = (id, up = false) => ({ id, up });
const pile = (ids) => ids.map(id => inst(id));

function walkTo(G, targetRow) {
  // Follow real reachable paths so the map shows an honest visited trail.
  while ((G.run.nodeId ? G.nodeById(G.run.nodeId).row : -1) < targetRow) {
    const options = G.reachable();
    const id = options[Math.floor(options.length / 2)];
    const node = G.nodeById(id);
    if (node.row >= targetRow) { // stop on the map, do not enter the room
      G.run.nodeId = G.run.visited[G.run.visited.length - 1] || null;
      break;
    }
    G.enterNode(id);
    if (G.screen === 'combat') { // pretend the stall was cleared
      G.combat.foes.forEach(f => { f.hp = 0; });
      G.screen = 'map';
    } else if (G.screen === 'shop') G.leaveShop();
    else if (G.screen === 'event') G.leaveEvent();
    else if (G.screen === 'rest') G.screen = 'map';
    else if (G.screen === 'reward') G.pickReward(-1);
  }
  G.screen = 'map';
}

export function setupShot(G, kind) {
  G.startRun();
  G.events.length = 0;
  if (kind === 'map') {
    walkTo(G, 4);
    G.run.hp = 57; G.run.crumbs = 164;
    G.run.relics = ['copper-kettle', 'wooden-spoon', 'jam-jar', 'silver-whisk'];
    G.run.deck.push(inst('jam-splat'), inst('sugar-dust'), inst('croissant-crescent', true), inst('sourdough-wall'));
    G.log = ['The market deepens. Lanterns thin out past the third stall…'];
    return;
  }
  if (kind === 'boss') {
    walkTo(G, 7);
    const bossNode = G.run.map[8][0];
    const before = G.run.map[7].find(n => n.next.includes(bossNode.id));
    G.run.nodeId = before.id;
    if (!G.run.visited.includes(before.id)) G.run.visited.push(before.id);
    G.enterNode(bossNode.id);
    G.run.hp = 43; G.run.maxhp = 80; G.run.crumbs = 96;
    G.run.relics = ['copper-kettle', 'wooden-spoon', 'moon-sugar', 'oven-glove', 'star-anise'];
    const c = G.combat;
    c.foes = [foe(G, 'hollow-feast', 104, { maxhp: 165, caram: 2, moveIdx: 2 })];
    c.hand = pile(['dawn-souffle', 'caramel-cage', 'whisk-whirl', 'golden-glaze', 'sourdough-wall', 'moonberry-tart']);
    c.hand[0].up = true;
    c.drawPile = pile(['rolling-pin', 'apron-guard', 'jam-splat', 'sugar-dust', 'flour-slap', 'oven-mitts', 'berry-burst', 'taste-test']);
    c.discard = pile(['rolling-pin', 'apron-guard', 'warm-milk', 'baguette-baton', 'proof-the-dough']);
    c.heat = 3; c.block = 11; c.sugar = 2; c.turn = 6;
    c.powers = ['aura'];
    G.log = ['The Hollow Feast cracks its caramel shell — lava glows in the seams.', 'Cinnamon Aura singes the tablecloth.'];
    G.events.length = 0;
    return;
  }
  // cover + reward share a rich mid-combat board on floor 4
  walkTo(G, 3);
  const battle = G.run.map[3].find(n => n.type === 'battle') || G.run.map[3][0];
  const before = G.run.map[2].find(n => n.next.includes(battle.id)) || G.run.map[2][0];
  G.run.nodeId = before.id;
  if (!G.run.visited.includes(before.id)) G.run.visited.push(before.id);
  battle.type = 'battle';
  G.enterNode(battle.id);
  G.run.hp = 54; G.run.crumbs = 137;
  G.run.relics = ['copper-kettle', 'wooden-spoon', 'jam-jar', 'moon-sugar'];
  const c = G.combat;
  c.foes = [
    foe(G, 'jam-imp', 21, { caram: 2, moveIdx: 1 }),
    foe(G, 'lantern-wisp', 34, { block: 6, sugar: 2, moveIdx: 2 }),
  ];
  c.hand = pile(['croissant-crescent', 'jam-splat', 'sourdough-wall', 'whisk-whirl', 'sugar-dust', 'rolling-pin']);
  c.hand[0].up = true;
  c.drawPile = pile(['apron-guard', 'flour-slap', 'oven-mitts', 'warm-milk', 'baguette-baton', 'proof-the-dough', 'berry-burst', 'taste-test', 'tidy-counter']);
  c.discard = pile(['rolling-pin', 'apron-guard', 'rolling-pin', 'flour-slap', 'sugar-dust', 'apron-guard']);
  c.heat = 3; c.block = 9; c.sugar = 1; c.turn = 3;
  c.firstAttackDone = true;
  G.log = ['Jam Imp is coated in caramel — your hits stick harder.', 'Lantern Wisp glows brighter (+2 Sugar Rush).'];
  G.events.length = 0;
  if (kind === 'cover') {
    // The decision moment: Croissant Crescent+ is raised and aimed at the
    // caramelized Jam Imp — (13 + 1 Sugar Rush) × 1.5 = exactly its 21 HP,
    // so the real aim preview shows the arc, −21 HP and the LETHAL marker.
    G.selectedCard = 0;
    G.previewUid = c.foes[0].uid;
  }
  if (kind === 'reward') {
    G.reward = {
      crumbs: 34, kind: 'elite', relic: 'silver-whisk',
      choices: [inst('cinnamon-storm'), inst('golden-glaze'), inst('moonberry-tart')],
    };
    G.run.relics.push('silver-whisk');
    G.screen = 'reward';
  }
}
