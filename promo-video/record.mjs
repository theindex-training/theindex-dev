// Records the promo video's screen: Мария goes through the trainee's app on an iPhone 15 Pro Max
// sized screen. Frames are captured at 3× (1290 px wide) with their timestamps; compose.mjs turns
// them into the video.
//
//   node record.mjs            record into out/frames (+ out/frames.json, out/scenes.json)
//   node record.mjs --check    no recording: a screenshot at the start and end of each scene,
//                              into out/check, to check the flow quickly
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openApp } from './browser.mjs';
import { FRIDAY_SLOT } from './data.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const CHECK = process.argv.includes('--check');

const app = await openApp();
const { page } = app;

// ---------------------------------------------------------------------------------------------
// Capture
// ---------------------------------------------------------------------------------------------

const frames = [];
const scenes = [];
/** Moments compose.mjs needs, e.g. when the theme turns dark (the status bar's colour follows). */
const events = [];
let started = 0;
let cdp = null;
const nowSeconds = () => Date.now() / 1000;

async function startCapture() {
  started = nowSeconds();
  if (CHECK) return;
  await rm(path.join(OUT, 'frames'), { recursive: true, force: true });
  await mkdir(path.join(OUT, 'frames'), { recursive: true });
  cdp = await page.context().newCDPSession(page);
  let n = 0;
  const writes = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    const file = `${String(++n).padStart(6, '0')}.jpg`;
    frames.push({ file, t: metadata.timestamp });
    writes.push(writeFile(path.join(OUT, 'frames', file), Buffer.from(data, 'base64')));
  });
  startCapture.writes = writes;
  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 90,
    maxWidth: 1290,
    maxHeight: 2517,
    everyNthFrame: 1,
  });
}

async function stopCapture() {
  if (CHECK) return;
  await cdp.send('Page.stopScreencast');
  await Promise.all(startCapture.writes);
  await writeFile(path.join(OUT, 'frames.json'), JSON.stringify({ end: nowSeconds(), frames }, null, 0));
}

let shot = 0;
async function snap(name) {
  if (!CHECK) return;
  await page.screenshot({ path: path.join(OUT, 'check', `${String(++shot).padStart(2, '0')}-${name}.png`), scale: 'css' });
}

/** Marks where a scene starts (for the voice-over's timings and the per-scene clips). */
async function scene(name) {
  scenes.push({ name, t: nowSeconds() });
  console.log(`${(nowSeconds() - started).toFixed(1).padStart(6)}s  ${name}`);
  await snap(`${name}-start`);
}

// ---------------------------------------------------------------------------------------------
// A person's hand: a finger mark before each tap, smooth scrolling, typing at a human pace
// ---------------------------------------------------------------------------------------------

const pause = (ms) => page.waitForTimeout(CHECK ? Math.min(ms, 300) : ms);

/** The finger: a popover, so it stays above modal dialogs (the top layer) too. */
async function finger(x, y, phase) {
  await page.evaluate(
    ({ x, y, phase }) => {
      let el = document.getElementById('promo-finger');
      if (!el) {
        el = document.createElement('div');
        el.id = 'promo-finger';
        el.setAttribute('popover', 'manual');
        el.style.cssText = [
          'position:fixed', 'inset:auto', 'margin:0', 'padding:0', 'border:0', 'background:transparent',
          'width:46px', 'height:46px', 'overflow:visible', 'pointer-events:none',
        ].join(';');
        el.innerHTML =
          '<div style="width:46px;height:46px;border-radius:50%;background:rgba(40,40,40,.28);' +
          'border:2.5px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(0,0,0,.35);' +
          'transition:transform .18s ease, opacity .25s ease;transform:scale(.6);opacity:0"></div>';
        document.body.appendChild(el);
      }
      const dot = el.firstElementChild;
      el.style.left = `${x - 23}px`;
      el.style.top = `${y - 23}px`;
      if (phase === 'show') {
        try { el.hidePopover(); } catch {}
        el.showPopover();
        requestAnimationFrame(() => {
          dot.style.transform = 'scale(1)';
          dot.style.opacity = '1';
        });
      } else if (phase === 'press') {
        dot.style.transform = 'scale(.78)';
      } else {
        dot.style.transform = 'scale(1.25)';
        dot.style.opacity = '0';
        setTimeout(() => { try { el.hidePopover(); } catch {} }, 260);
      }
    },
    { x, y, phase },
  );
}

