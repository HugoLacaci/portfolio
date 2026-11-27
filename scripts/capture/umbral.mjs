// Re-runnable capture for Umbral (public URL). Usage: node umbral.mjs [stills|videos|all]
import fs from 'node:fs';
import path from 'node:path';
import { launch, DESK, MOBILE, sleep, pause, hclick, shot, smoothScroll, recordVideo, convert, rmrf, trimLead } from './_lib.mjs';

const BASE = 'https://hugolacaci.github.io/umbral/';
const OUT = 'C:/Projects/portfolio-raw/umbral';
const IMG = path.join(OUT, 'img'), VID = path.join(OUT, 'video'), WORK = path.join(OUT, '_work');
const STATE = path.join(WORK, 'state.json');
// Answer key built from the (read-only) public content files so the demo mock shows a realistic score.
const CONTENT = 'C:/CHINA/PRACTICA INGLES/web/src/content/toefl/reading';
const correctTexts = new Set(); const ctw = new Map();
try {
  for (const f of fs.readdirSync(CONTENT).filter(f => f.endsWith('.json'))) {
    for (const set of JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8'))) {
      for (const q of set.questions || []) if (q.kind === 'mcq' && Array.isArray(q.options)) correctTexts.add(q.options[q.answer]);
      if (set.task === 'complete-words') ctw.set(set.title, [...set.text.matchAll(/\[\[([^|\]]+)\|([^\]]+)\]\]/g)].map(m => m[1].slice(m[2].length)));
    }
  }
} catch (e) { console.log('answer key unavailable', e.message); }
const mode = process.argv[2] || 'all';
fs.mkdirSync(WORK, { recursive: true }); fs.mkdirSync(IMG, { recursive: true }); fs.mkdirSync(VID, { recursive: true });

const go = async (p, r) => { await p.goto(BASE + '#/' + r, { waitUntil: 'networkidle' }); await sleep(900); };
const btn = (p, re) => p.getByRole('button', { name: re }).last();

