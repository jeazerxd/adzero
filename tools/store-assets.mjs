// AdZero mağaza görselleri: gerçek Chrome'u eklentiyle açar, örnek sayaçlar yükler,
// menü / rapor / ayarlar sayfalarının ekran görüntüsünü alır ve bunları mağaza
// boyutlarında tanıtım karelerine yerleştirir. Bağımlılık yok, sadece Node (18+) ve Chrome.
//
//   node tools/store-assets.mjs                 -> İngilizce (varsayılan)
//   node tools/store-assets.mjs --lang tr       -> Türkçe
//   node tools/store-assets.mjs --chrome "C:/.../chrome.exe" --no-marquee --keep-raw
//
// Çıktı (store/images/):
//   screenshot-1-youtube-<dil>.png    1280x800  (YouTube: reklamsız, sponsor, dislike)
//   screenshot-2-popup-<dil>.png      1280x800
//   screenshot-3-cookies-<dil>.png    1280x800  (çerez penceresi reddi)
//   screenshot-4-report-<dil>.png     1280x800
//   screenshot-5-options-<dil>.png    1280x800
//   promo-small-440x280-<dil>.png     440x280
//   promo-marquee-1400x560-<dil>.png  1400x560   (--no-marquee ile atlanır)
//   logo-300x300.png, store-icon-128.png         Edge logosu ve mağaza ikonu (şeffaf, dilden bağımsız)
//   raw/<dil>-*.png                   ham ekran görüntüleri (--keep-raw ile)
//
// Not: Chrome, eklenti klasörüne _metadata/ yazabilir; bu script onu (önceden yoksa) siler.

import { spawn, execSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXT = join(ROOT, 'adzero');
const OUT = join(ROOT, 'store', 'images');

const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf(name); return i >= 0 && argv[i + 1] ? argv[i + 1] : def; };
const LANG = opt('--lang', 'en');
const MARQUEE = !argv.includes('--no-marquee');
const KEEP_RAW = argv.includes('--keep-raw');

const CHROME_CANDIDATES = [
  opt('--chrome'),
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);

