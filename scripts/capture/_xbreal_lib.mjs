// Shared helpers for capturing Xueban with a COPY of the owner's Edge profile (IndexedDB only). Never touches the real profile.
import fs from 'node:fs';
import { chromium, sleep } from './_lib.mjs';
export const B = 'https://hugolacaci.github.io/xueban/';
export const WORK = 'C:/Projects/portfolio-raw/xueban/_work';
export function resetProfile() {
  fs.rmSync(WORK + '/edgecopy', { recursive: true, force: true });
  fs.cpSync(WORK + '/edgecopy_pristine', WORK + '/edgecopy', { recursive: true });
}
export async function open(opts = {}) {
  return chromium.launchPersistentContext(WORK + '/edgecopy', { channel: 'msedge', headless: true, colorScheme: 'light', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, ...opts });
}
export async function forceLight(p) {
  await p.goto(B + 'zh/apuntes/', { waitUntil: 'networkidle' }); await sleep(1500);
  await p.evaluate(() => new Promise((res, rej) => { const q = indexedDB.open('xueban'); q.onsuccess = () => { const d = q.result; const t = d.transaction('settings', 'readwrite'); const s = t.objectStore('settings'); const g = s.get('main'); g.onsuccess = () => { const r = g.result; r.value.theme = 'light'; s.put(r); }; t.oncomplete = () => { d.close(); res(); }; }; q.onerror = rej; }));
  await p.reload({ waitUntil: 'networkidle' }); await sleep(1500);
}