async function toEnglish(p) {
  // UI starts in Spanish; header toggle flips ES <-> EN
  const t = p.getByText('ES', { exact: true }).first();
  if (await t.count()) { await hclick(p, t); }
}
async function onboard(p, { shots } = {}) {
  await p.goto(BASE, { waitUntil: 'networkidle' }); await sleep(1200);
  if (shots) await shots('welcome-es', false);
  await toEnglish(p);
  if (shots) await shots('welcome-exam', false);
  await hclick(p, p.getByText('TOEFL iBT').first());
  await hclick(p, btn(p, /Continue/));
  await hclick(p, p.getByPlaceholder(/Your name/));
  await p.keyboard.type('Demo', { delay: 90 }); await pause();
  if (shots) await shots('onboarding-profile', false);
  await hclick(p, btn(p, /Continue/));
  if (shots) await shots('onboarding-tour', false);
  await hclick(p, btn(p, /Start/));
  await sleep(1200);
}
// answer whatever radiogroups are on the page; pick = function(idx)->option index
async function answerGroups(p, pick, human = false, useKey = false, wrongEvery = 5) {
  const n = await p.locator('[role=radiogroup]:has(label)').count();
  for (let i = 0; i < n; i++) {
    let idx = pick(i);
    if (useKey && correctTexts.size && (i + 1) % wrongEvery !== 0) {
      const texts = await p.locator('[role=radiogroup]:has(label)').nth(i).locator('label').allInnerTexts();
      const k = texts.findIndex(t => correctTexts.has(t.replace(/^\s*[A-D]\s*/, '').trim()));
      if (k >= 0) idx = k;
    }
    const lab = p.locator('[role=radiogroup]:has(label)').nth(i).locator('label').nth(idx);
    if (human) await hclick(p, lab); else { await lab.click(); await sleep(150); }
  }
  return n;
}
async function drill(p, count, wrongAt = [], { human = false, shotFn } = {}) {
  const guesses = ['will', 'the', 'have been', 'of', 'did', 'much'];
  for (let k = 0; k < count; k++) {
    const input = p.getByLabel('Your answer');
    if (await input.count()) {
      if (human) await hclick(p, input); 
      await input.pressSequentially(guesses[k % guesses.length], { delay: human ? 90 : 10 }); await pause(500, 800);
      await input.press('Enter');
    } else {
      const opts = p.locator('main p + div button');
      const target = opts.nth(wrongAt.includes(k) ? 3 : (k % 3));
      if (human) await hclick(p, target); else { await target.click(); await sleep(250); }
    }
    if (k === 0 && shotFn) await shotFn();
    await sleep(human ? 1700 : 250);
    const next = p.getByRole('button', { name: /^(Next|Finish|See results)/ });
    if (await next.count()) { if (human) await hclick(p, next.last()); else { await next.last().click(); await sleep(300); } }
  }
}
async function runMock(p, { human = false, onPage, onReport } = {}) {
  await btn(p, /Begin section/).click(); await sleep(1500);
  let seen = new Set();
  for (let i = 0; i < 30; i++) {
    if (p.url().includes('/exam/report/')) break;
    const key = (await p.locator('body').innerText()).slice(0, 120) + i;
    if (onPage) await onPage(i, p);
    if (await p.locator('[role=radiogroup]:has(label)').count()) await answerGroups(p, () => 1, human, true);
    else {
      // fill-in (Complete the Words): type a letter into empty inputs if any
      const title = (await p.locator('h2').first().innerText().catch(() => '')).trim();
      const rem = ctw.get(title);
      const ins = p.locator('input[aria-label^="Blank"]');
      const cnt = await ins.count();
      for (let j = 0; j < cnt; j++) {
        if (human && j < 5) await hclick(p, ins.nth(j));
        const val = rem ? (rem[j] ?? '') : 'e';
        if (human && j < 5) await ins.nth(j).pressSequentially(val, { delay: 70 }); else await ins.nth(j).fill(val).catch(() => {});
        if (human && j < 5) await sleep(250);
      }
    }
    const nx = p.getByRole('button', { name: /^(Next|Continue|Submit|Finish)/i }).last();
    if (!(await nx.count())) break;
    if (human) await hclick(p, nx); else { await nx.click().catch(() => {}); await sleep(700); }
    // a confirm dialog may appear
    const yes = p.getByRole('button', { name: /^(Yes|Confirm|Submit|End section|Finish)/i });
    if (await yes.count() && (await yes.last().isVisible().catch(() => false))) { await yes.last().click().catch(() => {}); await sleep(700); }
  }
  await p.waitForURL(/exam\/report/, { timeout: 15000 }).catch(() => {});
  await sleep(1500);
}

