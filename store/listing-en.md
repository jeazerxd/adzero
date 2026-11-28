# AdZero — Store listing (English)

Copy each block into the matching field of the Chrome Web Store Developer Dashboard / Microsoft Partner Center.

---

## Name

```
AdZero
```

> The store shows the `name` from `manifest.json`. If you want a more searchable title, change it there to e.g. `AdZero – Ad Blocker for YouTube & the Web` (max 75 characters) before packaging.

## Short description (summary, max 132 characters)

```
Blocks ads and trackers, removes YouTube ads, skips sponsors and rejects cookie banners. Free, light and collects no data.
```

(122 characters.) The Chrome Web Store takes this from the manifest `description` (`ext_desc` in `_locales`), which is currently: *"Ad-free, fast and clean web. Blocks ads and trackers, removes YouTube ads, skips sponsors and shows dislikes."* (108 characters) — either text works.

## Category

- **Chrome Web Store:** Make Chrome Yours → **Privacy & Security**
- **Edge Add-ons:** **Productivity**

## Language

English (default). Add the Turkish listing from `listing-tr.md` as a second language.

---

## Detailed description

```
AdZero gives you a cleaner, faster and calmer web. It blocks ads and the trackers that follow you from site to site, removes YouTube ads and adds a few small things that make YouTube nicer — all without accounts, analytics or "Go Premium" pop-ups.

🛡️ ADS & TRACKERS
• Blocks ad and tracking requests using the well-known EasyList and EasyPrivacy filter lists plus AdZero's own rules
• Hides ad boxes and closes the empty gaps they leave behind
• Stops analytics and ad-tracking scripts such as Google Analytics, Facebook Pixel and Yandex Metrica (can be turned off)
• Uses the browser's built-in, fast blocking engine (Manifest V3), so pages load quicker and use less data

▶️ YOUTUBE
• Removes video ads and ad banners on YouTube
• Sponsor skipping: automatically skips sponsor segments, self-promotion and "don't forget to subscribe" reminders inside videos — with an "Undo" button. Uses community data from SponsorBlock. Off by default; turn it on with one click
• Dislike count: shows the estimated dislike count YouTube hides, from Return YouTube Dislike
• Focus mode: hide Shorts, comments, end-screen suggestions or the whole home feed — only what you choose

🍪 COOKIE BANNERS
• Automatically clicks "Reject" on supported cookie consent banners, or hides them, so you can get straight to the page

🎯 YOUR CONTROL
• "Hide this element": point at anything annoying on a page and make it disappear for good
• Pause AdZero on a site with one click — permanently or for a set time
• Live counters in the menu: blocked today, on this page, in total and the time you didn't spend watching ads
• Monthly report with a shareable summary
• Dark, light or system theme with four accent colors
• Available in 14 languages: English, Türkçe, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 PRIVACY FIRST
• AdZero collects no personal data. No accounts, no analytics, no telemetry
• Your settings and counters are stored only in your browser, on your device
• We never take money from ad companies to show "acceptable ads"
• To fetch sponsor segments, only a 4-character hash prefix is sent to SponsorBlock — not the video ID itself

ℹ️ GOOD TO KNOW
• YouTube changes its ad system often. If an ad gets through, an update usually fixes it soon
• Dislike counts are estimates provided by the Return YouTube Dislike project
• "Time saved" is an estimate (about 15 seconds per YouTube ad plus skipped sponsor time)
• Sponsor data © SponsorBlock contributors, licensed CC BY-NC-SA 4.0. Filter lists by the EasyList authors (easylist.to)

AdZero is free. If you like it, you can buy the developer a coffee from the menu ☕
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
Used to block requests to ad and tracking servers with the browser's built-in declarativeNetRequest engine, using static rule sets (EasyList, EasyPrivacy and AdZero's own rules) shipped inside the extension, plus dynamic rules to let the user pause blocking on chosen sites. This is the core function of the ad blocker.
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
Used to register AdZero's own bundled content script for YouTube ad removal in the page's main world (registerContentScripts) only when that feature is active, and to inject the bundled "hide this element" picker into the current tab when the user starts it. No remote code is ever injected.
```

**alarms**
```
Used for a once-per-minute timer that refreshes the block counters from the declarativeNetRequest match log, and to automatically resume protection when a user-set timed pause ends.
```

**Host permission (<all_urls>)**
```
Ads, trackers and cookie banners appear on almost every website, so AdZero's content scripts must run on all sites to hide ad containers, reject cookie banners and apply user-created element-hiding rules. Host access is also needed to apply blocking rules to all sites and to contact the two optional APIs used for YouTube features (sponsor.ajay.app for SponsorBlock segments and returnyoutubedislikeapi.com for dislike counts). Page content is processed locally and never collected or transmitted.
```

### Remote code

```
No, I am not using remote code.
```
(All JavaScript is inside the package. Filter lists and API responses are data only.)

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
  `ad blocker`, `youtube ad blocker`, `sponsorblock`, `tracker blocker`, `cookie banner`, `return youtube dislike`, `privacy`
- **Notes for certification:**
```
AdZero is a Manifest V3 ad blocker. No account or login is needed to test. Open any news site to see ad blocking (counter in the popup), open a YouTube video to see ad removal and the dislike count, and enable "Sponsor skipping" in the popup to test SponsorBlock segment skipping. All code is bundled; no data is collected.
```
