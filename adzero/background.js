// AdZero arka plan servisi:
//  - ayarları uygular (engelleme listeleri, durdurulan siteler, YouTube scripti)
//  - sayaçları tutar (tarayıcının engelleme kaydı + içerik scriptleri)
//  - sayfa içi gizleme stillerini sayfaya görünmeden (kullanıcı stili olarak) ekler
//  - EasyList/EasyPrivacy'yi haftalık kendisi günceller
//  - SponsorBlock ve Return YouTube Dislike verilerini çeker
//  - isteğe bağlı: ayarları Chrome hesabıyla senkronlar
importScripts('shared/abp.js');

const DEFAULTS = {
  enabled: true,
  youtube: true,
  ytMode: 'classic', // YouTube reklam yöntemi: 'classic' (veriden sil) | 'skip' (oynatıcıda atla)
  allowlist: [], // kalıcı durdurulan siteler
  pauses: {}, // süreli durdurulan siteler: { host: bitiş zamanı (ms) }
  trackers: true, // Takipçi engelleme: varsayılan açık
  cookies: true, // Çerez pencerelerini reddetme: varsayılan açık
  sponsor: false, // Sponsor atlama: varsayılan kapalı
  sponsorCats: ['sponsor', 'selfpromo', 'interaction'],
  dislikes: true, // Dislike sayısı: varsayılan açık
  customHides: {}, // "Bu öğeyi gizle" ile seçilenler: { host: [seçiciler] }
  accent: 'red',
  syncSettings: false,
  listsDynamic: false, // true: güncel listeler dinamik kurallarda, gömülü olanlar kapalı
  listsUpdatedAt: 0,
};
// cosmetic: gizlenen reklam kutusu, network: engellenen reklam isteği, trackers: engellenen takipçi,
// youtube: YouTube reklamı, sponsor: atlanan sponsor kısmı, cookies: reddedilen çerez penceresi
const ZERO = { cosmetic: 0, network: 0, trackers: 0, youtube: 0, sponsor: 0, sponsorSec: 0, cookies: 0 };
const STATS_DEFAULT = {
  stats: { ...ZERO },
  today: { date: '', ...ZERO },
  months: {},
  installedAt: 0,
};
// Chrome hesabıyla senkronlanan ayarlar (sayaçlar ve büyük veriler hariç)
const SYNC_KEYS = ['ytMode', 'trackers', 'cookies', 'sponsor', 'sponsorCats', 'dislikes', 'hideShorts', 'hideComments',
  'hideEndscreen', 'hideHome', 'theme', 'accent', 'lang', 'allowlist'];

const YT_MAIN_ID = 'adzero-yt-main';
const MAX_MONTHS = 24;
const WEEK = 7 * 24 * 60 * 60 * 1000;
const { ALLOW_ID_BASE } = self.AZ_ABP;

// Dinamik kural numaraları
const DYN = {
  pauseMax: 9999, // 1..9999: durdurulan siteler
  easylist: { block: 100001, allow: ALLOW_ID_BASE + 100001 },
  easyprivacy: { block: 200001, allow: ALLOW_ID_BASE + 200001 },
};
const LIST_URLS = {
  easylist: 'https://easylist.to/easylist/easylist.txt',
  easyprivacy: 'https://easylist.to/easylist/easyprivacy.txt',
};

const isYouTubeHost = (h) => h === 'youtube.com' || h.endsWith('.youtube.com');
const todayStr = () => new Date().toLocaleDateString('sv'); // YYYY-MM-DD, yerel saat
const monthStr = () => todayStr().slice(0, 7); // YYYY-MM
const matchesHost = (host, entry) => host === entry || host.endsWith('.' + entry);

function pausedHosts(s, now = Date.now()) {
  return [...s.allowlist, ...Object.entries(s.pauses || {}).filter(([, until]) => until > now).map(([h]) => h)];
}
const isPaused = (s, host) => !!host && pausedHosts(s).some((e) => matchesHost(host, e));

