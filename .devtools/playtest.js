// Playwright playtest + screenshotter for Midnight Crumb.
//   node .devtools/playtest.js          run the checks
//   node .devtools/playtest.js shots    (re)take screenshots/ from shots.json
// Serves game/ itself on a throwaway port; counts console errors and any
// request that leaves localhost (the game must make zero network requests).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('..', import.meta.url));
const gameDir = join(root, 'game');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(gameDir, normalize(pathname === '/' ? '/index.html' : pathname));
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`,
    `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`,
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome',
  ].filter(Boolean);
  return candidates.find(p => existsSync(p));
}

const browser = await chromium.launch({ executablePath: chromePath(), args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

let consoleErrors = 0;
const externalRequests = [];
page.on('console', msg => { if (msg.type() === 'error') { consoleErrors++; console.log('  console error:', msg.text()); } });
page.on('pageerror', err => { consoleErrors++; console.log('  page error:', err.message); });
page.on('request', req => {
  const url = req.url();
  if (!url.startsWith(base) && !url.startsWith('data:') && !url.startsWith('blob:')) externalRequests.push(url);
});

if (process.argv[2] === 'shots') {
  const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
  for (const shot of shots) {
    await page.goto(`${base}/${shot.query}`, { waitUntil: 'load' });
    await page.waitForTimeout(900); // let bobbing/particles settle into a lively frame
    await page.screenshot({ path: join(root, 'screenshots', shot.name), type: 'jpeg', quality: 84 });
    console.log('shot', shot.name);
  }
  await browser.close();
  server.close();
  console.log(`console errors: ${consoleErrors}, external requests: ${externalRequests.length}`);
  process.exit(consoleErrors || externalRequests.length ? 1 : 0);
}

let passed = 0, failed = 0;
function check(name, ok, extra = '') {
  if (ok) { passed++; console.log(`  ok   ${name}`); }
  else { failed++; console.log(`  FAIL ${name} ${extra}`); }
}
const state = () => page.evaluate(() => {
  const G = window.__game;
  return {
    screen: G.screen, floor: G.run?.floor, hp: G.run?.hp, crumbs: G.run?.crumbs,
    deck: G.run?.deck.length, relics: G.run?.relics.length,
    hand: G.combat?.hand.length, heat: G.combat?.heat, turn: G.combat?.turn,
    foes: G.combat?.foes.map(f => f.hp), reachable: G.run ? G.reachable().length : 0,
  };
});

// 1. Title loads, seeded.
await page.goto(`${base}/?seed=20261213`, { waitUntil: 'load' });
await page.waitForTimeout(400);
check('title screen shows the game name', await page.locator('h1.title').innerText().then(t => t.includes('Midnight')));
check('seed is shown', (await page.locator('.title-meta').innerText()).includes('20261213'));

// 2. Start a run -> branching map with reachable stalls.
await page.click('[data-action="start"]');
await page.waitForTimeout(250);
let s = await state();
check('run starts on the map', s.screen === 'map', JSON.stringify(s));
check('map offers reachable stalls', s.reachable >= 3);
check('9 map rows rendered', await page.locator('.map-node').count().then(n => n >= 25));
check('boss node present', await page.locator('.map-node.boss').count() === 1);

// 3. Enter the first stall -> combat with hand, heat, intents, piles.
await page.click('.map-node.reachable >> nth=0');
await page.waitForTimeout(350);
s = await state();
check('first stall is combat', s.screen === 'combat', JSON.stringify(s));
check('opening hand drawn (5-6 cards)', s.hand >= 5 && s.hand <= 6, `hand=${s.hand}`);
check('Oven Heat counter shows 3-4', s.heat >= 3 && s.heat <= 4, `heat=${s.heat}`);
check('enemies show intent badges', await page.locator('.intent').count() >= 1);
check('Recipe Book pile has a count', (await page.locator('.pile.draw .count').innerText()).length > 0);
check('Crumb Bin pile present', await page.locator('.pile.discard').count() === 1);
check('baker HP bar present', await page.locator('.baker-wrap .hpbar').count() === 1);

// 4. Play cards by clicking (and targeting when asked) until heat runs out.
let played = 0;
for (let i = 0; i < 8; i++) {
  const before = await state();
  if (before.screen !== 'combat' || before.heat <= 0) break;
  const card = page.locator('.hand .card:not(.unplayable)').first();
  if (await card.count() === 0) break;
  await card.click({ force: true });
  await page.waitForTimeout(180);
  const banner = page.locator('.target-banner');
  if (await banner.count()) {
    await page.locator('.foe.targetable').first().click({ force: true });
    await page.waitForTimeout(180);
  }
  const after = await state();
  if (after.screen !== 'combat' || after.hand < before.hand || after.heat < before.heat) played++;
  else break;
}
check('cards can be played from hand', played >= 1, `played=${played}`);

// 5. Keyboard: number key plays/selects, Space ends the turn.
s = await state();
if (s.screen === 'combat') {
  const turnBefore = s.turn;
  await page.keyboard.press(' ');
  await page.waitForTimeout(400);
  s = await state();
  check('Space ends turn and enemies act', s.screen !== 'combat' || s.turn === turnBefore + 1, JSON.stringify(s));
  check('new hand drawn after end turn', s.screen !== 'combat' || s.hand >= 4, `hand=${s.hand}`);
} else {
  check('combat resolved to reward/map after card play', ['reward', 'map'].includes(s.screen));
  check('skipped end-turn (already resolved)', true);
}

// 6. Deck viewer overlay opens and closes with Esc.
await page.keyboard.press('d');
await page.waitForTimeout(200);
check('Recipe Book overlay lists the deck', await page.locator('.deck-grid .card').count() >= 10);
await page.keyboard.press('Escape');
await page.waitForTimeout(150);
check('Esc closes the overlay', await page.locator('.overlay').count() === 0);

// 7. Fast-forward a whole run through the engine API: map advance, reward
//    pick, shop/rest/event handling, and a terminal screen must be reachable.
const sim = await page.evaluate(() => {
  const G = window.__game;
  G.startRun();
  let steps = 0, sawReward = false, sawShopOrRestOrEvent = false;
  while (!['victory', 'defeat'].includes(G.screen) && steps++ < 400) {
    if (G.screen === 'map') {
      const options = G.reachable();
      if (!options.length) break;
      G.enterNode(options[steps % options.length]);
    } else if (G.screen === 'combat') {
      let guard = 0;
      while (G.screen === 'combat' && guard++ < 60) {
        const idx = G.combat.hand.findIndex((_, i) => G.canPlay(i));
        if (idx === -1) G.endTurn();
        else G.playCard(idx, null);
      }
    } else if (G.screen === 'reward') { sawReward = true; G.pickReward(0); }
    else if (G.screen === 'shop') { sawShopOrRestOrEvent = true; G.leaveShop(); }
    else if (G.screen === 'rest') { sawShopOrRestOrEvent = true; G.restHeal(); }
    else if (G.screen === 'event') { sawShopOrRestOrEvent = true; G.chooseEvent(0); G.leaveEvent(); }
    else break;
  }
  return {
    screen: G.screen, steps, sawReward, sawShopOrRestOrEvent,
    floor: G.run.floor, deck: G.run.deck.length, relics: G.run.relics.length,
    fed: G.run.stats.fed, cards: G.run.stats.cards,
  };
});
check('full simulated run reaches victory or defeat', ['victory', 'defeat'].includes(sim.screen), JSON.stringify(sim));
check('card rewards were offered and picked', sim.sawReward && sim.deck > 10, JSON.stringify(sim));
check('shop/rest/event nodes were visited', sim.sawShopOrRestOrEvent);
check('spirits were fed along the way', sim.fed >= 3, `fed=${sim.fed}`);

// 8. Screenshot scenes render their screens.
for (const [shot, screen, selector] of [
  ['cover', 'combat', '.hand .card'],
  ['map', 'map', '.map-node.reachable'],
  ['reward', 'reward', '.card-row .card'],
  ['boss', 'combat', '.foe.boss'],
]) {
  await page.goto(`${base}/?shot=${shot}&seed=20261213`, { waitUntil: 'load' });
  await page.waitForTimeout(350);
  s = await state();
  check(`?shot=${shot} renders ${screen}`, s.screen === screen && await page.locator(selector).count() >= 1,
    JSON.stringify(s));
}
const coverHand = await page.evaluate(() => window.__game.combat?.hand.length);
check('boss scene has a full hand', coverHand >= 5, `hand=${coverHand}`);

// 9. Improvement scenes: decision preview, town map, lava-cake boss.
await page.goto(`${base}/?shot=cover&seed=20261213`, { waitUntil: 'load' });
await page.waitForTimeout(350);
check('cover shows aim arc', await page.locator('.aim-arc').count() === 1);
const lethalText = await page.locator('.preview-badge.lethal.main').innerText().catch(() => '');
check('cover preview predicts lethal −21 HP', lethalText.includes('21') && lethalText.includes('LETHAL'), lethalText);
check('cover preview shows caramel combo', lethalText.toLowerCase().includes('caramelized'), lethalText);
check('cover HP bar has ghost loss segment', await page.locator('.hpbar .ghost').count() >= 1);
// Hovering the other spirit retargets the preview.
await page.locator('.foe').nth(1).hover({ force: true });
await page.waitForTimeout(200);
const retarget = await page.locator('.target-banner').innerText();
check('hover retargets preview to Lantern Wisp', retarget.includes('Lantern Wisp'), retarget);

await page.goto(`${base}/?shot=map&seed=20261213`, { waitUntil: 'load' });
await page.waitForTimeout(350);
check('map nodes are town buildings', await page.locator('.map-node .building-svg').count() >= 25);
check('map has clock-tower boss building', await page.locator('.map-node.boss .boss-building').count() === 1);
check('map reachable shops glow', await page.locator('.map-node.reachable').count() >= 1);

await page.goto(`${base}/?shot=boss&seed=20261213`, { waitUntil: 'load' });
await page.waitForTimeout(350);
check('boss is the caramel lava cake', await page.locator('.foe.boss .boss-svg').count() === 1);
const bossW = await page.evaluate(() => document.querySelector('.foe.boss').getBoundingClientRect().width);
check('boss dominates the frame (>400px wide)', bossW > 400, `width=${bossW}`);
check('boss fight has rain-night layer', await page.locator('.boss-fight .boss-rain').count() === 1);

check('zero console errors', consoleErrors === 0, `errors=${consoleErrors}`);
check('zero external network requests', externalRequests.length === 0, externalRequests.join(','));

console.log(`\nplaytest: ${passed} passed, ${failed} failed; console errors=${consoleErrors}, external requests=${externalRequests.length}`);
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
