# 09 — Rancangan desain SIGAP

Dokumen ini menggantikan `09-UI-GUIDELINES.md` dan adalah satu-satunya sumber aturan tampilan. Referensi visual: `design/reference.html` (buka di peramban; ada tombol terang/gelap). Referensi itu hanya contoh rupa. Jangan menyalin HTML-nya ke `src/`; bangun ulang dengan shadcn/ui dan token di bawah.

## 1. Arah desain

SIGAP dipakai satu operator beberapa jam sehari, sering di ponsel di lorong rumah sakit, dan dibuka lagi oleh programmer atau pengunjung demo. Karena itu tampilannya harus seperti **buku catatan kerja yang rapi**: padat, tenang, mudah dipindai, dan tidak mencoba menarik perhatian pada dirinya sendiri.

Tiga prinsip, berurutan:
1. **Isi dulu.** Angka, kode, tanggal, dan status adalah tokoh utama. Dekorasi tidak boleh bersaing dengannya.
2. **Satu aksen.** Hanya teal untuk aksi utama dan elemen aktif. Warna lain hanya untuk status dan kategori, dan selalu disertai teks.
3. **Garis, bukan bayangan.** Pemisah memakai garis tipis 1px. Hierarki dibuat oleh ukuran dan ketebalan huruf, jarak, dan garis, bukan oleh kartu bertumpuk atau bayangan.

Ciri khas yang disengaja (agar tidak terlihat seperti templat umum):
- Latar kertas hangat (bukan putih murni atau abu dingin) dan teks hitam kehijauan.
- Kode dan nomor memakai font monospasi (`ISS-2026-0001`, `MP-...`, jam, jumlah), sehingga terbaca seperti catatan teknis.
- Lencana status berbentuk persegi bersudut kecil dengan titik berwarna, bukan kapsul bulat.
- Ringkasan angka di dasbor berupa **satu strip berpembatas garis**, bukan empat kartu terpisah berikon.

## 2. Token

Semua warna ada di `src/app/globals.css` sebagai variabel CSS dan dipakai lewat kelas Tailwind (`bg-background`, `text-muted-foreground`, ...). Nilai di bawah sudah diperiksa kontrasnya (WCAG AA, rasio teks minimal 4,5:1). Ubah format ke notasi yang dipakai shadcn terpasang (hex, hsl, atau oklch) bila perlu, tanpa mengubah warnanya.

### 2.1 Warna dasar

| Token | Terang | Gelap |
|---|---|---|
| `--background` | `#F9F9F7` | `#121413` |
| `--foreground` | `#1B1C1A` | `#E8EAE6` |
| `--card` | `#FFFFFF` | `#181B1A` |
| `--card-foreground` | `#1B1C1A` | `#E8EAE6` |
| `--muted` | `#EFEFEB` | `#202322` |
| `--muted-foreground` | `#5C605A` | `#9DA39B` |
| `--border` | `#E1E1DB` | `#2A2E2C` |
| `--input` (batas kolom isian, kotak centang, tombol outline) | `#80837B` | `#707873` |
| `--primary` | `#0F766E` | `#2DD4BF` |
| `--primary-foreground` | `#FFFFFF` | `#042F2E` |
| `--accent` (hover/aktif netral) | `#EFEFEB` | `#202322` |
| `--destructive` | `#B42318` | `#F87171` |
| `--ring` | `#0F766E` | `#2DD4BF` |
| `--radius` | `0.375rem` (6px) | sama |

Tidak ada token gradien. Jangan membuat token baru tanpa alasan tertulis di PR.

Kontras yang dihitung (rasio WCAG; teks perlu 4,5:1, batas komponen perlu 3:1):
| Pasangan | Terang | Gelap |
|---|---|---|
| `--muted-foreground` di atas `--background` | 6,08 | 7,18 |
| `--muted-foreground` di atas `--muted` (sidebar) | 5,56 | 6,15 |
| `--primary` di atas `--background` (tautan) | 5,19 | 9,94 |
| `--primary-foreground` di atas `--primary` (tombol) | 5,47 | 7,77 |
| `--destructive` di atas `--background` | 6,24 | 6,69 |
| `--input` terhadap `--background` / `--card` / `--muted` | 3,66 / 3,85 / 3,34 | 4,07 / 3,82 / 3,49 |
`--border` (garis pemisah tabel dan kartu) hanya dekoratif dan tidak perlu 3:1. Setiap garis yang menjadi satu-satunya penanda batas kolom isian memakai `--input`, bukan `--border`. Nilai lama `--input` (`#CFCFC8` terang, 1,49:1) gagal dan diganti.

