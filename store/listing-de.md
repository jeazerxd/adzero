# AdZero — Store-Eintrag (Deutsch)

Kopiere jeden Block in das passende Feld im Chrome Web Store Developer Dashboard / Microsoft Partner Center.

---

## Titel (Name im Store)

```
AdZero – Werbeblocker für YouTube & Web
```

> Der Store-Titel kommt aus dem Manifest-Feld `name` (`__MSG_ext_name__` → `_locales/de/messages.json`) und enthält den Begriff, nach dem wirklich gesucht wird. In der Symbolleiste steht der Kurzname `AdZero` (`short_name`). Ändern: `tools/locales/de.json` → `ext_name`, danach `node tools/build-locales.mjs`.

## Kurzbeschreibung (max. 132 Zeichen)

```
Kostenloser Werbeblocker für YouTube und alle Websites. Blockiert Werbung, Tracker und Cookie-Banner und überspringt Sponsoren.
```

(127 Zeichen. Identisch mit `ext_desc` im Manifest, das der Store übernimmt.)

## Kategorie

- **Chrome Web Store:** Privacy & Security
- **Edge Add-ons:** Productivity

## Bilder (in dieser Reihenfolge hochladen)

| # | Datei | Warum diese Reihenfolge |
|---|---|---|
| 1 | `images/screenshot-1-youtube-de.png` | Häufigste Suchabsicht: YouTube ohne Werbung. Das erste Bild bekommt die meiste Aufmerksamkeit. |
| 2 | `images/screenshot-2-popup-de.png` | Werbe- und Tracker-Blocker für alle Websites, Live-Zähler |
| 3 | `images/screenshot-3-cookies-de.png` | Cookie-Banner automatisch ablehnen (fehlt den meisten Konkurrenten) |
| 4 | `images/screenshot-4-report-de.png` | Monatsbericht |
| 5 | `images/screenshot-5-options-de.png` | Designs, 14 Sprachen, Fokusmodus |
| Kleine Werbekachel | `images/promo-small-440x280-de.png` | Karte in den Store-Listen |
| Marquee-Banner | `images/promo-marquee-1400x560-de.png` | Wird genutzt, wenn die Erweiterung hervorgehoben wird |

Bilder neu erzeugen: `node tools/store-assets.mjs --lang de`

---

## Ausführliche Beschreibung

