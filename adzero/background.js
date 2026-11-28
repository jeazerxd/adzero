// AdZero arka plan servisi: ayarları uygular, sayaçları tutar,
// SponsorBlock ve Return YouTube Dislike verilerini çeker.

const DEFAULTS = {
  enabled: true,
  youtube: true,
  allowlist: [],
  trackers: true, // Takipçi engelleme: varsayılan açık
  sponsor: false, // Sponsor atlama: varsayılan kapalı
  sponsorCats: ['sponsor', 'selfpromo', 'interaction'],
  dislikes: true, // Dislike sayısı: varsayılan açık
  theme: 'dark',
  accent: 'red',
};
// cosmetic: gizlenen reklam kutusu, network: engellenen reklam isteği,
// trackers: engellenen takipçi, youtube: YouTube reklamı, sponsor: atlanan sponsor kısmı
const ZERO = { cosmetic: 0, network: 0, trackers: 0, youtube: 0, sponsor: 0, sponsorSec: 0 };
const STATS_DEFAULT = {
  stats: { ...ZERO },
  today: { date: '', ...ZERO },
  months: {},
  installedAt: 0,
};
const YT_MAIN_ID = 'adzero-yt-main';
const MAX_MONTHS = 24;

const isYouTubeHost = (h) => h === 'youtube.com' || h.endsWith('.youtube.com');
const todayStr = () => new Date().toLocaleDateString('sv'); // YYYY-MM-DD, yerel saat
const monthStr = () => todayStr().slice(0, 7); // YYYY-MM

// --- Ayarlar ---------------------------------------------------------------

let applyChain = Promise.resolve();
function applySettings() {
  applyChain = applyChain.then(doApply).catch((e) => console.error('[AdZero]', e));
  return applyChain;
}

async function doApply() {
  const { enabled, youtube, trackers, allowlist } = await chrome.storage.local.get(DEFAULTS);

  // 1) Ağ seviyesinde engelleme listeleri
  const on = [], off = [];
  (enabled ? on : off).push('ads');
  (enabled && trackers ? on : off).push('trackers');
  (enabled && youtube ? on : off).push('youtube');
  await chrome.declarativeNetRequest.updateEnabledRulesets({ enableRulesetIds: on, disableRulesetIds: off });

  // 2) İzin verilen siteler: o sitede hiçbir şeyi engelleme
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map((r) => r.id),
    addRules: allowlist.map((host, i) => ({
      id: i + 1,
      priority: 100,
      action: { type: 'allowAllRequests' },
      condition: { requestDomains: [host], resourceTypes: ['main_frame', 'sub_frame'] },
    })),
  });

  // 3) YouTube oynatıcısına reklam verisi ulaşmadan ayıklayan script
  const ytOn = enabled && youtube && !allowlist.some(isYouTubeHost);
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [YT_MAIN_ID] });
  if (ytOn && registered.length === 0) {
    await chrome.scripting.registerContentScripts([{
      id: YT_MAIN_ID,
      matches: ['*://*.youtube.com/*'],
      js: ['content/youtube-main.js'],
      runAt: 'document_start',
      world: 'MAIN',
      allFrames: true,
    }]);
  } else if (!ytOn && registered.length > 0) {
    await chrome.scripting.unregisterContentScripts({ ids: [YT_MAIN_ID] });
  }

  // 4) İkon üstündeki sayaç (bu sekmede engellenen istek sayısı)
  await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: enabled });
  if (!enabled) await chrome.action.setBadgeText({ text: '' });
}

const ACCENT_HEX = { red: '#E63946', blue: '#2F7BF6', green: '#16A34A', purple: '#8B5CF6' };
async function applyBadgeColor() {
  const { accent } = await chrome.storage.local.get(DEFAULTS);
  await chrome.action.setBadgeBackgroundColor({ color: ACCENT_HEX[accent] || ACCENT_HEX.red });
}

chrome.runtime.onInstalled.addListener(async () => {
  const cur = await chrome.storage.local.get({ ...DEFAULTS, ...STATS_DEFAULT });
  if (!cur.installedAt) cur.installedAt = Date.now();
  cur.youtube = true; // YouTube engelleme hep açık
  cur.stats = { ...ZERO, ...cur.stats };
  cur.today = { date: '', ...ZERO, ...cur.today };
  // İlk sürümden gelen sayıları bu ayın raporuna da yansıt.
  if (!cur.months[monthStr()]) cur.months[monthStr()] = { ...ZERO };
  await chrome.storage.local.set(cur); // eksik varsayılanları yaz, mevcutları koru
  await applySettings();
  await applyBadgeColor();
});