### 2.2 Warna status (hanya lewat `StatusBadge`)

| Makna | Nilai enum | Terang (teks / latar) | Gelap (teks / latar) |
|---|---|---|---|
| Selesai | `done`, `resolved` | `#166534` / `#DCFCE7` | `#86EFAC` / `#16301F` |
| Berjalan | `in_progress`, `monitoring` | `#1E40AF` / `#DBEAFE` | `#93C5FD` / `#172554` |
| Menunggu | `waiting`, `waiting_user` | `#92400E` / `#FEF3C7` | `#FCD34D` / `#3A2A0A` |
| Diteruskan | `forwarded`, `escalated` | `#5B21B6` / `#EDE9FE` | `#C4B5FD` / `#2E1A5C` |
| Masalah | `open` | `#991B1B` / `#FEE2E2` | `#FCA5A5` / `#3F1212` |
| Netral | `discontinued`, `todo` | `#3F3F46` / `#E7E7E3` | `#D4D4D0` / `#2E312F` |

Simpan sebagai token `--status-<slug>-fg` dan `--status-<slug>-bg` dengan slug persis: `done` (Selesai), `progress` (Berjalan), `wait` (Menunggu), `forwarded` (Diteruskan), `problem` (Masalah), `neutral` (Netral). Pemetaan nilai enum ke slug: `done`, `resolved` -> done; `in_progress`, `monitoring` -> progress; `waiting`, `waiting_user` -> wait; `forwarded`, `escalated` -> forwarded; `open` -> problem; `discontinued`, `todo` -> neutral. Prioritas bukan status: `StatusBadge` menampilkannya sebagai lencana **outline** (garis 1px dan teks berwarna, tanpa latar): `high` memakai warna `problem`, `medium` warna `wait`, `low` warna `neutral`. Dengan begitu merah/amber pada prioritas tidak tertukar dengan status. Warna kategori aktivitas datang dari database (`activity_categories.color`); hanya itu warna yang boleh ditulis langsung di komponen.

### 2.3 Warna grafik

Grafik satu seri memakai `--primary`. Grafik per kategori memakai warna kategori dari database. Grafik status kendala memakai warna status di 2.2. Tidak ada palet pelangi baru. `--chart-1` sampai `--chart-5` untuk keperluan shadcn dipetakan ke teal, `#475569`, `#B45309`, `#6D28D9`, `#78716C` (terang) dan versi lebih terang untuk mode gelap.

### 2.4 Warna kategori aktivitas
Warna kategori dipakai sebagai latar acara kalender dengan teks putih, jadi tiap warna harus punya kontras minimal 4,5:1 terhadap putih. Seed (`01_units_categories.sql`) sudah memakai nilai yang memenuhi syarat (hitung ulang bila warna diubah): Pendampingan user `#1d4ed8`, Bantuan teknis `#0e7490`, Identifikasi kendala `#b91c1c`, Troubleshooting `#c2410c`, Koordinasi `#6d28d9`, Monitoring SIMRS `#0369a1`, Pengecekan data `#a16207`, Dokumentasi MP `#4b5563`, Analisis modul baru `#be185d`, Konfigurasi / pembaruan `#15803d`, Edukasi user `#4338ca`, Pelaporan `#4d7c0f`, Observasi / belajar `#78716c`. Teal `--primary` sengaja tidak dipakai sebagai warna kategori. Di luar kalender, warna kategori selalu berupa titik 8px yang disertai nama kategori (tidak pernah satu-satunya penanda), sehingga kontras titik di mode gelap tidak menjadi syarat. Formulir kategori di Pengaturan memperingatkan bila warna pilihan di bawah 4,5:1 terhadap putih.

## 3. Tipografi

- Font UI: **IBM Plex Sans** (400, 500, 600) lewat `next/font/google`, `display: swap`. Font monospasi: **IBM Plex Mono** (400, 500), hanya untuk kode, nomor referensi, jam, dan angka dalam tabel. Tidak ada font ketiga.
- Angka di tabel dan strip ringkasan: `font-variant-numeric: tabular-nums`.
- Jangan memakai huruf kapital semua atau `tracking-wide` untuk judul. Label kolom tabel memakai ukuran 12px, tebal 500, warna `muted-foreground`, huruf biasa.

