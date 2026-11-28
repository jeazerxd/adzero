// Mağaza paneline yüklemeyi kolaylaştırmak için her dil için ayrı klasör hazırlar:
//   store/yukleme/
//     adzero-<sürüm>.zip          ← "Paket" yüklerken bunu seç
//     00-ortak/                   ← tüm diller için tek sefer (mağaza simgesi, Edge logosu)
//     01-en-Ingilizce/            ← varsayılan dil (ilk bu doldurulur)
//       aciklama.txt
//       1-youtube.png … 5-ayarlar.png
//       kucuk-tanitim-440x280.png, afis-1400x560.png
//       NEREYE-NE.txt             ← hangi dosya paneldeki hangi alana
//     02-tr-Turkce/ …
// Çalıştır:  node tools/store-folders.mjs   (önce: node tools/package.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const store = path.join(root, 'store');
const img = path.join(store, 'images');
const out = path.join(store, 'yukleme');
const version = JSON.parse(fs.readFileSync(path.join(root, 'adzero', 'manifest.json'), 'utf8')).version;

const LANGS = [
  ['en', 'Ingilizce'], ['tr', 'Turkce'], ['de', 'Almanca'], ['es', 'Ispanyolca'], ['pt', 'Portekizce-Brezilya'],
  ['fr', 'Fransizca'], ['it', 'Italyanca'], ['ru', 'Rusca'], ['ar', 'Arapca'], ['hi', 'Hintce'],
  ['id', 'Endonezce'], ['ja', 'Japonca'], ['ko', 'Korece'], ['zh', 'Cince-Basitlestirilmis'],
];
const SHOTS = [['1-youtube', 'screenshot-1-youtube'], ['2-menu', 'screenshot-2-popup'], ['3-cerezler', 'screenshot-3-cookies'],
  ['4-rapor', 'screenshot-4-report'], ['5-ayarlar', 'screenshot-5-options']];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const copy = (from, to) => {
  if (!fs.existsSync(from)) throw new Error(`Eksik dosya: ${path.relative(root, from)}`);
  fs.copyFileSync(from, to);
};

// Paket
const zip = path.join(root, 'dist', `adzero-${version}.zip`);
if (fs.existsSync(zip)) copy(zip, path.join(out, `adzero-${version}.zip`));
else console.warn(`! dist/adzero-${version}.zip yok. Önce: node tools/package.mjs`);

// Ortak
const common = path.join(out, '00-ortak');
fs.mkdirSync(common);
copy(path.join(img, 'store-icon-128.png'), path.join(common, 'magaza-simgesi-128.png'));
copy(path.join(img, 'logo-300x300.png'), path.join(common, 'edge-logo-300x300.png'));
fs.writeFileSync(path.join(common, 'NEREYE-NE.txt'), [
  'Bu klasör tüm diller için bir kez yüklenir.',
  '',
  'Chrome Web Store → Mağaza giriş bilgileri → Grafik öğeler:',
  '  Mağaza simgesi (128x128)  ← magaza-simgesi-128.png',
  '',
  'Microsoft Edge Partner Center:',
  '  Extension logo (300x300)  ← edge-logo-300x300.png',
  '',
].join('\r\n'));

LANGS.forEach(([code, name], i) => {
  const dir = path.join(out, `${String(i + 1).padStart(2, '0')}-${code}-${name}`);
  fs.mkdirSync(dir);
  copy(path.join(store, 'descriptions', `${code}.txt`), path.join(dir, 'aciklama.txt'));
  for (const [to, from] of SHOTS) copy(path.join(img, `${from}-${code}.png`), path.join(dir, `${to}.png`));
  copy(path.join(img, `promo-small-440x280-${code}.png`), path.join(dir, 'kucuk-tanitim-440x280.png'));
  copy(path.join(img, `promo-marquee-1400x560-${code}.png`), path.join(dir, 'afis-1400x560.png'));
  const isDefault = code === 'en';
  fs.writeFileSync(path.join(dir, 'NEREYE-NE.txt'), [
    `Dil: ${name} (${code})${isDefault ? '  — VARSAYILAN DİL, önce bunu doldur' : ''}`,
    '',
    'Chrome Web Store → Mağaza giriş bilgileri:',
    '  Paketteki başlık / özet     ← dokunma, zip\'ten otomatik gelir',
    '  Açıklama                    ← aciklama.txt (aç, Ctrl+A, Ctrl+C, yapıştır)',
    isDefault ? '  Kategori                    ← Gizlilik ve Güvenlik (yoksa Araçlar)' : null,
    '  Yerelleştirilmiş ekran görüntüleri (sırayla):',
    '      1-youtube.png, 2-menu.png, 3-cerezler.png, 4-rapor.png, 5-ayarlar.png',
    isDefault ? '  Genel ekran görüntüleri     ← aynı 5 dosya, aynı sırayla' : null,
    '  Küçük tanıtım bloğu         ← kucuk-tanitim-440x280.png',
    '  Afiş tanıtım kutusu         ← afis-1400x560.png',
    '  Tanıtım videoları           ← boş bırak',
    isDefault ? '  Yetişkinlere yönelik içerik ← Hayır' : null,
    '',
    'Edge: aynı dosyalar; arama terimleri store/listing-' + code + '.md içinde.',
    '',
  ].filter((l) => l !== null).join('\r\n'));
});

console.log(`✓ store/yukleme/ hazır: ${LANGS.length} dil klasörü + 00-ortak${fs.existsSync(zip) ? ` + adzero-${version}.zip` : ''}`);
