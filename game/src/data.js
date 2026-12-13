// Midnight Crumb — all card, spirit, charm and event definitions.
// Every name, recipe and hungry little ghost here is original to this game.

// fx keys the combat engine understands:
//   dmg/hits/aoe  damage (aoe hits every spirit)     block   Plating gained
//   draw/heat     cards drawn / Oven Heat gained     heal    HP restored
//   sugar         +Sugar Rush (your attacks hit harder, all combat)
//   sourE/caramE  Sour / Caramelized stacks put on the target spirit
//   sourSelf      Sour put on you (a risky ingredient)   exhaust  card leaves the combat
//   power         a lasting kitchen enchantment, by id   crumbs   Crumbs found
const C = (id, name, cost, type, rarity, art, fx, text, up, upText) =>
  ({ id, name, cost, type, rarity, art, fx, text, up: up || {}, upText: upText || text });

export const CARDS = [
  // ---- the starter Recipe Book -------------------------------------------
  C('rolling-pin', 'Rolling Pin', 1, 'attack', 'starter', 'pin', { dmg: 6 }, 'Deal 6 damage.', { dmg: 9 }, 'Deal 9 damage.'),
  C('apron-guard', 'Apron Guard', 1, 'skill', 'starter', 'apron', { block: 5 }, 'Gain 5 Plating.', { block: 8 }, 'Gain 8 Plating.'),
  C('warm-milk', 'Warm Milk', 1, 'skill', 'starter', 'milk', { heal: 4, draw: 1 }, 'Heal 4. Draw 1 card.', { heal: 7 }, 'Heal 7. Draw 1 card.'),

  // ---- common recipes -----------------------------------------------------
  C('flour-slap', 'Flour Slap', 1, 'attack', 'common', 'flour', { dmg: 7, sourE: 1 }, 'Deal 7 damage. Apply 1 Sour.', { dmg: 10 }, 'Deal 10 damage. Apply 1 Sour.'),
  C('baguette-baton', 'Baguette Baton', 1, 'attack', 'common', 'baguette', { dmg: 9 }, 'Deal 9 damage.', { dmg: 13 }, 'Deal 13 damage.'),
  C('whisk-whirl', 'Whisk Whirl', 1, 'attack', 'common', 'whisk', { dmg: 3, hits: 3 }, 'Deal 3 damage 3 times.', { dmg: 4 }, 'Deal 4 damage 3 times.'),
  C('jam-splat', 'Jam Splat', 1, 'attack', 'common', 'jam', { dmg: 5, caramE: 2 }, 'Deal 5 damage. Apply 2 Caramelized.', { dmg: 8 }, 'Deal 8 damage. Apply 2 Caramelized.'),
  C('pepper-pop', 'Pepper Pop', 0, 'attack', 'common', 'pepper', { dmg: 4, exhaust: 1 }, 'Deal 4 damage. Exhaust.', { dmg: 7 }, 'Deal 7 damage. Exhaust.'),
  C('skillet-swing', 'Skillet Swing', 2, 'attack', 'common', 'skillet', { dmg: 15 }, 'Deal 15 damage.', { dmg: 20 }, 'Deal 20 damage.'),
  C('proof-the-dough', 'Proof the Dough', 1, 'skill', 'common', 'dough', { block: 8 }, 'Gain 8 Plating.', { block: 12 }, 'Gain 12 Plating.'),
  C('sugar-dust', 'Sugar Dust', 1, 'skill', 'common', 'sugar', { draw: 2 }, 'Draw 2 cards.', { draw: 3 }, 'Draw 3 cards.'),
  C('preheat', 'Preheat', 0, 'skill', 'common', 'flame', { heat: 2, exhaust: 1 }, 'Gain 2 Oven Heat. Exhaust.', { heat: 3 }, 'Gain 3 Oven Heat. Exhaust.'),
  C('taste-test', 'Taste Test', 0, 'skill', 'common', 'spoon', { draw: 1, heal: 2, exhaust: 1 }, 'Draw 1 card. Heal 2. Exhaust.', { heal: 4 }, 'Draw 1 card. Heal 4. Exhaust.'),
  C('oven-mitts', 'Oven Mitts', 1, 'skill', 'common', 'mitts', { block: 6, draw: 1 }, 'Gain 6 Plating. Draw 1 card.', { block: 9 }, 'Gain 9 Plating. Draw 1 card.'),
  C('tidy-counter', 'Tidy Counter', 1, 'skill', 'common', 'counter', { block: 4, heat: 1 }, 'Gain 4 Plating. Gain 1 Oven Heat.', { block: 7 }, 'Gain 7 Plating. Gain 1 Oven Heat.'),

  // ---- uncommon recipes ---------------------------------------------------
  C('croissant-crescent', 'Croissant Crescent', 1, 'attack', 'uncommon', 'croissant', { dmg: 9, heal: 2 }, 'Deal 9 damage. Heal 2.', { dmg: 13, heal: 3 }, 'Deal 13 damage. Heal 3.'),
  C('berry-burst', 'Berry Burst', 2, 'attack', 'uncommon', 'berry', { dmg: 7, aoe: 1 }, 'Deal 7 damage to ALL spirits.', { dmg: 10 }, 'Deal 10 damage to ALL spirits.'),
  C('rolling-thunder', 'Rolling Thunder', 2, 'attack', 'uncommon', 'pin', { dmg: 11, draw: 2 }, 'Deal 11 damage. Draw 2 cards.', { dmg: 15 }, 'Deal 15 damage. Draw 2 cards.'),
  C('caramel-cage', 'Caramel Cage', 1, 'skill', 'uncommon', 'caramel', { block: 7, caramE: 2 }, 'Gain 7 Plating. Apply 2 Caramelized.', { block: 10, caramE: 3 }, 'Gain 10 Plating. Apply 3 Caramelized.'),
  C('sourdough-wall', 'Sourdough Wall', 2, 'skill', 'uncommon', 'loaf', { block: 17 }, 'Gain 17 Plating.', { block: 24 }, 'Gain 24 Plating.'),
  C('mise-en-place', 'Mise en Place', 1, 'skill', 'uncommon', 'bowls', { draw: 3, sourSelf: 1 }, 'Draw 3 cards. Gain 1 Sour.', { draw: 4 }, 'Draw 4 cards. Gain 1 Sour.'),
  C('golden-glaze', 'Golden Glaze', 1, 'skill', 'uncommon', 'glaze', { sugar: 2, exhaust: 1 }, 'Gain 2 Sugar Rush. Exhaust.', { sugar: 3 }, 'Gain 3 Sugar Rush. Exhaust.'),
  C('sour-starter', 'Sour Starter', 1, 'skill', 'uncommon', 'jar', { sourE: 3, draw: 1 }, 'Apply 3 Sour. Draw 1 card.', { sourE: 4, draw: 2 }, 'Apply 4 Sour. Draw 2 cards.'),
  C('honeycomb-shield', 'Honeycomb Shield', 2, 'skill', 'uncommon', 'honeycomb', { block: 11, heal: 3 }, 'Gain 11 Plating. Heal 3.', { block: 15, heal: 5 }, 'Gain 15 Plating. Heal 5.'),
  C('cinnamon-storm', 'Cinnamon Storm', 2, 'attack', 'uncommon', 'cinnamon', { dmg: 6, hits: 2, aoe: 1 }, 'Deal 6 damage twice to ALL spirits.', { dmg: 8 }, 'Deal 8 damage twice to ALL spirits.'),
  C('sourdough-starter', 'Sourdough Starter', 1, 'power', 'uncommon', 'jar', { power: 'starter' }, 'At the start of your turn, gain 3 Plating.', { power: 'starter+' }, 'At the start of your turn, gain 5 Plating.'),
  C('cinnamon-aura', 'Cinnamon Aura', 2, 'power', 'uncommon', 'cinnamon', { power: 'aura' }, 'At the start of your turn, deal 3 damage to ALL spirits.', { power: 'aura+' }, 'At the start of your turn, deal 5 damage to ALL spirits.'),
  C('butter-lamp', 'Butter Lamp', 1, 'power', 'uncommon', 'lamp', { power: 'lamp' }, 'At the start of your turn, heal 2.', { power: 'lamp+' }, 'At the start of your turn, heal 3.'),

  // ---- rare recipes -------------------------------------------------------
  C('wedding-cake', 'Seven-Tier Wedding Cake', 3, 'attack', 'rare', 'cake', { dmg: 26 }, 'Deal 26 damage.', { dmg: 34 }, 'Deal 34 damage.'),
  C('midnight-feast', 'Midnight Feast', 2, 'attack', 'rare', 'feast', { dmg: 13, aoe: 1, heal: 6, exhaust: 1 }, 'Deal 13 damage to ALL spirits. Heal 6. Exhaust.', { dmg: 17, heal: 8 }, 'Deal 17 damage to ALL spirits. Heal 8. Exhaust.'),
  C('dawn-souffle', 'Dawn Soufflé', 2, 'attack', 'rare', 'souffle', { dmg: 16, sugar: 2 }, 'Deal 16 damage. Gain 2 Sugar Rush.', { dmg: 21 }, 'Deal 21 damage. Gain 2 Sugar Rush.'),
  C('sugar-comet', 'Sugar Comet', 2, 'attack', 'rare', 'comet', { dmg: 18, caramE: 2 }, 'Deal 18 damage. Apply 2 Caramelized.', { dmg: 24 }, 'Deal 24 damage. Apply 2 Caramelized.'),
  C('jam-clock', 'The Jam Clock', 2, 'power', 'rare', 'clock', { power: 'clock' }, 'Draw 1 extra card each turn.', { cost: 1 }, 'Draw 1 extra card each turn.'),
  C('eternal-oven', 'Eternal Oven', 3, 'power', 'rare', 'oven', { power: 'oven' }, 'Gain 1 extra Oven Heat each turn.', { cost: 2 }, 'Gain 1 extra Oven Heat each turn.'),
  C('grand-service', 'Grand Service', 2, 'skill', 'rare', 'cloche', { block: 12, draw: 2, heat: 1 }, 'Gain 12 Plating. Draw 2 cards. Gain 1 Oven Heat.', { block: 16, draw: 3 }, 'Gain 16 Plating. Draw 3 cards. Gain 1 Oven Heat.'),
  C('moonberry-tart', 'Moonberry Tart', 1, 'attack', 'rare', 'tart', { dmg: 8, hits: 2, heal: 2 }, 'Deal 8 damage twice. Heal 2.', { dmg: 11 }, 'Deal 11 damage twice. Heal 2.'),
  C('crumb-avalanche', 'Crumb Avalanche', 3, 'attack', 'rare', 'avalanche', { dmg: 9, hits: 3, aoe: 1 }, 'Deal 9 damage 3 times to ALL spirits.', { dmg: 12 }, 'Deal 12 damage 3 times to ALL spirits.'),
  C('first-light-brioche', 'First-Light Brioche', 1, 'skill', 'rare', 'brioche', { sugar: 1, draw: 2, heal: 3, exhaust: 1 }, 'Gain 1 Sugar Rush. Draw 2 cards. Heal 3. Exhaust.', { sugar: 2, heal: 5 }, 'Gain 2 Sugar Rush. Draw 2 cards. Heal 5. Exhaust.'),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const REWARD_POOL = CARDS.filter(c => c.rarity !== 'starter');

// A card instance in a deck: { id, up } — the definition plus whether it is upgraded.
export function cardDef(inst) { return CARD_BY_ID[inst.id]; }
export function cardFx(inst) {
  const d = cardDef(inst);
  return inst.up ? { ...d.fx, ...d.up } : d.fx;
}
export function cardCost(inst) {
  const d = cardDef(inst);
  return inst.up && d.up.cost !== undefined ? d.up.cost : d.cost;
}
export function cardName(inst) { return cardDef(inst).name + (inst.up ? '+' : ''); }
export function cardText(inst) { const d = cardDef(inst); return inst.up ? d.upText : d.text; }

// ---- hungry spirits -------------------------------------------------------
// moves cycle in order (the intent badge always shows the next one):
//   atk n · multi n×h · block n · buff (+Sugar Rush) · debuff sour|caram|jam
const E = (id, name, hp, tier, look, moves, blurb) => ({ id, name, hp, tier, look, moves, blurb });
export const ENEMIES = [
  E('puffling', 'Puffling', [26, 32], 'normal', { body: 'round', skin: '#f3d9c8', trim: '#c96f4a', acc: 'tuft', eyes: 'sleepy' },
    [{ k: 'atk', n: 6 }, { k: 'atk', n: 8 }, { k: 'block', n: 6 }], 'A flour-dusted dumpling ghost. Mostly harmless, entirely hungry.'),
  E('mothwaiter', 'Moth Waiter', [24, 30], 'normal', { body: 'tall', skin: '#d8cdea', trim: '#6b5b95', acc: 'bowtie', eyes: 'round' },
    [{ k: 'atk', n: 5 }, { k: 'debuff', s: 'jam' }, { k: 'multi', n: 3, h: 2 }], 'Still carrying a tray from a banquet that ended a century ago.'),
  E('jam-imp', 'Jam Imp', [28, 34], 'normal', { body: 'drop', skin: '#e8a2b8', trim: '#a63d63', acc: 'horns', eyes: 'mischief' },
    [{ k: 'debuff', s: 'caram' }, { k: 'atk', n: 9 }, { k: 'atk', n: 7 }], 'Sticky fingers, stickier plans.'),
  E('teapot-ghost', 'Teapot Ghost', [34, 42], 'normal', { body: 'wide', skin: '#bcd8d2', trim: '#3f7d74', acc: 'spout', eyes: 'sleepy' },
    [{ k: 'block', n: 9 }, { k: 'atk', n: 10 }, { k: 'buff' }], 'It whistles when it is about to be rude.'),
  E('crust-golem', 'Crust Golem', [44, 54], 'normal', { body: 'wide', skin: '#d9b382', trim: '#8a5a33', acc: 'cracks', eyes: 'round' },
    [{ k: 'atk', n: 12 }, { k: 'block', n: 12 }, { k: 'atk', n: 14 }], 'Baked too long, forgotten too often. Now it knocks.'),
  E('sugar-sprite', 'Sugar Sprite', [22, 28], 'normal', { body: 'drop', skin: '#f7e3ee', trim: '#d16ba5', acc: 'wings', eyes: 'mischief' },
    [{ k: 'multi', n: 2, h: 3 }, { k: 'buff' }, { k: 'multi', n: 3, h: 3 }], 'A sparkle with an appetite.'),
  E('sour-shade', 'Sour Shade', [30, 38], 'normal', { body: 'tall', skin: '#cfe3b8', trim: '#5d7d3a', acc: 'hood', eyes: 'sleepy' },
    [{ k: 'debuff', s: 'sour' }, { k: 'atk', n: 9 }, { k: 'debuff', s: 'sour' }, { k: 'atk', n: 11 }], 'Everything it touches tastes of unripe plums.'),
  E('lantern-wisp', 'Lantern Wisp', [32, 40], 'normal', { body: 'round', skin: '#eec27f', trim: '#b97a1e', acc: 'lantern', eyes: 'round' },
    [{ k: 'atk', n: 8 }, { k: 'buff' }, { k: 'atk', n: 12 }], 'It guides travellers home, then eats their supper.'),
  E('duchess', 'Duchess of Leftovers', [78, 88], 'elite', { body: 'tall', skin: '#e6d3f2', trim: '#7b4b94', acc: 'crown', eyes: 'mischief' },
    [{ k: 'multi', n: 4, h: 3 }, { k: 'debuff', s: 'caram' }, { k: 'atk', n: 16 }, { k: 'block', n: 14 }], 'She has never once been served first. She remembers.'),
  E('collector', 'The Crumb Collector', [84, 96], 'elite', { body: 'wide', skin: '#cbb59a', trim: '#6e4f2a', acc: 'sack', eyes: 'round' },
    [{ k: 'atk', n: 14 }, { k: 'buff' }, { k: 'multi', n: 5, h: 3 }, { k: 'block', n: 16 }], 'Every crumb you drop, it keeps. Every single one.'),
  E('hollow-feast', 'The Hollow Feast', [165, 165], 'boss', { body: 'boss', skin: '#d9c2ef', trim: '#4a2d63', acc: 'cloche', eyes: 'hollow' },
    [{ k: 'atk', n: 15 }, { k: 'debuff', s: 'jam' }, { k: 'multi', n: 5, h: 3 }, { k: 'block', n: 18 }, { k: 'atk', n: 19 }, { k: 'debuff', s: 'caram' }],
    'A banquet with nobody at the table, hungry since the first oven was lit. Feed it, or be the final course.'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e => [e.id, e]));

// ---- kitchen charms (relics) ----------------------------------------------
const R = (id, name, art, text) => ({ id, name, art, text });
export const RELICS = [
  R('copper-kettle', 'Copper Kettle', 'kettle', 'Start each combat with 1 extra Oven Heat.'),
  R('wooden-spoon', 'Wooden Spoon', 'spoon', 'Your first attack each combat deals 5 extra damage.'),
  R('jam-jar', 'Jam Jar', 'jam', 'Heal 3 HP after each combat.'),
  R('silver-whisk', 'Silver Whisk', 'whisk', 'Draw 1 extra card on the first turn of each combat.'),
  R('oven-glove', 'Oven Glove', 'mitts', 'Start each combat with 6 Plating.'),
  R('moon-sugar', 'Moon Sugar', 'sugar', 'Start each combat with 1 Sugar Rush.'),
  R('honey-dip', 'Honey Dipper', 'honeycomb', 'Earn 25% more Crumbs from spirits.'),
  R('recipe-ribbon', 'Recipe Ribbon', 'ribbon', 'Everything in the Night Market costs 20% less.'),
  R('crumb-magnet', 'Crumb Magnet', 'magnet', 'Card rewards offer 4 recipes instead of 3.'),
  R('dawn-bell', 'Dawn Bell', 'bell', 'Resting heals 50% more.'),
  R('pepper-mill', 'Pepper Mill', 'pepper', 'Every 3rd card you play each combat deals 4 damage to a random spirit.'),
  R('flour-sack', 'Flour Sack', 'flour', 'Gain 8 Max HP and heal 8, right away.'),
  R('star-anise', 'Star Anise', 'star', 'Your attacks deal 3 extra damage to Elites and the Boss.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));

// ---- night-market happenings (event nodes) ---------------------------------
// choice fx: heal, hurt, crumbs, loseCrumbs, card (random reward), relic,
// upgrade (random card), remove (random starter), maxhp
export const EVENTS = [
  { id: 'cat', title: 'The Bakery Cat', art: 'cat',
    body: 'A round orange cat is asleep on your warmest shelf, one paw draped over a jar of candied violets. It opens one eye. A bargain is clearly expected.',
    choices: [
      { label: 'Trade a saucer of milk', sub: 'Heal 12 HP', fx: { heal: 12 } },
      { label: 'Ask for its secret', sub: 'Gain a random recipe card', fx: { card: 1 } },
      { label: 'Shoo it gently', sub: 'Nothing happens. It judges you.', fx: {} },
    ] },
  { id: 'fountain', title: 'The Crumbling Fountain', art: 'fountain',
    body: 'In the market square, a fountain runs with warm spiced milk. Coins glint at the bottom — and something pale is counting them.',
    choices: [
      { label: 'Drink deeply', sub: 'Heal 16 HP, gain 1 Sour next combat… it is very rich', fx: { heal: 16 } },
      { label: 'Fish for coins', sub: 'Gain 45 Crumbs, lose 6 HP to the counting thing', fx: { crumbs: 45, hurt: 6 } },
      { label: 'Leave an offering', sub: 'Pay 20 Crumbs, gain a kitchen charm', fx: { loseCrumbs: 20, relic: 1 } },
    ] },
  { id: 'traveller', title: 'A Traveller at Closing Time', art: 'lantern',
    body: 'A hooded traveller knocks three times, exactly as the old stories warn. "One warm roll," she says, "and I will show you a recipe no living baker knows."',
    choices: [
      { label: 'Bake her the roll', sub: 'Lose 5 HP of effort, gain a rare recipe', fx: { hurt: 5, rareCard: 1 } },
      { label: 'Sell her yesterday’s loaf', sub: 'Gain 35 Crumbs', fx: { crumbs: 35 } },
      { label: 'Pretend to be closed', sub: 'Heal 6 HP in the quiet', fx: { heal: 6 } },
    ] },
  { id: 'oven-song', title: 'The Oven Sings', art: 'oven',
    body: 'Your oldest oven hums a tune in a key that does not exist. The dough inside is rising into the shape of a small, patient face.',
    choices: [
      { label: 'Sing along', sub: 'Upgrade a random recipe', fx: { upgrade: 1 } },
      { label: 'Feed it your oldest recipe', sub: 'Remove a starter card from your book', fx: { remove: 1 } },
      { label: 'Bank the fire and rest', sub: 'Heal 10 HP', fx: { heal: 10 } },
    ] },
  { id: 'parade', title: 'The Paper Lantern Parade', art: 'lantern',
    body: 'A hundred paper lanterns drift down the street on invisible hands. Each carries a wish, a name, or a very small cake.',
    choices: [
      { label: 'Catch a falling lantern', sub: 'Gain a kitchen charm, lose 8 HP in the scramble', fx: { relic: 1, hurt: 8 } },
      { label: 'Watch from the doorway', sub: 'Gain 6 Max HP — some nights just fill you up', fx: { maxhp: 6 } },
      { label: 'Sell cakes to the parade', sub: 'Gain 55 Crumbs', fx: { crumbs: 55 } },
    ] },
  { id: 'well', title: 'The Wishing Well of Salt', art: 'jar',
    body: 'Bakers whisper that this well trades fairly: a pinch of you for a pinch of luck. The water below smells of rain and rosemary.',
    choices: [
      { label: 'Offer a memory', sub: 'Lose 7 HP, upgrade a random recipe', fx: { hurt: 7, upgrade: 1 } },
      { label: 'Offer Crumbs', sub: 'Pay 30 Crumbs, heal 18 HP', fx: { loseCrumbs: 30, heal: 18 } },
      { label: 'Offer nothing', sub: 'Walk on into the lantern light', fx: {} },
    ] },
];
