# AdZero — Mağaza sayfası (Türkçe)

Her bloğu Chrome Web Store Geliştirici Panosu / Microsoft Partner Center'daki ilgili alana kopyala.

---

## Başlık (mağazada görünen ad)

```
AdZero – YouTube ve Web için Reklam Engelleyici
```

> Mağaza başlığı manifest'teki `name` alanından gelir (`__MSG_ext_name__` → `_locales/tr/messages.json`). Her dil için ayrı, o dilde en çok aranan ifadeyle yazıldı (ör. Almanca "Werbeblocker", İspanyolca "bloqueador de anuncios"). Araç çubuğunda kısa ad `AdZero` görünür (`short_name`). Değiştirmek için `tools/locales/<dil>.json` → `ext_name`, sonra `node tools/build-locales.mjs`.

## Kısa açıklama (en fazla 132 karakter)

```
YouTube ve tüm siteler için ücretsiz reklam engelleyici. Reklam, takipçi ve çerez pencerelerini engeller, sponsorları atlar.
```

(124 karakter. Manifest'teki `ext_desc` ile aynı; mağaza bunu oradan alır.)

## Kategori

- **Chrome Web Store:** Gizlilik ve Güvenlik (Privacy & Security)
- **Edge Eklentileri:** Verimlilik (Productivity)

## Görseller (bu sırayla yükle)

| Sıra | Dosya | Neden bu sırada |
|---|---|---|
| 1 | `images/screenshot-1-youtube-tr.png` | En çok aranan özellik: YouTube reklamsız. Mağazada ilk görsel en çok tıklanan. |
| 2 | `images/screenshot-2-popup-tr.png` | Her sitede reklam/takipçi engelleme ve sayaçlar |
| 3 | `images/screenshot-3-cookies-tr.png` | Çerez pencerelerini reddetme (rakiplerin çoğunda yok) |
| 4 | `images/screenshot-4-report-tr.png` | Aylık rapor |
| 5 | `images/screenshot-5-options-tr.png` | Tema, 14 dil, odak modu |
| Küçük tanıtım | `images/promo-small-440x280-tr.png` | Mağaza listelerinde görünen kart |
| Büyük tanıtım | `images/promo-marquee-1400x560-tr.png` | Öne çıkarılırsa kullanılır |

Görselleri yeniden üretmek için: `node tools/store-assets.mjs --lang tr`

---

## Ayrıntılı açıklama

```
AdZero, YouTube ve tüm siteler için ücretsiz, hafif bir reklam engelleyicidir. Reklamları, seni siteden siteye izleyen takipçileri ve çerez izin pencerelerini engeller; YouTube'da video reklamlarını gizler, sponsor kısımlarını atlar ve gizlenen dislike sayısını geri getirir. Hesap yok, veri toplama yok, "Premium'a geç" pencereleri yok.

▶️ YOUTUBE REKLAM ENGELLEYİCİ
• Video reklamları kendiliğinden sessize alınır, gizlenir ve atlanır
• Ana sayfa, arama ve yan önerilerdeki reklam kartları kaldırılır; yerinde boş kutu kalmaz
• "Reklam engelleyiciler yasak" uyarısı gizlenir
• Sponsor atlama: YouTuber'ın video içine koyduğu sponsor kısımlarını, kendi tanıtımını ve "abone olmayı unutmayın" hatırlatmalarını atlar, "Geri al" düğmesiyle. SponsorBlock topluluk verisini kullanır, varsayılan olarak kapalıdır
• Dislike sayısı: YouTube'un gizlediği beğenmeme sayısını gösterir (Return YouTube Dislike tahmini)
• Odak modu: Shorts'u, yorumları, video sonu önerilerini ya da ana sayfa akışını gizle; sadece seçtiklerin

🛡️ HER SİTEDE REKLAM VE TAKİPÇİ ENGELLEME
• Milyonlarca kişinin kullandığı EasyList ve EasyPrivacy listeleri ve AdZero'nun kendi kuralları (Türkiye'de yaygın reklam ağları dahil)
• Listeler haftada bir kendiliğinden güncellenir, eklenti güncellemesini beklemez
• Reklam kutularını gizler, bıraktıkları boşlukları kapatır
• Google Analytics, Facebook Pixel, Yandex Metrica gibi takip scriptlerini durdurur
• Tarayıcının yerleşik, hızlı engelleme motorunu (Manifest V3) kullanır; sayfalar daha hızlı açılır, daha az internet harcar

🍪 ÇEREZ PENCERESİ ENGELLEYİCİ
• OneTrust, Cookiebot, Didomi, Usercentrics gibi 40'tan fazla çerez izin sisteminde "Reddet"e kendiliğinden basar
• Sadece "Kabul Et" sunan pencereleri hiçbir şeyi kabul etmeden gizler. AdZero senin adına asla izin vermez

🎯 KONTROL SENDE
• "Öğe gizle": sayfada seni rahatsız eden herhangi bir şeye tıkla, kalıcı olarak kaybolsun
• Bir sitede 1 saat ya da her zaman durdur; bir site bozuk görünürse "Site bozuk mu?" ile tek tıkla çöz
• Menüde canlı sayaçlar: bugün, bu sayfada ve toplam engellenen, reklam izlemekten kurtulduğun süre
• Paylaşılabilir aylık rapor
• Koyu, açık ya da sistem teması; dört vurgu rengi
• Ayarları dışa/içe aktar ya da Chrome hesabınla senkronla
• 14 dilde: Türkçe, English, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 ÖNCE GİZLİLİK
• AdZero hiçbir kişisel veri toplamaz: hesap yok, analiz yok, telemetri yok
• Ayarların ve sayaçların sadece senin tarayıcında, senin cihazında tutulur
• Reklam şirketlerinden para alıp "kabul edilebilir reklam" göstermeyiz
• Sponsor verisi için SponsorBlock'a videonun kimliği değil, sadece 4 karakterlik bir özet öneki gönderilir

❓ SIK SORULANLAR
YouTube reklamlarını nasıl engellerim?
AdZero'yu kur, başka bir şey yapmana gerek yok. YouTube'da video reklamları kendiliğinden gizlenir ve atlanır.

Bazı videolar neden yine birkaç saniye bekliyor?
YouTube artık reklam süresini kendi sunucusunda zorunlu tutuyor: reklam atlanınca videoyu bir süre bekletebiliyor. Bu sırada AdZero reklamı gösterip sesini çaldırmak yerine "Reklam gizlendi" perdesi gösterir. Reklamı olmayan videolar normal hızda açılır.

Edge'de çalışır mı?
Evet. Chrome, Edge, Brave, Opera gibi Chromium tabanlı tarayıcılarda çalışır.

Ücretsiz mi?
Evet, tamamen ücretsiz. Beğenirsen menüden geliştiriciye kahve ısmarlayabilirsin ☕

Bir site bozulursa ne yapmalıyım?
Menüde "Site bozuk mu?"ya bas: AdZero o sitede 1 saat durur ve sayfa yenilenir.

ℹ️ BİLMENDE FAYDA VAR
• YouTube reklam sistemini sık değiştirir; bir reklam geçerse genellikle kısa sürede bir güncelleme düzeltir
• Dislike sayıları Return YouTube Dislike projesinin tahminleridir
• "Kazanılan süre" tahminidir (YouTube reklamı başına yaklaşık 15 saniye + atlanan sponsor süresi)
• Sponsor verisi © SponsorBlock katkıcıları, CC BY-NC-SA 4.0. Filtre listeleri EasyList yazarlarına aittir (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube, Google LLC'nin ticari markasıdır. AdZero, YouTube ya da Google ile bağlantılı değildir ve onlar tarafından onaylanmamıştır.
```

---

## Gizlilik sekmesi ve izin gerekçeleri

İnceleme ekibi bu alanları İngilizce okur. `listing-en.md` içindeki **Privacy tab** bölümünü olduğu gibi kullan.

---

## Edge Eklentileri ek alanlar

- **Arama terimleri** (en fazla 7, her biri ≤ 30 karakter, toplam 21 kelime):
  `reklam engelleyici`, `youtube reklam engelleyici`, `adblock`, `çerez engelleyici`, `sponsor atlama`, `dislike gösterme`, `takipçi engelleme`