// --- Ayarları uygula --------------------------------------------------------

let applyChain = Promise.resolve();
function applySettings() {
  applyChain = applyChain.then(doApply).catch((e) => console.error('[AdZero]', e));
  return applyChain;
}

async function doApply() {
  const s = await chrome.storage.local.get(DEFAULTS);
  const { enabled, youtube, trackers, listsDynamic } = s;
  const paused = pausedHosts(s);

  // 1) Gömülü engelleme listeleri
  const want = {
    ads: enabled,
    youtube: enabled && youtube,
    trackers: enabled && trackers,
    easylist: enabled && !listsDynamic,
    easyprivacy: enabled && trackers && !listsDynamic,
  };
  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: Object.keys(want).filter((k) => want[k]),
    disableRulesetIds: Object.keys(want).filter((k) => !want[k]),
  });

  // 2) Dinamik kurallar: durdurulan siteler + güncellenmiş listeler
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const has = new Set(existing.map((r) => r.id));
  const remove = existing.filter((r) => r.id <= DYN.pauseMax).map((r) => r.id);
  const add = paused.slice(0, DYN.pauseMax).map((host, i) => ({
    id: i + 1,
    priority: 100,
    action: { type: 'allowAllRequests' },
    condition: { requestDomains: [host], resourceTypes: ['main_frame', 'sub_frame'] },
  }));
  const dynWant = {
    easylist: enabled && listsDynamic,
    easyprivacy: enabled && trackers && listsDynamic,
  };
  let stored = null;
  for (const name of ['easylist', 'easyprivacy']) {
    const inRange = (id) => (id >= DYN[name].block && id < DYN[name].block + 100000)
      || (id >= DYN[name].allow && id < DYN[name].allow + 100000);
    const present = existing.some((r) => inRange(r.id));
    if (dynWant[name] && !present) {
      stored ??= (await chrome.storage.local.get({ dynRules: {} })).dynRules;
      add.push(...(stored[name] || []).filter((r) => !has.has(r.id)));
    } else if (!dynWant[name] && present) {
      remove.push(...existing.filter((r) => inRange(r.id)).map((r) => r.id));
    }
  }
  await addDynamicRules(remove, add);

  // 3) YouTube verisinden reklamı ayıklayan script (sayfanın kendi dünyasında).
  //    Yöntem: klasik = oynatıcının reklam verisini de siler; skip = sadece akış kartlarını siler,
  //    video reklamını oynatıcıda atlar (youtube-ui.js).
  const ytOn = enabled && youtube && !isPaused(s, 'youtube.com');
  const ytFile = s.ytMode === 'skip' ? 'content/youtube-main.js' : 'content/youtube-main-prune.js';
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [YT_MAIN_ID] });
  const current = registered[0]?.js?.[0];
  if (registered.length && (!ytOn || current !== ytFile)) {
    await chrome.scripting.unregisterContentScripts({ ids: [YT_MAIN_ID] });
  }
  if (ytOn && (!registered.length || current !== ytFile)) {
    await chrome.scripting.registerContentScripts([{
      id: YT_MAIN_ID,
      matches: ['*://*.youtube.com/*'],
      js: [ytFile],
      runAt: 'document_start',
      world: 'MAIN',
      allFrames: true,
    }]);
  }

  // 4) İkon üstündeki sayaç
  await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: enabled });
  if (!enabled) await chrome.action.setBadgeText({ text: '' });

  // 5) Süreli durdurmaların bitişi için alarm
  const next = Object.values(s.pauses || {}).filter((u) => u > Date.now()).sort((a, b) => a - b)[0];
  if (next) chrome.alarms.create('adzero-pause', { when: next + 500 });
  else chrome.alarms.clear('adzero-pause');

  cssCache.clear();
}

