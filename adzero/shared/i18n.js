// AdZero çok dil desteği. Metinler shared/locales.js içindeki AZ_LOCALES'tan gelir
// (tools/locales/*.json dosyalarından tools/build-locales.mjs ile üretilir).

const AZ_LANGS = {
  en: 'English',
  tr: 'Türkçe',
  es: 'Español',
  pt: 'Português',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
  ru: 'Русский',
  ar: 'العربية',
  hi: 'हिन्दी',
  id: 'Bahasa Indonesia',
  ja: '日本語',
  ko: '한국어',
  zh: '简体中文',
};
const AZ_RTL = ['ar'];

// Tarayıcının dili desteklenen bir dilse onu, değilse İngilizceyi seç.
function azDetectLang() {
  const ui = (chrome.i18n?.getUILanguage?.() || navigator.language || 'en').toLowerCase();
  const base = ui.split(/[-_]/)[0];
  return AZ_LOCALES[base] ? base : 'en';
}
function azResolveLang(setting) {
  return setting && setting !== 'auto' && AZ_LOCALES[setting] ? setting : azDetectLang();
}

let AZ_LANG = 'en';
function azSetLang(lang) { AZ_LANG = AZ_LOCALES[lang] ? lang : 'en'; }

// t('anahtar', { n: '1.234', count: 1234, ... })
// count (yoksa n) çoğul biçimini seçer; {isim} yer tutucuları doldurulur.
function t(key, vars = {}) {
  let v = AZ_LOCALES[AZ_LANG]?.[key] ?? AZ_LOCALES.en[key] ?? key;
  if (v && typeof v === 'object') {
    const n = Number(vars.count ?? vars.n ?? 0);
    const cat = new Intl.PluralRules(AZ_LANG).select(Number.isFinite(n) ? n : 0);
    v = v[cat] ?? v.other ?? Object.values(v)[0];
  }
  return String(v).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

// HTML'deki data-i18n* işaretli öğelerin metnini doldur.
function azApplyDom(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  if (root === document) {
    document.documentElement.lang = AZ_LANG;
    document.documentElement.dir = AZ_RTL.includes(AZ_LANG) ? 'rtl' : 'ltr';
  }
}
