// Screenshots of the trainee's pages with the demo data, to check them before recording:
//   node explore.mjs [out-dir] [path...]
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { openApp } from './browser.mjs';

const out = process.argv[2] ?? 'out/explore';
const paths = process.argv.slice(3).length
  ? process.argv.slice(3)
  : ['/home', '/schedule', '/schedule/slot-west-2027-01-15-1830', '/badges', '/notifications', '/feed', '/records', '/records/bm-fran'];

await mkdir(out, { recursive: true });
const app = await openApp();
for (const p of paths) {
  await app.page.goto(app.url(p));
  await app.page.waitForLoadState('networkidle');
  await app.page.waitForTimeout(800);
  const name = p.replace(/\//g, '_').replace(/^_/, '') || 'root';
  await app.page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true, scale: 'css' });
  console.log('shot', p);
}
console.log('unhandled:', app.unhandled);
console.log('errors:', app.errors);
await app.close();