| Peran | Ukuran / tinggi baris | Tebal |
|---|---|---|
| Judul halaman (h1) | 20 / 28 | 600 |
| Judul bagian (h2) | 15 / 22 | 600 |
| Isi, tabel, formulir | 14 / 20 | 400 |
| Angka besar di strip ringkasan | 28 / 32 (mono) | 500 |
| Meta, label kolom, bantuan | 12 / 16 | 400 atau 500 |

Satu h1 per halaman. Panjang baris teks bebas maksimal 70 karakter (`max-w-prose`).

## 4. Jarak, bentuk, kerapatan

- Satuan dasar 4px. Skala yang dipakai: 4, 8, 12, 16, 24, 32. Tidak ada nilai di luar skala.
- Padding halaman 16px (ponsel) dan 24px (`lg+`). Lebar isi maksimal 1280px, rata kiri. Tidak ada tata letak yang dipusatkan kecuali halaman masuk.
- Jarak antar bagian di halaman 24px. Jarak antar kolom formulir 16px.
- Radius: 4px (lencana, kotak centang), 6px (tombol, input, kartu, dialog). Tidak ada `rounded-xl`, `rounded-2xl`, atau `rounded-full` kecuali avatar bulat bila diperlukan dan titik status.
- Bayangan: tidak ada pada kartu dan tabel. `shadow-md` hanya untuk elemen yang melayang (dropdown, popover, dialog, sheet).
- Ukuran sentuh minimal 40px di ponsel (tinggi tombol dan input `h-10`; `h-9` mulai `md`).
- Fokus: cincin 2px `--ring` dengan offset 2px pada semua elemen interaktif. Jangan menghilangkan outline.
- Gerak: hanya transisi bawaan shadcn untuk dialog, sheet, dropdown. Tidak ada animasi saat halaman dimuat, tidak ada animasi dekoratif. Hormati `prefers-reduced-motion`.

## 5. Tata letak aplikasi

**Kerangka (`lg+`)**: sidebar kiri 232px, latar `--muted`, garis kanan 1px. Isi di kanan memakai `--background`. Tidak ada bilah atas di desktop; judul dan aksi berada di `PageHeader`.

**Kerangka (di bawah `lg`)**: bilah atas 48px (tombol menu, nama halaman, menu pengguna). Menu terbuka sebagai `Sheet` dari kiri.

**Sidebar**: di atas, nama "SIGAP" (IBM Plex Sans 600, 16px) dengan satu baris keterangan "Catatan kerja operator SIMRS" 12px `muted-foreground`. Lalu daftar menu. Item aktif: latar `--card`, teks `--foreground` tebal 500, garis kiri 2px `--primary`. Item biasa: `muted-foreground`, hover `--accent`. Ikon lucide 16px, satu per menu (daftar di bagian 9). Di dasar: pengguna (nama, peran), tombol tema, tombol keluar.

**PageHeader**: baris 1: h1 di kiri, aksi utama di kanan (satu tombol utama saja). Baris 2 (opsional): satu kalimat deskripsi 14px `muted-foreground`. Garis bawah 1px, jarak bawah 24px.

**Banner demo** (hanya akun demo): pita setinggi 36px di paling atas, di atas sidebar dan isi. Latar `--status-wait-bg`, teks `--status-wait-fg`, 13px: "Mode demo. Data fiktif, hanya dibaca." di kiri dan tautan "Keluar" di kanan (satu baris di 360px). Tanpa ikon, tanpa tombol tutup.

## 6. Komponen

**Tombol.** Utama (`default`): latar `--primary`. Sekunder: `outline`. Tersier: `ghost` untuk aksi baris. Satu tombol utama per tampilan. Merah (`destructive`) hanya di dalam `ConfirmDialog`. Tombol dengan proses berjalan menampilkan spinner kecil di dalam tombol dan dinonaktifkan; label tidak berubah menjadi "Memuat...".

**Input.** Label di atas, 14px tebal 500. Teks bantuan di bawah 12px `muted-foreground`. Galat di bawah, 12px `--destructive`, ditulis sebagai kalimat; border input jadi `--destructive`. Tanda wajib `*` setelah label. Placeholder hanya contoh isi, bukan pengganti label.