```
AdZero ist ein kostenloser, schlanker Werbeblocker für YouTube und alle Websites. Er blockiert Werbung, Tracker, die dir von Website zu Website folgen, und Cookie-Banner; auf YouTube blendet er Videowerbung aus, überspringt Sponsorenabschnitte und zeigt die versteckte Anzahl der Dislikes wieder an. Kein Konto, keine Datensammlung, keine „Hol dir Premium“-Pop-ups.

▶️ WERBEBLOCKER FÜR YOUTUBE
• Videowerbung wird automatisch stummgeschaltet, ausgeblendet und übersprungen
• Werbekarten auf der Startseite, in der Suche und in den Empfehlungen werden entfernt – ohne leere Lücken
• Blendet den Hinweis „Werbeblocker sind auf YouTube nicht erlaubt“ aus
• Sponsoren überspringen: überspringt Sponsorenabschnitte, Eigenwerbung und „Vergiss nicht zu abonnieren“-Erinnerungen in Videos, mit „Rückgängig“-Button. Nutzt Community-Daten von SponsorBlock. Standardmäßig aus
• Dislike-Anzahl: zeigt die Zahl der „Mag ich nicht“-Bewertungen, die YouTube versteckt (Schätzung von Return YouTube Dislike)
• Fokusmodus: Shorts, Kommentare, Vorschläge am Videoende oder den ganzen Startseiten-Feed ausblenden – nur das, was du auswählst

🛡️ WERBUNG UND TRACKER AUF ALLEN WEBSITES BLOCKIEREN
• Nutzt die Filterlisten EasyList und EasyPrivacy, denen Millionen Menschen vertrauen, plus eigene AdZero-Regeln
• Die Filterlisten aktualisieren sich jede Woche selbst, ohne auf ein Update der Erweiterung zu warten
• Blendet Werbeflächen aus und schließt die Lücken, die sie hinterlassen
• Stoppt Tracking-Skripte wie Google Analytics, Facebook Pixel und Yandex Metrica
• Basiert auf der schnellen, eingebauten Blockier-Engine des Browsers (Manifest V3): Seiten laden schneller und verbrauchen weniger Daten

🍪 COOKIE-BANNER-BLOCKER
• Klickt bei über 40 Consent-Tools wie OneTrust, Cookiebot, Didomi und Usercentrics automatisch auf „Ablehnen“
• Banner, die nur „Akzeptieren“ anbieten, werden ausgeblendet, ohne etwas zu akzeptieren. AdZero stimmt niemals in deinem Namen zu

🎯 DU HAST DIE KONTROLLE
• „Element ausblenden“: Klick auf irgendetwas Störendes auf einer Seite, und es verschwindet dauerhaft
• AdZero auf einer Website für 1 Stunde oder immer pausieren; sieht eine Website kaputt aus, behebst du das mit einem Klick auf „Website kaputt?“
• Live-Zähler: heute, auf dieser Seite und insgesamt blockiert, dazu die Zeit, die du nicht mit Werbung verbracht hast
• Teilbarer Monatsbericht
• Dunkles, helles oder System-Design mit vier Akzentfarben
• Einstellungen exportieren/importieren oder mit deinem Chrome-Konto synchronisieren
• 14 Sprachen: Deutsch, English, Türkçe, Español, Português, Français, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 DATENSCHUTZ ZUERST
• AdZero sammelt keine personenbezogenen Daten: keine Konten, keine Analyse, keine Telemetrie
• Einstellungen und Zähler bleiben in deinem Browser, auf deinem Gerät
• Wir nehmen niemals Geld von Werbefirmen, um „akzeptable Werbung“ anzuzeigen
• Für Sponsorenabschnitte wird nur ein 4-stelliges Hash-Präfix an SponsorBlock gesendet – niemals die Video-ID

❓ HÄUFIGE FRAGEN
Wie blockiere ich YouTube-Werbung?
AdZero installieren – fertig. Videowerbung auf YouTube wird automatisch ausgeblendet und übersprungen.

Warum müssen manche Videos trotzdem ein paar Sekunden warten?
YouTube setzt die Werbedauer inzwischen auf den eigenen Servern durch und kann ein Video eine Weile zurückhalten, wenn eine Anzeige übersprungen wird. In dieser Zeit zeigt AdZero einen „Werbung ausgeblendet“-Bildschirm, statt die Anzeige samt Ton abzuspielen. Videos ohne Werbung starten in normaler Geschwindigkeit.

Funktioniert es in Edge, Brave oder Opera?
Ja – es funktioniert in Chrome und anderen Chromium-basierten Browsern.

Ist es kostenlos?
Ja, komplett. Wenn es dir gefällt, kannst du dem Entwickler über das Menü einen Kaffee spendieren ☕

Was tun, wenn eine Website nicht mehr richtig funktioniert?
Klick im Menü auf „Website kaputt?“: AdZero pausiert auf dieser Website für eine Stunde und lädt die Seite neu.

ℹ️ GUT ZU WISSEN
• YouTube ändert sein Werbesystem häufig; rutscht eine Anzeige durch, behebt das meist bald ein Update
• Die Dislike-Zahlen sind Schätzungen des Projekts Return YouTube Dislike
• Die „gesparte Zeit“ ist eine Schätzung (etwa 15 Sekunden pro YouTube-Anzeige plus übersprungene Sponsorenzeit)
• Sponsorendaten © SponsorBlock-Mitwirkende, CC BY-NC-SA 4.0. Filterlisten von den EasyList-Autoren (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube ist eine Marke von Google LLC. AdZero steht in keiner Verbindung zu YouTube oder Google und wird von ihnen nicht unterstützt.
```

---

## Datenschutz-Tab und Begründungen der Berechtigungen

Das Prüfteam liest diese Felder auf Englisch. Verwende den Abschnitt **Privacy tab** aus `listing-en.md` unverändert.

---

## Zusätzliche Felder für Edge Add-ons

- **Suchbegriffe** (max. 7, je ≤ 30 Zeichen, insgesamt 21 Wörter):
  `werbeblocker`, `werbeblocker youtube`, `adblocker`, `youtube werbung blockieren`, `youtube ohne werbung`, `cookie banner blocker`, `sponsorblock`
