# AdZero'yu mağazalarda yayınlama

Bu klasörde mağaza için gereken her şey var:

| Dosya | Ne işe yarar |
|---|---|
| `listing-en.md` | İngilizce mağaza metni, tek amaç ve izin gerekçeleri (inceleme ekibi bunu okur) |
| `listing-<dil>.md` | Diğer 13 dilin mağaza metni (tr, es, pt, fr, de, it, ru, ar, hi, id, ja, ko, zh) |
| `privacy-policy.html` | İki dilli gizlilik politikası (internette yayınlanmalı) |
| `images/` | Ekran görüntüleri, tanıtım kareleri, logolar |
| `../tools/package.mjs` | Mağazaya yüklenecek zip'i üretir |
| `../tools/store-assets.mjs` | `images/` içindeki görselleri yeniden üretir |
| `../tools/store-folders.mjs` | `yukleme/` klasörünü hazırlar: her dil için ayrı klasör (açıklama + görseller + NEREYE-NE.txt), zip ve ortak simgeler |

---

## 0. Yayından önce yapılacaklar (bir kez)

1. **İletişim e-postası:** `privacy-policy.html` içinde sarı kutuyla işaretli `[CONTACT EMAIL — fill in before publishing]` ve `[İLETİŞİM E-POSTASI — yayından önce doldur]` yerlerine (toplam 4 yer) gerçek bir e-posta adresi yaz. Mağazanın göreceği bu adresin çalışması gerekiyor.
2. **Gizlilik politikasını yayınla:** Mağazalar bir **web adresi (URL)** ister, dosya kabul etmez. En kolay yollar:
   - **GitHub Pages:** Ücretsiz. Bir depo aç, `privacy-policy.html` dosyasını yükle, *Settings → Pages* ile yayınla. Adres `https://<kullanıcı-adın>.github.io/<depo>/privacy-policy.html` olur.
   - **Netlify Drop** (app.netlify.com/drop): `store` klasörünü sürükle-bırak, anında adres verir.
   - Kendi alan adın varsa oraya koy.
   Adresi tarayıcıda açıp çalıştığını kontrol et.
