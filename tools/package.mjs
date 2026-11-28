// AdZero mağaza paketi: adzero/ klasörünü dist/adzero-<sürüm>.zip olarak paketler.
// Bağımlılık yok, sadece Node (18+).
//
//   node tools/package.mjs            -> paketle (Windows'ta PowerShell ile de doğrular)
//   node tools/package.mjs --no-verify
//   node tools/package.mjs --src <klasör> --out <klasör>   (başka bir kopyayı paketlemek için)
//
// Kurallar:
//   - _metadata/ (Chrome/Edge kendisi oluşturur) ve nokta ile başlayan dosyalar/klasörler pakete girmez.
//   - Üst seviyede _locales dışında "_" ile başlayan bir şey varsa durur (Chrome bu adları ayırmıştır).
//   - manifest.json geçersizse ya da içinde adı geçen bir dosya yoksa durur.

import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync, rmSync, mkdtempSync } from 'node:fs';
import { join, dirname, relative, resolve, sep, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const EXT = resolve(opt('--src') || join(ROOT, 'adzero'));
const DIST = resolve(opt('--out') || join(ROOT, 'dist'));

function fail(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

// --- 1. manifest ------------------------------------------------------------
let manifest;
try {
  manifest = JSON.parse(readFileSync(join(EXT, 'manifest.json'), 'utf8').replace(/^\uFEFF/, ''));
} catch (e) {
  fail(`${join(EXT, "manifest.json")} okunamadı ya da geçerli JSON değil:\n  ${e.message}`);
}
const version = manifest.version;
if (!/^\d+(\.\d+){0,3}$/.test(version || '')) fail(`manifest "version" geçersiz: ${JSON.stringify(version)}`);
if (manifest.manifest_version !== 3) fail('manifest_version 3 olmalı.');

// --- 2. üst seviye adlar ----------------------------------------------------
const topLevel = readdirSync(EXT);
const reserved = topLevel.filter((n) => n.startsWith('_') && n !== '_locales' && n !== '_metadata');
if (reserved.length) {
  fail(`adzero/ içinde "_" ile başlayan izinsiz ad(lar) var: ${reserved.join(', ')}\n`
    + '  Chrome "_" ile başlayan adları kendine ayırır; mağaza paketi reddeder. Yeniden adlandır ya da sil.');
}

// --- 3. manifest'te adı geçen dosyalar --------------------------------------
const refs = new Map(); // yol -> nerede geçtiği
const ref = (p, where) => { if (typeof p === 'string' && p) refs.set(p.replace(/^\.?\//, ''), where); };
for (const [k, v] of Object.entries(manifest.icons || {})) ref(v, `icons.${k}`);
const action = manifest.action || {};
ref(action.default_popup, 'action.default_popup');
if (typeof action.default_icon === 'string') ref(action.default_icon, 'action.default_icon');
else for (const [k, v] of Object.entries(action.default_icon || {})) ref(v, `action.default_icon.${k}`);
ref(manifest.options_ui?.page, 'options_ui.page');
ref(manifest.options_page, 'options_page');
ref(manifest.background?.service_worker, 'background.service_worker');
ref(manifest.side_panel?.default_path, 'side_panel.default_path');
for (const r of manifest.declarative_net_request?.rule_resources || []) ref(r.path, `declarative_net_request "${r.id}"`);
(manifest.content_scripts || []).forEach((cs, i) => {
  for (const f of cs.js || []) ref(f, `content_scripts[${i}].js`);
  for (const f of cs.css || []) ref(f, `content_scripts[${i}].css`);
});
for (const [k, v] of Object.entries(manifest.chrome_url_overrides || {})) ref(v, `chrome_url_overrides.${k}`);
for (const war of manifest.web_accessible_resources || []) {
  for (const f of war.resources || []) if (!/[*?]/.test(f)) ref(f, 'web_accessible_resources');
}
if (manifest.default_locale) ref(`_locales/${manifest.default_locale}/messages.json`, 'default_locale');

const missing = [...refs].filter(([p]) => !existsSync(join(EXT, ...p.split('/'))));
if (missing.length) {
  fail('manifest.json içinde adı geçen ama bulunamayan dosya(lar):\n'
    + missing.map(([p, w]) => `  - ${p}   (${w})`).join('\n'));
}

// JSON kural dosyaları ve dil dosyaları geçerli mi?
for (const [p, w] of refs) {
  if (!p.endsWith('.json')) continue;
  try { JSON.parse(readFileSync(join(EXT, ...p.split('/')), 'utf8').replace(/^\uFEFF/, '')); } catch (e) {
    fail(`${p} (${w}) geçerli JSON değil: ${e.message}`);
  }
}

// --- 4. dosyaları topla -----------------------------------------------------
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue; // .DS_Store, .git, .eslintrc ...
    const full = join(dir, name);
    const rel = relative(EXT, full).split(sep).join('/');
    if (rel === '_metadata') continue;
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walk(full));
    else if (st.isFile()) out.push({ full, rel, mtime: st.mtime });
  }
  return out;
}
const files = walk(EXT).filter((f) => !/(^|\/)(Thumbs\.db|desktop\.ini)$/i.test(f.rel));
if (!files.length) fail('adzero/ boş.');

// --- 5. ZIP yazıcı ----------------------------------------------------------
const CRC_TABLE = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function dosDateTime(d) {
  const year = Math.max(1980, d.getFullYear());
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const date = ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { time, date };
}

const UTF8_FLAG = 0x0800;
const locals = [];
const centrals = [];
let offset = 0;
for (const f of files) {
  const data = readFileSync(f.full);
  const name = Buffer.from(f.rel, 'utf8');
  const crc = crc32(data);
  const deflated = deflateRawSync(data, { level: 9 });
  const useDeflate = deflated.length < data.length;
  const body = useDeflate ? deflated : data;
  const method = useDeflate ? 8 : 0;
  const { time, date } = dosDateTime(f.mtime);
  if (body.length > 0xFFFFFFFE || data.length > 0xFFFFFFFE) fail(`${f.rel} ZIP64 gerektirecek kadar büyük.`);

  const lh = Buffer.alloc(30);
  lh.writeUInt32LE(0x04034B50, 0); // local file header
  lh.writeUInt16LE(20, 4);         // version needed (2.0)
  lh.writeUInt16LE(UTF8_FLAG, 6);  // flags: UTF-8 adlar
  lh.writeUInt16LE(method, 8);
  lh.writeUInt16LE(time, 10);
  lh.writeUInt16LE(date, 12);
  lh.writeUInt32LE(crc, 14);
  lh.writeUInt32LE(body.length, 18);
  lh.writeUInt32LE(data.length, 22);
  lh.writeUInt16LE(name.length, 26);
  lh.writeUInt16LE(0, 28);         // extra length
  locals.push(lh, name, body);

  const ch = Buffer.alloc(46);
  ch.writeUInt32LE(0x02014B50, 0); // central directory header
  ch.writeUInt16LE(0x0314, 4);     // version made by: 3 = UNIX, spec 2.0
  ch.writeUInt16LE(20, 6);
  ch.writeUInt16LE(UTF8_FLAG, 8);
  ch.writeUInt16LE(method, 10);
  ch.writeUInt16LE(time, 12);
  ch.writeUInt16LE(date, 14);
  ch.writeUInt32LE(crc, 16);
  ch.writeUInt32LE(body.length, 20);
  ch.writeUInt32LE(data.length, 24);
  ch.writeUInt16LE(name.length, 28);
  ch.writeUInt16LE(0, 30);         // extra
  ch.writeUInt16LE(0, 32);         // comment
  ch.writeUInt16LE(0, 34);         // disk number
  ch.writeUInt16LE(0, 36);         // internal attrs
  ch.writeUInt32LE((0o100644 << 16) >>> 0, 38); // external attrs: -rw-r--r--
  ch.writeUInt32LE(offset, 42);
  centrals.push(ch, name);

  offset += lh.length + name.length + body.length;
  f.size = data.length;
}
if (files.length > 0xFFFF) fail('Çok fazla dosya (ZIP64 gerekir).');
const cdSize = centrals.reduce((n, b) => n + b.length, 0);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054B50, 0);
eocd.writeUInt16LE(0, 4);
eocd.writeUInt16LE(0, 6);
eocd.writeUInt16LE(files.length, 8);
eocd.writeUInt16LE(files.length, 10);
eocd.writeUInt32LE(cdSize, 12);
eocd.writeUInt32LE(offset, 16);
eocd.writeUInt16LE(0, 20);

mkdirSync(DIST, { recursive: true });
const zipPath = join(DIST, `adzero-${version}.zip`);
const zip = Buffer.concat([...locals, ...centrals, eocd]);
writeFileSync(zipPath, zip);

const rawSize = files.reduce((n, f) => n + f.size, 0);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`✓ ${zipPath}  (${files.length} dosya, ${kb(rawSize)} -> ${kb(zip.length)})`);

