// Re-runnable capture for TFT Lab. Starts the static server, captures, stops.
// usage: node tft-lab.mjs [img|video]
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
const require = createRequire('C:/Projects/tft-lab/package.json');
const { chromium } = require('playwright');

const REPO = 'C:/Projects/tft-lab';
const OUT = 'C:/Projects/portfolio-raw/tft-lab';
const IMG = `${OUT}/img`, VID = `${OUT}/video`, TMP = `${OUT}/.tmp`;
for (const d of [IMG, VID, TMP]) fs.mkdirSync(d, { recursive: true });
const PORT = 4179, BASE = `http://localhost:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const only = process.argv[2];

const server = spawn('node', ['scripts/serve-out.mjs', String(PORT)], { cwd: REPO, stdio: 'ignore' });
await sleep(1200);
const browser = await chromium.launch();

// ---------- stills ----------
const VIEWS = [
  ['home', '/'], ['set-comps', '/set/comps/'], ['trainer', '/trainer/'], ['trainer-path', '/trainer/path/'],
  ['drill-positioning', '/trainer/positioning/'], ['drill-econ', '/trainer/econ/'], ['puzzles', '/trainer/puzzles/iron-silver/'],
  ['trainer-ai', '/trainer/ai/'], ['lab-board', '/lab/board/'], ['lab-odds', '/lab/odds/'], ['lab-study-hall', '/lab/study-hall/'],
];
async function settle(p) { await p.waitForLoadState('networkidle'); await sleep(900); }
async function stills() {
  for (const [tag, vp] of [['desktop', { width: 1440, height: 900, dsf: 2 }], ['mobile', { width: 390, height: 844, dsf: 3 }]]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dsf, isMobile: tag === 'mobile', hasTouch: tag === 'mobile' });
    const p = await ctx.newPage();
    for (const [name, url] of VIEWS) {
      await p.goto(BASE + url); await settle(p);
      await p.screenshot({ path: `${IMG}/${name}-${tag}-fold.png` });
      await p.screenshot({ path: `${IMG}/${name}-${tag}-full.png`, fullPage: true });
    }
    await p.goto(BASE + '/'); await settle(p);
    if (tag === 'desktop') await p.keyboard.press('Control+k'); else await p.getByRole('button', { name: /search/i }).first().click();
    await sleep(600); await p.keyboard.type('econ', { delay: 90 }); await sleep(900);
    await p.screenshot({ path: `${IMG}/search-${tag}-fold.png` });
    await ctx.close();
  }
}

// ---------- video helpers ----------
const CURSOR = `(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;z-index:2147483647;width:18px;height:18px;border-radius:50%;background:rgba(240,200,90,.85);border:2px solid #fff;pointer-events:none;left:-30px;top:-30px;transform:translate(-50%,-50%);box-shadow:0 0 12px rgba(240,200,90,.8)';
addEventListener('DOMContentLoaded',()=>document.documentElement.appendChild(d));addEventListener('mousemove',e=>{d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'},true);})();`;
async function recorder(name, fn) {
  if (process.argv[3] && !name.includes(process.argv[3])) return;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, recordVideo: { dir: TMP, size: { width: 1440, height: 900 } } });
  await ctx.addInitScript(CURSOR);
  const p = await ctx.newPage();
  const t0 = Date.now(); const chapters = [];
  const chap = (title, description) => chapters.push({ t: +((Date.now() - t0) / 1000).toFixed(2), title, description });
  const ctl = {
    p, chap, ms: 28, ds: 35,
    move: async (loc, o = {}) => { const b = await loc.boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x, y, { steps: o.steps ?? ctl.ms }); return [x, y]; },
    click: async (loc) => { await ctl.move(loc); await sleep(ctl.ms > 12 ? 250 : 80); await p.mouse.down(); await sleep(60); await p.mouse.up(); await sleep(ctl.ms > 12 ? 700 : 250); },
    drag: async (from, to) => { const [x, y] = await ctl.move(from); await sleep(ctl.ms > 12 ? 200 : 60); await p.mouse.down(); await p.mouse.move(x + 10, y + 10, { steps: 3 }); const b = await to.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: ctl.ds }); await sleep(ctl.ms > 12 ? 250 : 80); await p.mouse.up(); await sleep(ctl.ms > 12 ? 800 : 250); },
  };
  try { await fn(ctl); } catch (e) { console.log(name, 'ERROR', e.message.split('\n')[0]); }
  const dur = +((Date.now() - t0) / 1000).toFixed(2);
  const vpath = await p.video().path(); await ctx.close();
  const base = `${VID}/${name}`;
  fs.copyFileSync(vpath, `${base}.webm`);
  execFileSync('ffmpeg', ['-y', '-i', `${base}.webm`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-movflags', '+faststart', '-pix_fmt', 'yuv420p', `${base}.mp4`], { stdio: 'ignore' });
  execFileSync('ffmpeg', ['-y', '-ss', String(Math.min(3, dur / 2)), '-i', `${base}.mp4`, '-frames:v', '1', `${base}-poster.png`], { stdio: 'ignore' });
  fs.writeFileSync(`${base}.json`, JSON.stringify({ video: `${name}.mp4`, durationSeconds: dur, note: 'chapter t = seconds from context creation (video start, +/- ~0.3s)', chapters }, null, 2));
  console.log(name, dur, 's');
}
const glide = async (p, total, step = 50) => { for (let d = 0; d < total; d += step) { await p.mouse.wheel(0, Math.sign(total) * step); await sleep(40); } };
const champ = async (p, n) => { await p.locator('input[aria-label="Search champions"]').fill(n); await sleep(250); return p.locator('aside button', { hasText: n }).first(); };
const hex = (p, id) => p.locator(`[data-cursor="${id}"]`);
const ENEMY = [['Sejuani', 'enemy:0,2'], ['Shen', 'enemy:0,4'], ['Caitlyn', 'enemy:2,3']];
const MINE = [['Ornn', 'board:0,2'], ['Leona', 'board:0,4'], ['Kayle', 'board:2,3'], ['Karma', 'board:3,4']];
async function buildBoard(c, pause, n = 99) {
  const { p } = c;
  await c.click(p.locator('button[aria-pressed]', { hasText: /^enemy$/i }));
  for (const [nm, h] of ENEMY.slice(0, n)) { await c.drag(await champ(p, nm), hex(p, h)); await sleep(pause); }
  await c.click(p.locator('button[aria-pressed]', { hasText: /^your board$/i }));
  for (const [nm, h] of MINE.slice(0, n)) { await c.drag(await champ(p, nm), hex(p, h)); await sleep(pause); }
}
async function addItem(c, unitHex) {
  const { p } = c;
  await c.click(p.getByRole('tab', { name: 'ITEMS' }));
  await p.locator('input[aria-label="Search items"]').fill('Bloodthirster'); await sleep(300);
  const item = p.locator('aside button').filter({ hasText: 'Bloodthirster' }).first();
  await c.drag(item, hex(p, unitHex));
  await c.click(p.getByRole('tab', { name: 'CHAMPIONS' }));
}
async function simulate(c) {
  const { p } = c;
  await c.click(p.getByRole('button', { name: /simulate fight/i }));
  await p.getByText(/simulated fights/i).first().waitFor({ timeout: 20000 }).catch(() => {});
  await sleep(1200);
}

async function videos() {
  await recorder('hero-loop', async (c) => {
    const { p } = c;
    c.ms = 8; c.ds = 9;
    await p.goto(BASE + '/lab/board/'); await settle(p); await sleep(500);
    await buildBoard(c, 80, 1);
    await simulate(c);
    await p.mouse.wheel(0, 450); await sleep(1500);
  });

  await recorder('demo-planner-simulator', async (c) => {
    const { p } = c; c.ms = 16; c.ds = 20;
    c.chap('Open planner', 'The Team Planner opens in versus mode with an empty board each side.');
    await p.goto(BASE + '/lab/board/'); await settle(p); await sleep(1200);
    c.chap('Build enemy board', 'Drag champions from the picker onto the enemy hexes (dnd-kit pointer drag).');
    await c.click(p.locator('button[aria-pressed]', { hasText: /^enemy$/i }));
    for (const [n, h] of ENEMY) await c.drag(await champ(p, n), hex(p, h));
    c.chap('Build your board', 'Switch to your side and place four champions; the trait tracker updates live.');
    await c.click(p.locator('button[aria-pressed]', { hasText: /^your board$/i }));
    for (const [n, h] of MINE) { await c.drag(await champ(p, n), hex(p, h)); await sleep(500); }
    c.chap('Equip an item', 'Open the Items tab and drag an item onto a champion.');
    await addItem(c, 'board:2,3'); await sleep(1000);
    c.chap('Run the simulator', 'Run 200 fights and read win rate and per-unit results.');
    await simulate(c);
    await p.screenshot({ path: `${IMG}/lab-board-built-sim-desktop-fold.png` });
    await p.mouse.wheel(0, 450); await sleep(2500);
    await p.mouse.wheel(0, 450); await sleep(2500);
    c.chap('Done', 'End of demo.'); await sleep(800);
  });

  await recorder('demo-drill-hint-solution', async (c) => {
    const { p } = c;
    c.chap('Open a drill', 'Positioning drill: a 2-cost carry sits on the bench; place it where it belongs.');
    await p.goto(BASE + '/trainer/positioning/'); await settle(p); await sleep(2000);
    c.chap('Ask for a hint', 'The hint nudges without giving the answer.');
    await c.click(p.getByRole('button', { name: /hint/i })); await sleep(2500);
    c.chap('Place the unit', 'Drag the bench unit onto the board (a wrong spot on purpose) to see the feedback.');
    await c.drag(hex(p, 'bench:0'), hex(p, 'board:0,5')); await sleep(1000);
    c.chap('Submit', 'Submit the answer.');
    await c.click(p.getByRole('button', { name: 'Submit' })); await sleep(2500);
    c.chap('Solution drawn', 'Feedback explains the mistake and draws the accepted hexes as a solution diagram, with the principle and guide link.');
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await sleep(1500);
    await p.getByText('Solution', { exact: true }).first().evaluate((e) => e.scrollIntoView({ behavior: 'smooth', block: 'center' })); await sleep(1800);
    await p.screenshot({ path: `${IMG}/drill-solution-desktop-fold.png` });
    await sleep(4000);
  });

  await recorder('demo-puzzle', async (c) => {
    const { p } = c;
    c.chap('Open puzzles', 'Tiered tactics puzzles (Iron-Silver).');
    await p.goto(BASE + '/trainer/puzzles/iron-silver/'); await settle(p); await sleep(2500);
    c.chap('Read the position', 'Read the scenario and the answer options.');
    await sleep(2500);
    c.chap('Choose an answer', 'Pick an option with the mouse.');
    const opt = p.locator('fieldset button').first();
    if (await opt.count()) await c.click(opt);
    await sleep(1200);
    c.chap('Submit and review', 'Submit to see correctness, explanation and principle.');
    await c.click(p.getByRole('button', { name: 'Submit' })); await sleep(3000);
    await p.screenshot({ path: `${IMG}/puzzle-feedback-desktop-fold.png` });
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await sleep(1500);
    await p.getByText('Principle', { exact: true }).first().evaluate((e) => e.scrollIntoView({ behavior: 'smooth', block: 'center' })); await sleep(3500);
  });

  await recorder('demo-search', async (c) => {
    const { p } = c;
    c.chap('Open the site', 'Landing on the comps-first home page.');
    await p.goto(BASE + '/'); await settle(p); await sleep(2000);
    c.chap('Open search', 'Ctrl+K opens the global search palette.');
    await p.keyboard.press('Control+k'); await sleep(1200);
    c.chap('Type a query', 'Results filter as you type across champions, items, guides and drills.');
    await p.keyboard.type('economy', { delay: 140 }); await sleep(2200);
    await p.screenshot({ path: `${IMG}/search-results-desktop-fold.png` });
    c.chap('Keyboard navigation', 'Arrow keys move through results.');
    await p.keyboard.press('ArrowDown'); await sleep(900); await p.keyboard.press('ArrowDown'); await sleep(1200);
    c.chap('Jump to a result', 'Enter navigates straight to the page.');
    await p.keyboard.press('Enter'); await settle(p); await sleep(2500);
  });
}

try {
  if (only !== 'video') await stills();
  if (only !== 'img') await videos();
} finally { await browser.close(); server.kill(); fs.rmSync(TMP, { recursive: true, force: true }); }
