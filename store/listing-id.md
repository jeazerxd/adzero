# AdZero — Halaman toko (Bahasa Indonesia)

Salin setiap blok ke kolom yang sesuai di Dasbor Developer Chrome Web Store / Microsoft Partner Center.

---

## Judul (nama di toko)

```
AdZero – Pemblokir Iklan untuk YouTube & Web
```

> Judul toko diambil dari kolom `name` di manifest (`__MSG_ext_name__` → `_locales/id/messages.json`), ditulis dengan frasa yang benar-benar dicari orang. Di toolbar tampil nama pendek `AdZero` (`short_name`). Untuk mengubahnya: `tools/locales/id.json` → `ext_name`, lalu `node tools/build-locales.mjs`.

## Deskripsi singkat (maksimal 132 karakter)

```
Pemblokir iklan gratis untuk YouTube dan semua situs. Blokir iklan, pelacak, dan pop-up cookie, lewati sponsor, tampilkan dislike.
```

(130 karakter. Sama dengan `ext_desc` di manifest, yang dipakai oleh toko.)

## Kategori

- **Chrome Web Store:** Privacy & Security
- **Edge Add-ons:** Productivity

## Gambar (unggah dengan urutan ini)

| # | File | Alasan urutan ini |
|---|---|---|
| 1 | `images/screenshot-1-youtube-id.png` | Pencarian teratas: YouTube tanpa iklan. Gambar pertama paling banyak dilihat. |
| 2 | `images/screenshot-2-popup-id.png` | Blokir iklan dan pelacak di semua situs, penghitung langsung |
| 3 | `images/screenshot-3-cookies-id.png` | Menolak pop-up cookie (kebanyakan pesaing tidak punya) |
| 4 | `images/screenshot-4-report-id.png` | Laporan bulanan |
| 5 | `images/screenshot-5-options-id.png` | Tema, 14 bahasa, mode fokus |
| Ubin promo kecil | `images/promo-small-440x280-id.png` | Kartu yang tampil di daftar toko |
| Banner besar | `images/promo-marquee-1400x560-id.png` | Dipakai jika ekstensi ditampilkan sebagai unggulan |

Untuk membuat ulang gambar: `node tools/store-assets.mjs --lang id`

---

## Deskripsi lengkap