/** Scrolls the page (or the element `within`) smoothly by `dy` pixels. */
async function scrollBy(dy, duration = 900, within = null) {
  await page.evaluate(
    ({ dy, duration, within }) =>
      new Promise((resolve) => {
        const target = within ? document.querySelector(within) : null;
        const getY = () => (target ? target.scrollTop : window.scrollY);
        const setY = (y) => (target ? (target.scrollTop = y) : window.scrollTo(0, y));
        const from = getY();
        const start = performance.now();
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          setY(from + dy * ease(t));
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      }),
    { dy, duration: CHECK ? 50 : duration, within },
  );
}

/** Scrolls so the element's top sits `offset` px below the top bar. */
async function scrollTo(locator, { offset = 16, duration = 1000 } = {}) {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`Not on the page: ${locator}`);
  const topBar = await page.evaluate(() => {
    const bar = document.querySelector('.topbar, .mobile-topbar, header');
    return bar ? bar.getBoundingClientRect().bottom : 0;
  });
  const dy = box.y - topBar - offset;
  if (Math.abs(dy) > 4) await scrollBy(dy, duration);
}

/** Taps an element the way a person would: the finger comes, presses, and lifts. */
async function tap(locator, { hold = 350, after = 450, event = null } = {}) {
  await locator.waitFor({ state: 'visible' });
  const box = await locator.boundingBox();
  const viewport = page.viewportSize();
  if (!box || box.y < 50 || box.y + box.height > viewport.height - 70) {
    await scrollTo(locator, { offset: 120 });
  }
  const b = await locator.boundingBox();
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await finger(x, y, 'show');
  await pause(hold);
  await finger(x, y, 'press');
  await pause(110);
  await page.touchscreen.tap(x, y);
  if (event) events.push({ name: event, t: nowSeconds() });
  await finger(x, y, 'lift');
  await pause(after);
}

/**
 * Draws attention to an element without tapping it: a pulsing red ring around it for `ms`
 * (a popover, like the finger). Scroll first; the ring doesn't follow the page.
 */
async function spotlight(locator, ms) {
  await locator.waitFor({ state: 'visible' });
  const box = await locator.boundingBox();
  const viewport = page.viewportSize();
  if (!box || box.y < 60 || box.y + box.height > viewport.height - 90) {
    await scrollTo(locator, { offset: 160 });
  }
  const b = await locator.boundingBox();
  await page.evaluate(({ x, y, w, h }) => {
    let el = document.getElementById('promo-spotlight');
    if (!el) {
      el = document.createElement('div');
      el.id = 'promo-spotlight';
      el.setAttribute('popover', 'manual');
      document.body.appendChild(el);
      const style = document.createElement('style');
      style.textContent =
        '@keyframes promo-pulse{0%{outline-offset:0;opacity:1}75%{outline-offset:12px;opacity:0}100%{outline-offset:12px;opacity:0}}' +
        '#promo-spotlight .ring{position:absolute;inset:0;border-radius:inherit;border:3px solid #E5332A}' +
        '#promo-spotlight .wave{position:absolute;inset:0;border-radius:inherit;outline:3px solid #E5332A;animation:promo-pulse 1.3s ease-out infinite}';
      document.head.appendChild(style);
    }
    // A circle around an icon button, a pill around a wide one.
    const pad = 7;
    const round = w / h < 1.3;
    const width = (round ? Math.max(w, h) : w) + pad * 2;
    const height = (round ? Math.max(w, h) : h) + pad * 2;
    el.style.cssText = [
      'position:fixed', 'inset:auto', 'margin:0', 'padding:0', 'border:0', 'background:transparent',
      `left:${x + w / 2 - width / 2}px`, `top:${y + h / 2 - height / 2}px`, `width:${width}px`, `height:${height}px`,
      `border-radius:${height / 2}px`,
      'overflow:visible', 'pointer-events:none', 'transition:opacity .3s ease', 'opacity:0',
    ].join(';');
    el.innerHTML = '<div class="ring"></div><div class="wave"></div>';
    try { el.hidePopover(); } catch {}
    el.showPopover();
    requestAnimationFrame(() => { el.style.opacity = '1'; });
  }, { x: b.x, y: b.y, w: b.width, h: b.height });
  await pause(Math.min(ms, 400));
  await snap('spotlight');
  await pause(ms - Math.min(ms, 400));
  await page.evaluate(() => {
    const el = document.getElementById('promo-spotlight');
    el.style.opacity = '0';
    setTimeout(() => { try { el.hidePopover(); } catch {} }, 320);
  });
  await pause(350);
}

