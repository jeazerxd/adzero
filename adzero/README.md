# AdZero 1.3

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
| EasyList + EasyPrivacy (≈13 bin ağ kuralı, ≈22 bin gizleme kuralı) | Açık | `rules/easylist.json`, `rules/easyprivacy.json`, `rules/cosmetic.json` |
| Listelerin haftalık kendiliğinden güncellenmesi (mağaza güncellemesi beklemeden) | Açık | `background.js`, `shared/abp.js` |
| Kendi ek listemiz (Türkiye'de yaygın reklam ağları dahil) | Açık | `rules/ads.json`, `rules/trackers.json` |
| Engellenen reklamın bıraktığı boş kutuyu kapatma | Açık | `content/cosmetic.js` |
| YouTube video reklamları (perdeyle gizlenir, sessize alınır, atlanır) | Hep açık | `content/youtube-ui.js` |
| YouTube ana sayfa/arama reklam kartları (veriden silinir, boşluk kalmaz) + "yasak" uyarısı | Hep açık | `content/youtube-main.js` |
| Çerez pencerelerini otomatik reddetme | Açık | `content/cookies.js` |
| "Bu öğeyi gizle" seçici | | `content/picker.js` |
| Süreli durdurma (1 saat / her zaman) ve "Site bozuk mu?" | | `popup/` |
| Sponsor atlama (SponsorBlock), "Geri al" düğmesiyle | Kapalı | `content/youtube-ui.js` |
| Dislike sayısı (Return YouTube Dislike) | Açık | `content/youtube-ui.js` |
| YouTube odak modu: Shorts, yorumlar, video sonu, ana sayfa | Kapalı | `content/youtube-ui.js` |
| Sayaçlar, aylık rapor, paylaşma | | `background.js`, `popup/`, `report/` |
| Tema, 14 dil (otomatik), hoş geldin sayfası | | `shared/`, `welcome/` |
| Ayar yedekleme (dışa/içe aktar) ve Chrome hesabıyla senkron | Senkron kapalı | `options/`, `background.js` |

## YouTube: neden oynatıcı verisine dokunmuyoruz?

Ölçümler (`node tools/yt-bench.mjs`, Kasım 2026):

- Oynatıcı verisindeki reklam alanlarını (`adPlacements`, `adSlots`, `playerAds`) silmek, YouTube'un videoyu **5-14 sn boş/siyah ekranda bekletmesine** yol açıyor. Sunucu ilk cevabında "şu kadar bekle" talimatı veriyor, oynatıcı da hiç istek göndermeden bekliyor. Bu ceza reklamı olmayan videolarda bile geliyordu.
- Bu yüzden video reklamları oynatıcıda yakalanıyor: ses kapatılıyor, 16x hızlanıp sona sarılıyor, "Atla"ya basılıyor. Bu sırada oynatıcının üstünde "Reklam gizlendi · YouTube bekletiyor · N sn" perdesi duruyor.
- Sonuç: reklamsız videolar eklentisiz kadar hızlı açılıyor (≈1,2 sn). Reklamlı videolarda medyan ≈5,7 sn (eklentisiz ≈16+ sn reklam). YouTube reklam süresini sunucu tarafında zorunlu tuttuğu için bu bekleme tamamen sıfırlanamıyor.
- Ana sayfa, arama ve yan önerilerdeki reklam kartları ise verinin içinden siliniyor. Bu ceza tetiklemiyor ve kartlar silindiği için ızgarada boş kutu kalmıyor.

## Gizli çalışma

Sayfa içi gizleme stilleri sayfaya `<style>` olarak eklenmez. `chrome.scripting.insertCSS` ile tarayıcı seviyesinde "kullanıcı stili" olarak eklenir, bu yüzden site DOM'da göremez. YouTube'da sarılan fonksiyonların `toString()` çıktısı orijinaliyle aynıdır. Sayfaya global değişken ya da `adzero` adlı iz bırakılmaz.

## Sayım nasıl yapılıyor?

Ağ engellemeleri tarayıcının kendi engelleme kaydından okunur, bu yüzden ikondaki rozetle menüdeki sayı tutar. Paketlenmemiş yüklemede kayıt anında gelir, mağaza sürümünde dakikada bir ve menü açıldığında güncellenir. İzin (istisna) kuralları sayılmaz. Gizlenen kutular, YouTube reklamları, sponsorlar ve çerez pencereleri ayrıca sayılır.

## Geliştirme komutları (proje klasöründe)

| Komut | Ne yapar |
|---|---|
| `node tools/build-lists.mjs --update` | EasyList/EasyPrivacy'yi indirip gömülü listeleri yeniden üretir |
| `node tools/build-rules.mjs` | Kendi ek listemizi (`ads`, `trackers`) üretir |
| `node tools/build-locales.mjs` | `tools/locales/*.json` çevirilerini derler |
| `node tools/package.mjs` | Mağaza için `dist/adzero-<sürüm>.zip` üretir (`_metadata` hariç) |
| `node tools/store-assets.mjs` | Mağaza ekran görüntülerini üretir (`--lang tr`) |
| `node tools/yt-bench.mjs` | YouTube'u eklentili/eklentisiz ölçer: video başlama süresi, reklam/takılma, boş kutular (ekran görüntülü) |

Mağazaya yükleme adımları: `../store/PUBLISHING.md`.

## Diller

English, Türkçe, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文. Yeni dil eklerken `shared/i18n.js` içindeki `AZ_LANGS` listesine de ekle.

## Lisanslar ve kaynaklar

- EasyList / EasyPrivacy: GPLv3 / CC BY-SA 3.0, https://easylist.to
- SponsorBlock verisi: CC BY-NC-SA 4.0, ticari (ücretli) kullanıma kapalı
- Return YouTube Dislike: https://returnyoutubedislike.com

## Bilinen sınırlar

- YouTube reklam ve uyarı sistemini sık değiştiriyor; zamanla güncelleme gerekebilir.
- Kazanılan süre tahminidir: YouTube reklamı başına 15 sn + atlanan sponsor süresi.
- `declarativeNetRequestFeedback` izni mağazada "tarama geçmişini okuma" uyarısı gösterir (sayım için gerekli).
