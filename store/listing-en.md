# AdZero — Store listing (English)

Copy each block into the matching field of the Chrome Web Store Developer Dashboard / Microsoft Partner Center.

---

## Title (store name)

```
AdZero – Ad Blocker for YouTube & Web
```

> The store title comes from the manifest `name` (`__MSG_ext_name__` → `_locales/<lang>/messages.json`), written per language with the phrase people actually search for (e.g. German "Werbeblocker", Spanish "bloqueador de anuncios"). The toolbar shows the short name `AdZero` (`short_name`). Edit `tools/locales/<lang>.json` → `ext_name`, then run `node tools/build-locales.mjs`.

## Short description (max 132 characters)

```
Free ad blocker for YouTube and every site. Blocks ads, trackers and cookie popups, skips sponsors, shows dislikes. No data kept.
```

(129 characters — same as the manifest `ext_desc`, which the store uses.)

## Category

- **Chrome Web Store:** Privacy & Security
- **Edge Add-ons:** Productivity

## Images (upload in this order)

| # | File | Why this order |
|---|---|---|
| 1 | `images/screenshot-1-youtube-en.png` | Top search intent: ad-free YouTube. The first image gets the most attention. |
| 2 | `images/screenshot-2-popup-en.png` | Ad & tracker blocking on every site, live counters |
| 3 | `images/screenshot-3-cookies-en.png` | Cookie banner rejection (most competitors lack it) |
| 4 | `images/screenshot-4-report-en.png` | Monthly report |
| 5 | `images/screenshot-5-options-en.png` | Themes, 14 languages, focus mode |
| Small promo tile | `images/promo-small-440x280-en.png` | Card shown in store lists |
| Marquee | `images/promo-marquee-1400x560-en.png` | Used if the item is featured |

Regenerate with: `node tools/store-assets.mjs --lang en`

---

## Detailed description

```
AdZero is a free, lightweight ad blocker for YouTube and every website. It blocks ads, the trackers that follow you from site to site and cookie consent pop-ups; on YouTube it hides video ads, skips sponsor segments and brings back the hidden dislike count. No account, no data collection, no "Go Premium" pop-ups.

▶️ YOUTUBE AD BLOCKER
• Video ads are muted, hidden and skipped automatically
• Ad cards on the home page, in search and in recommendations are removed — no empty gaps left behind
• Hides the "Ad blockers are not allowed on YouTube" warning
• Sponsor skipping: skips sponsor segments, self-promotion and "don't forget to subscribe" reminders inside videos, with an "Undo" button. Uses SponsorBlock community data. Off by default
• Dislike count: shows the dislike count YouTube hides (estimate from Return YouTube Dislike)
• Focus mode: hide Shorts, comments, end-screen suggestions or the whole home feed — only what you choose

🛡️ AD & TRACKER BLOCKING ON EVERY SITE
• Uses the EasyList and EasyPrivacy filter lists trusted by millions, plus AdZero's own rules
• Filter lists update themselves weekly, without waiting for an extension update
• Hides ad boxes and closes the empty gaps they leave
• Stops tracking scripts such as Google Analytics, Facebook Pixel and Yandex Metrica
• Built on the browser's fast, native blocking engine (Manifest V3): pages load quicker and use less data

🍪 COOKIE POP-UP BLOCKER
• Automatically clicks "Reject" on more than 40 consent tools, including OneTrust, Cookiebot, Didomi and Usercentrics
• Banners that only offer "Accept" are hidden without accepting anything. AdZero never consents on your behalf

🎯 YOU'RE IN CONTROL
• "Hide an element": click anything annoying on a page and make it disappear for good
• Pause AdZero on a site for 1 hour or always; if a site looks broken, fix it in one click with "Site broken?"
• Live counters: blocked today, on this page and in total, plus the time you didn't spend watching ads
• Shareable monthly report
• Dark, light or system theme with four accent colors
• Export/import your settings or sync them with your Chrome account
• 14 languages: English, Türkçe, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 PRIVACY FIRST
• AdZero collects no personal data: no accounts, no analytics, no telemetry
• Settings and counters stay in your browser, on your device
• We never take money from ad companies to show "acceptable ads"
• For sponsor segments, only a 4-character hash prefix is sent to SponsorBlock — never the video ID

❓ FAQ
How do I block YouTube ads?
Install AdZero — that's it. Video ads on YouTube are hidden and skipped automatically.

Why do some videos still wait a few seconds?
YouTube now enforces the ad length on its own servers and may hold a video for a while when an ad is skipped. During that time AdZero shows an "Ad hidden" screen instead of playing the ad and its sound. Videos without ads open at normal speed.

Does it work in Edge, Brave or Opera?
Yes — it works in Chrome and other Chromium-based browsers.

Is it free?
Yes, completely. If you like it, you can buy the developer a coffee from the menu ☕

What if a site breaks?
Click "Site broken?" in the menu: AdZero pauses on that site for an hour and reloads the page.

ℹ️ GOOD TO KNOW
• YouTube changes its ad system often; if an ad gets through, an update usually fixes it soon
• Dislike counts are estimates from the Return YouTube Dislike project
• "Time saved" is an estimate (about 15 seconds per YouTube ad plus skipped sponsor time)
• Sponsor data © SponsorBlock contributors, CC BY-NC-SA 4.0. Filter lists by the EasyList authors (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube is a trademark of Google LLC. AdZero is not affiliated with or endorsed by YouTube or Google.
```