chrome.runtime.onStartup.addListener(() => { applySettings(); applyBadgeColor(); });

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if ('enabled' in changes || 'youtube' in changes || 'trackers' in changes || 'allowlist' in changes) applySettings();
  if ('accent' in changes) applyBadgeColor();
});

// --- Sayaçlar --------------------------------------------------------------
// Toplam, bugün ve ay: storage.local. Sekme bazında ("bu sayfada"): storage.session.
// Ağ engellemeleri tarayıcının kendi kaydından okunur (declarativeNetRequestFeedback):
//  - paketlenmemiş yüklemede onRuleMatchedDebug ile anında,
//  - mağaza sürümünde getMatchedRules ile dakikada bir ve menü açılınca.
// Böylece sayfanın fetch/XHR/ping istekleri de sayılır ve ikondaki rozetle tutar.

const RULESET_KIND = { ads: 'network', youtube: 'network', trackers: 'trackers' };
const LIVE = !!chrome.declarativeNetRequest.onRuleMatchedDebug;

const pending = { ...ZERO };
const pendingTabs = new Map(); // tabId -> [{ add, ts }]
let flushTimer = null;

function addTo(target, add) {
  for (const k of Object.keys(ZERO)) target[k] = (target[k] || 0) + (add[k] || 0);
  return target;
}

function record(tabId, add, ts = Date.now()) {
  addTo(pending, add);
  if (tabId != null && tabId >= 0) {
    if (!pendingTabs.has(tabId)) pendingTabs.set(tabId, []);
    pendingTabs.get(tabId).push({ add, ts });
  }
  if (!flushTimer) flushTimer = setTimeout(flushStats, 1000);
}

// Yazmaları sıraya koy: aynı anda iki yazma birbirinin sayısını ezmesin.
let writeChain = Promise.resolve();
const serial = (fn) => (writeChain = writeChain.then(fn).catch((e) => console.error('[AdZero]', e)));

function flushStats() {
  clearTimeout(flushTimer);
  flushTimer = null;
  return serial(async () => {
    const add = { ...pending };
    Object.assign(pending, ZERO);
    const tabs = [...pendingTabs];
    pendingTabs.clear();
    if (!Object.values(add).some(Boolean)) return;

    const cur = await chrome.storage.local.get(STATS_DEFAULT);
    const date = todayStr();
    const month = monthStr();
    const today = cur.today.date === date ? cur.today : { date, ...ZERO };
    const months = cur.months;
    months[month] = addTo(months[month] || { ...ZERO }, add);
    const keys = Object.keys(months).sort();
    while (keys.length > MAX_MONTHS) delete months[keys.shift()]; // çok eski ayları sil

    await chrome.storage.local.set({
      stats: addTo({ ...ZERO, ...cur.stats }, add),
      today: addTo(today, add),
      months,
    });

    if (tabs.length) {
      const tabKeys = tabs.map(([id]) => `tab:${id}`);
      const prev = await chrome.storage.session.get(tabKeys);
      const out = {};
      for (const [id, items] of tabs) {
        const entry = { since: 0, ...ZERO, ...prev[`tab:${id}`] };
        // Sayfa yenilendiyse önceki sayfaya ait kayıtları bu sayfaya yazma.
        for (const { add: a, ts } of items) if (ts >= entry.since) addTo(entry, a);
        out[`tab:${id}`] = entry;
      }
      await chrome.storage.session.set(out);
    }
  });
}

// İçerik scriptlerinden gelenler: gizlenen kutu, YouTube reklamı, sponsor
function countMessage(msg, sender) {
  if (msg.kind === 'network' || msg.kind === 'trackers') return; // bunlar tarayıcı kaydından
  const n = Math.min(Number(msg.n) || 0, 500);
  if (n <= 0) return;
  const add = { [msg.kind]: n };
  if (msg.kind === 'sponsor') add.sponsorSec = Math.min(Math.max(Number(msg.sec) || 0, 0), 3600);
  record(sender.tab?.id, add);
}

// Tarayıcının engelleme kaydı
function recordMatch(tabId, rulesetId, ts) {
  const kind = RULESET_KIND[rulesetId];
  if (kind) record(tabId, { [kind]: 1 }, ts);
}