async function type(locator, text) {
  await locator.pressSequentially(text, { delay: CHECK ? 0 : 85 });
}

// Shortcuts to what the video taps.
const tabBar = () => page.getByRole('navigation', { name: 'Основна навигация' });
const tab = (name) => tabBar().getByRole('link', { name, exact: true });
// By its place, not its name: the name changes with the language.
const accountTab = () => page.locator('nav.tab-bar button.tab');
const sheet = () => page.locator('dialog[open]');

// ---------------------------------------------------------------------------------------------
// The video
// ---------------------------------------------------------------------------------------------

if (CHECK) {
  await rm(path.join(OUT, 'check'), { recursive: true, force: true });
  await mkdir(path.join(OUT, 'check'), { recursive: true });
}

// Open the app before recording, so the video starts on a loaded page.
await page.goto(app.url('/home'));
await page.waitForLoadState('networkidle');
await page.getByTestId('subscription-summary').waitFor();
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);

await startCapture();

// 1. Home: her punch card and the trainings of today and tomorrow, each with its "+".
await scene('home');
await pause(2800);
await scrollTo(page.locator('#upcoming-day-2027-01-15'), { offset: 70, duration: 1400 });
await pause(3000);

// 2. Schedule: the week, the booking rules, her Saturday booking and how to cancel it (shown,
// never tapped: the confirmation dialog is about to change), then Friday 18:30.
await scene('schedule');
await tap(tab('Разписание'));
await page.getByTestId(`trainee-training-${FRIDAY_SLOT}`).waitFor();
await pause(2000);
const saturday = page.getByTestId('trainee-training-slot-west-2027-01-16-1000');
await scrollTo(page.getByTestId('trainee-day-2027-01-16'), { offset: 60, duration: 1600 });
await pause(1000);
await spotlight(saturday.getByRole('button', { name: /^Откажи записването/ }), 4500);
await pause(700);
await scrollTo(page.getByTestId('trainee-day-2027-01-15'), { duration: 1300 });
await pause(800);
await tap(page.getByTestId(`trainee-training-${FRIDAY_SLOT}`).getByRole('link').first());
await page.getByTestId('training-workout-summary').waitFor();

// 3. The training's page: when, where, with whom, how many booked; the workout and its exercises.
await scene('training');
await pause(2600);
await scrollTo(page.getByTestId('training-workout'), { duration: 1300 });
await pause(2000);
await scrollTo(page.getByTestId('training-exercise-ex-kb-swing'), { duration: 1500 });
await pause(2400);

// 4. Booking it: the confirmation, the cancel button, the calendar buttons.
await scene('book');
await tap(page.getByRole('button', { name: /^Запиши ме за/ }));
await page.getByTestId('google-calendar-button').waitFor();
await pause(2000);
await spotlight(page.getByRole('button', { name: /^Откажи записването/ }).filter({ visible: true }).first(), 3000);
await pause(500);
await scrollTo(page.getByTestId('google-calendar-button'), { offset: 220, duration: 900 });
await pause(1800);

// 5. Home again: the booking, the card, the subscriptions and every training she did.
await scene('my-trainings');
await tap(tab('Начало'));
await page.getByTestId('my-bookings').waitFor();
await page.evaluate(() => window.scrollTo(0, 0));
await pause(500);
await scrollTo(page.getByTestId('my-bookings'), { offset: 24, duration: 1200 });
await pause(2200);
await scrollTo(page.locator('#my-subscriptions-title'), { offset: 24, duration: 1500 });
await pause(2500);
await scrollTo(page.locator('#my-trainings-title'), { offset: 24, duration: 1500 });
await pause(3000);

// 6. Badges: claim Unbroken (level 4), then this month's challenge and the achievements.
await scene('badges');
await tap(tab('Значки'));
await page.getByTestId('badges-to-claim').waitFor();
await pause(1500);
await tap(page.getByRole('button', { name: 'Вземи всички' }));
await page.getByTestId('badge-reveal-picture').waitFor().catch(() => {});
await pause(4000);
await snap('reveal');
await tap(page.getByRole('button', { name: 'Готово' }));
await pause(700);

