// Render the Soapbox 2026 year in review video.
//
//   node video/2026-year-in-review/render.mjs --at=3,12.5     stills at those seconds
//   node video/2026-year-in-review/render.mjs --music=x.mp3   the whole video, 60 fps
//
// Needs Chromium (set CHROMIUM to its path), ffmpeg, and the footage: a folder
// with clips/<name>/0001.jpg..., still/*.jpg and logos/* (set FOOTAGE to its
// path). README.md says where each recording came from. Output goes to out/.
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const OUT = join(HERE, 'out');
const FOOTAGE = process.env.FOOTAGE;
const FPS = 60;
const WORKERS = 4;
// The scenes are drawn at 1920 x 1080 and rendered at 2560 x 1440, so lettering stays sharp on dense screens.
const SCALE = 4 / 3;
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const at = arg('at')?.split(',').map(Number);
const url = (p) => pathToFileURL(p).href;
mkdirSync(join(OUT, 'stills'), { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'yir-'));

const lengths = Object.fromEntries(readdirSync(join(FOOTAGE, 'clips')).map((c) => [c, readdirSync(join(FOOTAGE, 'clips', c)).length]));
const wall = JSON.parse(readFileSync(join(FOOTAGE, 'wallnames.json'), 'utf8'));
const people = readdirSync(join(FOOTAGE, 'still')).filter((f) => f.startsWith('c_')).map((f) => f.replace('.png', ''));
const font = (n) => url(join(ROOT, `node_modules/@fontsource-variable/${n}/files/${n}-latin-wght-normal.woff2`));
const page = join(tmp, 'page.html');
writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Outfit;font-weight:100 900;src:url(${font('outfit')})}
@font-face{font-family:Figtree;font-weight:300 900;src:url(${font('figtree')})}
body{margin:0;background:#000}#stage{position:relative;width:1920px;height:1080px;overflow:hidden}.eyes,.mouth{transform-box:view-box}
</style><div id="stage"></div><script>Object.assign(window,${JSON.stringify({
  ASSETS: url(join(ROOT, 'public/assets')), CLIPS: url(join(FOOTAGE, 'clips')), STILLS: url(join(FOOTAGE, 'still')), LOGOS: url(join(FOOTAGE, 'icons')), CLIP_LENGTHS: lengths, CREDIT: `Music: ${arg('credit') || 'see README.md'}`, WALL: wall, PEOPLE: people,
})})</script><script src="${url(join(HERE, 'scenes.js'))}"></script>`);

async function open() {
  const b = await puppeteer.launch({ executablePath: process.env.CHROMIUM, protocolTimeout: 120000, args: ['--no-sandbox', '--allow-file-access-from-files', '--hide-scrollbars', '--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'], defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: SCALE } });
  const p = await b.newPage();
  p.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  await p.goto(url(page));
  const info = await p.evaluate(() => window.ready());
  if (info.bad.length) { console.error('Images missing:', info.bad); process.exit(1); }
  return { b, p, ...info, frame: async (t) => { await p.evaluate((x) => window.seek(x), t); return p.screenshot({ type: 'jpeg', quality: 98 }); } };
}

if (at) {
  const w = await open();
  for (const t of at) writeFileSync(join(OUT, 'stills', `${t.toFixed(2).padStart(5, '0')}.jpg`), await w.frame(t));
  await w.b.close();
} else {
  // Each worker renders a stretch of the video to its own file; ffmpeg joins them.
  const enc = ['-vf', 'scale=2560:1440:flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8'];
  const parts = await Promise.all(Array.from({ length: WORKERS }, async (_, k) => {
    const w = await open(), total = w.duration * FPS, a = Math.round((k * total) / WORKERS), z = Math.round(((k + 1) * total) / WORKERS), file = join(tmp, `part${k}.mp4`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', ...enc, file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error(`ffmpeg exited ${c}`)) : r())));
    for (let i = a; i < z; i++) if (!ff.stdin.write(await w.frame(i / FPS))) await new Promise((r) => ff.stdin.once('drain', r));
    ff.stdin.end(); await done; await w.b.close();
    return [file, w.duration];
  }));
  const list = join(tmp, 'list.txt'), duration = parts[0][1];
  writeFileSync(list, parts.map(([f]) => `file '${f}'`).join('\n'));
  const sound = arg('music') ? ['-i', arg('music')] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'];
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, ...sound, '-map', '0:v', '-map', '1:a', '-t', String(duration),
    '-af', `afade=t=out:st=${duration - 3}:d=3,loudnorm=I=-16:TP=-1.5`, // The only lossy pass. Publish this file as it is: encoding it again blurs the flat colours and lettering.
    '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '18', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-ar', '48000', '-b:a', '256k', '-movflags', '+faststart', join(OUT, 'video.mp4')]);
  console.log('master pieces in', tmp);
}
