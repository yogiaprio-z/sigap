# START HERE — Cara memakai paket ini

Paket ini berisi rancangan lengkap untuk **SIGAP**, aplikasi catatan kerja operator SIMRS: database, teknologi, struktur folder, rancangan desain, akun demo, aturan kode, aturan untuk AI, dan daftar tugas bertahap. Saat ini aplikasi dipakai sendiri oleh Anda sebagai operator; peran programmer sudah dibangun untuk nanti, dan akun demo opsional. Dibuat agar AI (Antigravity atau Codex) bekerja satu langkah kecil demi satu langkah dan tidak mengarang.

"Sigap" adalah kata Bahasa Indonesia (siaga, tangkas), bukan singkatan. Jangan meminta AI menebak kepanjangannya.

## Isi paket
```
START_HERE.md              <- file ini
MASTER_PROMPT.md           <- prompt siap salin untuk agent (pembuka, tugas, perbaikan, tinjau)
PROGRESS.md                <- status T01 sampai T38, diperbarui agent lewat /next
AGENTS.md                  <- aturan utama untuk AI (dibaca pertama)
design/reference.html      <- contoh rupa tampilan (buka di peramban; hanya referensi, bukan kode produksi)
.env.example               <- contoh variabel lingkungan
.agent/rules/              <- aturan kerja AI (00-core ... 05-ui)
.agent/workflows/          <- perintah /new-task, /review-diff, /add-migration, /fix-build
docs/01..12                <- spesifikasi (produk, stack, arsitektur, database, standar kode, fitur, export Excel, keamanan, rancangan desain, daftar task, deployment, mode demo)
supabase/migrations/       <- 0001..0006 SQL (tabel, RLS, storage, fungsi dashboard, akun demo hanya-baca, penanda baca kendala)
supabase/dev_reset.sql     <- hanya bila Anda sudah menjalankan SQL versi lama dan belum punya data asli (baca kepalanya)
supabase/seed/             <- unit, kategori, 241 menu SIMRS (dari file Excel Anda); 03_demo_data.sql (data fiktif) HANYA untuk proyek demo, jangan dijalankan di proyek Anda
```

## Langkah setup (dikerjakan oleh Anda, bukan AI)
1. **Buat proyek Next.js dulu** (folder harus kosong saat ini):
   ```bash
   npx create-next-app@latest sigap
   ```
   Jawab: TypeScript Yes · ESLint Yes · Tailwind Yes · `src/` directory Yes · App Router Yes · import alias `@/*`. (Pertanyaan bisa sedikit berbeda antar versi.)
2. **Ekstrak zip ini ke dalam folder `sigap`**, timpa file yang bentrok (misalnya `AGENTS.md`). Pastikan folder tersembunyi `.agent` ikut tersalin.
3. **Pasang dependensi** (sesuai docs/02):
   ```bash
   cd sigap
   npm i @supabase/supabase-js @supabase/ssr zod react-hook-form @hookform/resolvers @tanstack/react-table recharts @fullcalendar/react @fullcalendar/daygrid @fullcalendar/timegrid @fullcalendar/interaction exceljs sharp browser-image-compression date-fns next-themes server-only
   npm i -D vitest supabase
   npx shadcn@latest init
   npx shadcn@latest add button input textarea label select command popover dialog alert-dialog sheet table badge card tabs sonner dropdown-menu checkbox skeleton separator tooltip chart calendar
   ```
4. **Supabase**: buat satu proyek (region Singapore). Di *SQL Editor* jalankan berurutan: `0001_init.sql`, `0002_rls.sql`, `0003_storage.sql`, `0004_dashboard_functions.sql`, `0005_demo_mode.sql`, `0006_issue_reads_attention.sql`, `seed/01_units_categories.sql`, `seed/02_menu_refs.sql`. JANGAN menjalankan `seed/03_demo_data.sql` di sini. Bila Anda sudah pernah menjalankan versi lama berkas-berkas ini dan belum punya data asli, jalankan `supabase/dev_reset.sql` dulu (baca kepalanya). Jika ada error, salin pesan error apa adanya dan minta AI memperbaiki lewat `/add-migration` (jangan edit file yang sudah sukses dijalankan).
5. **Buat user** di Authentication > Users: hanya akun Anda (kata sandi kuat, minimal 12 karakter, centang auto confirm; otomatis menjadi operator). Matikan "Allow new users to sign up". Akun programmer ditambahkan nanti, langkahnya di `docs/11-DEPLOYMENT.md` bagian "Adding a programmer later".
6. **Isi `.env.local`** dari `.env.example` (URL dan anon/publishable key dari Project Settings > API). Jangan pernah memakai service role key.
7. **Git**: `git init`, commit awal, push ke GitHub.
8. **Buka folder di Antigravity atau Codex.** Codex membaca `AGENTS.md` otomatis; Antigravity membaca `.agent/`. Cek bahwa aturan di `.agent/rules` terbaca (menu Customizations/Rules; nama menu bisa berbeda antar versi). Setel `00-core` dan `04-anti-slop` ke *Always On*; yang lain mengikuti pola glob di baris "Activation" pada tiap file.
9. Setelah tabel dibuat, jalankan sekali `npm run db:types` (setelah `npx supabase login` dan mengisi `SUPABASE_PROJECT_ID` di terminal) supaya `src/types/database.ts` terisi. Ini juga yang dibutuhkan task T02.