if (LIVE) {
  chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((info) => {
    recordMatch(info.request.tabId, info.rule.rulesetId, Date.now());
  });
}

let pollChain = Promise.resolve();
function pollMatches() {
  if (LIVE) return flushStats();
  pollChain = pollChain.then(async () => {
    const { lastPoll } = await chrome.storage.session.get({ lastPoll: 0 });
    const since = lastPoll || Date.now() - 5 * 60 * 1000;
    let info;
    try {
      info = await chrome.declarativeNetRequest.getMatchedRules({ minTimeStamp: since });
    } catch {
      return; // çağrı sınırına takıldı; bir sonraki turda alınır
    }
    let newest = since;
    for (const m of info.rulesMatchedInfo) {
      if (m.timeStamp <= lastPoll) continue;
      newest = Math.max(newest, m.timeStamp);
      recordMatch(m.tabId, m.rule.rulesetId, m.timeStamp);
    }
    await chrome.storage.session.set({ lastPoll: newest });
  }).catch((e) => console.error('[AdZero]', e));
  return pollChain.then(flushStats);
}

chrome.alarms.create('adzero-poll', { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === 'adzero-poll') pollMatches(); });

// Sekmede sayfa yüklenince/yenilenince "bu sayfada" sayacını sıfırla.
chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (info.status === 'loading') {
    serial(() => chrome.storage.session.set({ [`tab:${tabId}`]: { since: Date.now() - 250, ...ZERO } }));
  }
});
chrome.tabs.onRemoved.addListener((tabId) => {
  pendingTabs.delete(tabId);
  serial(() => chrome.storage.session.remove(`tab:${tabId}`));
});

// --- Dış veriler (SponsorBlock, Return YouTube Dislike) ----------------------

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const cache = new Map(); // key -> { at, value }
const CACHE_MS = 10 * 60 * 1000;

async function cached(key, fn) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;
  const value = await fn();
  cache.set(key, { at: Date.now(), value });
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  return value;
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Gizlilik için videonun kimliğini göndermiyoruz: SHA-256 özetinin ilk 4 karakteriyle
// bir grup video istenip doğru olan burada seçiliyor (SponsorBlock'un önerdiği yöntem).
async function getSponsorSegments(videoId, cats) {
  const allowed = ['sponsor', 'selfpromo', 'interaction', 'intro', 'outro'];
  const categories = cats.filter((c) => allowed.includes(c));
  if (!categories.length) return [];
  return cached(`sb:${videoId}:${categories.join(',')}`, async () => {
    const prefix = (await sha256Hex(videoId)).slice(0, 4);
    const url = `https://sponsor.ajay.app/api/skipSegments/${prefix}?categories=${encodeURIComponent(JSON.stringify(categories))}`;
    const res = await fetch(url);
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`SponsorBlock ${res.status}`);
    const list = await res.json();
    const entry = list.find((v) => v.videoID === videoId);
    return (entry?.segments || [])
      .filter((s) => s.actionType === 'skip' && Array.isArray(s.segment))
      .map((s) => ({ start: s.segment[0], end: s.segment[1], category: s.category }))
      .filter((s) => s.end - s.start >= 1)
      .sort((a, b) => a.start - b.start);
  });
}

async function getDislikes(videoId) {
  return cached(`ryd:${videoId}`, async () => {
    const res = await fetch(`https://returnyoutubedislikeapi.com/votes?videoId=${videoId}`);
    if (!res.ok) throw new Error(`RYD ${res.status}`);
    const data = await res.json();
    return Number.isFinite(data.dislikes) ? data.dislikes : null;
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'sync') {
    pollMatches().then(() => sendResponse(true), () => sendResponse(false));
    return true;
  }
  if (msg?.type === 'count' && msg.kind in ZERO) {
    countMessage(msg, sender);
    return;
  }
  if (msg?.type === 'sponsor' && VIDEO_ID.test(msg.videoId)) {
    chrome.storage.local.get(DEFAULTS)
      .then((s) => (s.sponsor ? getSponsorSegments(msg.videoId, s.sponsorCats) : []))
      .then((segments) => sendResponse({ segments }), () => sendResponse({ segments: [] }));
    return true;
  }
  if (msg?.type === 'dislikes' && VIDEO_ID.test(msg.videoId)) {
    getDislikes(msg.videoId).then((dislikes) => sendResponse({ dislikes }), () => sendResponse({ dislikes: null }));
    return true;
  }
});