```
AdZero adalah pemblokir iklan YouTube yang gratis dan ringan, dan juga bekerja di semua situs web. AdZero memblokir iklan, pelacak yang mengikuti Anda dari satu situs ke situs lain, dan pop-up persetujuan cookie; di YouTube, AdZero menyembunyikan iklan video, melewati segmen sponsor, dan menampilkan kembali jumlah dislike yang disembunyikan. Tanpa akun, tanpa pengumpulan data, tanpa pop-up "Beralih ke Premium".

▶️ PEMBLOKIR IKLAN YOUTUBE
• Iklan video otomatis dibisukan, disembunyikan, dan dilewati
• Kartu iklan di beranda, hasil pencarian, dan rekomendasi dihapus — tanpa menyisakan ruang kosong
• Menyembunyikan peringatan "Pemblokir iklan tidak diizinkan di YouTube"
• Lewati sponsor: melewati segmen sponsor, promosi diri, dan pengingat "jangan lupa subscribe" di dalam video, dengan tombol "Urungkan". Memakai data komunitas SponsorBlock. Nonaktif secara default
• Jumlah dislike: menampilkan jumlah dislike yang disembunyikan YouTube (perkiraan dari Return YouTube Dislike)
• Mode fokus: sembunyikan Shorts, komentar, saran di akhir video, atau seluruh feed beranda — hanya yang Anda pilih

🛡️ BLOKIR IKLAN DAN PELACAK DI SEMUA SITUS
• Memakai daftar filter EasyList dan EasyPrivacy yang dipercaya jutaan orang, ditambah aturan milik AdZero sendiri
• Daftar filter diperbarui otomatis setiap minggu, tanpa menunggu pembaruan ekstensi
• Menyembunyikan kotak iklan dan menutup ruang kosong yang ditinggalkannya
• Menghentikan skrip pelacak seperti Google Analytics, Facebook Pixel, dan Yandex Metrica
• Dibangun di atas mesin pemblokiran bawaan browser yang cepat (Manifest V3): halaman dimuat lebih cepat dan lebih hemat kuota

🍪 PEMBLOKIR POP-UP COOKIE
• Otomatis mengklik "Tolak" di lebih dari 40 alat persetujuan, termasuk OneTrust, Cookiebot, Didomi, dan Usercentrics
• Banner yang hanya menawarkan "Terima" disembunyikan tanpa menerima apa pun. AdZero tidak pernah memberi persetujuan atas nama Anda

🎯 ANDA YANG MENGENDALIKAN
• "Sembunyikan elemen": klik apa pun yang mengganggu di halaman, dan elemen itu akan hilang untuk selamanya
• Jeda AdZero di sebuah situs selama 1 jam atau selamanya; jika situs terlihat rusak, perbaiki dengan sekali klik lewat "Situs bermasalah?"
• Penghitung langsung: yang diblokir hari ini, di halaman ini, dan totalnya, plus waktu yang tidak Anda habiskan untuk menonton iklan
• Laporan bulanan yang bisa dibagikan
• Tema gelap, terang, atau mengikuti sistem, dengan empat warna aksen
• Ekspor/impor pengaturan atau sinkronkan dengan akun Chrome Anda
• 14 bahasa: Bahasa Indonesia, English, Türkçe, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, 日本語, 한국어, 简体中文

🔒 PRIVASI NOMOR SATU
• AdZero tidak mengumpulkan data pribadi apa pun: tanpa akun, tanpa analitik, tanpa telemetri
• Pengaturan dan penghitung tetap tersimpan di browser, di perangkat Anda
• Kami tidak pernah menerima uang dari perusahaan iklan untuk menampilkan "iklan yang dapat diterima"
• Untuk segmen sponsor, hanya awalan hash 4 karakter yang dikirim ke SponsorBlock — tidak pernah ID video

❓ PERTANYAAN UMUM
Bagaimana cara memblokir iklan YouTube?
Pasang AdZero, selesai. Iklan video di YouTube otomatis disembunyikan dan dilewati.

Kenapa beberapa video masih menunggu beberapa detik?
YouTube kini menerapkan durasi iklan di servernya sendiri dan bisa menahan video sebentar saat iklan dilewati. Selama itu AdZero menampilkan layar "Iklan disembunyikan" alih-alih memutar iklan beserta suaranya. Video tanpa iklan terbuka dengan kecepatan normal.

Apakah bisa dipakai di Edge, Brave, atau Opera?
Ya — bisa dipakai di Chrome dan browser lain berbasis Chromium.

Apakah gratis?
Ya, sepenuhnya gratis. Kalau suka, Anda bisa mentraktir developer secangkir kopi dari menu ☕

Bagaimana jika sebuah situs rusak?
Klik "Situs bermasalah?" di menu: AdZero dijeda di situs itu selama satu jam lalu halaman dimuat ulang.

ℹ️ PERLU DIKETAHUI
• YouTube sering mengubah sistem iklannya; jika ada iklan yang lolos, biasanya pembaruan segera memperbaikinya
• Jumlah dislike adalah perkiraan dari proyek Return YouTube Dislike
• "Waktu yang dihemat" adalah perkiraan (sekitar 15 detik per iklan YouTube ditambah waktu sponsor yang dilewati)
• Data sponsor © kontributor SponsorBlock, CC BY-NC-SA 4.0. Daftar filter oleh para penulis EasyList (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube adalah merek dagang Google LLC. AdZero tidak berafiliasi dengan maupun didukung oleh YouTube atau Google.
```

---

## Tab Privasi dan justifikasi izin

Tim peninjau membaca kolom-kolom ini dalam bahasa Inggris. Gunakan bagian **Privacy tab** dari `listing-en.md` apa adanya.

---

## Kolom tambahan Edge Add-ons

- **Kata kunci pencarian** (maksimal 7, masing-masing ≤ 30 karakter, total 21 kata):
  `pemblokir iklan`, `pemblokir iklan youtube`, `adblock`, `blokir iklan youtube`, `youtube tanpa iklan`, `pemblokir pop-up cookie`, `sponsorblock`