// --- Metinler ---------------------------------------------------------------
// Görseller arama niyetine göre sıralı: YouTube (en çok aranan) → menü → çerez → rapor → ayarlar.
const COPY = {
  en: {
    shots: {
      youtube: {
        headline: 'YouTube.<br><em>Without the ads.</em>',
        sub: 'Video ads are hidden and skipped automatically. Skip sponsor segments, see the dislike count again and hide Shorts if you like.',
        chips: ['Ad-free videos', 'Sponsor skipping', 'Dislike count', 'Hide Shorts'],
      },
      popup: {
        headline: 'Ads gone.<br><em>Pages faster.</em>',
        sub: 'Blocks ads and trackers on every site with the browser\'s built-in engine — and shows you exactly what it stopped.',
        chips: ['EasyList + EasyPrivacy', 'Blocks trackers', 'Pause any site in one click'],
      },
      cookies: {
        headline: 'Cookie pop-ups?<br><em>Rejected for you.</em>',
        sub: 'AdZero clicks "Reject" on cookie consent banners automatically — and never accepts anything on your behalf.',
        chips: ['40+ consent tools', 'Never accepts', 'Works in 14 languages'],
      },
      report: {
        headline: 'See what you<br><em>didn\'t</em> have to watch.',
        sub: 'A monthly report of blocked ads, trackers and the time you saved. Your stats never leave your device.',
        chips: ['Monthly report', 'Shareable summary', 'No data collected'],
      },
      options: {
        headline: 'Your rules.<br><em>14 languages.</em>',
        sub: 'Dark or light theme, focus mode for YouTube, paused sites, hidden elements and settings backup.',
        chips: ['Themes', 'Focus mode', '14 languages', 'Settings backup'],
      },
    },
    mock: {
      toast: 'Sponsor segment skipped · 42 s', undo: 'Undo', videoTitle: 'Your favourite video, without interruptions',
      channel: 'Channel name', likes: '36K', dislikes: '1.8K', adsBlocked: '0 ads',
      site: 'daily-news.example', cookieText: 'We use cookies to improve your experience and show you personalised ads.',
      accept: 'Accept all', reject: 'Reject all', settings: 'Settings', rejected: 'AdZero rejected the cookies',
    },
    promo: 'Ad blocker for YouTube & the web.',
    promoChips: ['Free', 'No data collected'],
    marquee: { headline: 'Ad blocker for<br><em>YouTube & the web.</em>', sub: 'Blocks ads and trackers, hides YouTube ads, skips sponsors and rejects cookie pop-ups — free, light and private.' },
    win: ['Monthly report', 'Settings'],
  },
  tr: {
    shots: {
      youtube: {
        headline: 'YouTube.<br><em>Reklamsız.</em>',
        sub: 'Video reklamları kendiliğinden gizlenir ve atlanır. Sponsor kısımlarını atla, dislike sayısını gör, istersen Shorts\'u gizle.',
        chips: ['Reklamsız video', 'Sponsor atlama', 'Dislike sayısı', 'Shorts gizleme'],
      },
      popup: {
        headline: 'Reklamlar gitti.<br><em>Sayfalar hızlandı.</em>',
        sub: 'Tarayıcının yerleşik motoruyla her sitede reklam ve takipçileri engeller, neyi durdurduğunu da gösterir.',
        chips: ['EasyList + EasyPrivacy', 'Takipçi engelleme', 'Tek tıkla sitede durdur'],
      },
      cookies: {
        headline: 'Çerez pencereleri?<br><em>Senin yerine reddedildi.</em>',
        sub: 'Çerez izin pencerelerinde "Reddet"e kendiliğinden basar; senin adına asla bir şeyi kabul etmez.',
        chips: ['40+ çerez sistemi', 'Asla kabul etmez', '14 dilde çalışır'],
      },
      report: {
        headline: 'Nelerden<br><em>kurtulduğunu</em> gör.',
        sub: 'Engellenen reklamlar, takipçiler ve kazandığın süre her ay raporda. İstatistiklerin cihazından çıkmaz.',
        chips: ['Aylık rapor', 'Paylaşılabilir özet', 'Veri toplanmaz'],
      },
      options: {
        headline: 'Kurallar senin.<br><em>14 dilde.</em>',
        sub: 'Koyu ya da açık tema, YouTube odak modu, durdurulan siteler, gizlenen öğeler ve ayar yedekleme.',
        chips: ['Temalar', 'Odak modu', '14 dil', 'Ayar yedekleme'],
      },
    },
    mock: {
      toast: 'Sponsor kısmı atlandı · 42 sn', undo: 'Geri al', videoTitle: 'En sevdiğin video, kesintisiz',
      channel: 'Kanal adı', likes: '36 B', dislikes: '1,8 B', adsBlocked: '0 reklam',
      site: 'gunluk-haber.example', cookieText: 'Deneyiminizi iyileştirmek ve size özel reklamlar göstermek için çerezler kullanıyoruz.',
      accept: 'Tümünü kabul et', reject: 'Tümünü reddet', settings: 'Ayarlar', rejected: 'AdZero çerezleri reddetti',
    },
    promo: 'YouTube ve web için reklam engelleyici.',
    promoChips: ['Ücretsiz', 'Veri toplamaz'],
    marquee: { headline: 'YouTube ve web için<br><em>reklam engelleyici.</em>', sub: 'Reklam ve takipçileri engeller, YouTube reklamlarını gizler, sponsorları atlar, çerez pencerelerini reddeder. Ücretsiz ve hafif.' },
    win: ['Aylık rapor', 'Ayarlar'],
  },
};
if (!COPY[LANG]) {
  console.error(`Desteklenmeyen dil: ${LANG}. Seçenekler: ${Object.keys(COPY).join(', ')}`);
  process.exit(1);
}
const T = COPY[LANG];

