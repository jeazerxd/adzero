// AdZero: menü, ayarlar ve rapor sayfalarının ortak yardımcıları.
// Önce shared/locales.js ve shared/i18n.js yüklenmeli.

// "Kahve ısmarla" linki. Kendi Buy Me a Coffee / Ko-fi / Patreon linkini buraya yaz.
const DONATE_URL = '';

const VERSION = chrome.runtime.getManifest().version;
const SECONDS_PER_YT_AD = 15; // YouTube reklamı başına ortalama tahmini süre

const ZERO = { cosmetic: 0, network: 0, trackers: 0, youtube: 0, sponsor: 0, sponsorSec: 0, cookies: 0 };
const DEFAULTS = {
  enabled: true,
  trackers: true,
  cookies: true,
  ytMode: 'classic',
  allowlist: [],
  pauses: {},
  customHides: {},
  syncSettings: false,
  listsDynamic: false,
  listsUpdatedAt: 0,
  sponsor: false,
  sponsorCats: ['sponsor', 'selfpromo', 'interaction'],
  dislikes: true,
  hideShorts: false,
  hideComments: false,
  hideEndscreen: false,
  hideHome: false,
  theme: 'dark',
  accent: 'red',
  lang: 'auto',
  stats: { ...ZERO },
  today: { date: '', ...ZERO },
  months: {},
  installedAt: 0,
};

const $ = (id) => document.getElementById(id);
const todayStr = () => new Date().toLocaleDateString('sv');
const monthStr = () => todayStr().slice(0, 7);
const adsOf = (o) => (o?.cosmetic || 0) + (o?.network || 0);
const blockedOf = (o) => adsOf(o) + (o?.trackers || 0) + (o?.youtube || 0) + (o?.sponsor || 0) + (o?.cookies || 0);
const savedOf = (o) => (o?.youtube || 0) * SECONDS_PER_YT_AD + (o?.sponsorSec || 0);

const fmt = (n) => Math.round(n).toLocaleString(AZ_LANG);
function num(n) {
  if (n < 100000) return fmt(n);
  return new Intl.NumberFormat(AZ_LANG, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

function fmtTime(sec) {
  sec = Math.round(sec);
  if (sec < 60) return t('time_s', { n: fmt(sec), count: sec });
  const min = Math.round(sec / 60);
  if (min < 60) return t('time_m', { n: fmt(min), count: min });
  return t('time_hm', { h: fmt(Math.floor(min / 60)), m: fmt(min % 60) });
}

function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Intl.DateTimeFormat(AZ_LANG, { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1));
}

async function getAll() {
  const s = await chrome.storage.local.get(DEFAULTS);
  s.stats = { ...ZERO, ...s.stats };
  s.today = { date: '', ...ZERO, ...s.today };
  return s;
}

// --- Tema ----------------------------------------------------------------
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
let currentTheme = 'dark';

function applyTheme(theme = currentTheme, accent) {
  currentTheme = theme;
  const resolved = theme === 'system' ? (darkQuery.matches ? 'dark' : 'light') : theme;
  document.documentElement.dataset.theme = resolved;
  if (accent) document.documentElement.dataset.accent = accent;
}
darkQuery.addEventListener('change', () => applyTheme());

// Sayfa kodları işe başlamadan önce `await azReady` ile tema ve dili bekler.
const azReady = chrome.storage.local.get({ theme: 'dark', accent: 'red', lang: 'auto' })
  .then(({ theme, accent, lang }) => {
    applyTheme(theme, accent);
    azSetLang(azResolveLang(lang));
    azApplyDom();
  });

chrome.storage.onChanged.addListener((c, area) => {
  if (area !== 'local') return;
  if (c.theme || c.accent) applyTheme(c.theme?.newValue ?? currentTheme, c.accent?.newValue);
  if (c.lang) location.reload(); // dil değişince sayfayı yeni dille yeniden çiz
});

function openDonate() {
  if (DONATE_URL) {
    chrome.tabs.create({ url: DONATE_URL });
    return true;
  }
  return false;
}
