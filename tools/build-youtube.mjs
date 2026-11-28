// adzero/content/youtube-main.js'ten klasik yöntem kopyasını üretir:
//   adzero/content/youtube-main-prune.js  (PRUNE_PLAYER = true)
// Arka plan, Ayarlar'daki "YouTube reklam yöntemi"ne göre ikisinden birini yükler.
// youtube-main.js'i her değiştirdiğinde çalıştır:  node tools/build-youtube.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'adzero', 'content');
const src = fs.readFileSync(path.join(dir, 'youtube-main.js'), 'utf8');
const needle = '  const PRUNE_PLAYER = false;';
if (!src.includes(needle)) throw new Error(`youtube-main.js içinde "${needle.trim()}" bulunamadı`);
const out = '// Otomatik üretildi: tools/build-youtube.mjs (klasik yöntem). Elle düzenleme, youtube-main.js\'i düzenle.\n'
  + src.replace(needle, '  const PRUNE_PLAYER = true;');
fs.writeFileSync(path.join(dir, 'youtube-main-prune.js'), out);
console.log('✓ adzero/content/youtube-main-prune.js üretildi');