**Tabel.** Header lengket, latar `--background`, garis bawah 1px. Baris tinggi 40px, garis pemisah 1px `--border`, tanpa zebra, hover `bg-muted/50`. Kolom angka rata kanan, mono. Kolom kode (mis. nomor kendala) mono 13px. Teks panjang dipotong 2 baris (`line-clamp-2`) dan lengkapnya ada di halaman rincian. Di bawah `md`, setiap baris menjadi kartu bertumpuk: baris 1 tanggal + status, baris 2 ringkasan, baris 3 meta kecil (unit, kategori).

**Lencana status.** Persegi bersudut 4px, tinggi 22px, padding 0 8px, 12px tebal 500, titik 6px berwarna sama dengan teks di kiri, selalu ada label teks. Bukan kapsul.

**Kartu.** Hanya jika isinya satu unit mandiri (grafik, panel samping, kartu di ponsel). `border` 1px, `--card`, radius 6px, padding 16px. Tidak boleh kartu di dalam kartu. Tidak ada ikon di pojok atas kartu.

**Strip ringkasan (dasbor).** Satu blok `--card` berborder dengan 4 sel yang dipisah garis vertikal 1px (di ponsel 2×2 dengan garis silang). Tiap sel: label 12px di atas, angka 28px mono di bawah, keterangan 12px (mis. "periode ini") opsional. Tanpa ikon, tanpa persentase perubahan, tanpa panah naik/turun, kecuali data pembanding benar-benar dihitung dari database.

**Lini waktu kendala.** Garis vertikal 1px di kiri, titik 8px per kejadian, jam dan tanggal mono 12px, jenis kejadian sebagai lencana netral, isi 14px. Balasan programmer diberi garis kiri 2px `--status-escalated-fg` pada isinya, bukan latar penuh.

**Keadaan kosong.** Satu ikon 20px `muted-foreground`, satu kalimat apa adanya ("Belum ada aktivitas pada periode ini."), satu tombol aksi. Tanpa ilustrasi.

**Memuat.** Skeleton sesuai bentuk akhir (tabel: 8 baris 40px; strip: 4 sel). Spinner hanya di dalam tombol.

**Dialog.** Untuk konfirmasi dan formulir singkat (maks 4 isian). Formulir panjang selalu halaman penuh. Dialog hapus menyebut objeknya: "Hapus aktivitas 16 Nov 2026 di IGD?".

**Toast.** `sonner`, kanan bawah di desktop, bawah di ponsel. Satu kalimat. Sukses: "Aktivitas disimpan." Gagal: apa yang gagal dan langkah berikutnya.

## 7. Halaman

Wireframe di bawah menunjukkan penempatan, bukan gaya visual.

### 7.1 Masuk (`/login`)
```
lg+: dua kolom, kiri 40% (latar --muted, garis kanan), kanan 60%
+---------------------------+----------------------------------+
| SIGAP                     |                                  |
| Catatan kerja operator    |   Masuk                          |
| SIMRS rumah sakit.        |   Email  [______________]        |
|                           |   Kata sandi [__________]        |
| Aktivitas harian, kendala |   [ Masuk ]                      |
| untuk programmer, dan     |   ------- atau -------           |
| ekspor Excel.             |   Coba tanpa akun                |
|                           |   [ Demo sebagai operator ]      |
|                           |   [ Demo sebagai programmer ]    |
|                           |   Data fiktif, hanya dibaca.     |
+---------------------------+----------------------------------+
ponsel: hanya kolom kanan, "SIGAP" 20px di atas formulir
```
- Kolom kiri teks biasa, tanpa ikon dan tanpa gambar. Formulir rata kiri, lebar maks 360px.
- Bagian "Coba tanpa akun" hanya tampil bila variabel demo di server terisi (docs/12).
- Tidak ada "Lupa kata sandi" dan tidak ada daftar akun baru.

### 7.2 Dasbor (`/dashboard`)
```
PageHeader: Dasbor                        [Bulan ini v] [Ekspor Excel]
Strip ringkasan (4 sel)
[ Aktivitas per hari (bar, 8 kolom) ][ Status kendala (bar horizontal, 4 kolom) ]
[ Aktivitas per unit (bar horiz.)   ][ Aktivitas per kategori (donat)        ]
[ Aktivitas per modul/area (bar)    ][ Aktivitas terbaru (5 baris)           ]
[ Kendala terbuka terlama (tabel 10 baris, penuh) ]
```
Di ponsel semua satu kolom dengan urutan: strip, kendala terbuka terlama, aktivitas per hari, lainnya. Setiap grafik punya judul h2, ringkasan teks di `aria-label`, sumbu berlabel, tooltip, dan label nilai untuk data kecil. Kosong: "Belum ada data pada periode ini."

