import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const require = createRequire('C:/Projects/tft-lab/node_modules/');
export const { chromium } = require('playwright');
export const FFMPEG = 'C:/Users/hugol/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe';
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
export const pause = (min = 600, max = 1100) => sleep(min + Math.random() * (max - min));
export async function launch() {
  return chromium.launch({ headless: true });
}
export const DESK = { width: 1440, height: 900 };
export const MOBILE = { width: 390, height: 844 };
// human-like click: move mouse in steps then click
export async function hclick(page, locator, opts = {}) {
  const el = typeof locator === 'string' ? page.locator(locator).first() : locator;
  await el.scrollIntoViewIfNeeded().catch(() => {});
  const box = await el.boundingBox();
  if (box) { await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 25 }); await sleep(150); }
  await el.click(opts);
  await pause();
}
export async function htype(page, locator, text, delay = 55) {
  const el = typeof locator === 'string' ? page.locator(locator).first() : locator;
  await hclick(page, el);
  await el.pressSequentially(text, { delay });
  await pause();
}

export async function shot(page, dir, name, { full = true, above = true, vp = null } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
  await sleep(600);
  if (above) await page.screenshot({ path: path.join(dir, name + '.png') });
  if (full) {
    const h = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
    const cur = page.viewportSize();
    if (vp && h > cur.height + 40) {
      await page.setViewportSize({ width: cur.width, height: Math.min(h, 6000) });
      await sleep(400);
      await page.screenshot({ path: path.join(dir, name + '-full.png') });
      await page.setViewportSize(cur); await sleep(300);
    } else if (h > cur.height + 40) {
      await page.screenshot({ path: path.join(dir, name + '-full.png'), fullPage: true });
    }
  }
}
export async function smoothScroll(page, y, ms = 1400) {
  await page.evaluate(([y, ms]) => new Promise(res => {
    const s = window.scrollY, d = y - s, t0 = performance.now();
    const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const f = now => { const t = Math.min(1, (now - t0) / ms); window.scrollTo(0, s + d * ease(t)); t < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  }), [y, ms]);
}
const CURSOR = `(()=>{const mk=()=>{if(document.getElementById('__cur'))return;const d=document.createElement('div');d.id='__cur';d.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(40,60,200,.28);border:2px solid rgba(40,60,200,.85);left:-50px;top:-50px;transition:transform .12s';(document.body||document.documentElement).appendChild(d);
addEventListener('mousemove',e=>{d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'},true);addEventListener('mousedown',()=>d.style.transform='scale(.7)',true);addEventListener('mouseup',()=>d.style.transform='scale(1)',true);};
if(document.readyState!=='loading')mk();else addEventListener('DOMContentLoaded',mk);setInterval(mk,500);})()`;
// Records a video session. fn(page, mark, ctx); chapters t = seconds since the page (and video) was created.
export async function recordVideo({ browser, name, outDir, ctxOpts = {}, fn }) {
  fs.mkdirSync(outDir, { recursive: true });
  const tmp = path.join(outDir, '_tmp_' + name);
  fs.rmSync(tmp, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: DESK, deviceScaleFactor: 1, recordVideo: { dir: tmp, size: DESK }, ...ctxOpts });
  await ctx.addInitScript(CURSOR);
  const page = await ctx.newPage();
  const t0 = Date.now();
  const chapters = [];
  const mark = (title, description) => chapters.push({ t: +((Date.now() - t0) / 1000).toFixed(2), title, description });
  await fn(page, mark, ctx);
  const total = (Date.now() - t0) / 1000;
  const vpath = await page.video().path();
  await ctx.close();
  fs.copyFileSync(vpath, path.join(outDir, name + '.webm'));
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.writeFileSync(path.join(outDir, name + '.json'), JSON.stringify({ name, duration_s: +total.toFixed(2), size: '1440x900', chapters }, null, 2));
  return total;
}
export function convert(outDir, name, posterAt = 2) {
  const webm = path.join(outDir, name + '.webm');
  const mp4 = path.join(outDir, name + '.mp4');
  execFileSync(FFMPEG, ['-y', '-i', webm, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-movflags', '+faststart', '-pix_fmt', 'yuv420p', mp4], { stdio: 'ignore' });
  execFileSync(FFMPEG, ['-y', '-ss', String(posterAt), '-i', mp4, '-frames:v', '1', path.join(outDir, name + '-poster.png')], { stdio: 'ignore' });
}
export function rmrf(p){ fs.rmSync(p,{recursive:true,force:true}); }
// Trim the lead-in (page load) of a recorded webm and shift the sidecar chapters accordingly.
export function trimLead(outDir, name, start) {
  const webm = path.join(outDir, name + '.webm'), tmp = path.join(outDir, name + '.trim.webm');
  execFileSync(FFMPEG, ['-y', '-ss', String(start), '-i', webm, '-c:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-an', tmp], { stdio: 'ignore' });
  fs.renameSync(tmp, webm);
  const jp = path.join(outDir, name + '.json'); const j = JSON.parse(fs.readFileSync(jp, 'utf8'));
  j.chapters = j.chapters.map(c => ({ ...c, t: Math.max(0, +(c.t - start).toFixed(2)) }));
  j.duration_s = +(j.duration_s - start).toFixed(2); j.trimmed_lead_s = start;
  fs.writeFileSync(jp, JSON.stringify(j, null, 2));
}
