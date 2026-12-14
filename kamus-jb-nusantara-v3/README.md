# Leksikon JB Nusantara (v3 — Final)

Kamus interaktif istilah, singkatan, sebutan, dan peringatan keamanan dunia Jual Beli (JB) Indonesia — dilengkapi **2.002 entri terkurasi**, antarmuka **Liquid Glass optik** di atas latar **gradient biru-putih bergerak**, **Analisis Chat dengan Normalisasi Singkatan Sehari-hari**, dan **12 alat bantu JB siap pakai** yang berjalan 100% statis (tanpa backend, langsung jalan di browser PC/HP atau GitHub Pages).

## Sorotan Pembaruan v3
- **2.002 Entri Terkurasi (14 Kategori)**: Mencakup JB game (MLBB, FF, Genshin, Valorant, Roblox, Steam/CS2, HSR, WuWa, ZZZ, CoC, Growtopia, eFootball), gadget/PC/kamera/audio, sneakers/thrifting, parfum/emas/jam, konveksi/DTF/UMKM/forwarder impor, otomotif/properti/KPR, jasa kreatif/SaaS, hingga modus penipuan mutakhir (*Quishing*, kurir APK, struk AI, *mule account*, *fake MM*, *bid runner*).
- **Latar Gradient Biru-Putih Bergerak & Liquid Glass Optik**: Latar *ambient mesh* biru kobalt–biru langit–putih yang bergerak halus di balik panel **Liquid Glass** (bukan *frosted glass* buram) dengan refraksi tepi SVG, *specular rim*, dan kilau mengikuti kursor.
- **Analisis Chat Pintar (Normalisasi Singkatan Sehari-hari)**: Otomatis menerjemahkan chat penuh singkatan sehari-hari (`ak`, `mw`, `kmu`, `gk`, `yg`, `tp`, `mhl2`, `brg2`, `450k`, dsb.) menjadi **kalimat utuh tanpa singkatan**, terpisah sepenuhnya dari korpus kamus JB (tidak mencemari 2.002 entri kamus), plus skor keamanan Anti-Scam dan opsi perluasan istilah JB.
- **5 Alat Bantu Baru (Total 12 Alat JB)**:
  1. **Generator Nota / Kwitansi Digital JB** (pratinjau langsung + ekspor **PNG** via Canvas 2D + salin teks)
  2. **Simulasi Margin & Laba Marketplace** (hitung potongan Shopee/Tokopedia/TikTok/Affiliate, Laba Bersih, Margin %, ROI %, dan Harga BEP)
  3. **Pelacak & Countdown Garansi Personal** (simpan masa garansi HP/akun/gadget lokal dengan hitung mundur hari otomatis)
  4. **Pembuat Price List / Katalog Lapak** (format teks rapi siap tempel ke WhatsApp, Telegram, atau Instagram)
  5. **Kamus Saku Kustom** (tambah istilah JB lokal/komunitas sendiri yang langsung tergabung ke pencarian utama)
  *(Ditambah 7 alat v2: Kalkulator Rekber, Generator Template Chat & Akad, Detektor Red Flag & Green Flag, Checklist Unboxing & Cek Akun, Pembanding Istilah, Kartu Flashcard 3D, dan Statistik Korpus.)*

## Struktur Folder
```
kamus-jb-nusantara/
├── index.html
├── assets/
│   ├── logo.png
│   ├── logo-mark.png
│   └── favicon.png
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── app.css
│   └── liquid-glass.css
├── js/
│   ├── storage.js
│   ├── slang-normalizer.js
│   ├── decoder.js
│   ├── quiz.js
│   ├── tools.js
│   ├── tools-v3.js
│   └── app.js
└── data/
    ├── kamus-jb-data.js
    └── kamus-jb-data.json
```

## Cara Menjalankan Lokal
Cukup buka `index.html` di browser, atau jalankan server statis sederhana:
```bash
python3 -m http.server 8080
```
Lalu buka `http://localhost:8080`.
