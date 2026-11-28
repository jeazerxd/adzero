// YouTube ölçüm aracı: eklentili ve eklentisiz Chrome'da aynı videoları açıp karşılaştırır.
//   - videonun gerçek içeriğinin kaç saniyede oynamaya başladığı
//   - reklam / siyah ekran / takılma süreleri, YouTube'un yavaşlatma işaretleri
//   - eklentinin engellediği YouTube istekleri
//   - ana sayfa ve aramada içi boş kalan kutular (ekran görüntüsüyle)
// Çalıştır:  node tools/yt-bench.mjs [--out <klasör>] [--only ext|noext] [--videos id1,id2]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { launchChrome } from './lib/chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const EXT = path.join(here, '..', 'adzero');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : def; };
const OUT = arg('out', path.join(os.tmpdir(), 'adzero-yt-bench'));
const ONLY = arg('only', '');
const VIDEOS = arg('videos', 'kJQP7kiw5Fk,JGwWNGJdvx8,dQw4w9WgXcQ').split(',');
fs.mkdirSync(OUT, { recursive: true });

const log = (k, v) => console.log(String(k).padEnd(28), typeof v === 'string' ? v : JSON.stringify(v));

// Sayfada çalışan örnekleyici: 200 ms'de bir oynatıcı durumunu kaydeder.
const SAMPLER = `(() => {
  if (window.__bench) return;
  const t0 = performance.now();
  const b = window.__bench = { samples: [], firstContent: null, adMs: 0, stallMs: 0, blackMs: 0, flags: new Set() };
  let last = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = now - last; last = now;
    const p = document.querySelector('#movie_player');
    const v = p && p.querySelector('video');
    const cls = p ? p.className : '';
    const ad = /\\bad-showing\\b|\\bad-interrupting\\b/.test(cls);
    const playing = v && !v.paused && v.readyState >= 3;
    if (ad) b.adMs += dt;
    if (v && !v.paused && v.readyState < 3) b.stallMs += dt;
    // "Siyah ekran": oynatıcı oynuyor görünüyor ama zaman ilerlemiyor
    if (v && !v.paused && !ad && b.lastT === v.currentTime && v.currentTime > 0) b.blackMs += dt;
    if (v) b.lastT = v.currentTime;
    if (!b.firstContent && v && !ad && v.currentTime > 0.5) b.firstContent = Math.round(now - t0);
    if (document.querySelector('ytd-enforcement-message-view-model')) b.flags.add('enforcement-dialog');
    const txt = (document.querySelector('.ytp-error, .ytp-offline-slate, yt-playability-error-supported-renderers')?.innerText || '').trim();
    if (txt) b.flags.add('error:' + txt.slice(0, 60));
    if (/experiencing interruptions|kesinti/i.test(document.body.innerText.slice(0, 20000))) b.flags.add('interruptions-msg');
    if (b.samples.length < 400) b.samples.push([Math.round(now - t0), ad ? 'AD' : playing ? 'PLAY' : v ? (v.paused ? 'PAUSE' : 'WAIT') : 'NOPLAYER', v ? +v.currentTime.toFixed(1) : null]);
    if (v && v.paused && !ad && v.currentTime < 1) { v.muted = true; v.play().catch(() => {}); }
  }, 200);
})()`;

