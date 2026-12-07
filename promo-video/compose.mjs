// Turns the recorded frames into the Instagram video (1080 × 1920, 30 fps, H.264):
// the screen inside an iPhone 15 Pro Max frame on a dark background, with a logo card at the
// start and the end, plus one clip per scene for timing the voice-over.
//
//   node compose.mjs      (after node record.mjs)
//
// Needs ffmpeg on the PATH. Writes out/theindex-promo.mp4 and out/clips/*.mp4.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { FRONT_DIR, SCREEN } from './browser.mjs';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const BUILD = path.join(OUT, 'build');

const FPS = 30;
const CANVAS = { width: 1080, height: 1920 };
/** Pixels per point of the phone's screen on the canvas. */
const S = 1.7;
const even = (n) => Math.round(n / 2) * 2;
const screen = { width: even(SCREEN.width * S), height: even(SCREEN.height * S) };
const statusH = even(SCREEN.statusBar * S);
const homeH = even(SCREEN.homeIndicator * S);
const appH = screen.height - statusH - homeH;
const BEZEL = 14;
const phone = { width: screen.width + 2 * BEZEL, height: screen.height + 2 * BEZEL };
phone.x = even((CANVAS.width - phone.width) / 2);
phone.y = 136;
screen.x = phone.x + BEZEL;
screen.y = phone.y + BEZEL;
const INTRO = 2.5;
const OUTRO = 3.5;
const FADE = 0.5;

/** The clock in the status bar: the time of the story. */
const STATUS_TIME = '20:45';

function ffmpeg(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
}

function loadPlaywright() {
  try {
    return require('playwright');
  } catch {
    return require(path.join(FRONT_DIR, 'node_modules/playwright'));
  }
}

// ---------------------------------------------------------------------------------------------
// Still pictures, drawn with HTML: background, the phone's frame, status bar glyphs, logo cards
// ---------------------------------------------------------------------------------------------

const logo = `data:image/png;base64,${(await readFile(path.join(FRONT_DIR, 'public/brand/the-index-logo-red.png'))).toString('base64')}`;
const FONTS =
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sofia+Sans+Condensed:wght@600;700&family=Sofia+Sans:wght@500;600&display=block">';