// --- Chrome (CDP, --remote-debugging-pipe) --------------------------------
async function launchChrome({ exe, ext, profile, tag }) {
  const proc = spawn(exe, ['--headless=new', '--mute-audio', '--hide-scrollbars', '--remote-debugging-pipe',
    '--enable-unsafe-extension-debugging', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--force-color-profile=srgb',
    `--lang=${LANG}`, `--adzero-tag=${tag}`, 'about:blank'],
  { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const out = proc.stdio[3];
  const inp = proc.stdio[4];
  let id = 0;
  let buf = '';
  const pend = new Map();
  inp.on('data', (d) => {
    buf += d.toString('utf8');
    let i;
    while ((i = buf.indexOf('\0')) >= 0) {
      const msg = JSON.parse(buf.slice(0, i));
      buf = buf.slice(i + 1);
      if (msg.id && pend.has(msg.id)) { pend.get(msg.id)(msg); pend.delete(msg.id); }
    }
  });
  const exited = new Promise((r) => proc.on('exit', r));
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const i = ++id;
    const timer = setTimeout(() => { pend.delete(i); reject(new Error(`CDP zaman aşımı: ${method}`)); }, 30000);
    pend.set(i, (msg) => { clearTimeout(timer); resolve(msg); });
    out.write(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }) + '\0');
  });
  const call = async (method, params, sessionId) => {
    const r = await send(method, params, sessionId);
    if (r.error) throw new Error(`${method}: ${r.error.message}`);
    return r.result;
  };

  function kill() {
    try { proc.kill(); } catch { /* zaten kapalı */ }
    if (process.platform === 'win32') {
      try {
        execSync(`powershell -NoProfile -c "Get-CimInstance Win32_Process -Filter \\"Name='chrome.exe'\\" | ? { $_.CommandLine -like '*adzero-tag=${tag}*' } | % { Stop-Process -Id $_.ProcessId -Force -EA SilentlyContinue }"`, { stdio: 'ignore' });
      } catch { /* yoksay */ }
    } else {
      try { execSync(`pkill -f "adzero-tag=${tag}"`, { stdio: 'ignore' }); } catch { /* yoksay */ }
    }
  }

  const loaded = await Promise.race([
    send('Extensions.loadUnpacked', { path: ext }),
    exited.then(() => ({ error: { message: 'Chrome hemen kapandı' } })),
  ]);
  if (loaded.error) { kill(); throw new Error(`Eklenti yüklenemedi: ${JSON.stringify(loaded.error)}`); }
  const extId = loaded.result.id;

  async function attach(targetId) {
    const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => call(m, p, sessionId);
    const ev = async (expr) => {
      const x = await s('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (x.exceptionDetails) throw new Error(`JS hatası: ${x.exceptionDetails.exception?.description || x.exceptionDetails.text}`);
      return x.result?.value;
    };
    return { targetId, sessionId, send: s, ev };
  }
  async function serviceWorker() {
    for (let i = 0; i < 60; i++) {
      const { targetInfos } = await call('Target.getTargets');
      const t = targetInfos.find((x) => x.type === 'service_worker' && x.url.startsWith(`chrome-extension://${extId}/`));
      if (t) return attach(t.targetId);
      await sleep(250);
    }
    throw new Error('Eklentinin service worker\'ı bulunamadı');
  }
  async function open(url) {
    const { targetId } = await call('Target.createTarget', { url: 'about:blank' });
    const p = await attach(targetId);
    await p.send('Page.enable');
    await p.send('Runtime.enable');
    p.goto = async (u) => { await p.send('Page.navigate', { url: u }); };
    p.close = () => call('Target.closeTarget', { targetId }).catch(() => {});
    if (url) await p.goto(url);
    return p;
  }
  return { extId, serviceWorker, open, kill, call };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Sayfa içeriğinin gerçek yüksekliği (görüntü alanını küçültüp ölçer, böylece boş alan kalmaz).
async function contentHeight(page, width, scale) {
  await setViewport(page, width, 100, scale);
  await sleep(200);
  return Math.ceil(await page.ev('Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)'));
}

async function waitFor(page, expr, what, timeout = 15000) {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    try { if (await page.ev(expr)) return; } catch (e) { last = e; }
    await sleep(150);
  }
  throw new Error(`Beklenen durum gelmedi (${what})${last ? `: ${last.message}` : ''}`);
}

async function setViewport(page, width, height, scale) {
  await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
}

async function capture(page, width, height, y = 0) {
  const { data } = await page.send('Page.captureScreenshot', {
    format: 'png', fromSurface: true, captureBeyondViewport: false,
    clip: { x: 0, y, width, height, scale: 1 },
  });
  return Buffer.from(data, 'base64');
}

// --- Örnek veriler ----------------------------------------------------------
function ym(offset) {
  const d = new Date();
  const x = new Date(d.getFullYear(), d.getMonth() + offset, 1);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
}
function seedData() {
  const today = new Date().toLocaleDateString('sv');
  const months = {};
  const base = [
    { cosmetic: 1820, network: 9480, trackers: 4610, youtube: 171, sponsor: 22, sponsorSec: 1590 },
    { cosmetic: 2150, network: 11240, trackers: 5320, youtube: 198, sponsor: 31, sponsorSec: 2210 },
    { cosmetic: 2390, network: 12810, trackers: 6040, youtube: 224, sponsor: 38, sponsorSec: 2730 },
    { cosmetic: 2730, network: 13150, trackers: 6220, youtube: 241, sponsor: 44, sponsorSec: 3120 },
    { cosmetic: 3212, network: 15426, trackers: 7318, youtube: 286, sponsor: 52, sponsorSec: 3724 },
  ];
  base.forEach((m, i) => { months[ym(i - base.length + 1)] = m; });
  const stats = Object.values(months).reduce((a, m) => {
    for (const k of Object.keys(m)) a[k] = (a[k] || 0) + m[k];
    return a;
  }, {});
  return {
    lang: LANG,
    theme: 'dark',
    accent: 'red',
    enabled: true,
    trackers: true,
    sponsor: true,
    dislikes: true,
    sponsorCats: ['sponsor', 'selfpromo', 'interaction'],
    hideShorts: true,
    hideComments: false,
    hideEndscreen: true,
    hideHome: false,
    allowlist: [],
    stats,
    today: { date: today, cosmetic: 214, network: 1186, trackers: 642, youtube: 23, sponsor: 4, sponsorSec: 312 },
    months,
  };
}
const FAKE_TAB = 424242;
const FAKE_PAGE = { since: Date.now(), cosmetic: 6, network: 19, trackers: 11, youtube: 2, sponsor: 1, sponsorSec: 48 };