// Dinamik kuralları ekle. Chrome hatalı bir kural görürse tüm isteği reddeder;
// o durumda hatalı kuralı atıp yeniden dener (listelerden gelen nadir hatalar için).
async function addDynamicRules(removeRuleIds, addRules) {
  for (let attempt = 0; attempt < 25; attempt++) {
    try {
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
      return true;
    } catch (e) {
      const m = String(e.message).match(/\bid (\d+)|Rule with id (\d+)|rule (\d+)/i);
      const bad = m && Number(m[1] || m[2] || m[3]);
      if (!bad || !addRules.some((r) => r.id === bad)) throw e;
      console.warn('[AdZero] hatalı kural atlandı', bad, e.message);
      addRules = addRules.filter((r) => r.id !== bad);
    }
  }
  return false;
}

const ACCENT_HEX = { red: '#E63946', blue: '#2F7BF6', green: '#16A34A', purple: '#8B5CF6' };
async function applyBadgeColor() {
  const { accent } = await chrome.storage.local.get(DEFAULTS);
  await chrome.action.setBadgeBackgroundColor({ color: ACCENT_HEX[accent] || ACCENT_HEX.red });
}

chrome.runtime.onInstalled.addListener(async (details) => {
  const cur = await chrome.storage.local.get({ ...DEFAULTS, ...STATS_DEFAULT });
  if (!cur.installedAt) cur.installedAt = Date.now();
  cur.youtube = true; // YouTube engelleme hep açık
  cur.stats = { ...ZERO, ...cur.stats };
  cur.today = { date: '', ...ZERO, ...cur.today };
  if (!cur.months[monthStr()]) cur.months[monthStr()] = { ...ZERO };
  await chrome.storage.local.set(cur); // eksik varsayılanları yaz, mevcutları koru
  await applySettings();
  await applyBadgeColor();
  chrome.alarms.create('adzero-lists', { periodInMinutes: 24 * 60 });
  if (details.reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('welcome/welcome.html') });
});

chrome.runtime.onStartup.addListener(() => {
  applySettings();
  applyBadgeColor();
  maybeUpdateLists();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync') return pullSync(changes);
  if (area !== 'local') return;
  if (['enabled', 'youtube', 'ytMode', 'trackers', 'allowlist', 'pauses', 'listsDynamic'].some((k) => k in changes)) applySettings();
  if ('customHides' in changes) cssCache.clear();
  if ('accent' in changes) applyBadgeColor();
  pushSync(changes);
});

// --- Sayaçlar --------------------------------------------------------------
// Toplam, bugün ve ay: storage.local. Sekme bazında ("bu sayfada"): storage.session.
// Ağ engellemeleri tarayıcının kendi kaydından okunur (declarativeNetRequestFeedback):
//  - paketlenmemiş yüklemede onRuleMatchedDebug ile anında,
//  - mağaza sürümünde getMatchedRules ile dakikada bir ve menü açılınca.

const LIVE = !!chrome.declarativeNetRequest.onRuleMatchedDebug;

// Eşleşen kural reklam mı, takipçi mi? İzin kuralları sayılmaz.
function ruleKind(rulesetId, ruleId) {
  if (ruleId > ALLOW_ID_BASE) return null;
  if (rulesetId === 'ads' || rulesetId === 'youtube' || rulesetId === 'easylist') return 'network';
  if (rulesetId === 'trackers' || rulesetId === 'easyprivacy') return 'trackers';
  if (rulesetId === '_dynamic') {
    if (ruleId >= DYN.easylist.block && ruleId < DYN.easylist.block + 100000) return 'network';
    if (ruleId >= DYN.easyprivacy.block && ruleId < DYN.easyprivacy.block + 100000) return 'trackers';
  }
  return null;
}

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

