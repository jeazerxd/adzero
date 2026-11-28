# AdZero — Mağaza sayfası (Türkçe)

Her bloğu Chrome Web Store Geliştirici Paneli / Microsoft Partner Center'daki ilgili alana kopyala. Mağazada Türkçe sayfa "ek dil" olarak eklenir; varsayılan dil İngilizcedir (`listing-en.md`).

---

## Ad

```
AdZero
```

> Mağaza adı `manifest.json` içindeki `name` alanından gelir. Aramada daha kolay bulunmak istersen paketlemeden önce orada `AdZero – Ad Blocker for YouTube & the Web` gibi bir ad kullanabilirsin (en fazla 75 karakter).

## Kısa açıklama (özet, en fazla 132 karakter)

```
Reklam ve takipçileri engeller, YouTube reklamlarını kaldırır, sponsorları atlar, çerez uyarılarını reddeder. Veri toplamaz.
```

(124 karakter.)

> ⚠️ **Önemli:** Chrome Web Store kısa açıklamayı manifest'teki `description` alanından (`_locales/tr/messages.json` → `ext_desc`) alır ve 132 karakteri geçmesine izin vermez. Şu anki Türkçe metin **148 karakter**, Hintçe (`hi`) metin **134 karakter**. Yüklemeden önce `tools/locales/tr.json` ve `tools/locales/hi.json` içindeki `ext_desc` kısaltılıp `node tools/build-locales.mjs` çalıştırılmalı. Türkçe için yukarıdaki metin kullanılabilir.

## Kategori

- **Chrome Web Store:** Make Chrome Yours → **Privacy & Security** (Gizlilik ve Güvenlik)
- **Edge Eklentileri:** **Productivity** (Verimlilik)

---

## Ayrıntılı açıklama

```
AdZero ile internet daha temiz, daha hızlı ve daha sakin. Reklamları ve seni siteden siteye izleyen takipçileri engeller, YouTube reklamlarını kaldırır ve YouTube'u daha keyifli yapan birkaç küçük özellik ekler — hesap yok, analiz yok, "Premium'a geç" pencereleri yok.

🛡️ REKLAM VE TAKİPÇİLER
• Bilinen EasyList ve EasyPrivacy filtre listeleri ve AdZero'nun kendi kurallarıyla reklam ve takip isteklerini engeller
• Reklam kutularını gizler, arkalarında kalan boşlukları kapatır
• Google Analytics, Facebook Pixel, Yandex Metrica gibi analiz ve reklam takip scriptlerini durdurur (kapatılabilir)
• Tarayıcının yerleşik, hızlı engelleme motorunu kullanır (Manifest V3); sayfalar daha hızlı açılır, daha az veri harcanır

▶️ YOUTUBE
• YouTube'daki video reklamlarını ve reklam bantlarını kaldırır
• Sponsor atlama: videoların içindeki sponsor kısımlarını, kendi ürün tanıtımlarını ve "abone olmayı unutmayın" hatırlatmalarını otomatik atlar — "Geri al" düğmesiyle. SponsorBlock topluluk verilerini kullanır. Varsayılan olarak kapalı, tek tıkla açılır
• Dislike sayısı: YouTube'un gizlediği tahmini beğenmeme sayısını Return YouTube Dislike'tan alıp gösterir
• Odak modu: Shorts'u, yorumları, video sonu önerilerini ya da tüm ana sayfa akışını gizle — sadece seçtiklerini

🍪 ÇEREZ UYARILARI
• Desteklenen çerez onay pencerelerinde "Reddet"e otomatik basar ya da pencereyi gizler, doğrudan sayfaya geçersin

🎯 KONTROL SENDE
• "Bu öğeyi gizle": sayfada seni rahatsız eden herhangi bir şeyi göster, kalıcı olarak kaybolsun
• AdZero'yu bir sitede tek tıkla durdur — kalıcı olarak ya da belirli bir süre için
• Menüde canlı sayaçlar: bugün, bu sayfada, toplamda engellenenler ve reklam izlemeden kazandığın süre
• Paylaşılabilir özetli aylık rapor
• Koyu, açık ya da sistem teması ve dört vurgu rengi
• 14 dil: English, Türkçe, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 ÖNCE GİZLİLİK
• AdZero hiçbir kişisel veri toplamaz. Hesap yok, analiz yok, telemetri yok
• Ayarların ve sayaçların sadece tarayıcında, kendi cihazında tutulur
• Reklam şirketlerinden para alıp "izin verilen reklam" göstermeyiz
• Sponsor kısımlarını almak için SponsorBlock'a video kimliği değil, sadece 4 karakterlik bir özet ön eki gönderilir

ℹ️ BİLMENDE FAYDA VAR
• YouTube reklam sistemini sık değiştirir. Bir reklam arada kaçarsa genelde kısa sürede bir güncelleme düzeltir
• Dislike sayıları Return YouTube Dislike projesinin tahminleridir
• "Kazanılan süre" tahminidir (YouTube reklamı başına yaklaşık 15 saniye + atlanan sponsor süresi)
• Sponsor verileri © SponsorBlock katkıcıları, CC BY-NC-SA 4.0 lisanslı. Filtre listeleri EasyList yazarlarına aittir (easylist.to)

AdZero ücretsizdir. Beğendiysen menüden geliştiriciye bir kahve ısmarlayabilirsin ☕
```