await scene('challenge');
await scrollTo(page.getByTestId('badges-month-goal'), { offset: 140, duration: 1100 });
await pause(2200);
await scrollTo(page.getByTestId('badges-grand-slam-2027'), { duration: 1100 });
await pause(1900);
await scrollTo(page.getByTestId('badges-achievement-WEEK_STREAK'), { duration: 1200 });
await pause(2200);

// 7. Notifications: the bell, then a reaction to her personal best.
await scene('notifications');
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
await pause(600);
await tap(page.getByTestId('notifications-bell').filter({ visible: true }));
await page.getByTestId('notification-n-reactions').waitFor();
await pause(2800);
await tap(page.getByTestId('notification-n-reactions'));
await page.getByTestId('feed-comments').waitFor().catch(() => {});
await pause(2200);

// 8. Feed: classes, badges and personal bests of the gym; a reaction.
await scene('feed');
await tap(tab('Общност'));
await page.getByTestId('feed-post-post-class-thu').waitFor();
await pause(1900);
await scrollTo(page.getByTestId('feed-post-post-kaloyan-badges'), { duration: 1300 });
await pause(1700);
const viktoria = page.getByTestId('feed-post-post-viktoria-squat');
await scrollTo(viktoria, { duration: 1200 });
await pause(1300);
await tap(viktoria.getByRole('button', { name: 'Изберете реакция' }));
await pause(600);
await tap(page.getByRole('button', { name: 'Огън', exact: true }).filter({ visible: true }).first());
await pause(1200);

// 9. Records: Fran's leaderboard, logging a new personal best.
await scene('records');
await tap(accountTab());
await pause(800);
await tap(sheet().getByRole('link', { name: 'Рекорди' }));
await page.getByTestId('benchmark-card-bm-fran').waitFor();
await pause(1000);
const fran = page.getByTestId('benchmark-card-bm-fran');
await scrollTo(fran, { duration: 1300 });
await pause(1800);
await tap(fran.getByRole('link', { name: /Запиши резултат/ }));
await page.getByTestId('result-form').waitFor();
await pause(800);

await scene('log-result');
await tap(page.getByLabel('Минути'));
await type(page.getByLabel('Минути'), '6');
await tap(page.getByLabel('Секунди'));
await type(page.getByLabel('Секунди'), '20');
await tap(page.locator('#result-note'));
await type(page.locator('#result-note'), 'Без почивка!');
await pause(400);
await tap(page.getByRole('button', { name: 'Запази резултата' }));
await page.getByTestId('leaderboard-res-maria-new').first().waitFor();
await pause(1200);
await scrollTo(page.getByTestId('leaderboard-res-maria-new').first(), { offset: 160, duration: 1300 });
await pause(2400);

// 10. Stats: who she trains with most, her days, hours, coaches and gyms.
await scene('stats');
await tap(accountTab());
await pause(800);
await tap(sheet().getByRole('link', { name: 'Статистика' }));
const lists = page.locator('app-ranked-list');
await lists.first().waitFor();
await pause(2400);
await scrollTo(lists.nth(1), { offset: 24, duration: 1400 });
await pause(2300);
await scrollTo(lists.nth(3), { offset: 24, duration: 1300 });
await pause(2400);

// 11. Preferences: dark theme and English, then back.
await scene('preferences');
await tap(accountTab());
await pause(700);
await tap(sheet().getByText('Тъмна', { exact: true }), { event: 'dark-on' });
await pause(900);
await tap(sheet().getByText('EN', { exact: true }));
await pause(900);
await page.keyboard.press('Escape');
await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : null));
await pause(900);
await tap(accountTab());
await pause(400);
await tap(sheet().getByText('БГ', { exact: true }), { hold: 280, after: 350 });
await pause(600);
await tap(sheet().getByText('Светла', { exact: true }), { event: 'dark-off', hold: 280, after: 350 });
await pause(600);
await page.keyboard.press('Escape');
await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : null));
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
await pause(1200);

await scene('end');
await snap('end');
await stopCapture();
await mkdir(OUT, { recursive: true });
await writeFile(
  path.join(OUT, 'scenes.json'),
  JSON.stringify({ start: started, scenes, events }, null, 2),
);
console.log('unhandled API calls:', app.unhandled.filter((u) => !u.includes('/api/health')));
console.log('page errors:', app.errors.filter((e) => !e.includes('Failed to load resource')));
console.log(`frames: ${frames.length}`);
await app.close();

