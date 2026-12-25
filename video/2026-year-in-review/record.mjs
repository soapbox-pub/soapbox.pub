// Records live sites frame by frame: the page's clock moves 1/30 s per picture, so nothing stutters.
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const require = createRequire('/home/din/Projects/soapbox-network/package.json');
const puppeteer = (await import(require.resolve('puppeteer'))).default;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clock = `(() => { const P=performance, real=P.now.bind(P), raf=window.requestAnimationFrame.bind(window); let on=false,t=0,q=[],id=1e6;
P.now=()=>on?t:real();
window.requestAnimationFrame=f=>{ if(!on) return raf(()=>f(P.now())); q.push([++id,f]); return id; };
const caf=window.cancelAnimationFrame.bind(window); window.cancelAnimationFrame=i=>{ q=q.filter(x=>x[0]!==i); caf(i); };
window.__freeze=()=>{ t=real(); on=true; };
window.__tick=(ms)=>{ t+=ms; const r=q; q=[]; for(const [,f] of r) try{f(t)}catch(e){}; for(const a of document.getAnimations()) { if(!a.__s){a.__s=1; try{a.pause()}catch{}} try{ a.currentTime=(a.currentTime||0)+ms; }catch{} } };
})();`;
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const scrollTo = (p, y) => p.evaluate((y) => { const s = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 300 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0]; window.scrollTo(0, y); if (document.documentElement.scrollHeight <= innerHeight + 50 && s) s.scrollTop = y; }, y);
const clickText = (p, t) => p.evaluate((t) => { const e = [...document.querySelectorAll('button,a,[role=button]')].filter((x) => x.textContent.trim().toLowerCase().includes(t.toLowerCase()) && x.offsetWidth).sort((a, b) => a.textContent.length - b.textContent.length)[0]; e?.click(); return !!e; }, t);
const jobs = {
  relay: { url: 'https://relay.ditto.pub/', n: 180 },
  agora: { live: 1, url: 'https://agora.spot/', n: 150, step: (p, i) => p.evaluate((y) => window.scrollTo(0, y), i < 45 ? 0 : 1500 * ease((i - 45) / 105)) },
  agora_all: { live: 1, url: 'https://agora.spot/campaigns', n: 120, step: (p, i) => p.evaluate((y) => window.scrollTo(0, y), 1600 * ease(i / 120)) },
  ditto: { url: 'https://ditto.pub/', n: 200, h: 640, step: async (p, i) => { const names = ['Kawaii', 'MS Paint', 'Retro Pop', 'Orange', 'Gamer', 'Skater']; if (i % 32 === 12) { const k = names[Math.floor(i / 32) % names.length]; console.log('theme', k, await clickText(p, k)); await wait(900); } } },
  themes: { url: 'https://ditto.pub/themes', n: 150, step: (p, i) => scrollTo(p, 1500 * ease(i / 150)) },
  shakespeare: { url: 'https://shakespeare.diy/', n: 120, step: async (p, i) => { const T = 'Make an app where my neighborhood can share tools'; if (i === 8) await p.evaluate(() => document.querySelector('textarea').focus()); const k = Math.floor((i - 10) * 0.8); if (k >= 0 && k < T.length && Math.floor((i - 11) * 0.8) !== k) await p.keyboard.type(T[k]); } },
  treasures: { url: 'https://treasures.to/map', n: 120, step: async (p, i) => { if (i % 22 === 10) await p.mouse.wheel({ deltaY: -120 }); }, pre: (p) => p.mouse.move(980, 330) },
  polaroids: { url: 'https://polaroids.club/', n: 120, step: (p, i) => scrollTo(p, 1500 * ease(i / 120)) },
  birdstar: { url: 'https://birdstar.app/', n: 90, step: (p, i) => scrollTo(p, 700 * ease(i / 90)) },
  lief: { url: 'https://lief.to/', n: 90, step: (p, i) => scrollTo(p, 700 * ease(i / 90)) },
  espy: { url: 'https://espy.you/', n: 90, step: (p, i) => scrollTo(p, 1200 * ease(i / 90)) },
  surveil: { url: 'https://surveil.cards/', n: 90, step: (p, i) => scrollTo(p, 1100 * ease(i / 90)) },
  rangerstar: { url: 'https://rangerstar.app/', n: 90, step: (p, i) => scrollTo(p, 300 * ease(i / 90)) },
  armada: { url: 'https://armada.buzz/', n: 90 },
};
const pick = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: process.env.CHROMIUM, protocolTimeout: 120000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] });
const q = Object.entries(jobs).filter(([k]) => !pick.length || pick.includes(k));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j; (j = q.shift());) {
    const [k, o] = j; const dir = `/tmp/yir/rec/${k}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const c = await b.createBrowserContext(); const p = await c.newPage();
    try {
      await p.setViewport({ width: 1280, height: o.h ?? 800, deviceScaleFactor: 1.25 });
      if (!o.live) await p.evaluateOnNewDocument(clock);
      await p.goto(o.url, { waitUntil: 'domcontentloaded', timeout: 40000 }); await wait(9000);
      if (o.pre) await o.pre(p);
      if (!o.live) await p.evaluate(() => window.__freeze());
      const t0 = Date.now();
      for (let i = 0; i < o.n; i++) { if (o.step) await o.step(p, i); if (!o.live) await p.evaluate(() => window.__tick(1000 / 30)); await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 }); }
      console.log(k, o.n, 'frames', Math.round((Date.now() - t0) / 1000), 's');
      spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', `${dir}/%04d.jpg`, '-vf', `fps=30,select=not(mod(n\\,${Math.ceil(o.n / 6)})),scale=320:-1,tile=6x1`, '-frames:v', '1', '-update', '1', `/tmp/yir/fs/r_${k}.jpg`]);
    } catch (e) { console.log('fail', k, e.message.slice(0, 200)); }
    await c.close();
  }
}));
await b.close();
