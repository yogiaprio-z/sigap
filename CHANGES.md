# CHANGES — ringkasan revisi blueprint (untuk pemilik, tidak dibaca agent)

## Database (migrasi 0001-0006, diuji di PostgreSQL 16 dengan skema Supabase tiruan)
- Tanggal bisnis memakai WIB (`today_wib()`); sebelumnya `current_date` (UTC) salah antara 00:00 dan 07:00 WIB.
- Nilai enum `work_log_status` diseragamkan ke Inggris (`done`, `in_progress`, `waiting`, `forwarded`, `discontinued`).
- `resolved_date`, `completed_at` diisi trigger; constraint dua arah; eskalasi wajib punya tujuan; `updated_at` kendala = aktivitas terakhir.
- Hak eksekusi fungsi ditutup untuk `anon` dan PUBLIC (kecuali `health_ping`); `0005` dan fungsi baru mengikuti pola yang sama.
- Foto untuk analisis modul (`module_analysis_id`); kolom `next_action_date` pada kendala; indeks tambahan.
- `activities_per_day` mengisi hari kosong dengan nol.
- Baru: `0006` (`issue_reads`, `issue_activity()`, `attention_summary()`), `dev_reset.sql`.
- Seed: warna kategori memenuhi kontras 4,5:1 terhadap putih, 10 nama menu huruf kecil diberi huruf kapital awal, seed demo memakai WIB. Area menu yang mirip TIDAK digabung (keputusan Anda, lihat docs/04 "Data notes").

## Dokumen
- Penamaan dan huruf besar/kecil lengkap (docs/05 bagian 2), gaya SQL, konfigurasi lint penamaan, contoh Server Action yang benar (guard), pola Zod 3/4.
- `requireRole`/`requireUser` dipindah ke `features/auth/guards.ts` (bukan berkas `'use server'`).
- Glosarium: "Kendala" (bukan Issue) dan "Ekspor" (bukan Export) di seluruh UI; "Demo sebagai operator".
- Redact: kotak hitam (bukan blur), tanpa menimpa objek; EXIF/GPS harus hilang.
- Desain: `--input` 3:1, slug token status, prioritas sebagai lencana outline, aturan warna kategori, komponen Phase 7.
- Keamanan: persetujuan perusahaan, header tambahan, catatan Vercel Hobby, batas 1000 baris Supabase.
- Mode pengguna tunggal: demo opsional, programmer ditambahkan nanti (docs/11).
- Task: T01-T31 disesuaikan; Phase 7 baru T32-T38 (ubah kata sandi, duplikat aktivitas, panel perhatian, penanda balasan, backup JSON, pencarian Ctrl+K, impor Excel).