const page = (body, css = '') => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:${CANVAS.width}px;height:${CANVAS.height}px;background:transparent;overflow:hidden}
  ${css}</style></head><body>${body}</body></html>`;

const background = page(
  '<div class="bg"></div>',
  `.bg{position:absolute;inset:0;background:#0E0E0D}
   .bg::before{content:"";position:absolute;left:50%;top:${phone.y + phone.height / 2}px;width:1500px;height:1500px;
     transform:translate(-50%,-50%);background:radial-gradient(circle, rgba(128,0,0,.55) 0%, rgba(128,0,0,.18) 38%, rgba(14,14,13,0) 70%)}`,
);

const screenRadius = 55 * S;

/**
 * The background outside the phone's outline: the app video is a rectangle, and its corners
 * would show past the phone's rounded corners. An SVG mask with a hole the shape of the phone.
 */
function outsidePhone() {
  const r = screenRadius + BEZEL;
  const { x, y, width: w, height: h } = phone;
  const d =
    `M0 0H${CANVAS.width}V${CANVAS.height}H0Z ` +
    `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
    `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS.width}" height="${CANVAS.height}"><path fill="#fff" fill-rule="evenodd" d="${d}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const frame = page(
  `<div class="outside"><div class="bg"></div></div><div class="phone"></div><div class="island"></div><div class="home"></div>`,
  `.outside{position:absolute;inset:0;-webkit-mask-image:${outsidePhone()};mask-image:${outsidePhone()};
     -webkit-mask-size:100% 100%;mask-size:100% 100%}
   .bg{position:absolute;inset:0;background:#0E0E0D}
   .bg::before{content:"";position:absolute;left:50%;top:${phone.y + phone.height / 2}px;width:1500px;height:1500px;
     transform:translate(-50%,-50%);background:radial-gradient(circle, rgba(128,0,0,.55) 0%, rgba(128,0,0,.18) 38%, rgba(14,14,13,0) 70%)}
   .phone{position:absolute;left:${phone.x}px;top:${phone.y}px;width:${phone.width}px;height:${phone.height}px;
     border-radius:${screenRadius + BEZEL}px;
     background:transparent;
     box-shadow:0 0 0 ${BEZEL}px #1b1b1d inset, 0 0 0 ${BEZEL + 3}px #3a3a3e inset, 0 30px 80px rgba(0,0,0,.6);
     outline:3px solid #55555b; outline-offset:-1px}
   .phone::before{content:"";position:absolute;inset:${BEZEL}px;border-radius:${screenRadius}px;
     box-shadow:0 0 0 ${screenRadius}px #1b1b1d}
   .phone{overflow:hidden}
   .island{position:absolute;left:${phone.x + phone.width / 2 - 63 * S}px;top:${screen.y + 11 * S}px;
     width:${126 * S}px;height:${37 * S}px;border-radius:${19 * S}px;background:#000}
   .home{position:absolute;left:${phone.x + phone.width / 2 - 70 * S}px;top:${screen.y + screen.height - 13 * S}px;
     width:${140 * S}px;height:${5 * S}px;border-radius:${3 * S}px;background:#fff}`,
);

const statusGlyphs = (color) =>
  page(
    `<div class="bar">
       <span class="time">${STATUS_TIME}</span>
       <span class="icons">
         <svg width="${19 * S}" height="${12 * S}" viewBox="0 0 19 12"><g fill="${color}">
           <rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="6" rx="1"/>
           <rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></g></svg>
         <svg width="${17 * S}" height="${12 * S}" viewBox="0 0 17 12"><g fill="${color}">
           <path d="M8.5 2.3c2.4 0 4.6.9 6.3 2.5l1.3-1.3A10.8 10.8 0 0 0 8.5.4 10.8 10.8 0 0 0 .9 3.5l1.3 1.3a9 9 0 0 1 6.3-2.5z"/>
           <path d="M8.5 6c1.4 0 2.7.5 3.7 1.4l1.3-1.3A7.2 7.2 0 0 0 8.5 4.1c-1.9 0-3.7.7-5 2l1.3 1.3C5.8 6.5 7.1 6 8.5 6z"/>
           <path d="M8.5 9.6 10.6 7.6a3 3 0 0 0-4.2 0z"/></g></svg>
         <svg width="${28 * S}" height="${13 * S}" viewBox="0 0 28 13">
           <rect x="0.5" y="0.5" width="24" height="12" rx="3.5" fill="none" stroke="${color}" stroke-opacity=".4"/>
           <rect x="2" y="2" width="19" height="9" rx="2" fill="${color}"/>
           <path d="M26 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="${color}" fill-opacity=".4"/></svg>
       </span></div>`,
    `.bar{position:absolute;left:${screen.x}px;top:${screen.y}px;width:${screen.width}px;height:${statusH}px;
       display:flex;align-items:center;justify-content:space-between;padding:${6 * S}px ${33 * S}px 0 ${50 * S}px;
       font:600 ${17 * S}px/1 Inter, "SF Pro Text", sans-serif;color:${color};letter-spacing:-.01em}
     .icons{display:flex;gap:${6 * S}px;align-items:center}`,
  );

const card = (withAddress) =>
  page(
    `<div class="card"><img src="${logo}" width="640" height="270" alt="">
      ${withAddress ? '<p class="url">app.theindex.training</p>' : ''}</div>`,
    `.card{position:absolute;inset:0;background:#0E0E0D;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:60px}
     .card::before{content:"";position:absolute;left:50%;top:50%;width:1400px;height:1400px;transform:translate(-50%,-50%);
       background:radial-gradient(circle, rgba(128,0,0,.5) 0%, rgba(128,0,0,.15) 40%, rgba(14,14,13,0) 70%)}
     img{position:relative;width:760px;height:auto}
     .url{position:relative;font:700 64px/1 "Sofia Sans Condensed",sans-serif;letter-spacing:.04em;color:#F2F1EE}`,
  );

async function renderStills() {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: CANVAS });
  const stills = {
    'background.png': [background, false],
    'frame.png': [frame, true],
    'status-dark.png': [statusGlyphs('#000000'), true],
    'status-light.png': [statusGlyphs('#FFFFFF'), true],
    'intro.png': [card(false), false],
    'outro.png': [card(true), false],
  };
  for (const [file, [html, transparent]] of Object.entries(stills)) {
    await tab.setContent(html, { waitUntil: 'networkidle' });
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: path.join(BUILD, file), omitBackground: transparent });
  }
  await browser.close();
}

// ---------------------------------------------------------------------------------------------
// The video
// ---------------------------------------------------------------------------------------------

await rm(BUILD, { recursive: true, force: true });
await mkdir(BUILD, { recursive: true });
await mkdir(path.join(OUT, 'clips'), { recursive: true });

const { end, frames } = JSON.parse(await readFile(path.join(OUT, 'frames.json'), 'utf8'));
const { scenes, events = [] } = JSON.parse(await readFile(path.join(OUT, 'scenes.json'), 'utf8'));
const t0 = frames[0].t;

console.log('stills...');
await renderStills();

// 1. The screen recording at a constant frame rate, sized for the phone.
console.log('screen...');
const list = frames.map((frame, i) => {
  const next = i + 1 < frames.length ? frames[i + 1].t : end;
  return `file '${path.join(OUT, 'frames', frame.file)}'\nduration ${Math.max(0.001, next - frame.t).toFixed(4)}`;
});
list.push(`file '${path.join(OUT, 'frames', frames.at(-1).file)}'`);
await writeFile(path.join(BUILD, 'frames.txt'), list.join('\n'));
ffmpeg([
  '-f', 'concat', '-safe', '0', '-i', path.join(BUILD, 'frames.txt'),
  '-vf', `fps=${FPS},scale=${screen.width}:${appH}:flags=lanczos,format=yuv420p`,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '12',
  path.join(BUILD, 'screen.mp4'),
]);
const duration = end - t0;

// 2. The phone on the canvas. The status bar and the strip under the tab bar take the colour of
//    the app's top bar and tab bar (their edge rows, stretched); the status glyphs are dark,
//    or light while the app is in its dark theme.
console.log('phone...');
const dark = [];
let darkFrom = null;
for (const event of events) {
  if (event.name === 'dark-on') darkFrom = event.t - t0;
  if (event.name === 'dark-off' && darkFrom !== null) {
    dark.push([darkFrom, event.t - t0]);
    darkFrom = null;
  }
}
const darkExpr = dark.length ? dark.map(([a, b]) => `between(t,${a.toFixed(2)},${b.toFixed(2)})`).join('+') : '0';
const filter = [
  `[1:v]split=3[app][a1][a2]`,
  `[a1]crop=iw:2:0:0,scale=${screen.width}:${statusH}[top]`,
  `[a2]crop=iw:2:0:ih-2,scale=${screen.width}:${homeH}[bottom]`,
  `[0:v][app]overlay=${screen.x}:${screen.y + statusH}:shortest=1[v1]`,
  `[v1][top]overlay=${screen.x}:${screen.y}[v2]`,
  `[v2][bottom]overlay=${screen.x}:${screen.y + statusH + appH}[v3]`,
  `[v3][2:v]overlay=0:0[v4]`,
  `[v4][3:v]overlay=0:0:enable='not(${darkExpr})'[v5]`,
  `[v5][4:v]overlay=0:0:enable='${darkExpr}'[v]`,
].join(';');
ffmpeg([
  '-loop', '1', '-framerate', String(FPS), '-t', duration.toFixed(3), '-i', path.join(BUILD, 'background.png'),
  '-i', path.join(BUILD, 'screen.mp4'),
  '-loop', '1', '-framerate', String(FPS), '-i', path.join(BUILD, 'frame.png'),
  '-loop', '1', '-framerate', String(FPS), '-i', path.join(BUILD, 'status-dark.png'),
  '-loop', '1', '-framerate', String(FPS), '-i', path.join(BUILD, 'status-light.png'),
  '-filter_complex', filter, '-map', '[v]', '-t', duration.toFixed(3),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', String(FPS),
  path.join(BUILD, 'main.mp4'),
]);

// 3. Logo cards at the start and the end, cross-faded.
console.log('final...');
const still = (file, seconds, out) =>
  ffmpeg(['-loop', '1', '-framerate', String(FPS), '-t', String(seconds), '-i', path.join(BUILD, file),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', String(FPS), path.join(BUILD, out)]);
still('intro.png', INTRO, 'intro.mp4');
still('outro.png', OUTRO, 'outro.mp4');
const mainStart = INTRO - FADE;
ffmpeg([
  '-i', path.join(BUILD, 'intro.mp4'), '-i', path.join(BUILD, 'main.mp4'), '-i', path.join(BUILD, 'outro.mp4'),
  '-filter_complex',
  `[0:v][1:v]xfade=transition=fade:duration=${FADE}:offset=${mainStart}[a];` +
    `[a][2:v]xfade=transition=fade:duration=${FADE}:offset=${(mainStart + duration - FADE).toFixed(3)},format=yuv420p[v]`,
  '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high',
  '-r', String(FPS), '-movflags', '+faststart',
  path.join(OUT, 'theindex-promo.mp4'),
]);

// 4. One clip per scene (times in the final video), for the voice-over.
const timeline = scenes.map((s, i) => ({
  name: s.name,
  from: mainStart + (s.t - t0),
  to: i + 1 < scenes.length ? mainStart + (scenes[i + 1].t - t0) : mainStart + duration,
}));
await rm(path.join(OUT, 'clips'), { recursive: true, force: true });
await mkdir(path.join(OUT, 'clips'), { recursive: true });
for (const [i, s] of timeline.entries()) {
  if (s.to - s.from < 0.5) continue;
  ffmpeg(['-ss', s.from.toFixed(3), '-to', s.to.toFixed(3), '-i', path.join(OUT, 'theindex-promo.mp4'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
    path.join(OUT, 'clips', `${String(i + 1).padStart(2, '0')}-${s.name}.mp4`)]);
}
const total = mainStart + duration - FADE + OUTRO;
await writeFile(
  path.join(OUT, 'timeline.json'),
  JSON.stringify({ total: Number(total.toFixed(2)), scenes: timeline.map((s) => ({ ...s, from: Number(s.from.toFixed(2)), to: Number(s.to.toFixed(2)) })) }, null, 2),
);
console.log(`done: out/theindex-promo.mp4 (${total.toFixed(1)} s)`);
for (const s of timeline) console.log(`${s.from.toFixed(1).padStart(6)} – ${s.to.toFixed(1).padStart(6)}  ${s.name}`);

