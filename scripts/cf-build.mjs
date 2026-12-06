// Cloudflare Workers (static assets) derlemesi: pages.yml ile aynı dağıtım adımlarını çalıştırır
// ve yayınlanacak dosyaları dist/ klasörüne toplar. Kullanım: node scripts/cf-build.mjs
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const run = (f) => execFileSync(process.execPath, [join(root, 'scripts', f)], { cwd: root, stdio: 'inherit', env: process.env });
run('write-config.mjs');
run('build-perf.mjs');

const out = join(root, 'dist');
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of ['index.html', '404.html', 'offline.html', 'manifest.webmanifest', 'sw.js', 'robots.txt', 'ads.txt', 'sitemap.xml', 'assets', 'icons']) {
  if (existsSync(join(root, f))) cpSync(join(root, f), join(out, f), { recursive: true });
}
// Oyun başına statik SEO sayfaları + sitemap (data/seo-games.json). Hata derlemeyi bozmasın.
try { const { build } = await import('./seo-pages.mjs'); build(out, join(root, 'data', 'seo-games.json')); } catch (e) { console.warn('seo-pages atlandı:', e.message); }
console.log('dist/ hazır');
