<p align="center">
  <img src="store/images/promo-marquee-1400x560-en.png" alt="AdZero — ad blocker for YouTube and the web" width="100%">
</p>

<h1 align="center">AdZero</h1>

<p align="center">
  <b>A free, lightweight ad blocker for YouTube and every website.</b><br>
  Blocks ads, trackers and cookie pop-ups · hides YouTube ads · skips sponsors · shows dislikes
</p>

<p align="center">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-e63946">
  <img alt="Chrome & Edge" src="https://img.shields.io/badge/Chrome%20%7C%20Edge-supported-2f7bf6">
  <img alt="14 languages" src="https://img.shields.io/badge/languages-14-16a34a">
  <img alt="License: GPL-3.0" src="https://img.shields.io/badge/license-GPL--3.0-8b5cf6">
  <img alt="No data collected" src="https://img.shields.io/badge/data%20collected-none-111">
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#features">Features</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#development">Development</a> ·
  <a href="#türkçe">Türkçe</a>
</p>

---

## Screenshots

| | |
|---|---|
| <img src="store/images/screenshot-1-youtube-en.png" alt="YouTube without ads, sponsor skipping and dislike count"> | <img src="store/images/screenshot-2-popup-en.png" alt="Popup with live counters"> |
| **YouTube without ads** — sponsor skipping, dislike count, focus mode | **Live counters** — today, on this page, total and time saved |
| <img src="store/images/screenshot-3-cookies-en.png" alt="Cookie banners rejected automatically"> | <img src="store/images/screenshot-4-report-en.png" alt="Monthly report"> |
| **Cookie pop-ups rejected for you** — never accepts on your behalf | **Monthly report** — shareable, stays on your device |

<p align="center"><img src="store/images/screenshot-5-options-en.png" alt="Settings: themes, 14 languages, focus mode" width="70%"></p>

## Install

**Chrome Web Store:** in review — the link will be added here once it's published.

**Manual install (Chrome, Edge, Brave, Opera):**