### 7.3 Aktivitas (`/work-logs`)
PageHeader: "Aktivitas", aksi utama "Tambah aktivitas". Baris filter satu baris (periode, unit, kategori, status, kolom cari) yang membungkus di ponsel dan tersimpan di URL. Di bawahnya jumlah hasil ("34 aktivitas") 12px dan tombol "Ekspor Excel" sekunder di kanan. Lalu tabel (spesifikasi di docs/06 F2), paginasi di bawah.

### 7.4 Formulir aktivitas
Satu kolom di ponsel; dua kolom untuk tanggal/jam dan unit/menu mulai `md`. Bagian: "Informasi dasar", "Detail", "Foto", dipisah h2 15px dan garis. Bilah bawah lengket (`--card`, garis atas 1px) berisi "Simpan" (utama) dan "Batal". Kotak privasi foto (docs/06 F3) tampil sebagai baris centang dengan teks penuh, bukan tooltip.

### 7.5 Detail kendala (`/issues/[id]`)
Kiri (lebar penuh di ponsel): kode mono + ringkasan sebagai h1, blok info berupa daftar definisi dua kolom (label 12px kiri, nilai kanan), foto, lini waktu, formulir "Tambah catatan". Kanan (`lg+`, 280px, lengket): status (select), prioritas, PIC, umur, tombol "Salin laporan untuk programmer". Tampilan programmer sama tanpa kontrol ubah dan dengan formulir "Balas".

### 7.6 Kalender, To-Do, Catatan, Koordinasi, Analisis, Pengaturan
- Kalender: FullCalendar dengan warna kategori; tema toolbar disesuaikan token (garis 1px, tombol outline). Panel hari sebagai `Sheet`.
- To-Do: tiga kolom berpembatas garis; kartu tugas sederhana (judul, tenggat mono, lencana prioritas). Kolom di ponsel menjadi tab.
- Catatan: daftar dua kolom; catatan tersemat diberi penanda teks "Tersemat", bukan emoji.
- Koordinasi dan Analisis: pola sama dengan Aktivitas (daftar + formulir).
- Pengaturan: bagian bertumpuk satu kolom, lebar maks 640px.

### 7.7 Komponen tambahan (Phase 7)
- **Perlu perhatian (dasbor).** Bagian bergaris (bukan kartu bertumpuk) di atas strip ringkasan. Judul h2 "Perlu perhatian", lalu satu baris per butir: angka mono di kiri, kalimat tautan di kanan (docs/06 F18). Tanpa warna latar dan tanpa ikon; angka bertanda `--status-wait-fg` bila lebih dari nol. Tidak dirender bila semua butir kosong.
- **Penanda kendala (daftar).** Teks kecil di baris kendala: "Balasan baru", "Baru", atau "Belum dibalas", memakai lencana netral bergaya outline. Bukan titik berwarna tanpa teks.
- **Pencarian (Ctrl+K).** `Dialog` shadcn `command`: kolom cari di atas, hasil dikelompokkan "Aktivitas", "Kendala", "Catatan" (judul kelompok 12px `muted-foreground`), tiap hasil satu baris (tanggal atau kode mono di kiri). Kosong: "Tidak ada hasil."
- **Impor Excel.** Halaman penuh bagian "Pratinjau" lalu "Impor": tabel ringkasan (diimpor, dilewati, ditolak) dan daftar penolakan sebagai teks per baris dengan nomor baris. Tombol utama satu per langkah.
- **Kata sandi.** Tiga kolom isian bertumpuk di Pengaturan, galat di bawah kolom yang bersangkutan.

## 8. Teks antarmuka (Bahasa Indonesia)

Istilah mengikuti glosarium docs/01: selalu "Kendala" (tidak pernah "Issue" di teks UI), "Aktivitas", "Ekspor", "Unit / Instalasi". Kapital hanya di awal kalimat dan nama diri (Excel, SIMRS, WIB); "Demo sebagai operator", bukan "Demo sebagai Operator".