// İçerik scriptlerinden gelenler: gizlenen kutu, YouTube reklamı, sponsor, çerez penceresi
function countMessage(msg, sender) {
  if (msg.kind === 'network' || msg.kind === 'trackers') return; // bunlar tarayıcı kaydından
  const n = Math.min(Number(msg.n) || 0, 500);
  if (n <= 0) return;
  const add = { [msg.kind]: n };
  if (msg.kind === 'sponsor') add.sponsorSec = Math.min(Math.max(Number(msg.sec) || 0, 0), 3600);
  record(sender.tab?.id, add);
}

function recordMatch(tabId, rulesetId, ruleId, ts) {
  const kind = ruleKind(rulesetId, ruleId);
  if (kind) record(tabId, { [kind]: 1 }, ts);
}

if (LIVE) {
  chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((info) => {
    recordMatch(info.request.tabId, info.rule.rulesetId, info.rule.ruleId, Date.now());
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
      recordMatch(m.tabId, m.rule.rulesetId, m.rule.ruleId, m.timeStamp);
    }
    await chrome.storage.session.set({ lastPoll: newest });
  }).catch((e) => console.error('[AdZero]', e));
  return pollChain.then(flushStats);
}

chrome.alarms.create('adzero-poll', { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name === 'adzero-poll') pollMatches();
  if (a.name === 'adzero-lists') maybeUpdateLists();
  if (a.name === 'adzero-pause') {
    // Süresi dolan durdurmaları temizle (storage değişimi ayarları yeniden uygular).
    const { pauses } = await chrome.storage.local.get({ pauses: {} });
    const now = Date.now();
    const left = Object.fromEntries(Object.entries(pauses).filter(([, u]) => u > now));
    if (Object.keys(left).length !== Object.keys(pauses).length) await chrome.storage.local.set({ pauses: left });
    else applySettings();
  }
});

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

// --- Sayfa içi gizleme -------------------------------------------------------
// Stiller chrome.scripting.insertCSS ile "kullanıcı stili" olarak eklenir:
// sayfanın DOM'unda görünmez, siteler eklentiyi buradan fark edemez.

// Kendi listemiz (EasyList'e ek)
const OWN_SELECTORS = [
  'ins.adsbygoogle', '.adsbygoogle', '[id^="google_ads_iframe"]', 'iframe[id^="google_ads_"]',
  '[id^="div-gpt-ad"]', '[id^="gpt-ad-"]', '[data-google-query-id]', '[id^="taboola-"]',
  '.trc_related_container', '.OUTBRAIN', '.ob-widget', 'amp-ad', 'amp-embed[type="taboola"]',
  'amp-embed[type="outbrain"]',
];

let cosmeticData = null;
const cssCache = new Map(); // host -> { css, count }

async function getCosmeticData() {
  if (cosmeticData) return cosmeticData;
  const { cosmeticData: updated } = await chrome.storage.local.get({ cosmeticData: null });
  if (updated) cosmeticData = updated;
  else cosmeticData = await (await fetch(chrome.runtime.getURL('rules/cosmetic.json'))).json();
  cosmeticData.generic = [...OWN_SELECTORS, ...cosmeticData.generic];
  return cosmeticData;
}

// a.b.example.com -> [a.b.example.com, b.example.com, example.com]
function hostChain(host) {
  const parts = host.split('.');
  const out = [];
  for (let i = 0; i < parts.length - 1; i++) out.push(parts.slice(i).join('.'));
  return out;
}

// Seçicileri :is() içinde paketle: geçersiz bir seçici yalnızca kendisini düşürür.
function toCss(selectors) {
  let css = '';
  for (let i = 0; i < selectors.length; i += 400) {
    css += `:is(${selectors.slice(i, i + 400).join(',')}){display:none!important}\n`;
  }
  return css;
}

