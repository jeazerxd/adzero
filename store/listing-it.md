# AdZero — Scheda dello store (Italiano)

Copia ogni blocco nel campo corrispondente della Dashboard sviluppatore del Chrome Web Store / di Microsoft Partner Center.

---

## Titolo (nome nello store)

```
AdZero – Blocco pubblicità per YouTube e Web
```

> Il titolo dello store viene dal campo `name` del manifest (`__MSG_ext_name__` → `_locales/it/messages.json`), scritto con l'espressione che le persone cercano davvero. Nella barra degli strumenti compare il nome breve `AdZero` (`short_name`). Per modificarlo: `tools/locales/it.json` → `ext_name`, poi `node tools/build-locales.mjs`.

## Descrizione breve (massimo 132 caratteri)

```
Blocco pubblicità gratuito per YouTube e tutti i siti. Blocca annunci, tracker e banner dei cookie e salta gli sponsor.
```

(119 caratteri. Uguale a `ext_desc` del manifest, che lo store usa.)

## Categoria

- **Chrome Web Store:** Privacy & Security
- **Edge Add-ons:** Productivity

## Immagini (caricale in quest'ordine)

| # | File | Perché in quest'ordine |
|---|---|---|
| 1 | `images/screenshot-1-youtube-it.png` | La ricerca principale: YouTube senza pubblicità. La prima immagine è quella che riceve più attenzione. |
| 2 | `images/screenshot-2-popup-it.png` | Blocco di pubblicità e tracker su tutti i siti, contatori in tempo reale |
| 3 | `images/screenshot-3-cookies-it.png` | Rifiuto dei banner dei cookie (manca alla maggior parte dei concorrenti) |
| 4 | `images/screenshot-4-report-it.png` | Report mensile |
| 5 | `images/screenshot-5-options-it.png` | Temi, 14 lingue, modalità focus |
| Riquadro promozionale piccolo | `images/promo-small-440x280-it.png` | Scheda mostrata negli elenchi dello store |
| Banner grande | `images/promo-marquee-1400x560-it.png` | Usato se l'estensione viene messa in evidenza |

Per rigenerare le immagini: `node tools/store-assets.mjs --lang it`

---

## Descrizione dettagliata