---

## Gizlilik sekmesi

> Chrome Web Store'un Gizlilik sekmesi (tek amaç, izin gerekçeleri) **İngilizce** doldurulmalı; inceleme ekibi İngilizce okur. Metinler `listing-en.md` içinde. Aşağıdaki Türkçe karşılıklar sadece ne yazdığını anlaman için.

### Tek amaç (Single purpose)

AdZero'nun tek bir amacı var: web sayfalarındaki istenmeyen içeriği — reklamları, takipçileri ve benzeri kalabalığı — kaldırıp sayfaları daha temiz, hızlı ve gizli hale getirmek. YouTube özellikleri (reklam kaldırma, video içi sponsorları atlama, gizlenen dislike sayısını gösterme, dikkat dağıtan bölümleri gizleme) ve çerez uyarılarını otomatik reddetme de bu aynı amaca, ziyaret edilen sayfaları temizlemeye hizmet eder.

### İzin gerekçeleri

| İzin | Gerekçe (özet) |
|---|---|
| `declarativeNetRequest` | Reklam ve takip sunucularına giden istekleri tarayıcının yerleşik motoruyla, paketle gelen kural setleriyle (EasyList, EasyPrivacy, AdZero kuralları) engellemek; kullanıcının seçtiği sitelerde durdurmak için dinamik kurallar. Eklentinin ana işi. |
| `declarativeNetRequestFeedback` | Sadece AdZero'nun kendi kurallarından hangilerinin eşleştiğini okuyup menüde ve rozette kaç reklam/takipçi engellendiğini göstermek. Sadece sayılar, yerelde tutulur. |
| `storage` | Ayarlar, durdurulan siteler, öğe seçiciyle gizlenen öğeler ve sayaçlar. Hepsi cihazda kalır. |
| `scripting` | YouTube reklam kaldırma scriptini (paketin içinden) sadece gerektiğinde sayfaya kaydetmek ve kullanıcı başlatınca "Bu öğeyi gizle" seçicisini açık sekmeye eklemek. Uzaktan kod yok. |
| `alarms` | Sayaçları dakikada bir güncellemek ve süreli durdurma bitince korumayı geri açmak. |
| Site izni (`<all_urls>`) | Reklam, takipçi ve çerez uyarıları neredeyse her sitede var; reklam kutularını gizlemek, çerez uyarılarını reddetmek ve kullanıcının gizleme kurallarını uygulamak için her sitede çalışmak gerekir. Ayrıca iki isteğe bağlı API'ye (sponsor.ajay.app, returnyoutubedislikeapi.com) bağlanmak için. Sayfa içeriği toplanmaz, gönderilmez. |

### Uzaktan kod

"No, I am not using remote code." (Tüm JavaScript paketin içinde; filtre listeleri ve API cevapları sadece veri.)

### Veri kullanımı

Hiçbir kutuyu işaretleme (geliştiriciye veri gitmiyor). Üç taahhüdün üçünü de işaretle. Ayrıntı `PUBLISHING.md` içinde.

---

## Edge Eklentileri için ekler

- **Arama terimleri** (en fazla 7):
  `reklam engelleyici`, `youtube reklam engelleme`, `sponsorblock`, `takipçi engelleme`, `çerez uyarısı`, `dislike`, `gizlilik`
- **Sertifikasyon notu:** İngilizce metni `listing-en.md` içinden kullan.