async function runMode(mode) {
  const profile = path.join(OUT, `profile-${mode}-${Date.now()}`);
  const c = await launchChrome({ exe: CHROME, ext: mode === 'ext' ? EXT : null, profile, tag: `ytbench-${mode}` });
  const result = { mode, videos: [] };
  try {
    if (mode === 'ext') { await c.serviceWorker(); await c.sleep(1500); }
    for (const id of VIDEOS) {
      const t0 = Date.now();
      const p = await c.open(`https://www.youtube.com/watch?v=${id}`);
      await p.send('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('DOMContentLoaded', () => ${SAMPLER})` });
      await c.sleep(1500);
      await p.ev(SAMPLER);
      await c.sleep(25000);
      const b = await p.ev(`(() => { const b = window.__bench; return b && { firstContent: b.firstContent, adMs: Math.round(b.adMs), stallMs: Math.round(b.stallMs), blackMs: Math.round(b.blackMs), flags: [...b.flags], timeline: b.samples.filter((s, i, a) => i === 0 || s[1] !== a[i - 1][1]).slice(0, 25) }; })()`);
      const blocked = p.events()
        .filter((e) => e.method === 'Network.loadingFailed' && (e.params.blockedReason || /BLOCKED_BY_CLIENT/.test(e.params.errorText)))
        .map((e) => e.params.requestId);
      const reqUrls = new Map(p.events().filter((e) => e.method === 'Network.requestWillBeSent').map((e) => [e.params.requestId, e.params.request.url]));
      const blockedUrls = {};
      for (const rid of blocked) {
        const u = new URL(reqUrls.get(rid) || 'about:blank');
        const key = u.hostname + u.pathname.split('/').slice(0, 4).join('/');
        blockedUrls[key] = (blockedUrls[key] || 0) + 1;
      }
      result.videos.push({ id, openMs: Date.now() - t0, ...b, blockedUrls });
      await c.send('Target.closeTarget', { targetId: p.targetId });
    }

    // Boş kutular: ana sayfa ve arama
    for (const [name, url] of [['home', 'https://www.youtube.com/'], ['search', 'https://www.youtube.com/results?search_query=iphone+17']]) {
      const p = await c.open(url);
      await c.sleep(7000);
      for (let i = 0; i < 4; i++) { await p.ev('window.scrollBy(0, 1400)'); await c.sleep(1200); }
      await p.ev('window.scrollTo(0, 0)'); await c.sleep(800);
      const holes = await p.ev(`(() => {
        const items = [...document.querySelectorAll('ytd-rich-item-renderer, ytd-rich-section-renderer, ytd-video-renderer, ytd-item-section-renderer > #contents > *, ytd-search-pyv-renderer, ytd-ad-slot-renderer, ytd-in-feed-ad-layout-renderer, #masthead-ad, ytd-statement-banner-renderer, ytd-brand-video-singleton-renderer, ytd-reel-shelf-renderer')];
        const out = [];
        for (const el of items) {
          const r = el.getBoundingClientRect();
          if (r.height < 30 || r.width < 30) continue;
          const text = (el.innerText || '').trim();
          const img = el.querySelector('img[src], yt-image img, ytd-thumbnail img, video');
          if (!text && !img) out.push({ tag: el.tagName.toLowerCase(), id: el.id, h: Math.round(r.height), w: Math.round(r.width), inner: [...el.querySelectorAll('*')].slice(0, 6).map((x) => x.tagName.toLowerCase()).join('>') });
        }
        const adEls = {};
        for (const el of document.querySelectorAll('ytd-ad-slot-renderer, ytd-in-feed-ad-layout-renderer, ad-slot-renderer, ytd-search-pyv-renderer, #masthead-ad, ytd-promoted-sparkles-web-renderer, ytd-statement-banner-renderer, [class*="ad-badge" i], ytd-ad-inline-playback-meta-block, feed-ad-metadata-view-model, ytd-display-ad-renderer, ytd-promoted-video-renderer')) {
          const k = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '');
          const r = el.getBoundingClientRect();
          adEls[k] = adEls[k] || { n: 0, visible: 0 };
          adEls[k].n++;
          if (r.height > 0) adEls[k].visible++;
        }
        return { holes: out.slice(0, 15), holeCount: out.length, adEls };
      })()`);
      await p.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 1000, deviceScaleFactor: 1, mobile: false });
      await c.sleep(800);
      const shot = await p.send('Page.captureScreenshot', { format: 'png' });
      const file = path.join(OUT, `${mode}-${name}.png`);
      fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
      result[name] = { ...holes, screenshot: file };
      await c.send('Target.closeTarget', { targetId: p.targetId });
    }
  } finally {
    c.kill();
    fs.rmSync(path.join(EXT, '_metadata'), { recursive: true, force: true });
  }
  return result;
}

const results = [];
for (const mode of ['noext', 'ext']) {
  if (ONLY && ONLY !== mode) continue;
  const r = await runMode(mode);
  results.push(r);
  log(`=== ${mode}`, '');
  for (const v of r.videos) {
    log(`  ${v.id} başladı(ms)`, v.firstContent);
    log('    reklam/takılma/siyah', { ad: v.adMs, stall: v.stallMs, black: v.blackMs, flags: v.flags });
    log('    zaman çizelgesi', v.timeline);
    if (Object.keys(v.blockedUrls).length) log('    engellenen', v.blockedUrls);
  }
  for (const k of ['home', 'search']) log(`  ${k} boş kutu`, { count: r[k].holeCount, ornek: r[k].holes.slice(0, 5), reklamOgeleri: r[k].adEls, ekran: r[k].screenshot });
}
fs.writeFileSync(path.join(OUT, 'sonuc.json'), JSON.stringify(results, null, 2));
log('sonuç dosyası', path.join(OUT, 'sonuc.json'));
process.exit(0);