/* ------------------------------ STILLS ------------------------------ */
async function stills(browser) {
  const ctx = await browser.newContext({ viewport: DESK, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const D = (name, full = true) => shot(p, IMG, 'desktop-' + name, { full, vp: true });
  await onboard(p, { shots: D });
  await D('dashboard-empty');

  // practice: drill with wrong answer + feedback
  await go(p, 'practice'); await D('practice-home');
  await go(p, 'practice/drills'); await D('drills-start', false);
  await drill(p, 7, [0, 3], { shotFn: () => D('drill-feedback-wrong', false) });
  await sleep(500); await D('drills-progress', false);
  // reading passage with feedback
  await go(p, 'practice/toefl.passage'); await D('practice-list');
  await go(p, 'practice/toefl.passage/toefl-ap-01'); await D('passage-exam-ui');
  await answerGroups(p, (g) => (g === 1 ? 0 : 1));
  await btn(p, /Check answers/).click(); await sleep(1200);
  await D('passage-feedback');
  await go(p, 'practice/toefl.ctw/toefl-ctw-01'); await D('ctw-item', false);

  // vocabulary / SRS
  await go(p, 'study/vocab'); await D('vocab-home');
  await go(p, 'study/deck/awl-1'); await D('flashcard-front', false);
  const grades = ['Good', 'Again', 'Easy', 'Good', 'Hard', 'Good', 'Easy', 'Good'];
  for (let i = 0; i < grades.length; i++) {
    await p.getByText(/Tap or press/).click().catch(() => {}); await sleep(500);
    if (i === 0) await D('flashcard-back', false);
    await btn(p, new RegExp('^' + grades[i])).click(); await sleep(500);
  }
  await p.getByRole('radio', { name: /List/ }).click(); await sleep(600); await D('deck-list');
  await p.getByRole('radio', { name: /Test/ }).click(); await sleep(700); await D('deck-test', false);
  await go(p, 'study'); await D('study-guides');
  await go(p, 'study/grammar'); await D('study-grammar', false);

  // timed mock -> report
  await go(p, 'exam'); await D('exam-home');
  await go(p, 'exam/run/toefl/1/reading'); await D('mock-directions', false);
  let reportUrl = null, shotsDone = 0;
  await runMock(p, { onPage: async (i) => {
    if (i === 0) await D('mock-timed-ctw', false);
    if (i === 2 && shotsDone === 0) { shotsDone = 1; }
    if (await p.locator('[role=radiogroup]:has(label)').count() && shotsDone < 2 && i >= 3) { shotsDone = 2; await sleep(600); await D('mock-timed-reading', false); }
  } });
  reportUrl = p.url(); fs.writeFileSync(path.join(WORK, 'report-url.txt'), reportUrl);
  await D('score-report');

  // populated dashboard, plan, history, settings
  await go(p, ''); await sleep(800);
  await D('dashboard');
  const plan = p.locator('summary', { hasText: /Weekly plan/ });
  if (await plan.count()) { await plan.click(); await sleep(600); await D('study-plan'); }
  await go(p, 'history'); await D('history');
  await go(p, 'settings'); await D('settings');
  await ctx.storageState({ path: STATE, indexedDB: true });
  // dark + IELTS variants
  await go(p, ''); await p.getByRole('button', { name: 'Dark mode' }).first().click(); await sleep(600); await D('dashboard-dark', false);
  await p.getByRole('button', { name: 'Dark mode' }).first().click().catch(() => {});
  await ctx.close();

  // IELTS dashboard (fresh state, separate context)
  const c2 = await browser.newContext({ viewport: DESK, deviceScaleFactor: 2, storageState: STATE });
  const p2 = await c2.newPage(); await go(p2, '');
  await p2.getByRole('radio', { name: 'IELTS' }).first().click(); await sleep(1500);
  await shot(p2, IMG, 'desktop-dashboard-ielts', { full: false });
  await c2.close();

  await ctx.close().catch(() => {});
}

async function mobileStills(browser) {
  let reportUrl = null; try { reportUrl = fs.readFileSync(path.join(WORK, 'report-url.txt'), 'utf8'); } catch {}
  /* ---------- mobile ---------- */
  const mopts = { viewport: MOBILE, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
  const mc = await browser.newContext(mopts); const m = await mc.newPage();
  const M = (name, full = true) => shot(m, IMG, 'mobile-' + name, { full });
  await m.goto(BASE, { waitUntil: 'networkidle' }); await sleep(1000); await M('welcome-es', false);
  await toEnglish(m); await M('welcome-exam', false);
  await m.getByRole('button', { name: /Continue/ }).last().click(); await sleep(700);
  await m.getByPlaceholder(/Your name/).fill('Demo'); await M('onboarding-profile', false);
  await mc.close();

  const mc2 = await browser.newContext({ ...mopts, storageState: STATE }); const q = await mc2.newPage();
  const M2 = (name, full = true) => shot(q, IMG, 'mobile-' + name, { full });
  await go(q, ''); await M2('dashboard');
  await go(q, 'practice'); await M2('practice-home');
  await go(q, 'practice/drills'); await M2('drills-start', false);
  await q.locator('main p + div button, input[aria-label="Your answer"]').first().tap().catch(()=>{}); await sleep(300); await M2('drill-feedback', false);
  await go(q, 'practice/toefl.passage/toefl-ap-02'); await M2('passage', false);
  await go(q, 'study/deck/awl-2'); await M2('flashcard-front', false);
  await q.getByText(/Tap or press/).tap().catch(() => {}); await sleep(600); await M2('flashcard-back', false);
  await go(q, 'study/vocab'); await M2('vocab-home');
  await go(q, 'exam'); await M2('exam-home');
  await go(q, 'exam/run/toefl/2/reading'); await M2('mock-directions', false);
  await q.getByRole('button', { name: /Begin section/ }).tap(); await sleep(1500); await M2('mock-timed', false);
  await go(q, 'history'); await M2('history');
  if (reportUrl) { await q.goto(reportUrl, { waitUntil: 'networkidle' }); await sleep(1200); await M2('score-report'); }
  await go(q, ''); const plan2 = q.locator('summary', { hasText: /Weekly plan/ });
  if (await plan2.count()) { await plan2.evaluate(e => e.click()); await sleep(500); await M2('study-plan', false); }
  await go(q, 'settings'); await M2('settings');
  await mc2.close();
}

/* ------------------------------ VIDEOS ------------------------------ */
async function videos(browser) {
  const only = process.env.ONLY;
  const withState = { storageState: STATE };

  // 1) HERO LOOP (~10 s): dashboard, hover cards, scroll, dark mode flip and back
  const hero = 'umbral-hero-loop';
  await recordVideo({ browser, name: hero, outDir: VID, ctxOpts: withState, fn: async (p, mark) => {
    await go(p, ''); await p.mouse.move(700, 300);
    mark('Dashboard', 'Daily plan, streak, estimated score and weak points at a glance');
    await sleep(500);
    for (const x of [450, 760, 1050, 1290]) { await p.mouse.move(x, 190, { steps: 18 }); await sleep(120); }
    await smoothScroll(p, 560, 1100); await sleep(300);
    await p.mouse.move(900, 500, { steps: 20 });
    await smoothScroll(p, 0, 1000); await sleep(200);
    mark('Light / dark', 'Theme switch');
    const dm = p.getByRole('button', { name: 'Dark mode' }).first();
    await hclick(p, dm); await sleep(500);
    await hclick(p, p.getByRole('button', { name: /light mode|Light mode|Dark mode/i }).first()); await sleep(300);
  } });
  { const j = JSON.parse(fs.readFileSync(path.join(VID, hero + '.json'), 'utf8')); trimLead(VID, hero, Math.max(0, j.chapters[0].t - 0.15)); }
  convert(VID, hero, 2);
  if (only === 'hero') return;

  // 2) DEMO 1: onboarding -> practice with feedback
  const d1 = 'umbral-demo-onboarding-practice';
  await recordVideo({ browser, name: d1, outDir: VID, fn: async (p, mark) => {
    mark('Welcome', 'Choose the exam; UI language switch to English');
    await p.goto(BASE, { waitUntil: 'networkidle' }); await sleep(1800);
    await toEnglish(p); await sleep(900);
    await hclick(p, p.getByText('TOEFL iBT').first());
    await hclick(p, btn(p, /Continue/));
    mark('Profile and target', 'Name, target score per skill and daily minutes');
    await hclick(p, p.getByPlaceholder(/Your name/)); await p.keyboard.type('Demo', { delay: 110 }); await pause(900, 1300);
    await hclick(p, p.getByRole('button', { name: 'KAIST', exact: true }));
    await hclick(p, btn(p, /Continue/));
    await sleep(900); await hclick(p, btn(p, /Start/)); await sleep(1500);
    mark('Dashboard', 'Daily plan generated from weeks left and weak points');
    await p.mouse.move(700, 250, { steps: 20 }); await sleep(1000);
    await smoothScroll(p, 420, 1400); await sleep(1000); await smoothScroll(p, 0, 1100);
    mark('Grammar and vocabulary drill', 'Instant feedback explaining each answer, including a wrong one');
    await hclick(p, p.getByRole('link', { name: 'Practice' }).first());
    await hclick(p, p.locator('a[href="#/practice/drills"]').first());
    await sleep(1000);
    await drill(p, 4, [0, 2], { human: true });
    mark('Reading passage', 'Exam-style split view; answers checked with the supporting sentence');
    await go(p, 'practice/toefl.passage/toefl-ap-01'); await sleep(1500);
    await smoothScroll(p, 120, 900); await smoothScroll(p, 0, 700);
    await answerGroups(p, (g) => (g === 1 ? 0 : 1), true);
    await hclick(p, btn(p, /Check answers/)); await sleep(1500);
    await smoothScroll(p, 700, 2000); await sleep(1500);
  } });
  convert(VID, d1, 3);

  // 3) DEMO 2: mock test -> score report
  const d2 = 'umbral-demo-mock-report';
  await recordVideo({ browser, name: d2, outDir: VID, ctxOpts: withState, fn: async (p, mark) => {
    mark('Mock tests', 'Official order, adaptive two-module Reading, real timing');
    await go(p, ''); await sleep(1000);
    await hclick(p, p.locator('a[href="#/exam"]').first());
    await sleep(1500); await smoothScroll(p, 250, 1200); await sleep(700); await smoothScroll(p, 0, 900);
    await go(p, 'exam/run/toefl/3/reading'); await sleep(1500);
    mark('Section directions', 'Exam-style screen, timer and exit');
    await sleep(1200);
    mark('Timed section', 'Complete the Words then reading questions under the clock');
    await runMock(p, { human: true });
    mark('Score report', 'Estimated 1-6 score, comparable scale and per-question review');
    await sleep(1500); await smoothScroll(p, 500, 1800); await sleep(1500); await smoothScroll(p, 1100, 1800); await sleep(1500);
  } });
  convert(VID, d2, 2);

  // 4) DEMO 3: vocabulary SRS + study plan
  const d3 = 'umbral-demo-vocab-plan';
  await recordVideo({ browser, name: d3, outDir: VID, ctxOpts: withState, fn: async (p, mark) => {
    mark('Vocabulary decks', 'Academic Word List and topic decks with SRS progress');
    await go(p, 'study/vocab'); await sleep(1500); await smoothScroll(p, 400, 1500); await sleep(800); await smoothScroll(p, 0, 1000);
    await hclick(p, p.locator('a[href="#/study/deck/awl-3"]').first()); await sleep(1000);
    mark('Spaced-repetition flashcards', 'Reveal, then grade Again / Hard / Good / Easy with next-review intervals');
    for (const g of ['Good', 'Again', 'Easy', 'Good', 'Hard', 'Good']) {
      await hclick(p, p.getByText(/Tap or press/)); await sleep(1200);
      await hclick(p, btn(p, new RegExp('^' + g)));
    }
    mark('Word list and test', 'Browse the deck, then switch to the quiz mode');
    await hclick(p, p.getByRole('radio', { name: /List/ })); await sleep(1200); await smoothScroll(p, 300, 1200); await smoothScroll(p, 0, 900);
    await hclick(p, p.getByRole('radio', { name: /Test/ })); await sleep(2000);
    mark('Study plan', "Today's plan and the weekly plan on the dashboard");
    await hclick(p, p.getByRole('link', { name: 'Home' }).first()); await sleep(1200);
    await smoothScroll(p, 150, 900);
    const plan = p.locator('summary', { hasText: /Weekly plan/ });
    if (await plan.count()) { await hclick(p, plan); await sleep(1200); await smoothScroll(p, 450, 1400); await sleep(1500); }
  } });
  convert(VID, d3, 3);
}

const browser = await launch();
try {
  if (mode === 'stills' || mode === 'all') await stills(browser);
  if (mode === 'mobile' || mode === 'stills' || mode === 'all') await mobileStills(browser);
  if (mode === 'videos' || mode === 'all') await videos(browser);
} finally { await browser.close(); }
console.log('done');