```
AdZero è un blocco pubblicità per YouTube gratuito e leggero, che funziona anche su tutti i siti web. Blocca gli annunci, i tracker che ti seguono da un sito all'altro e i banner per il consenso ai cookie; su YouTube nasconde gli annunci video, salta i segmenti sponsorizzati e riporta il conteggio dei "Non mi piace" nascosto. Nessun account, nessuna raccolta di dati, nessun pop-up "Passa a Premium".

▶️ BLOCCO PUBBLICITÀ PER YOUTUBE
• Gli annunci video vengono silenziati, nascosti e saltati automaticamente
• Le schede pubblicitarie nella home, nella ricerca e nei consigliati vengono rimosse, senza lasciare spazi vuoti
• Nasconde l'avviso "Gli ad blocker non sono consentiti su YouTube"
• Salta sponsor: salta i segmenti sponsorizzati, l'autopromozione e i promemoria "non dimenticare di iscriverti" all'interno dei video, con un pulsante "Annulla". Usa i dati della community SponsorBlock. Disattivato per impostazione predefinita
• Conteggio dei "Non mi piace": mostra il numero di "Non mi piace" che YouTube nasconde (stima di Return YouTube Dislike)
• Modalità focus: nascondi gli Shorts, i commenti, i suggerimenti a fine video o l'intero feed della home, solo ciò che scegli tu

🛡️ BLOCCO DI PUBBLICITÀ E TRACKER SU TUTTI I SITI
• Usa le liste di filtri EasyList ed EasyPrivacy, scelte da milioni di persone, più le regole di AdZero
• Le liste di filtri si aggiornano da sole ogni settimana, senza aspettare un aggiornamento dell'estensione
• Nasconde i riquadri pubblicitari e chiude gli spazi vuoti che lasciano
• Ferma gli script di tracciamento come Google Analytics, Facebook Pixel e Yandex Metrica
• Si basa sul motore di blocco nativo e veloce del browser (Manifest V3): le pagine si caricano prima e consumano meno dati

🍪 BLOCCO DEI BANNER DEI COOKIE
• Fa clic automaticamente su "Rifiuta" in oltre 40 strumenti di consenso, tra cui OneTrust, Cookiebot, Didomi e Usercentrics
• I banner che offrono solo "Accetta" vengono nascosti senza accettare nulla. AdZero non dà mai il consenso al posto tuo

🎯 IL CONTROLLO È TUO
• "Nascondi un elemento": fai clic su qualsiasi cosa fastidiosa in una pagina e sparirà per sempre
• Metti in pausa AdZero su un sito per 1 ora o sempre; se un sito non si vede bene, sistemalo con un clic su "Il sito non va?"
• Contatori in tempo reale: bloccati oggi, in questa pagina e in totale, più il tempo che non hai passato a guardare pubblicità
• Report mensile da condividere
• Tema scuro, chiaro o di sistema, con quattro colori di accento
• Esporta/importa le impostazioni o sincronizzale con il tuo account Chrome
• 14 lingue: Italiano, English, Türkçe, Español, Português, Français, Deutsch, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 PRIMA DI TUTTO LA PRIVACY
• AdZero non raccoglie alcun dato personale: niente account, niente analytics, niente telemetria
• Impostazioni e contatori restano nel tuo browser, sul tuo dispositivo
• Non accettiamo mai denaro dalle aziende pubblicitarie per mostrare "annunci accettabili"
• Per i segmenti sponsorizzati a SponsorBlock viene inviato solo un prefisso hash di 4 caratteri, mai l'ID del video

❓ DOMANDE FREQUENTI
Come si bloccano le pubblicità di YouTube?
Installa AdZero, tutto qui. Gli annunci video su YouTube vengono nascosti e saltati automaticamente.

Perché alcuni video fanno ancora aspettare qualche secondo?
Ora YouTube impone la durata degli annunci dai propri server e può trattenere un video per un po' quando un annuncio viene saltato. Nel frattempo AdZero mostra una schermata "Annuncio nascosto" invece di riprodurre l'annuncio e il suo audio. I video senza annunci si aprono alla velocità normale.

Funziona su Edge, Brave o Opera?
Sì, funziona su Chrome e sugli altri browser basati su Chromium.

È gratuito?
Sì, del tutto. Se ti piace, puoi offrire un caffè allo sviluppatore dal menu ☕

Cosa faccio se un sito smette di funzionare?
Fai clic su "Il sito non va?" nel menu: AdZero si mette in pausa su quel sito per un'ora e ricarica la pagina.

ℹ️ BUONO A SAPERSI
• YouTube cambia spesso il suo sistema pubblicitario; se un annuncio passa, di solito un aggiornamento risolve presto
• I conteggi dei "Non mi piace" sono stime del progetto Return YouTube Dislike
• Il "tempo risparmiato" è una stima (circa 15 secondi per annuncio di YouTube più il tempo degli sponsor saltati)
• Dati degli sponsor © contributori di SponsorBlock, CC BY-NC-SA 4.0. Liste di filtri degli autori di EasyList (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube è un marchio di Google LLC. AdZero non è affiliato a YouTube o Google, né da essi approvato.
```

---

## Scheda Privacy e giustificazioni delle autorizzazioni

Il team di revisione legge questi campi in inglese. Usa così com'è la sezione **Privacy tab** di `listing-en.md`.

---

## Campi aggiuntivi di Edge Add-ons

- **Termini di ricerca** (massimo 7, ciascuno ≤ 30 caratteri, 21 parole in totale):
  `blocco pubblicità`, `blocco pubblicità youtube`, `adblock`, `bloccare pubblicità youtube`, `youtube senza pubblicità`, `blocco banner cookie`, `sponsorblock`