1. Download this repository ([**Code → Download ZIP**](../../archive/refs/heads/main.zip)) and unzip it, or `git clone` it.
2. Open `chrome://extensions` (Edge: `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the **`adzero`** folder inside the repository (the one that contains `manifest.json`).
4. Pin AdZero from the 🧩 puzzle menu.

## Features

### ▶️ YouTube
- Video ads are muted, hidden behind an "Ad hidden" curtain and skipped automatically
- Ad cards on the home page, in search and in recommendations are removed from YouTube's data before they render — no empty gaps
- Hides the "Ad blockers are not allowed on YouTube" warning
- **Sponsor skipping** (opt-in) using [SponsorBlock](https://sponsor.ajay.app) community data, with an "Undo" button
- **Dislike count** from [Return YouTube Dislike](https://returnyoutubedislike.com)
- **Focus mode**: hide Shorts, comments, end-screen suggestions or the home feed

### 🛡️ Every site
- [EasyList + EasyPrivacy](https://easylist.to) compiled to ~13,000 `declarativeNetRequest` rules and ~22,000 element-hiding rules, plus AdZero's own list (incl. ad networks common in Turkey)
- Filter lists **update themselves weekly** inside the extension — no store update needed
- Closes the empty gaps blocked ads leave behind
- Blocks trackers such as Google Analytics, Facebook Pixel and Yandex Metrica

### 🍪 Cookie banners
- Clicks **Reject** on 40+ consent tools (OneTrust, Cookiebot, Didomi, Usercentrics, Sourcepoint, Quantcast, …) and has a generic fallback in 14 languages
- Banners that only offer **Accept** are hidden — AdZero never consents for you

### 🎯 Control
- **Hide an element**: click anything on a page to hide it for good
- **Pause** on a site for 1 hour or always; one-click **"Site broken?"**
- Live counters that match the toolbar badge, a monthly report, dark/light/system themes, 4 accent colors
- Settings export/import and Chrome account sync
- **14 languages**, picked automatically from the browser: English, Türkçe, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

## How it works

```
adzero/
├─ manifest.json          MV3, 5 static rulesets
├─ background.js          settings → DNR rulesets/dynamic rules, counters, weekly list updates,
│                         invisible CSS injection, SponsorBlock / Return YouTube Dislike APIs
├─ shared/abp.js          Adblock Plus filter → declarativeNetRequest compiler (used by the build
│                         tool AND by the extension for weekly updates)
├─ content/
│  ├─ cosmetic.js         asks the background to inject element-hiding CSS, collapses blocked ads
│  ├─ youtube-main.js     page world: strips feed ad cards + the anti-adblock warning from YouTube data
│  ├─ youtube-ui.js       player: mute/skip ads behind a curtain, sponsors, dislikes, focus mode
│  ├─ cookies.js          cookie banner reject/hide state machine
│  └─ picker.js           "hide an element" picker (closed shadow DOM UI)
├─ popup/ options/ report/ welcome/
└─ rules/                 compiled EasyList / EasyPrivacy / own rules + cosmetic data
```

**Fits in Chrome's rule limits.** Most filters are plain domains (`||example.com^`). The compiler groups thousands of them into a single rule via `requestDomains`, which shrinks EasyList + EasyPrivacy from ~100k filters to ~13k rules — well under the 30k guaranteed per extension. Block and allow rules use separate ID ranges, so counters never count exceptions.

**Invisible to pages.** Element-hiding CSS is injected with `chrome.scripting.insertCSS` as a *user* stylesheet, so it never appears in the page's DOM. On YouTube, wrapped functions are `Proxy` objects whose `toString()` returns the original native string, and no globals are left behind.

**Accurate counters.** Network blocks come from the browser's own match log (`onRuleMatchedDebug` when unpacked, `getMatchedRules` otherwise), so the popup always matches the toolbar badge — including blocked `fetch`/XHR/ping requests.

### YouTube: why AdZero doesn't strip player ad data

Measured with [`tools/yt-bench.mjs`](tools/yt-bench.mjs) in real Chrome, comparing with and without the extension over several fresh sessions (Nov 2026):

| Strategy | Videos without ads | Videos with ads |
|---|---|---|
| No extension | ~1.2 s | you watch 16+ s of ads |
| Strip `adPlacements` / `adSlots` / `playerAds` (classic approach) | **5–14 s blank wait** | 5–15 s blank wait |
| **AdZero: keep player data, mute + skip in the player** | **~1.2 s** | ~6 s median, behind a curtain |

Stripping the player's ad data makes YouTube's server answer with a back-off: the player sits on a blank screen and requests nothing for 5–14 seconds — even on videos that have no ads. Feed ad cards, on the other hand, can be removed from the data safely, which also fixes the empty grid cells left by CSS-only hiding. YouTube enforces ad time server-side, so no extension can remove that wait completely; AdZero keeps it as short as measured possible and shows what's happening instead of a black screen.

## Development

Requires Node.js 18+ (no npm dependencies) and Google Chrome for the test/screenshot tools.

| Command | What it does |
|---|---|
| `node tools/build-lists.mjs --update` | Downloads EasyList/EasyPrivacy and compiles the bundled rulesets |
| `node tools/build-rules.mjs` | Builds AdZero's own ad/tracker lists |
| `node tools/build-youtube.mjs` | Regenerates `content/youtube-main-prune.js` (classic YouTube method) from `youtube-main.js` |
| `node tools/build-locales.mjs` | Compiles `tools/locales/*.json` (14 languages), checks store title/description limits |
| `node tools/yt-bench.mjs` | YouTube benchmark with vs without the extension (start time, ad/stall time, empty cards, screenshots) |
| `node tools/package.mjs` | Builds the store zip in `dist/` (excludes `_metadata`, validates the manifest) |
| `node tools/store-assets.mjs --lang <code>` | Renders the store screenshots and promo tiles for a language |
| `node tools/store-folders.mjs` | Prepares one upload folder per language in `store/yukleme/` |

`tools/lib/chrome.mjs` launches real headless Chrome and loads the unpacked extension over CDP (`--remote-debugging-pipe` + `Extensions.loadUnpacked`), since branded Chrome no longer accepts `--load-extension`.

To add a language: copy `tools/locales/en.json` to `<code>.json`, translate it, add the name to `AZ_LANGS` in `adzero/shared/i18n.js` and run `node tools/build-locales.mjs`.

## Privacy

AdZero has no accounts, analytics or telemetry; settings and counters stay in your browser. The only outside services it talks to are SponsorBlock (a 4-character hash prefix of the video ID, only if sponsor skipping is on), Return YouTube Dislike (the video ID, for dislike counts) and easylist.to (weekly filter-list download). Full policy: [privacy-policy.html](https://jeazerxd.github.io/adzero/privacy-policy.html).

## Credits & license

- Filter lists: [EasyList & EasyPrivacy](https://easylist.to) — GPLv3 / CC BY-SA 3.0
- Sponsor data: [SponsorBlock](https://sponsor.ajay.app) contributors — CC BY-NC-SA 4.0 (fetched at runtime, not bundled)
- Dislike counts: [Return YouTube Dislike](https://returnyoutubedislike.com)

AdZero is licensed under the **[GNU GPL v3.0](LICENSE)**.

YouTube is a trademark of Google LLC. AdZero is not affiliated with or endorsed by YouTube or Google.

---

## Türkçe

**AdZero**, YouTube ve tüm siteler için ücretsiz, hafif bir reklam engelleyicidir. Reklamları, takipçileri ve çerez pencerelerini engeller; YouTube'da video reklamlarını gizler, sponsor kısımlarını atlar ve gizlenen dislike sayısını gösterir. Hesap yok, veri toplama yok.

<p align="center"><img src="store/images/screenshot-1-youtube-tr.png" alt="YouTube reklamsız" width="80%"></p>

**Kurulum (elle):** Bu depoyu indir (**Code → Download ZIP**) ve aç → `chrome://extensions` → **Geliştirici modu**nu aç → **Paketlenmemiş öğe yükle** → depodaki **`adzero`** klasörünü seç. Chrome Web Store sürümü incelemede, yayınlanınca bağlantı buraya eklenecek.

**Öne çıkanlar:**
- YouTube reklamları perdeyle gizlenir ve atlanır; ana sayfada boş kutu kalmaz
- Reklamsız videolarda YouTube'un "reklam engelleyici cezası" yok (ölçümler yukarıda)
- EasyList + EasyPrivacy, haftalık kendiliğinden güncellenir
- Çerez pencerelerinde "Reddet"e otomatik basar, asla kabul etmez
- Öğe gizleme, 1 saat durdurma, aylık rapor, temalar, 14 dil

Ayrıntılı geliştirici notları: [adzero/README.md](adzero/README.md) · Mağaza yayınlama rehberi: [store/PUBLISHING.md](store/PUBLISHING.md)