let genericCss = null;
async function cssFor(host, customForPage) {
  const key = `${host}|${customForPage.join('\u0001')}`;
  if (cssCache.has(key)) return cssCache.get(key);
  const d = await getCosmeticData();
  const chain = hostChain(host);
  let css = '';
  let count = [...customForPage];
  if (!chain.some((h) => d.elemhide.includes(h))) {
    const exc = new Set(chain.flatMap((h) => d.exceptions[h] || []));
    const specific = [...new Set(chain.flatMap((h) => d.specific[h] || []))].filter((s) => !exc.has(s));
    if (!chain.some((h) => d.generichide.includes(h))) {
      if (exc.size) css += toCss(d.generic.filter((s) => !exc.has(s)));
      else css += (genericCss ??= toCss(d.generic));
    }
    css += toCss(specific);
    count = [...OWN_SELECTORS, ...specific, ...customForPage];
  }
  css += toCss(customForPage);
  const out = { css, count };
  cssCache.set(key, out);
  if (cssCache.size > 100) cssCache.delete(cssCache.keys().next().value);
  return out;
}

async function handleCosmetic(msg, sender) {
  const s = await chrome.storage.local.get(DEFAULTS);
  const top = String(msg.topHost || '').replace(/^www\./, '');
  if (!s.enabled || isPaused(s, top)) return { active: false };
  const host = String(msg.host || '').toLowerCase();
  // "Bu öğeyi gizle" ile seçilenler sadece o sitenin ana sayfasında uygulanır.
  const custom = sender.frameId === 0 ? (s.customHides[host.replace(/^www\./, '')] || []) : [];
  const { css, count } = await cssFor(host, custom);
  if (css && sender.tab?.id != null) {
    await chrome.scripting.insertCSS({
      target: { tabId: sender.tab.id, frameIds: [sender.frameId] }, css, origin: 'USER',
    }).catch(() => {});
  }
  return { active: true, count };
}

// YouTube scripti gibi içerik scriptlerinin istediği stiller (görünmez kullanıcı stili)
async function handleCss(msg, sender) {
  if (sender.tab?.id == null || typeof msg.css !== 'string' || !msg.css) return false;
  const target = { tabId: sender.tab.id, frameIds: [sender.frameId] };
  const fn = msg.type === 'insertCss' ? chrome.scripting.insertCSS : chrome.scripting.removeCSS;
  await fn({ target, css: msg.css, origin: 'USER' }).catch(() => {});
  return true;
}

// --- Liste güncelleme (EasyList, EasyPrivacy) ---------------------------------

async function maybeUpdateLists() {
  const { listsUpdatedAt, installedAt } = await chrome.storage.local.get({ listsUpdatedAt: 0, installedAt: 0 });
  const last = listsUpdatedAt || installedAt; // gömülü listeler kurulumda tazedir
  if (Date.now() - last > WEEK) await updateLists();
}

let updating = null;
function updateLists() {
  updating ??= doUpdateLists().finally(() => { updating = null; });
  return updating;
}

async function doUpdateLists() {
  const texts = {};
  for (const [name, url] of Object.entries(LIST_URLS)) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-cache' });
      if (!res.ok) throw new Error(`${name}: ${res.status}`);
      const text = await res.text();
      if (!/^\[Adblock/.test(text) || text.length < 10000) throw new Error(`${name}: geçersiz liste`);
      texts[name] = text;
    } finally {
      clearTimeout(timer);
    }
  }

  const dynRules = {};
  const cosmetic = { generic: new Set(), specific: {}, exceptions: {}, generichide: new Set(), elemhide: new Set() };
  for (const [name, text] of Object.entries(texts)) {
    const r = self.AZ_ABP.convert([text], {
      blockIdStart: DYN[name].block, allowIdStart: DYN[name].allow, maxRules: 13500,
    });
    dynRules[name] = r.rules;
    r.cosmetic.generic.forEach((x) => cosmetic.generic.add(x));
    r.cosmetic.generichide.forEach((x) => cosmetic.generichide.add(x));
    r.cosmetic.elemhide.forEach((x) => cosmetic.elemhide.add(x));
    for (const key of ['specific', 'exceptions']) {
      for (const [h, sels] of Object.entries(r.cosmetic[key])) {
        cosmetic[key][h] = [...new Set([...(cosmetic[key][h] || []), ...sels])];
      }
    }
  }

  // Eski dinamik liste kurallarını kaldırıp yenilerini ekle.
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const remove = existing.filter((r) => r.id > DYN.pauseMax).map((r) => r.id);
  const { trackers, enabled } = await chrome.storage.local.get(DEFAULTS);
  const add = enabled ? [...dynRules.easylist, ...(trackers ? dynRules.easyprivacy : [])] : [];
  await addDynamicRules(remove, add);

  cosmeticData = null;
  genericCss = null;
  cssCache.clear();
  await chrome.storage.local.set({
    dynRules,
    cosmeticData: {
      generic: [...cosmetic.generic],
      specific: cosmetic.specific,
      exceptions: cosmetic.exceptions,
      generichide: [...cosmetic.generichide],
      elemhide: [...cosmetic.elemhide],
    },
    listsDynamic: true,
    listsUpdatedAt: Date.now(),
  });
  return {
    ok: true,
    rules: dynRules.easylist.length + dynRules.easyprivacy.length,
    version: (texts.easylist.match(/^! Version: (\d+)/m) || [])[1] || '',
  };
}