## Cara bekerja dengan AI (penting untuk model gratis)
- **Cara tercepat (Antigravity):** buka folder, ketik `/start` di percakapan pertama, baca jawabannya, lalu di percakapan baru ketik `/next`. Agent memilih task dari `PROGRESS.md`, menampilkan rencana, Anda balas "ya", ia mengerjakan dan menandai selesai. Ulangi `/next` di percakapan baru untuk tiap task. Untuk Codex pakai Prompt E.
- **Cara manual: tempel Prompt A dari `MASTER_PROMPT.md`.** Agent hanya membaca dan menjawab pemahamannya. Periksa jawabannya sebelum lanjut.
- **Satu task = satu percakapan baru.** Tempel Prompt B dari `MASTER_PROMPT.md` (ganti nomor task), atau ketik `/new-task T01` di Antigravity.
- Kerjakan **berurutan** T01 sampai T31, lalu fase 7 (T32 sampai T38) bila diperlukan. Jangan minta "buatkan seluruh aplikasi".
- Setelah AI selesai: lihat laporan 12 baris, jalankan sendiri `npm run typecheck && npm run lint && npm test`, buka aplikasi dan cek poin "Selesai bila".
- Jalankan `/review-diff` sebelum commit. Satu task = satu commit (`feat(work-logs): add create form`).
- Jika AI mulai mengarang (menambah fitur, library baru, data palsu): hentikan, tulis *"Baca docs/<file> bagian <x> dan ulangi hanya sesuai spesifikasi."*
- Jika ada error build: tempel error asli lalu `/fix-build`.
- Kuota gratis habis di tengah task? Aman. Commit apa yang sudah benar, lanjutkan di percakapan baru dengan menyebut ID task yang sama.
- **Yang tidak boleh diserahkan ke AI**: menjalankan SQL di Supabase, mengisi kunci/env, memasukkan data asli rumah sakit.

## Akun demo (opsional, nanti, untuk portofolio)
Tidak perlu sekarang: tanpa variabel `DEMO_*` halaman masuk tidak menampilkan tombol demo. Bila kelak dibuat, halaman masuk punya tombol "Demo sebagai operator" dan "Demo sebagai programmer". Akun demo **hanya-baca** (dipaksa oleh database) dan berisi data fiktif. Syarat penting: akun demo hanya dibuat di **proyek Supabase demo yang terpisah**, bukan di proyek berisi data kerja asli. Langkah lengkapnya ada di `docs/12-DEMO-MODE.md` bagian 4.

## Hal yang perlu Anda putuskan sendiri
- Arti singkatan **"MP"** di kolom *Ref. MP / Tiket* tidak ditebak. Di aplikasi ia hanya teks bebas.
- Izin perusahaan: apakah catatan kerja (tanpa identitas pasien) boleh disimpan di proyek cloud milik Anda, dan apakah paket hosting yang Anda pakai (Vercel Hobby untuk penggunaan nonkomersial) sesuai. Daftarnya di `docs/08`. Tanyakan juga apakah nama PT dan rumah sakit boleh tampil di portfolio. Untuk portfolio, pakai proyek Supabase dan Vercel terpisah berisi **data fiktif** (`docs/12-DEMO-MODE.md`).
- Jangan memasukkan identitas pasien, IP internal, atau password ke aplikasi ini (lihat docs/08).

## Catatan kejujuran
Migrasi 0001 sampai 0006, seed 01 sampai 03, dan `dev_reset.sql` sudah dicoba di PostgreSQL 16 lokal dengan skema `auth` dan `storage` tiruan. Yang terbukti lewat uji: semua berkas berhasil dijalankan dan bisa diulang setelah reset; seed demo aman dijalankan dua kali; `anon` ditolak membaca tabel dan memanggil fungsi (kecuali `health_ping`); tanggal bawaan memakai WIB; `resolved_date` dan `completed_at` diisi trigger; eskalasi tanpa tujuan ditolak; programmer hanya melihat kendala dan dapat membalas tetapi tidak menulis catatan; akun demo ditolak menulis. Yang BELUM terbukti: perilaku di Supabase sungguhan (misalnya hak akses bawaan Supabase dan Storage asli; saya meniru keduanya) dan semua kode aplikasi (belum ada). Jalankan di Supabase SQL Editor dan laporkan pesan error bila ada. Jalankan di Supabase SQL Editor dan laporkan pesan error bila ada. Versi library dan nama menu Antigravity/shadcn/Next.js bisa berubah; dokumen meminta AI mengikuti versi yang terpasang.