// --- Şablonlar --------------------------------------------------------------
const dataUri = (buf, type = 'image/png') => `data:${type};base64,${buf.toString('base64')}`;
const LOGO = dataUri(readFileSync(join(EXT, 'icons', 'icon128.png')));

const BASE_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    overflow: hidden; color: #fff;
    font-family: "Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  em { font-style: normal; color: #ff4d5a; }
  .brand { display: flex; align-items: center; gap: 14px; font-weight: 700; font-size: 28px; letter-spacing: .2px; }
  .brand img { width: 52px; height: 52px; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; margin: 0; padding: 0; list-style: none; }
  .chips li {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 15px; border-radius: 999px; font-size: 16px; font-weight: 600;
    background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.13); color: #ececf1;
  }
  .chips li::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #e63946; box-shadow: 0 0 0 3px rgba(230,57,70,.25); }
  .card { border-radius: 18px; overflow: hidden; background: #121214;
    box-shadow: 0 40px 90px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.09); }
  .card img { display: block; }
  .win .bar { height: 38px; display: flex; align-items: center; gap: 8px; padding: 0 16px; background: #1f1f24; border-bottom: 1px solid #2a2a30; }
  .win .bar i { width: 11px; height: 11px; border-radius: 50%; background: #3a3a42; }
  .win .bar i:first-child { background: #e63946; }
  .win .bar span { margin-left: 12px; display: flex; align-items: center; gap: 8px; font-size: 13px; color: #a7a7b1;
    background: #2a2a30; padding: 4px 14px 4px 8px; border-radius: 999px; }
  .win .bar span img { width: 16px; height: 16px; }
  .win .view { overflow: hidden; position: relative; }
  .win .view::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 70px;
    background: linear-gradient(transparent, var(--fade, #121214)); }
  .win.light { background: #f5f5f7; }
  .win.light .bar { background: #e9e9ee; border-color: #dcdce2; }
  .win.light .bar i { background: #c9c9d1; }
  .win.light .bar i:first-child { background: #e63946; }
  .win.light .bar span { background: #fff; color: #55555f; }
`;
const DARK_BG = `
  background:
    radial-gradient(760px 560px at 84% 42%, rgba(230,57,70,.34), transparent 65%),
    radial-gradient(620px 460px at -6% 108%, rgba(230,57,70,.20), transparent 62%),
    linear-gradient(160deg, #18181c 0%, #0e0e10 100%);
`;

// YouTube sahnesi: sade bir oynatıcı çizimi (marka/telifli görsel yok) + AdZero'nun gerçek
// sponsor bildirimi ve dislike sayısı.
function youtubeMockHtml() {
  const M = T.mock;
  return `<div class="card ytm">
    <div class="player">
      <div class="art"></div>
      <div class="badge">🛡 ${M.adsBlocked}</div>
      <div class="toast"><span><b>⏭</b> ${M.toast}</span><button>${M.undo}</button></div>
      <div class="ctrl">
        <div class="prog"><i style="width:41%"></i><s style="left:22%;width:12%"></s></div>
        <div class="btns"><span class="play"></span><span class="time">4:12 / 10:08</span></div>
      </div>
    </div>
    <div class="meta">
      <div class="title">${M.videoTitle}</div>
      <div class="row">
        <div class="ch"><span class="av"></span><span>${M.channel}</span></div>
        <div class="ld"><span>👍 ${M.likes}</span><span class="dl">👎 ${M.dislikes}</span></div>
      </div>
    </div>
  </div>`;
}
const YT_CSS = `
  .ytm { width: 640px; background: #0f0f0f; }
  .ytm .player { position: relative; height: 360px; overflow: hidden; }
  .ytm .art { position: absolute; inset: 0; background:
      radial-gradient(420px 260px at 72% 30%, rgba(255,196,120,.85), transparent 60%),
      radial-gradient(520px 300px at 20% 110%, rgba(40,90,170,.95), transparent 65%),
      linear-gradient(170deg, #f39a5b 0%, #c24d68 40%, #3a2a6e 75%, #10162e 100%); }
  .ytm .art::after { content: ""; position: absolute; left: -10%; right: -10%; bottom: -40px; height: 170px;
      background: #141933; border-radius: 50% 50% 0 0 / 70% 70% 0 0; box-shadow: 0 -30px 0 -10px rgba(20,25,51,.6); }
  .ytm .badge { position: absolute; top: 16px; right: 16px; padding: 7px 13px; border-radius: 999px;
      background: rgba(18,18,20,.82); color: #fff; font-size: 15px; font-weight: 700; }
  .ytm .toast { position: absolute; left: 16px; bottom: 74px; display: flex; align-items: center; gap: 12px;
      padding: 10px 10px 10px 14px; border-radius: 12px; background: rgba(18,18,20,.92); color: #fff;
      font-size: 16px; font-weight: 600; box-shadow: 0 6px 20px rgba(0,0,0,.4); }
  .ytm .toast b { color: #ff4d5a; }
  .ytm .toast button { border: 0; border-radius: 8px; padding: 6px 12px; background: #3a3a42; color: #fff; font: inherit; font-size: 14px; }
  .ytm .ctrl { position: absolute; left: 0; right: 0; bottom: 0; padding: 0 16px 12px;
      background: linear-gradient(transparent, rgba(0,0,0,.65)); }
  .ytm .prog { position: relative; height: 5px; border-radius: 3px; background: rgba(255,255,255,.3); margin-bottom: 12px; }
  .ytm .prog i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 3px; background: #e63946; }
  .ytm .prog s { position: absolute; top: 0; bottom: 0; background: #2fd06b; }
  .ytm .btns { display: flex; align-items: center; gap: 16px; color: #fff; font-size: 14px; }
  .ytm .play { width: 0; height: 0; border-left: 15px solid #fff; border-top: 9px solid transparent; border-bottom: 9px solid transparent; }
  .ytm .meta { padding: 16px 18px 18px; color: #f1f1f1; }
  .ytm .title { font-size: 20px; font-weight: 700; margin-bottom: 12px; }
  .ytm .row { display: flex; align-items: center; justify-content: space-between; }
  .ytm .ch { display: flex; align-items: center; gap: 10px; font-size: 15px; color: #cfcfd6; }
  .ytm .av { width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, #e63946, #f39a5b); }
  .ytm .ld { display: flex; border-radius: 999px; background: #272727; overflow: hidden; font-size: 15px; font-weight: 600; }
  .ytm .ld span { padding: 8px 16px; }
  .ytm .ld .dl { border-left: 1px solid #3f3f3f; box-shadow: inset 0 0 0 2px #e63946; border-radius: 0 999px 999px 0; }
`;

// Çerez sahnesi: örnek haber sitesi, altta çerez penceresi, "Tümünü reddet" seçilmiş.
function cookieMockHtml() {
  const M = T.mock;
  return `<div class="card win light ckm">
    <div class="bar"><i></i><i></i><i></i><span>🔒 ${M.site}</span></div>
    <div class="view">
      <div class="done">✓ ${M.rejected}</div>
      <div class="page">
        <div class="h1"></div><div class="h1 s"></div>
        <div class="hero"></div>
        <div class="p"></div><div class="p"></div><div class="p s"></div>
      </div>
      <div class="banner">
        <div class="txt">🍪 ${M.cookieText}</div>
        <div class="acts"><button>${M.settings}</button><button class="rej">${M.reject}<span class="cur"></span></button><button class="acc">${M.accept}</button></div>
      </div>
    </div>
  </div>`;
}
const COOKIE_CSS = `
  .ckm { width: 640px; }
  .ckm .view { position: relative; height: 470px; background: #fff; }
  .ckm .view::after { display: none; }
  .ckm .page { padding: 26px 30px; }
  .ckm .h1 { height: 26px; width: 82%; border-radius: 6px; background: #1f2330; margin-bottom: 10px; }
  .ckm .h1.s { width: 55%; }
  .ckm .hero { height: 150px; border-radius: 12px; margin: 18px 0; background: linear-gradient(135deg, #c9d6ff, #e2e2e2); }
  .ckm .p { height: 12px; width: 100%; border-radius: 6px; background: #e6e6ec; margin-bottom: 10px; }
  .ckm .p.s { width: 70%; }
  .ckm .banner { position: absolute; left: 16px; right: 16px; bottom: 16px; padding: 16px 18px; border-radius: 14px;
      background: #fff; color: #23232b; box-shadow: 0 10px 40px rgba(0,0,0,.22), 0 0 0 1px rgba(0,0,0,.06); opacity: .97; }
  .ckm .txt { font-size: 15px; line-height: 1.45; margin-bottom: 14px; }
  .ckm .acts { display: flex; gap: 10px; justify-content: flex-end; }
  .ckm button { position: relative; border: 1px solid #d4d4dc; background: #fff; color: #23232b; border-radius: 9px;
      padding: 9px 16px; font: inherit; font-size: 14px; font-weight: 700; }
  .ckm button.acc { background: #2b2b33; color: #fff; border-color: #2b2b33; opacity: .45; }
  .ckm button.rej { border: 2px solid #e63946; color: #e63946; box-shadow: 0 0 0 5px rgba(230,57,70,.15); }
  .ckm .cur { position: absolute; right: -14px; bottom: -18px; width: 0; height: 0;
      border-left: 11px solid transparent; border-right: 11px solid transparent; border-bottom: 22px solid #111;
      transform: rotate(-35deg); filter: drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff); }
  .ckm .done { position: absolute; top: 16px; right: 16px; z-index: 2; padding: 9px 15px; border-radius: 999px;
      background: #16a34a; color: #fff; font-size: 15px; font-weight: 700; box-shadow: 0 8px 22px rgba(22,163,74,.35); }
`;

function shotHtml({ headline, sub, chips }, shot) {
  const right = shot.kind === 'html' ? shot.html : shot.kind === 'popup'
    ? `<div class="card popup" style="width:${shot.w}px"><img src="${shot.src}" style="width:${shot.w}px"></div>`
    : `<div class="card win ${shot.light ? 'light' : ''}" style="width:${shot.w}px; --fade:${shot.light ? '#f5f5f7' : '#121214'}">
         <div class="bar"><i></i><i></i><i></i><span><img src="${LOGO}">AdZero · ${shot.title}</span></div>
         <div class="view" style="height:${shot.viewH}px"><img src="${shot.src}" style="width:${shot.w}px"></div>
       </div>`;
  return `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><style>${BASE_CSS}${YT_CSS}${COOKIE_CSS}
    body { width: 1280px; height: 800px; ${DARK_BG} }
    .left { position: absolute; left: 84px; top: 0; bottom: 0; width: ${shot.kind === 'popup' ? 560 : 470}px;
      display: flex; flex-direction: column; justify-content: center; }
    h1 { font-size: ${shot.kind === 'popup' ? 60 : 54}px; line-height: 1.07; font-weight: 800; letter-spacing: -1px; margin: 40px 0 22px; }
    p.sub { font-size: 22px; line-height: 1.5; color: #c4c4cd; margin: 0 0 30px; max-width: 470px; }
    .right { position: absolute; right: ${shot.kind === 'popup' ? 130 : 64}px; top: 50%; transform: translateY(-50%); }
  </style></head><body>
    <div class="left">
      <div class="brand"><img src="${LOGO}">AdZero</div>
      <h1>${headline}</h1>
      <p class="sub">${sub}</p>
      <ul class="chips">${chips.map((c) => `<li>${c}</li>`).join('')}</ul>
    </div>
    <div class="right">${right}</div>
  </body></html>`;
}

function promoHtml() {
  return `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><style>${BASE_CSS}
    body { width: 440px; height: 280px; position: relative;
      background: radial-gradient(320px 260px at 100% 0%, rgba(255,255,255,.18), transparent 70%),
                  linear-gradient(135deg, #ee4452 0%, #e63946 45%, #a81c28 100%); }
    .ghost { position: absolute; right: -46px; top: -44px; width: 200px; opacity: .14; filter: grayscale(1) brightness(3); transform: rotate(-12deg); }
    .wrap { position: absolute; inset: 0; padding: 34px 34px; display: flex; flex-direction: column; justify-content: center; }
    .logo { width: 76px; height: 76px; background: #fff; border-radius: 20px; padding: 10px;
      box-shadow: 0 10px 26px rgba(80,0,10,.35); }
    .logo img { width: 56px; height: 56px; display: block; }
    h1 { margin: 18px 0 6px; font-size: 46px; font-weight: 800; letter-spacing: -.5px; line-height: 1; }
    p { margin: 0 0 16px; font-size: 18px; font-weight: 600; line-height: 1.3; max-width: 330px; color: #fff3f4; }
    .tags { display: flex; gap: 8px; }
    .tags span { font-size: 13px; font-weight: 700; padding: 4px 11px; border-radius: 999px; background: rgba(0,0,0,.2); }
  </style></head><body>
    <img class="ghost" src="${LOGO}">
    <div class="wrap">
      <div class="logo"><img src="${LOGO}"></div>
      <h1>AdZero</h1>
      <p>${T.promo}</p>
      <div class="tags">${T.promoChips.map((c) => `<span>${c}</span>`).join('')}</div>
    </div>
  </body></html>`;
}

function marqueeHtml(popup, report) {
  return `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><style>${BASE_CSS}
    body { width: 1400px; height: 560px; position: relative; ${DARK_BG} }
    .left { position: absolute; left: 90px; top: 0; bottom: 0; width: 600px; display: flex; flex-direction: column; justify-content: center; }
    h1 { font-size: 54px; line-height: 1.08; font-weight: 800; letter-spacing: -1px; margin: 28px 0 18px; }
    p.sub { font-size: 21px; line-height: 1.5; color: #c4c4cd; margin: 0; max-width: 560px; }
    .report { position: absolute; right: 250px; top: 70px; opacity: .92; }
    .popup { position: absolute; right: 90px; top: 40px; }
  </style></head><body>
    <div class="left">
      <div class="brand"><img src="${LOGO}">AdZero</div>
      <h1>${T.marquee.headline}</h1>
      <p class="sub">${T.marquee.sub}</p>
    </div>
    <div class="card win report" style="width:${report.w}px">
      <div class="bar"><i></i><i></i><i></i><span><img src="${LOGO}">AdZero · ${T.win[0]}</span></div>
      <div class="view" style="height:${report.viewH}px"><img src="${report.src}" style="width:${report.w}px"></div>
    </div>
    <div class="card popup" style="width:${popup.w}px"><img src="${popup.src}" style="width:${popup.w}px"></div>
  </body></html>`;
}

function logoHtml(size, pad) {
  const svg = readFileSync(join(EXT, 'icons', 'logo.svg'));
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html, body { margin: 0; background: transparent; }
    img { display: block; width: ${size - 2 * pad}px; height: ${size - 2 * pad}px; margin: ${pad}px; }
  </style></head><body><img src="${dataUri(svg, 'image/svg+xml')}"></body></html>`;
}

// Şablonu dosyaya yazıp aynı Chrome'da açar ve tam boyutta görüntüsünü alır.
async function render(chrome, html, width, height, file, tmp, { transparent = false, suffix = `-${LANG}` } = {}) {
  const htmlPath = join(tmp, `${file}.html`);
  writeFileSync(htmlPath, html);
  const page = await chrome.open();
  await setViewport(page, width, height, 1);
  if (transparent) await page.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await page.goto(pathToFileURL(htmlPath).href);
  await waitFor(page, 'document.readyState === "complete"', `${file} yüklendi`);
  await page.ev('document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {})))).then(() => true)');
  await sleep(150);
  const png = await capture(page, width, height);
  await page.close();
  const outPath = join(OUT, `${file}${suffix}.png`);
  writeFileSync(outPath, png);
  console.log(`  ✓ store/images/${file}${suffix}.png  (${width}x${height})`);
  return png;
}

// --- Ana akış ---------------------------------------------------------------
async function main() {
  const exe = CHROME_CANDIDATES.find((p) => existsSync(p));
  if (!exe) throw new Error('Chrome bulunamadı. --chrome "<chrome.exe yolu>" ile belirt.');
  mkdirSync(OUT, { recursive: true });

  const metaDir = join(EXT, '_metadata');
  const metaExisted = existsSync(metaDir);
  const tmp = mkdtempSync(join(tmpdir(), 'adzero-assets-'));
  const profile = join(tmp, 'profile');
  const tag = `store-assets-${process.pid}-${Date.now()}`;
  let chrome;

  const cleanup = async () => {
    if (chrome) chrome.kill();
    chrome = null;
    for (let i = 0; i < 10; i++) {
      try { rmSync(tmp, { recursive: true, force: true }); break; } catch { await sleep(300); }
    }
    if (!metaExisted && existsSync(metaDir)) {
      try { rmSync(metaDir, { recursive: true, force: true }); console.log('  (Chrome\'un oluşturduğu adzero/_metadata silindi)'); } catch (e) {
        console.warn(`  ! adzero/_metadata silinemedi, elle sil: ${e.message}`);
      }
    }
  };
  const onSignal = () => { cleanup().finally(() => process.exit(130)); };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  try {
    console.log(`AdZero mağaza görselleri (${LANG}) — Chrome: ${exe}`);
    chrome = await launchChrome({ exe, ext: EXT, profile, tag });
    const base = `chrome-extension://${chrome.extId}`;

    // 1) Örnek verileri yükle (onInstalled varsayılanları yazdıktan sonra).
    const sw = await chrome.serviceWorker();
    const swReady = 'chrome.storage.local.get("installedAt").then((r) => !!r.installedAt)';
    const end = Date.now() + 15000;
    while (!(await sw.ev(swReady).catch(() => false)) && Date.now() < end) await sleep(200);
    await sleep(300);
    const seed = seedData();
    await sw.ev(`chrome.storage.local.set(${JSON.stringify(seed)}).then(() => true)`);
    await sw.ev(`chrome.storage.session.set(${JSON.stringify({ [`tab:${FAKE_TAB}`]: FAKE_PAGE })}).then(() => true)`);

    // 2) Menü (popup), 330 px genişlikte, 2x.
    const raw = {};
    {
      const page = await chrome.open();
      await setViewport(page, 330, 1000, 2);
      await page.goto(`${base}/popup/popup.html`);
      await waitFor(page, 'document.readyState === "complete" && document.getElementById("todayCount")?.textContent !== "0"', 'menü sayaçları');
      // Menü bir sekmede açıldığı için "bu sayfa" kendi adresini gösterir; örnek bir YouTube sekmesi taklit et.
      await page.ev(`(async () => {
        try {
          tab = { id: ${FAKE_TAB}, url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', active: true };
          host = 'youtube.com';
          document.getElementById('siteBtn').disabled = false;
          await refresh();
        } catch (e) { return String(e); }
        return true;
      })()`);
      await sleep(500);
      const h = await contentHeight(page, 330, 2);
      await setViewport(page, 330, h, 2);
      await sleep(250);
      raw.popup = { png: await capture(page, 330, h), w: 330, h };
      await page.close();
    }

    // 3) Aylık rapor.
    {
      const page = await chrome.open();
      await setViewport(page, 640, 900, 2);
      await page.goto(`${base}/report/report.html`);
      await waitFor(page, 'document.readyState === "complete" && document.getElementById("total")?.textContent !== "0"', 'rapor');
      await sleep(400);
      const h = await contentHeight(page, 640, 2);
      await setViewport(page, 640, h, 2);
      await sleep(250);
      raw.report = { png: await capture(page, 640, h), w: 640, h };
      await page.close();
    }

    // 4) Ayarlar — açık temada (tema seçeneğini de göstermek için).
    {
      await sw.ev('chrome.storage.local.set({ theme: "light" }).then(() => true)');
      const page = await chrome.open();
      await setViewport(page, 640, 1000, 2);
      await page.goto(`${base}/options/options.html`);
      await waitFor(page, 'document.readyState === "complete" && document.documentElement.dataset.theme === "light" && !!document.getElementById("version")?.textContent', 'ayarlar');
      await sleep(500);
      // Üstteki koruma kartını atla, YouTube kartlarından başla.
      const top = await page.ev(`(() => {
        const h = [...document.querySelectorAll('section.card h2')].find((x) => x.dataset.i18n === 'sec_youtube');
        if (!h) return 0;
        const sec = h.closest('section');
        const prev = sec.previousElementSibling;
        const gap = prev ? sec.getBoundingClientRect().top - prev.getBoundingClientRect().bottom : 16;
        return Math.max(0, Math.floor(sec.getBoundingClientRect().top + scrollY - Math.max(0, gap / 2)));
      })()`);
      // Kaydırmak yerine tüm sayfayı görüntü alanına sığdırıp istenen bölümü kırp.
      const full = await contentHeight(page, 640, 2);
      const h = Math.min(1100, full - top);
      await setViewport(page, 640, full, 2);
      await sleep(400);
      raw.options = { png: await capture(page, 640, h, top), w: 640, h };
      await page.close();
      await sw.ev('chrome.storage.local.set({ theme: "dark" }).then(() => true)').catch(() => {});
    }

    if (KEEP_RAW) {
      mkdirSync(join(OUT, 'raw'), { recursive: true });
      for (const [k, v] of Object.entries(raw)) writeFileSync(join(OUT, 'raw', `${LANG}-${k}.png`), v.png);
    }

    // 5) Tanıtım kareleri.
    const popupScale = Math.min(1.45, 700 / raw.popup.h);
    const popupShot = { kind: 'popup', src: dataUri(raw.popup.png), w: Math.round(raw.popup.w * popupScale) };
    const winShot = (r, title, light) => ({
      kind: 'win', title, light, src: dataUri(r.png), w: 600, viewH: Math.min(Math.round(r.h * 600 / r.w), 640),
    });

    const htmlShot = (html) => ({ kind: 'html', html });
    await render(chrome, shotHtml(T.shots.youtube, htmlShot(youtubeMockHtml())), 1280, 800, 'screenshot-1-youtube', tmp);
    await render(chrome, shotHtml(T.shots.popup, popupShot), 1280, 800, 'screenshot-2-popup', tmp);
    await render(chrome, shotHtml(T.shots.cookies, htmlShot(cookieMockHtml())), 1280, 800, 'screenshot-3-cookies', tmp);
    await render(chrome, shotHtml(T.shots.report, winShot(raw.report, T.win[0], false)), 1280, 800, 'screenshot-4-report', tmp);
    await render(chrome, shotHtml(T.shots.options, winShot(raw.options, T.win[1], true)), 1280, 800, 'screenshot-5-options', tmp);
    await render(chrome, promoHtml(), 440, 280, 'promo-small-440x280', tmp);
    if (MARQUEE) {
      const mScale = Math.min(1, 480 / raw.popup.h);
      const mPopup = { src: dataUri(raw.popup.png), w: Math.round(raw.popup.w * mScale) };
      const mReport = { src: dataUri(raw.report.png), w: 460, viewH: 420 };
      await render(chrome, marqueeHtml(mPopup, mReport), 1400, 560, 'promo-marquee-1400x560', tmp);
    }
    // Logolar: Edge için 300x300, Chrome Web Store için 128x128 (96 px çizim + 16 px boşluk).
    await render(chrome, logoHtml(300, 12), 300, 300, 'logo-300x300', tmp, { transparent: true, suffix: '' });
    await render(chrome, logoHtml(128, 16), 128, 128, 'store-icon-128', tmp, { transparent: true, suffix: '' });
  } finally {
    await cleanup();
    process.removeListener('SIGINT', onSignal);
    process.removeListener('SIGTERM', onSignal);
  }
  console.log('Bitti.');
}

main().catch((e) => {
  console.error(`\n✗ ${e.stack || e.message}\n`);
  process.exit(1);
});