3. **Başlık ve kısa açıklama:** ✅ Hazır. Mağaza başlığı (`ext_name`, en fazla 75 karakter) ve kısa açıklama (`ext_desc`, en fazla 132 karakter) 14 dilde `tools/locales/<dil>.json` içinde. `node tools/build-locales.mjs` sınırları kendisi denetler.
4. **Bağış linki:** `adzero/shared/common.js` içindeki `DONATE_URL` boşsa düğme "yakında" yazar. Ya linki ekle ya da öyle bırak (sorun değil).
5. **Sürüm numarası:** `adzero/manifest.json` → `"version"`. Mağazaya her yeni yüklemede bu sayı **bir öncekinden büyük** olmalı (ör. `1.2.0` → `1.2.1`).
6. **Listeler güncel mi:** `node tools/build-lists.mjs --update` (EasyList/EasyPrivacy'yi yeniden indirir), sonra eklentiyi `chrome://extensions` → ↻ ile yenileyip birkaç sitede ve YouTube'da dene.

---

## 1. Paketi hazırla

Proje klasöründe (`adzero` ve `tools` klasörlerinin olduğu yer):

```
node tools/package.mjs
```

Çıktı: `dist/adzero-<sürüm>.zip`. Script şunları kendisi yapar:

- `_metadata/` klasörünü ve nokta ile başlayan dosyaları pakete koymaz (mağaza `_metadata` görünce reddeder).
- `manifest.json` bozuksa, manifest'te adı geçen bir dosya (ikonlar, menü, ayarlar, arka plan, kural dosyaları, içerik scriptleri) eksikse ya da üst klasörde `_locales` dışında `_` ile başlayan bir şey varsa **durur ve nedenini yazar**.
- Windows'ta zip'i PowerShell `Expand-Archive` ile geçici bir klasöre açıp dosya sayısını ve içeriği birebir karşılaştırır. `✓ Doğrulandı` yazısını görmelisin.

> **Zip mi, CRX mi?** Mağazaya her zaman **zip** yüklenir. Chrome Web Store ve Edge zip'i kendileri imzalayıp kullanıcıya CRX olarak dağıtır. Kendi ürettiğin bir CRX'i mağaza kabul etmez. Chrome da mağaza dışından CRX kurulumunu engellediği için CRX'e ihtiyacın yok.

## 2. Görselleri (gerekirse) yeniden üret

Arayüz değiştiyse ekran görüntülerini tazele (Chrome kurulu olmalı, ~10 sn sürer):

```
node tools/store-assets.mjs              # İngilizce
node tools/store-assets.mjs --lang tr    # Türkçe (es, pt, fr, de, it, ru, ar, hi, id, ja, ko, zh de olur)
```

Görsellerdeki yazılar `tools/store-copy/<dil>.json` dosyalarında.

Seçenekler: `--chrome "C:/yol/chrome.exe"` (Chrome başka yerdeyse), `--no-marquee` (büyük tanıtım görselini atla), `--keep-raw` (ham ekran görüntülerini `images/raw/` içine de kaydet).

Script görünmez (headless) bir Chrome açar, eklentiyi yükler, örnek sayaçlar doldurur, menü / aylık rapor / ayarlar sayfalarının görüntüsünü alıp tanıtım çerçevesine yerleştirir, sonra Chrome'u kapatır ve Chrome'un oluşturduğu `adzero/_metadata` klasörünü siler. Sayılar örnektir (gerçek kullanımı temsil eden makul değerler).

Üretilen dosyalar (`store/images/`):

| Dosya | Boyut | Nerede kullanılır |
|---|---|---|
| `screenshot-1-youtube-<dil>.png` | 1280×800 | Ekran görüntüsü 1 — YouTube (en çok aranan, ilk sıraya koy) |
| `screenshot-2-popup-<dil>.png` | 1280×800 | Ekran görüntüsü 2 — menü ve sayaçlar |
| `screenshot-3-cookies-<dil>.png` | 1280×800 | Ekran görüntüsü 3 — çerez pencereleri |
| `screenshot-4-report-<dil>.png` | 1280×800 | Ekran görüntüsü 4 — aylık rapor |
| `screenshot-5-options-<dil>.png` | 1280×800 | Ekran görüntüsü 5 — ayarlar, tema, diller |
| `promo-small-440x280-<dil>.png` | 440×280 | Küçük tanıtım kutusu (Chrome'da **zorunlu**, Edge'de isteğe bağlı) |
| `promo-marquee-1400x560-<dil>.png` | 1400×560 | Büyük tanıtım (marquee) görseli (isteğe bağlı) |
| `store-icon-128.png` | 128×128 | Chrome mağaza ikonu |
| `logo-300x300.png` | 300×300 | Edge eklenti logosu |

---

## 3. Chrome Web Store

### 3.1 Geliştirici hesabı (bir kez)

1. https://chrome.google.com/webstore/devconsole adresine Google hesabınla gir. (Ayrı bir Google hesabı açman önerilir; hesap sonradan değiştirilemez.)
2. Geliştirici sözleşmesini kabul et ve **tek seferlik 5 ABD doları** kayıt ücretini öde.
3. *Account (Hesap)* sekmesinde: yayıncı adını (mağazada görünecek ad) yaz, **iletişim e-postasını doğrula**. Doğrulanmamış e-postayla yayınlanamaz.
4. Google hesabında **2 adımlı doğrulama** açık olmalı (zorunlu).
5. **Trader / non-trader beyanı** (AB Dijital Hizmetler Yasası): Eklentiden para kazanmıyorsan (bağış dışında) genellikle *non-trader* seçilir. Ticari faaliyet olarak yapıyorsan *trader* seç; o zaman adres ve telefon AB'de herkese açık gösterilir.

### 3.2 Yükleme

1. Panelde **+ New item (Yeni öğe)** → `dist/adzero-<sürüm>.zip` dosyasını seç.
2. Yükleme bitince öğe taslak olarak açılır. Soldaki sekmeleri sırayla doldur:

### 3.3 Store listing (Mağaza sayfası)

- **Description:** `listing-en.md` → "Detailed description" bloğu.
- **Category:** *Make Chrome Yours → Privacy & Security*.
- **Language:** English (varsayılan). Sonra sayfanın üstündeki dil menüsünden **her dili tek tek ekle** (Türkçe, Español, Português (Brasil), Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 中文 (简体)) ve her biri için `listing-<dil>.md` → açıklama + o dilin `-<dil>` görsellerini yükle. Başlık ve kısa açıklama zip'teki `_locales`'ten otomatik gelir. Görsel yüklemediğin dilde mağaza İngilizce görselleri gösterir.
- **Store icon:** `images/store-icon-128.png`.
- **Screenshots:** `screenshot-1` … `screenshot-5-…-<dil>.png` (1280×800), bu sırayla.
- **Small promo tile:** `promo-small-440x280-en.png` (zorunlu).
- **Marquee promo tile:** `promo-marquee-1400x560-en.png` (isteğe bağlı; öne çıkarılırsan kullanılır).
- **Official URL / Homepage / Support URL:** varsa web sitesi ya da GitHub sayfası. Destek için en azından e-posta.

### 3.4 Privacy (Gizlilik) — en önemli kısım

`listing-en.md` → "Privacy tab" bölümündeki metinleri **İngilizce** olarak kopyala:

- **Single purpose description** (tek amaç)
- **Permission justification**: `declarativeNetRequest`, `declarativeNetRequestFeedback`, `storage`, `scripting`, `alarms` ve **Host permission** için ayrı ayrı kutular var; her birine ilgili metni yapıştır. Boş bırakılan gerekçe = red.
- **Are you using remote code?** → *No, I am not using remote code.*
- **Data usage:** Toplanan veri kutularının **hiçbirini işaretleme**; altındaki **üç taahhüdün üçünü de işaretle**.
  > Not: Dislike sayısı için YouTube video kimliği Return YouTube Dislike'a, sponsor atlama açıksa video kimliğinin özet ön eki SponsorBlock'a gider. Bunlar geliştiriciye gelmez ve özelliğin çalışması için gereklidir; gizlilik politikasında açıkça yazıyor. Benzer eklentiler bu kutuları işaretlemiyor. İnceleme ekibi yine de sorarsa *Web history* kutusunu işaretleyip "only the YouTube video ID is sent to returnyoutubedislikeapi.com to show the dislike count" açıklamasını yazabilirsin.
- **Privacy policy URL:** 0. adımda yayınladığın adres.

### 3.5 Distribution (Dağıtım)

- **Payments:** Free (ücretsiz). Sponsor verisi CC BY-NC-SA lisanslı olduğu için sponsor atlama **ücretli özellik yapılamaz**.
- **Visibility:** Public (herkese açık). İlk denemede *Unlisted* seçip sadece linki olanların görmesini de sağlayabilirsin.
- **Regions:** All regions (tüm bölgeler).

### 3.6 Gönder

- Sağ üstte **Submit for review**. İstersen "onaylanınca otomatik yayınlama" seçeneğini kapatıp onaydan sonra kendin yayınlayabilirsin (*deferred publishing*, onaydan sonra 30 gün içinde).
- **İnceleme süresi:** Genelde birkaç gün; ama `<all_urls>` site izni ve `declarativeNetRequest` gibi geniş izinler **ayrıntılı inceleme** gerektirir, ilk yüklemede **1–3 hafta** sürebilir. Sonraki güncellemeler genelde daha hızlıdır.
- Durum panelde ve e-postayla bildirilir. Reddedilirse e-postada hangi kuralın gerekçe gösterildiği yazar; düzeltip tekrar gönderirsin.

### 3.7 Güncelleme yayınlamak

1. `manifest.json` içinde `version`'ı artır.
2. `node tools/package.mjs`
3. Panelde öğe → **Package → Upload new package** → yeni zip → **Submit for review**.

---

## 4. Microsoft Edge Eklentileri (Edge Add-ons)

Aynı zip dosyası Edge'de de çalışır; değişiklik gerekmez.

### 4.1 Hesap (bir kez, **ücretsiz**)

1. https://partner.microsoft.com/dashboard/microsoftedge/overview adresine Microsoft hesabınla gir.
2. **Microsoft Edge program** kaydını yap: hesap türü *Individual* (bireysel), ülke Türkiye, yayıncı adı, iletişim bilgileri. Ücret yok. E-posta doğrulaması gelir.

### 4.2 Yeni eklenti

1. **Create new extension** → zip'i yükle (`dist/adzero-<sürüm>.zip`).
2. **Availability:** Visibility *Public*, Markets: tüm pazarlar.
3. **Properties:**
   - Category: **Productivity**
   - Privacy policy: *Yes* → gizlilik politikası adresi
   - Website URL / Support contact: web sitesi ya da e-posta
   - Mature content: No
4. **Store listings:** Önce *English*, sonra diğer 13 dili (Türkçe, Español, …) ekle. Her dil için:
   - Description: `listing-<dil>.md` → ayrıntılı açıklama (en az 250 karakter). Edge her dil için ayrı sayfa ister: her dili ekleyip o dilin metnini ve görsellerini yükle.
   - Extension logo: `images/logo-300x300.png`
   - Small promotional tile: `promo-small-440x280-<dil>.png`
   - Large promotional tile (isteğe bağlı): `promo-marquee-1400x560-<dil>.png`
   - Screenshots: `screenshot-…-<dil>.png` (1280×800, en fazla 10)
   - Search terms: `listing-<dil>.md` → Edge arama terimleri (her dilde o dilin 7 terimi)
5. **Submit** → *Notes for certification* kutusuna `listing-en.md` içindeki İngilizce notu yapıştır (test edenlerin işini kolaylaştırır) → **Publish**.
- **İnceleme süresi:** Microsoft'a göre en fazla 7 iş günü; genelde 2–5 gün.

### 4.3 Güncelleme

Partner Center → eklenti → **Update** → yeni zip → Submit.

---

## 5. Sık red nedenleri (ve AdZero'da durum)

| Neden | Durum |
|---|---|
| Pakette `_metadata` klasörü | `package.mjs` otomatik dışarıda bırakır ✓ |
| İzin gerekçesi boş ya da belirsiz | `listing-en.md` içinde hazır ✓ |
| Gizlilik politikası yok / çalışmayan link | 0. adım — **senin yapman gerekiyor** |
| Açıklama 132 karakterden uzun | Türkçe ve Hintçe — **0. adım 3** |
| Açıklamada anahtar kelime yığını, yanıltıcı iddia ("tüm reklamları %100 engeller" gibi) | Metinler buna göre yazıldı ✓ |
| Uzaktan kod çalıştırma | Yok; tüm kod pakette ✓ |
| Başka markanın logosunu/adını izinsiz kullanma | Görsellerde sadece AdZero logosu var; YouTube/SponsorBlock adları sadece özelliği anlatmak için geçiyor ✓ |
| Lisans/atıf eksikliği | SponsorBlock (CC BY-NC-SA) ve EasyList atıfları açıklamada var ✓ |

İyi şanslar! 🚀
