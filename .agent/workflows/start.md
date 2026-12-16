---
description: Orientasi sekali di awal. Baca semua spesifikasi, laporkan pemahaman, tanpa mengubah berkas
---
# /start

Jangan mengubah berkas apa pun di langkah ini.
1. Baca berurutan dan seluruhnya: `AGENTS.md`, `START_HERE.md`, `MASTER_PROMPT.md` (bagian A saja), `docs/01` sampai `docs/12`, semua `.agent/rules/*.md`, `supabase/migrations/*.sql`, `PROGRESS.md`. Buka `design/reference.html` hanya sebagai referensi visual.
2. Periksa versi terpasang (`package.json`, `node_modules/next/package.json`) dan apa konsekuensinya (proxy.ts atau middleware.ts, params sebagai Promise, perintah lint).
3. Periksa prasyarat pemilik: `.env.local` terisi, `src/types/database.ts` ada dan berisi `profiles.is_demo`, `issue_reads` dan `issues.next_action_date` (artinya migrasi 0001 sampai 0006 sudah dijalankan), shadcn terpasang. Daftar yang belum, jangan memperbaikinya sendiri.
4. Jawab maksimal 30 baris tanpa kode: ringkasan produk (5 kalimat), versi terpasang, prasyarat yang kurang, pertentangan atau ambiguitas di dokumen (atau tiga hal paling mudah salah paham), task berikutnya menurut `PROGRESS.md`, dan pernyataan bahwa belum ada berkas diubah.
5. Berhenti dan tunggu pemilik mengetik `/next`.