- Singkat, netral, tanpa tanda seru, tanpa slang, tanpa sapaan ("Selamat datang kembali!" dilarang). Tombol berupa kata kerja: Simpan, Batal, Ubah, Hapus, Tambah, Ekspor Excel, Salin laporan untuk programmer.
- Judul bagian dan label memakai huruf kapital hanya di awal kalimat.
- Galat menyebut apa yang gagal dan apa yang dilakukan: "Gagal menyimpan. Periksa koneksi lalu coba lagi."
- Tanggal `16 Nov 2026`, jam `08:30`, angka dengan pemisah Indonesia (`1.250`). Hari dalam Bahasa Indonesia.
- Tidak ada emoji di UI. Tidak ada teks isian seperti "Lorem ipsum", "John Doe", "Contoh 123" di kode produksi.

## 9. Ikon

lucide-react, 16px di navigasi dan tombol, 20px di keadaan kosong, garis 1.5. Satu ikon per menu: Dasbor `LayoutDashboard`, Aktivitas `ClipboardList`, Kendala `AlertCircle`, Kalender `CalendarDays`, To-Do `ListChecks`, Catatan `StickyNote`, Koordinasi `MessagesSquare`, Analisis Modul `FlaskConical`, Pengaturan `Settings`. Ikon tidak pernah menjadi satu-satunya penanda arti, dan tidak dipakai sebagai hiasan di dalam kotak berwarna.

## 10. Aksesibilitas dan responsif

- Berfungsi di lebar 360px tanpa gulir horizontal pada halaman; tabel lebar menggulir di dalam wadahnya (`overflow-x-auto`) atau berubah menjadi kartu. Elemen grid/flex yang membungkus tabel wajib `min-w-0` (kolom grid `minmax(0,1fr)`), kalau tidak seluruh halaman ikut melebar.
- Semua input punya label terlihat. Warna bukan satu-satunya penanda. Kontras AA di mode terang dan gelap (token di atas sudah diperiksa).
- Urutan tab mengikuti urutan baca. Dialog menjebak fokus (bawaan shadcn). Tautan lompat "Lewati ke konten" di awal `(app)/layout`.
- Target Lighthouse aksesibilitas >= 90 pada dasbor dan formulir aktivitas.

## 11. Daftar larangan (bagian dari gerbang anti-slop)

| Dilarang | Gantinya |
|---|---|
| Gradien di latar, tombol, teks, atau grafik | Warna solid dari token |
| Ikon di kotak berwarna membulat di atas kartu | Label teks, tanpa ikon |
| Tiga atau empat kartu identik berjajar untuk "fitur" atau angka | Strip ringkasan berpembatas garis |
| Persentase naik/turun, "tren", atau angka lain yang tidak dihitung dari data | Hanya angka nyata dari database |
| Kaca buram, blur latar, cahaya (glow), bayangan berwarna | Border 1px |
| `rounded-2xl`, kapsul untuk semua hal, avatar placeholder | Radius 4 dan 6px |
| Hero, judul raksasa, tata letak marketing tengah-rata | PageHeader 20px rata kiri |
| Emoji sebagai ikon atau teks | lucide atau teks |
| Animasi masuk, efek hover mengangkat kartu, skeleton berkilau | Transisi bawaan shadcn |
| Palet ungu-biru default, banyak warna aksen | Satu aksen teal |
| Ilustrasi acak, gambar stok, pola latar | Tidak ada |
| Teks berbunga ("Kelola pekerjaan Anda dengan mudah") | Kalimat apa adanya |
| Status hanya dengan warna | Lencana dengan label teks |
| Kartu di dalam kartu | Satu tingkat: bagian + garis |

## 12. Daftar periksa desain (dijalankan di task T28 dan sebelum tiap commit UI)

- [ ] Hanya token dari bagian 2 yang dipakai; tidak ada hex di komponen kecuali warna kategori
- [ ] Satu h1, satu tombol utama per tampilan
- [ ] Mode gelap dicek di halaman yang diubah
- [ ] 360px tanpa gulir horizontal; target sentuh >= 40px
- [ ] Loading (skeleton), kosong, dan galat ada untuk setiap daftar
- [ ] Tidak ada hal pada daftar larangan (bagian 11)
- [ ] Teks UI sesuai bagian 8
