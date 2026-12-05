// The browser the video is recorded in: the production build of theindex-front served from disk,
// every /api request answered by data.mjs, on an iPhone 15 Pro Max–sized screen, in Bulgarian,
// light theme, signed in as Мария, on Thursday 14 January 2027 at 20:45 (Sofia).

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { MEDIA, NOW, BADGE_ARTWORK, createApi, token } from './data.mjs';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));

/** The front checkout (built with `npm run build`), next to theindex-dev by default. */
export const FRONT_DIR = path.resolve(process.env.FRONT_DIR ?? path.join(HERE, '../../theindex-front'));
const DIST = path.join(FRONT_DIR, 'dist/theindex-front/browser');

/** The app's made-up address; nothing listens on it, the browser's routes answer. */
export const ORIGIN = 'https://app.theindex.promo';

/**
 * iPhone 15 Pro Max: 430 × 932 points at 3×. The app runs as if added to the Home Screen, so
 * the status bar (59 pt) and the home indicator (34 pt) are drawn around it by compose.mjs.
 */
export const SCREEN = { width: 430, height: 932, statusBar: 59, homeIndicator: 34, scale: 3 };
export const VIEWPORT = {
  width: SCREEN.width,
  height: SCREEN.height - SCREEN.statusBar - SCREEN.homeIndicator,
};

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function loadPlaywright() {
  try {
    return require('playwright');
  } catch {
    return require(path.join(FRONT_DIR, 'node_modules/playwright'));
  }
}

/** Launches Chromium with the demo world; returns the page, the API's state and a close(). */
export async function openApp({ headless = true } = {}) {
  if (!existsSync(path.join(DIST, 'index.html'))) {
    throw new Error(`No build in ${DIST}: run "npm ci && npm run build" in theindex-front first.`);
  }
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({
    headless,
    // Bulgarian dates in form fields (the date input follows the OS locale, not --lang).
    env: { ...process.env, LANG: 'bg_BG.UTF-8', LANGUAGE: 'bg' },
    args: ['--lang=bg-BG', `--force-device-scale-factor=${SCREEN.scale}`] });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    screen: { width: SCREEN.width, height: SCREEN.height },
    deviceScaleFactor: SCREEN.scale,
    isMobile: true,
    hasTouch: true,
    locale: 'bg-BG',
    timezoneId: 'Europe/Sofia',
    colorScheme: 'light',
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  });

  const api = createApi();
  const unhandled = [];

  // The app's files, with the SPA fallback.
  await context.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith('/api/')) return answerApi(route, url);
    let file = path.join(DIST, decodeURIComponent(url.pathname));
    if (!file.startsWith(DIST) || !existsSync(file) || url.pathname === '/') {
      file = path.join(DIST, 'index.html');
    }
    try {
      const body = await readFile(file);
      await route.fulfill({ status: 200, body, contentType: TYPES[path.extname(file)] ?? 'application/octet-stream' });
    } catch {
      await route.fulfill({ status: 200, body: await readFile(path.join(DIST, 'index.html')), contentType: TYPES['.html'] });
    }
  });

  async function answerApi(route, url) {
    const request = route.request();
    const method = request.method();
    // The badge reveal's share picture fetches the artwork as a blob.
    const artwork = url.pathname.match(/^\/api\/badges\/me\/([^/]+)\/image$/);
    if (artwork) {
      const file = BADGE_ARTWORK[artwork[1]];
      if (!file) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ status: 200, body: await readFile(path.join(HERE, 'assets', file)), contentType: 'image/webp' });
    }
    let body = null;
    try {
      body = request.postDataJSON();
    } catch {
      body = null;
    }
    const query = Object.fromEntries(url.searchParams.entries());
    const answer = api.answer(method, url.pathname, query, body);
    if (!answer) {
      unhandled.push(`${method} ${url.pathname}${url.search}`);
      return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ statusCode: 404, message: 'Not in the demo' }) });
    }
    await new Promise((resolve) => setTimeout(resolve, 120)); // a real API takes a moment
    return route.fulfill({
      status: answer.status,
      contentType: 'application/json',
      body: answer.body === undefined ? '' : JSON.stringify(answer.body),
    });
  }

  // Portraits and badge artwork.
  await context.route(`${MEDIA}/**`, async (route) => {
    const url = new URL(route.request().url());
    const file = path.join(HERE, 'assets', decodeURIComponent(url.pathname));
    if (!file.startsWith(path.join(HERE, 'assets')) || !existsSync(file)) {
      return route.fulfill({ status: 404, body: '' });
    }
    return route.fulfill({ status: 200, body: await readFile(file), contentType: TYPES[path.extname(file)] });
  });

  // Signed in as Мария, Bulgarian, light theme; the clock starts at NOW and runs on.
  await context.addInitScript(
    ({ token, now }) => {
      if (!sessionStorage.getItem('promo-seeded')) {
        localStorage.clear();
        localStorage.setItem('accessToken', token);
        localStorage.setItem('lang', 'bg');
        localStorage.setItem('theme', 'light');
        localStorage.setItem('scheduleGym', 'gym-west');
        sessionStorage.setItem('promo-seeded', '1');
      }
      const RealDate = Date;
      const delta = new RealDate(now).getTime() - RealDate.now();
      class PromoDate extends RealDate {
        constructor(...args) {
          if (args.length === 0) super(RealDate.now() + delta);
          else super(...args);
        }
        static now() {
          return RealDate.now() + delta;
        }
      }
      window.Date = PromoDate;
    },
    { token: token(), now: NOW },
  );

  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  return {
    browser,
    context,
    page,
    api,
    unhandled,
    errors,
    url: (p) => `${ORIGIN}${p}`,
    close: () => browser.close(),
  };
}
