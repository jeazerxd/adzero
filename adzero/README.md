# AdZero 1.1

Reklamsız, hızlı ve temiz internet. Chrome ve Edge (Manifest V3) için.

## Kurulum (Chrome / Edge)

1. Adres çubuğuna `chrome://extensions` yaz (Edge'de `edge://extensions`).
2. Sağ üstten **Geliştirici modu**nu aç.
3. **Paketlenmemiş öğe yükle**ye bas ve bu klasörü (`manifest.json` olan klasör) seç.
4. Yapboz simgesinden AdZero'yu araç çubuğuna sabitle.

Güncellemeden sonra: `chrome://extensions` → AdZero kartındaki **↻** → test ettiğin sayfayı yenile.

## Özellikler

| Özellik | Varsayılan | Nerede |
|---|---|---|
| Reklam engelleme (44 reklam sunucusu + reklam kutuları) | Açık | `rules/ads.json`, `content/cosmetic.js` |
| Engellenen reklamın bıraktığı boş kutuyu kapatma | Açık | `content/cosmetic.js` |
| Takipçi engelleme (29 analiz/izleme servisi) | Açık | `rules/trackers.json` |
| YouTube reklamları | Hep açık | `content/youtube-main.js`, `content/youtube-ui.js` |
| Sponsor atlama (SponsorBlock), "Geri al" düğmesiyle | **Kapalı** | `content/youtube-ui.js` |
| Dislike sayısı (Return YouTube Dislike) | Açık | `content/youtube-ui.js` |
| YouTube odak modu: Shorts, yorumlar, video sonu, ana sayfa | Kapalı | `content/youtube-ui.js` |
| Sayaçlar: bugün, bu sayfa, toplam, kazanılan süre | | `background.js`, `popup/` |
| Aylık rapor ve paylaşma | | `report/` |
| Tema: koyu / açık / sistem, 4 vurgu rengi | Koyu, kırmızı | `shared/theme.css` |
| Kahve ısmarla | | `shared/common.js` içindeki `DONATE_URL` |
| 14 dil, tarayıcı diline göre otomatik (Ayarlar → Görünüm → Dil) | Otomatik | `shared/i18n.js`, `shared/locales.js` |

## Sayım nasıl yapılıyor?

Ağ engellemeleri (reklam ve takipçi istekleri) tarayıcının kendi engelleme kaydından okunur, bu yüzden ikondaki rozetle menüdeki sayı tutar. Paketlenmemiş yüklemede kayıt anında gelir. Mağaza sürümünde dakikada bir ve menü açıldığında güncellenir. Gizlenen reklam kutuları, YouTube reklamları ve sponsorlar ayrıca sayılır.

## Diller

Desteklenen diller: English, Türkçe, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文.

Metinler `../tools/locales/*.json` içinde. Değiştirdikten ya da yeni dil ekledikten sonra:

```
node tools/build-locales.mjs
```

Yeni dil eklerken `shared/i18n.js` içindeki `AZ_LANGS` listesine de dilin adını ekle.

## Engelleme listesini değiştirmek

Listeler `../tools/build-rules.mjs` içinde. Değiştirdikten sonra proje klasöründe şunu çalıştır:

```
node tools/build-rules.mjs
```

## Mağazaya yüklerken

- Zip'e `_metadata` klasörünü koyma. Chrome/Edge bunu kendisi oluşturur, mağaza reddeder.
- Sponsor verisi (SponsorBlock) ticari kullanıma kapalı (CC BY-NC-SA). Sponsor atlama ücretli özellik yapılamaz.
- `DONATE_URL` boşsa "Kahve ısmarla" düğmesi "yakında" notu gösterir.

## Bilinen sınırlar

- YouTube reklam sistemini sık değiştiriyor; zamanla seçicilerin güncellenmesi gerekebilir.
- Sayfanın kendi `fetch` ile yaptığı engellenen istekler sayaca girmez (sadece script, görsel ve stil dosyaları sayılır).
- Kazanılan süre tahminidir: YouTube reklamı başına 15 sn + atlanan sponsor süresi.
