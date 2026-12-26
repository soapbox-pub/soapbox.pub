// Draw the 1200 x 630 share images for the main pages from their own heroes.
//
//   npm run build && node scripts/render-share-images.mjs [page ...]
//
// Writes public/assets/og/<page>.jpg. Set PUPPETEER_EXECUTABLE_PATH to use your
// own Chromium. The buttons and side text are hidden, the headline and the
// scene stay, and the Soapbox logo sits in a white pill.
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'public/assets/og');

// wait: when the scene looks its best, in ms. split: the scene is beside the
// headline, so the side text stays. h1: headline width in pixels. fill: the
// colour under a hero shorter than the image. hide: extra parts to leave out.
// crop: keep this much of the frame, for a scene that ends a little early.
// still: draw with reduced motion.
// wide: draw at 1440 and shrink, so nothing at the right edge is cut.
const INK = '#1d0f30';
const BLUE = '#0a8cf0';
const pages = {
  home: { path: '', wait: 3000, split: true, still: true },
  din: { path: 'din', wait: 7600, h1: 900, fill: '#19e0ea', hide: 'section button', zoom: 1.14 },
  ditto: { path: 'ditto', wait: 2600, own: true },
  armada: { path: 'armada', wait: 5000, h1: 800, fill: BLUE },
  npanel: { path: 'npanel', wait: 6000, h1: 860, fill: INK, hide: 'section button' },
  agora: { path: 'agora', wait: 7000, split: true, fill: '#ed4c18' },
  toybox: { path: 'toybox', wait: 6000, h1: 800, hide: 'section button' },
  ecosystem: { path: 'ecosystem', wait: 3000, h1: 860 },
  about: { path: 'about', wait: 9000, h1: 800 },
  'get-involved': { path: 'get-involved', wait: 9000, h1: 800 },
  mkstack: { path: 'mkstack', wait: 6000, h1: 800, crop: 0.975 },
  toolbox: { path: 'toolbox', wait: 5000, h1: 800 },
  shakespeare: { path: 'shakespeare', wait: 7000, h1: 860, fill: INK },
  blog: { path: 'blog', wait: 3000, split: true, wide: true, top: 150, zoom: 1.2, fill: BLUE },
  showcase: { path: 'showcase', wait: 5000, split: true, wide: true },
  'media-kit': { path: 'media-kit', wait: 5000, split: true, wide: true },
  donate: { path: 'donate', wait: 5000, split: true, wide: true },
  transparency: { path: 'transparency', wait: 5000, split: true, wide: true },
  security: { path: 'security', wait: 5000, split: true, wide: true },
};

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
const server = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, done));
const base = 'http://localhost:' + server.address().port + '/';
mkdirSync(OUT, { recursive: true });

const only = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, args: ['--no-sandbox'] });
for (const [name, page] of Object.entries(pages)) {
  if (only.length && !only.includes(name)) continue;
  const tab = await browser.newPage();
  const width = page.wide ? 1440 : 1200;
  const height = (width * 630) / 1200;
  const crop = page.crop ?? 1;
  await tab.setViewport({ width, height, deviceScaleFactor: 1200 / width / crop });
  if (page.still) await tab.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await tab.goto(base + page.path, { waitUntil: 'load' });
  await tab.waitForSelector('h1');
  await tab.evaluate((page) => {
    const header = document.querySelector('nav');
    const logo = header.querySelector('a').cloneNode(true);
    header.style.display = 'none';
    const h1 = document.querySelector('h1');
    const pill = document.createElement('div');
    pill.append(logo);
    const left = page.split;
    pill.style.cssText = 'position:absolute;z-index:99;top:32px;' + (left ? 'left:32px;' : 'right:' + (32 + 1200 * (1 - (page.crop ?? 1))) + 'px;') + 'background:#fff;border-radius:999px;padding:12px 22px;color:#1d0f30';
    document.body.append(pill);
    const hero = h1.closest('section');
    for (let el = hero; el && el.tagName !== 'BODY'; el = el.parentElement) for (let next = el.nextElementSibling; next; next = next.nextElementSibling) if (next !== pill) next.style.display = 'none';
    if (page.own) { pill.remove(); hero.style.minHeight = '630px'; hero.firstElementChild.nextElementSibling.parentElement.style.height = '630px'; return; }
    if (page.hide) hero.querySelectorAll(page.hide).forEach((el) => { el.style.visibility = 'hidden'; });
    if (page.fill) { document.body.style.background = page.fill; document.querySelector('.min-h-screen').style.background = page.fill; }
    if (page.wide) { hero.style.minHeight = '756px'; hero.style.display = 'grid'; }
    if (page.top) { hero.style.display = 'block'; hero.style.paddingTop = page.top + 'px'; }
    if (page.zoom) h1.closest('section').firstElementChild.style.zoom = page.zoom;
    if (page.split) {
      for (let el = h1.nextElementSibling; el; el = el.nextElementSibling) if (el.tagName === 'DIV' && el.querySelector('a, button')) el.style.display = 'none';
      document.querySelectorAll('main label, main input').forEach((el) => { el.style.display = 'none'; });
      return;
    }
    const row = h1.parentElement;
    row.style.display = 'block';
    for (const el of row.children) if (el !== h1) el.style.display = 'none';
    h1.style.maxWidth = page.h1 + 'px';
    row.closest('section').style.paddingTop = '0';
    row.parentElement.style.paddingTop = '40px';
  }, page);
  await new Promise((done) => setTimeout(done, page.wait));
  await tab.screenshot({ path: join(OUT, name + '.jpg'), type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: width * crop, height: height * crop } });
  await tab.close();
  console.log(name);
}
await browser.close();
server.close();
