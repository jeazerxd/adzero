// EasyList ve EasyPrivacy'yi indirir, eklentinin içine gömülü listeleri üretir:
//   adzero/rules/easylist.json, adzero/rules/easyprivacy.json  (ağ engelleme kuralları)
//   adzero/rules/cosmetic.json                                 (sayfa içi gizleme verisi)
// Çalıştır:  node tools/build-lists.mjs            (indirilmiş listeleri kullanır, yoksa indirir)
//            node tools/build-lists.mjs --update   (listeleri yeniden indirir)
//
// Lisans: EasyList ve EasyPrivacy, GPLv3 / CC BY-SA 3.0 ile dağıtılır (https://easylist.to).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ext = path.join(here, '..', 'adzero');
const listDir = path.join(here, 'lists');
await import(path.join(ext, 'shared', 'abp.js').replace(/\\/g, '/').replace(/^/, 'file:///'));
const { convert } = globalThis.AZ_ABP;

export const LISTS = {
  easylist: 'https://easylist.to/easylist/easylist.txt',
  easyprivacy: 'https://easylist.to/easylist/easyprivacy.txt',
};

fs.mkdirSync(listDir, { recursive: true });
const update = process.argv.includes('--update');
const texts = {};
for (const [name, url] of Object.entries(LISTS)) {
  const file = path.join(listDir, `${name}.txt`);
  if (update || !fs.existsSync(file)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${name} indirilemedi: ${res.status}`);
    fs.writeFileSync(file, await res.text());
  }
  texts[name] = fs.readFileSync(file, 'utf8');
}

const merged = { generic: new Set(), specific: {}, exceptions: {}, generichide: new Set(), elemhide: new Set() };
for (const [name, text] of Object.entries(texts)) {
  const version = (text.match(/^! Version: (\d+)/m) || [])[1] || '?';
  const { rules, cosmetic, stats } = convert([text], { maxRules: 14000 });
  fs.writeFileSync(path.join(ext, 'rules', `${name}.json`), JSON.stringify(rules));
  console.log(`${name} (sürüm ${version}): ${stats.rules} kural, ${stats.skipped} atlandı, ${stats.dropped} sığmadı`);
  cosmetic.generic.forEach((s) => merged.generic.add(s));
  cosmetic.generichide.forEach((h) => merged.generichide.add(h));
  cosmetic.elemhide.forEach((h) => merged.elemhide.add(h));
  for (const key of ['specific', 'exceptions']) {
    for (const [h, sels] of Object.entries(cosmetic[key])) merged[key][h] = [...new Set([...(merged[key][h] || []), ...sels])];
  }
}

const out = {
  generic: [...merged.generic],
  specific: merged.specific,
  exceptions: merged.exceptions,
  generichide: [...merged.generichide],
  elemhide: [...merged.elemhide],
};
fs.writeFileSync(path.join(ext, 'rules', 'cosmetic.json'), JSON.stringify(out));
console.log(`gizleme: ${out.generic.length} genel, ${Object.keys(out.specific).length} siteye özel, ${Object.keys(out.exceptions).length} istisna`);
