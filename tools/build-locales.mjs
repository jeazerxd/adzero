// Çevirileri eklentiye derler:
//   tools/locales/*.json  ->  adzero/shared/locales.js      (arayüz metinleri)
//                         ->  adzero/_locales/*/messages.json (Chrome mağaza açıklaması)
// Çalıştır:  node tools/build-locales.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(here, 'locales');
const ext = path.join(here, '..', 'adzero');

// Chrome'un _locales klasör adları
const CHROME_CODE = { pt: 'pt_BR', zh: 'zh_CN' };

const en = JSON.parse(fs.readFileSync(path.join(srcDir, 'en.json'), 'utf8'));
const enKeys = Object.keys(en);
const all = {};
let problems = 0;

for (const file of fs.readdirSync(srcDir).filter((f) => f.endsWith('.json')).sort()) {
  const code = path.basename(file, '.json');
  const data = JSON.parse(fs.readFileSync(path.join(srcDir, file), 'utf8'));
  const missing = enKeys.filter((k) => !(k in data));
  const extra = Object.keys(data).filter((k) => !(k in en));
  // Yer tutucular korunmuş mu?
  const badVars = enKeys.filter((k) => {
    const want = new Set(JSON.stringify(en[k]).match(/\{\w+\}/g) || []);
    const got = new Set(JSON.stringify(data[k] ?? '').match(/\{\w+\}/g) || []);
    return [...want].some((v) => !got.has(v));
  });
  if (missing.length || extra.length || badVars.length) {
    problems++;
    console.log(`! ${code}: eksik ${missing.join(', ') || '-'} | fazla ${extra.join(', ') || '-'} | yer tutucu ${badVars.join(', ') || '-'}`);
  }
  for (const [k, max] of [['ext_name', 75], ['ext_desc', 132]]) {
    const len = [...(data[k] || '')].length;
    if (len > max) { problems++; console.log(`! ${code}: ${k} ${len} karakter (en fazla ${max})`); }
  }
  all[code] = data;

  const dir = path.join(ext, '_locales', CHROME_CODE[code] || code);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'messages.json'), JSON.stringify({
    ext_name: { message: data.ext_name || en.ext_name },
    ext_desc: { message: data.ext_desc || en.ext_desc },
  }, null, 2));
}

fs.writeFileSync(path.join(ext, 'shared', 'locales.js'),
  `// Otomatik üretildi: tools/build-locales.mjs. Elle değiştirme, tools/locales/*.json'u düzenle.\n`
  + `var AZ_LOCALES = ${JSON.stringify(all)};\n`);
console.log(`diller: ${Object.keys(all).join(', ')} (${problems ? problems + ' dosyada sorun' : 'sorun yok'})`);