// --- Ayar senkronu (Chrome hesabı) ------------------------------------------

async function pushSync(changes) {
  const keys = SYNC_KEYS.filter((k) => k in changes);
  const { syncSettings } = await chrome.storage.local.get({ syncSettings: false });
  if ('syncSettings' in changes && changes.syncSettings.newValue) {
    // Senkron yeni açıldı: bu cihazın ayarlarını hesaba yaz.
    const all = await chrome.storage.local.get(SYNC_KEYS);
    return chrome.storage.sync.set(all).catch((e) => console.warn('[AdZero] sync', e));
  }
  if (!syncSettings || !keys.length) return;
  const out = {};
  for (const k of keys) if (changes[k].newValue !== undefined) out[k] = changes[k].newValue;
  await chrome.storage.sync.set(out).catch((e) => console.warn('[AdZero] sync', e));
}

async function pullSync(changes) {
  const { syncSettings } = await chrome.storage.local.get({ syncSettings: false });
  if (!syncSettings) return;
  const cur = await chrome.storage.local.get(SYNC_KEYS);
  const out = {};
  for (const k of SYNC_KEYS) {
    if (!(k in changes) || changes[k].newValue === undefined) continue;
    if (JSON.stringify(cur[k]) !== JSON.stringify(changes[k].newValue)) out[k] = changes[k].newValue;
  }
  if (Object.keys(out).length) await chrome.storage.local.set(out);
}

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

// --- Mesajlar -------------------------------------------------------------

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const reply = (p, fallback) => { p.then(sendResponse, () => sendResponse(fallback)); return true; };
  switch (msg?.type) {
    case 'sync':
      return reply(pollMatches().then(() => true), false);
    case 'count':
      if (msg.kind in ZERO) countMessage(msg, sender);
      return;
    case 'cosmetic':
      return reply(handleCosmetic(msg, sender), { active: false });
    case 'insertCss':
    case 'removeCss':
      return reply(handleCss(msg, sender), false);
    case 'apply':
      return reply(applySettings().then(() => true), false);
    case 'updateLists':
      return reply(updateLists().catch((e) => ({ ok: false, error: String(e?.message || e) })), { ok: false });
    case 'sponsor':
      if (!VIDEO_ID.test(msg.videoId)) return;
      return reply(chrome.storage.local.get(DEFAULTS)
        .then((s) => (s.sponsor ? getSponsorSegments(msg.videoId, s.sponsorCats) : []))
        .then((segments) => ({ segments })), { segments: [] });
    case 'dislikes':
      if (!VIDEO_ID.test(msg.videoId)) return;
      return reply(getDislikes(msg.videoId).then((dislikes) => ({ dislikes })), { dislikes: null });
    default:
  }
});
