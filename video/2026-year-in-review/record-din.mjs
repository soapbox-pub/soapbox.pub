// Films light-themed Ditto pages, and the drawn scenes on the DinOS page (from a local preview on port 8141).
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, readFileSync } from 'node:fs';
const require = createRequire('/home/din/Projects/soapbox-network/package.json');
const puppeteer = (await import(require.resolve('puppeteer'))).default;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const clock = readFileSync('/home/din/Projects/.worktrees/soapbox-network-yir/video/2026-year-in-review/record.mjs', 'utf8').match(/const clock = `([\s\S]*?)`;/)[1];
const toY = (p, y) => p.evaluate((y) => window.scrollTo(0, y), y);
const click = (p, t) => p.evaluate((t) => { const e = [...document.querySelectorAll('button,a,[role=button]')].filter((x) => x.textContent.trim().toLowerCase().includes(t.toLowerCase()) && x.offsetWidth).sort((a, b) => a.textContent.length - b.textContent.length)[0]; e?.click(); return !!e; }, t);
const phone = (theme, path, max) => async (p, shot) => {
  await p.setViewport({ width: 400, height: 860, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
  await p.goto('https://ditto.pub/themes', { waitUntil: 'domcontentloaded' }); await wait(9000); console.log(theme, await click(p, theme)); await wait(3000);
  await p.goto('https://ditto.pub/' + path, { waitUntil: 'domcontentloaded' }); await wait(11000); await toY(p, 900); await wait(3000); await toY(p, 0); await wait(1500);
  for (let i = 0; i < 100; i++) { await toY(p, max * ease(i / 100)); await shot(i); }
};
const din = (label, bg, n) => async (p, shot) => {
  await p.evaluateOnNewDocument(clock); await p.setViewport({ width: 1920, height: 1080 });
  await p.goto('http://localhost:8141/din/', { waitUntil: 'domcontentloaded' }); await wait(6000);
  await p.evaluate((l, bg) => { const c = [...document.querySelectorAll('canvas')].find((c) => (c.getAttribute('aria-label') || '').includes(l)); const box = document.createElement('div'); box.style.cssText = `position:fixed;inset:0;z-index:99999;background:${bg}`; document.body.append(box); c.style.cssText = 'width:1920px;height:1080px;aspect-ratio:auto;display:block'; box.append(c); window.__freeze(); }, label, bg);
  await wait(600);
  for (let i = 0; i < n; i++) { await p.evaluate(() => window.__tick(1000 / 30)); await shot(i); }
};
const jobs = {
  l_kawaii: phone('Kawaii', 'emojis', 700), l_paint: phone('MS Paint', 'webxdc', 1100), l_bubble: phone('Bubblegum', 'badges', 500), l_sky: phone('Sky', 'music', 700), l_cottage: phone('Cottage', 'badges', 500),
  din_ride: din('snowboarder', '#0a8cf0', 330), din_blocks: din('blocks', '#2ee66b', 300), din_show: din('drummer', '#fff', 210),
};
const pick = process.argv.slice(2), q = Object.entries(jobs).filter(([k]) => !pick.length || pick.includes(k));
const b = await puppeteer.launch({ executablePath: process.env.CHROMIUM, protocolTimeout: 120000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
await Promise.all(Array.from({ length: 3 }, async () => { for (let j; (j = q.shift());) { const [k, f] = j, dir = `/tmp/yir/rec/${k}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); const c = await b.createBrowserContext(), p = await c.newPage(); p.on('pageerror', (e) => console.log(k, 'ERR', e.message.slice(0, 80))); try { await f(p, (i) => p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 })); console.log(k, 'ok'); } catch (e) { console.log('fail', k, e.message.slice(0, 200)); } await c.close(); } }));
await b.close();
