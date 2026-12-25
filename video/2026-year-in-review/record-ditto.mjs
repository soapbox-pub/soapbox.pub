// Films the Ditto profiles, theme changes, games, and Bookstr. Usage: CHROMIUM=... node record-ditto.mjs [names]
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const require = createRequire('/home/din/Projects/soapbox-network/package.json');
const puppeteer = (await import(require.resolve('puppeteer'))).default;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const toY = (p, y) => p.evaluate((y) => { const s = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 300 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0]; window.scrollTo(0, y); if (document.documentElement.scrollHeight <= innerHeight + 50 && s) s.scrollTop = y; }, y);
const click = (p, t) => p.evaluate((t) => { const e = [...document.querySelectorAll('button,a,[role=button]')].filter((x) => x.textContent.trim().toLowerCase().includes(t.toLowerCase()) && x.offsetWidth).sort((a, b) => a.textContent.length - b.textContent.length)[0]; e?.click(); return !!e; }, t);
const D = 'https://ditto.pub/', who = {
  mk: 'npub1jvnpg4c6ljadf5t6ry0w9q0rnm4mksde87kglkrc993z46c39axsgq89sc', alex: 'npub1q3sle0kvfsehgsuexttt3ugjd8xdklxfwwkh559wxckmzddywnws6cd26p', chad: 'npub1scvyzz02ayma34hesz62pdrd5nhsmxp74hjq8msmfs9khh3r3drsnw68d8',
};
for (const [k, h] of Object.entries({ morgan: '8f53782e8693e88afb710b6d68182ad973973c8822caa237bb60288b125673ca', lemon: 'be7358c4fe50148cccafc02ea205d80145e253889aa3958daafa8637047c840e', jskitty: 'd133ecb09963a7f7a705bf250324a226fcacbf51eba6f0b1b97df8c09338a4c8', sam: '2093baa8621c5b255e8f4fc2c6fdfc10d8a5598a25517664efaba860735f1030', space: 'dcae7b595531fe0e27b9ea3c93c4d0e3c969a87e4dbc2d3d75356888d264c8de' })) who[k] = spawnSync('nak', ['encode', 'npub', h]).stdout.toString().trim();
const jobs = Object.fromEntries(Object.entries(who).map(([k, n]) => [`p_${k}`, { url: D + n, phone: 1, n: 100, step: (p, i) => toY(p, ({ mk: 190, alex: 250, chad: 300, lemon: 420 }[k] ?? 430) * ease(i / 100)) }]));
for (const k of ['alex', 'chad', 'mk']) jobs[`d_${k}`] = { url: D + who[k], n: 60, step: (p, i) => toY(p, 260 * ease(i / 60)) };
Object.assign(jobs, {
  d_home: { url: D, n: 130, step: async (p, i) => { const N = ['Kawaii', 'MS Paint', 'Grunge', 'Retro Pop', 'Skater']; if (i % 26 === 4) { console.log(N[Math.floor(i / 26)], await click(p, N[Math.floor(i / 26)])); await wait(1500); } } },
  d_themes: { url: D + 'themes', n: 150, step: async (p, i) => { await toY(p, 150 + 5 * i); if (i % 25 === 3) { const N = ['Toxic', 'Kawaii', 'Skater', 'Pink', 'Grunge', 'Sunset']; console.log(N[Math.floor(i / 25)], await click(p, N[Math.floor(i / 25)])); await wait(1500); } } },
  books: { url: 'https://bookstr.xyz/discover', n: 90, step: (p, i) => toY(p, 600 * ease(i / 90)) },
  games: { url: D + 'webxdc', phone: 1, n: 110, step: (p, i) => toY(p, 1500 * ease(i / 110)) },
  emojis: { url: D + 'emojis', phone: 1, n: 100, step: (p, i) => toY(p, 1100 * ease(i / 100)) },
  bookstr: { url: 'https://bookstr.xyz/', n: 90, step: (p, i) => toY(p, 700 * ease(i / 90)) },
});
const pick = process.argv.slice(2), q = Object.entries(jobs).filter(([k]) => !pick.length || pick.includes(k));
const b = await puppeteer.launch({ executablePath: process.env.CHROMIUM, protocolTimeout: 120000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j; (j = q.shift());) {
    const [k, o] = j, dir = `/tmp/yir/rec/${k}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const c = await b.createBrowserContext(), p = await c.newPage();
    try {
      await p.setViewport(o.phone ? { width: 400, height: 860, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true } : { width: 1280, height: 800, deviceScaleFactor: 1.25 });
      await p.goto(o.url, { waitUntil: 'domcontentloaded', timeout: 40000 }); await wait(12000);
      if (o.step && k !== 'd_home' && k !== 'd_themes') { await toY(p, 900); await wait(3500); await toY(p, 0); await wait(2500); }
      for (let i = 0; i < o.n; i++) { if (o.step) await o.step(p, i); await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); }
      console.log(k, 'ok');
    } catch (e) { console.log('fail', k, e.message.slice(0, 200)); }
    await c.close();
  }
}));
await b.close();