---

## Privacy tab (Chrome Web Store → Privacy practices)

### Single purpose description

```
AdZero has a single purpose: to remove unwanted content from web pages — ads, trackers and similar clutter — so pages are cleaner, faster and more private. Its YouTube features (ad removal, skipping in-video sponsor segments, restoring the hidden dislike count, hiding distracting sections) and automatic cookie-banner rejection all serve this same purpose of cleaning up the pages the user visits.
```

### Permission justifications

**declarativeNetRequest**
```
Used to block requests to ad and tracking servers with the browser's built-in declarativeNetRequest engine, using static rule sets (EasyList, EasyPrivacy and AdZero's own rules) shipped inside the extension, plus dynamic rules for the weekly filter-list refresh and to let the user pause blocking on chosen sites. This is the core function of the ad blocker.
```

**declarativeNetRequestFeedback**
```
Used only to read which of AdZero's own rules matched (getMatchedRules), so the popup and toolbar badge can show how many ads and trackers were blocked on the current page, today and in total. Only the counts are stored, locally; no URLs or browsing data are kept or transmitted.
```

**storage**
```
Stores the user's settings (on/off, enabled features, theme, language, paused sites, elements hidden with the element picker) and the block counters used in the popup and monthly report. All data stays on the user's device in chrome.storage.local/session and is never transmitted.
```

**scripting**
```
Used to (1) insert AdZero's element-hiding CSS (from the bundled/updated filter lists and the user's own hidden elements) into pages with insertCSS/removeCSS, (2) register AdZero's own bundled content script for YouTube in the page's main world (registerContentScripts) only while that feature is active, and (3) inject the bundled "hide an element" picker into the current tab when the user starts it from the popup. Only files and CSS shipped in or generated by the extension are injected; no remote code is ever executed.
```

**alarms**
```
Used for a once-per-minute timer that refreshes the block counters from the declarativeNetRequest match log, a daily check that refreshes the EasyList/EasyPrivacy filter lists once a week, and to automatically resume protection when a user-set timed pause ends.
```

**unlimitedStorage**
```
The weekly-updated EasyList/EasyPrivacy filter lists (converted to blocking rules and element-hiding data, a few MB) are stored locally in chrome.storage.local so blocking stays current without an extension update. The default 10 MB quota is too tight for this plus the user's settings and statistics. Nothing is transmitted.
```

**Host permission (<all_urls>)**
```
Ads, trackers and cookie banners appear on almost every website, so AdZero's content scripts must run on all sites to hide ad containers, reject cookie banners and apply user-created element-hiding rules. Host access is also needed to apply blocking rules to all sites and to contact the two optional APIs used for YouTube features (sponsor.ajay.app for SponsorBlock segments and returnyoutubedislikeapi.com for dislike counts) and to download the public EasyList/EasyPrivacy filter lists from easylist.to once a week. Page content is processed locally and never collected or transmitted.
```

### Remote code

```
No, I am not using remote code.
```
(All JavaScript is inside the package. The weekly EasyList/EasyPrivacy downloads are plain-text filter lists that are converted to declarativeNetRequest rules and CSS selectors — data only, never executed. API responses are data only.)

### Data usage

- What user data do you plan to collect? → leave **all boxes unchecked** (nothing is sent to the developer). See `PUBLISHING.md` for a note on this.
- Tick all three certifications:
  - I do not sell or transfer user data to third parties, outside of the approved use cases
  - I do not use or transfer user data for purposes that are unrelated to my item's single purpose
  - I do not use or transfer user data to determine creditworthiness or for lending purposes

### Privacy policy URL

```
https://<your-domain-or-github-pages>/privacy-policy.html
```
(Host `store/privacy-policy.html` publicly first — see `PUBLISHING.md`.)

---

## Edge Add-ons extras

- **Search terms** (max 7, each ≤ 30 characters, 21 words total):
  `ad blocker`, `adblock for youtube`, `youtube ad blocker`, `cookie popup blocker`, `sponsorblock`, `return youtube dislike`, `tracker blocker`
- **Notes for certification:**
```
AdZero is a Manifest V3 ad blocker. No account or login is needed to test. Open any news site to see ad blocking (counter in the popup), open a YouTube video to see ad removal and the dislike count, and enable "Sponsor skipping" in the popup to test SponsorBlock segment skipping. All code is bundled; no data is collected.
```
