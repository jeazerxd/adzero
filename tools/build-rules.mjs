// AdZero engelleme listelerini üretir:
//   adzero/rules/ads.json, adzero/rules/trackers.json  (ağ engelleme kuralları)
//   adzero/content/blocklist.js                        (sayaç ve boş kutu kapatma için)
// Çalıştır:  node tools/build-rules.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'adzero');

// "alan.adi" ya da "alan.adi/yol" (yol ile başlayan adresler)
const LISTS = {
  ads: [
    'doubleclick.net', 'googlesyndication.com', 'googleadservices.com', 'adservice.google.com',
    'amazon-adsystem.com', 'adnxs.com', 'criteo.com', 'criteo.net', 'taboola.com', 'outbrain.com',
    'pubmatic.com', 'rubiconproject.com', 'openx.net', 'adsrvr.org', 'casalemedia.com',
    'smartadserver.com', 'advertising.com', 'moatads.com', 'media.net', 'adform.net', 'yieldmo.com',
    '33across.com', 'sharethrough.com', 'teads.tv', 'popads.net', 'propellerads.com', 'adsterra.com',
    'exoclick.com', 'zedo.com', 'revcontent.com', 'mgid.com', 'adcolony.com', 'unityads.unity3d.com',
    'ads.yahoo.com', 'bidswitch.net', '3lift.com', 'lijit.com', 'indexww.com', 'contextweb.com',
    'onetag-sys.com', 'an.yandex.ru', 'admatic.com.tr', 'medyanet.net', 'adhigh.net',
  ],
  trackers: [
    'google-analytics.com', 'scorecardresearch.com', 'quantserve.com', 'hotjar.com', 'clarity.ms',
    'mouseflow.com', 'crazyegg.com', 'fullstory.com', 'mc.yandex.ru', 'bat.bing.com',
    'analytics.tiktok.com', 'px.ads.linkedin.com', 'ads-twitter.com', 'analytics.twitter.com',
    'facebook.com/tr', 'connect.facebook.net/signals', 'tr.snapchat.com', 'ct.pinterest.com',
    'adsymptotic.com', 'chartbeat.net', 'mixpanel.com/track', 'krxd.net', 'bluekai.com',
    'demdex.net', 'omtrdc.net', 'everesttech.net', 'rlcdn.com', 'agkn.com', 'exelator.com',
  ],
};

const toFilter = (e) => (e.includes('/') ? `||${e}` : `||${e}^`);
for (const [name, list] of Object.entries(LISTS)) {
  const rules = list.map((e, i) => ({ id: i + 1, priority: 1, action: { type: 'block' }, condition: { urlFilter: toFilter(e) } }));
  fs.writeFileSync(path.join(root, 'rules', `${name}.json`), JSON.stringify(rules, null, 1));
}
fs.writeFileSync(path.join(root, 'content', 'blocklist.js'),
  `// Otomatik üretildi: tools/build-rules.mjs. Elle değiştirme.\nvar ADZERO_BLOCKLIST = ${JSON.stringify(LISTS)};\n`);
console.log(`ads: ${LISTS.ads.length}, trackers: ${LISTS.trackers.length}`);