// --- 6. doğrulama (Windows: PowerShell Expand-Archive) ------------------------
if (!args.includes('--no-verify') && process.platform === 'win32') {
  const tmp = mkdtempSync(join(tmpdir(), 'adzero-verify-'));
  try {
    const ps = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      '$ErrorActionPreference="Stop"; Expand-Archive -LiteralPath $env:AZ_ZIP -DestinationPath $env:AZ_OUT -Force;'
      + ' (Get-ChildItem -LiteralPath $env:AZ_OUT -Recurse -File -Force | Measure-Object).Count'],
    { env: { ...process.env, AZ_ZIP: zipPath, AZ_OUT: tmp }, encoding: 'utf8' });
    if (ps.status !== 0) fail(`PowerShell Expand-Archive başarısız:\n${ps.stderr || ps.stdout}`);
    const count = Number(ps.stdout.trim().split(/\s+/).pop());
    // İçerik de birebir aynı mı?
    const bad = files.filter((f) => {
      const p = join(tmp, ...f.rel.split('/'));
      return !existsSync(p) || !readFileSync(p).equals(readFileSync(f.full));
    });
    if (count !== files.length || bad.length) {
      fail(`Doğrulama tutmadı: zip'te ${files.length} dosya bekleniyordu, açılan ${count}.`
        + (bad.length ? `\n  Farklı/eksik: ${bad.map((f) => f.rel).join(', ')}` : ''));
    }
    console.log(`✓ Doğrulandı: Expand-Archive ${count}/${files.length} dosyayı birebir açtı.`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// Kısa özet: klasörler
const dirs = [...new Set(files.map((f) => posix.dirname(f.rel)))].filter((d) => d !== '.').map((d) => d.split('/')[0]);
console.log(`  İçerik: manifest.json + ${[...new Set(dirs)].join(', ')}`);
