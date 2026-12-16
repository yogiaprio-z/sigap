---
description: Kerjakan task berikutnya yang belum selesai di PROGRESS.md, lalu berhenti untuk konfirmasi
---
# /next

Otomatis memilih dan mengerjakan satu task. Ikuti `AGENTS.md` dan `.agent/rules/04-anti-slop.md`.

1. Buka `PROGRESS.md`, ambil task `[ ]` pertama. Itu satu-satunya task yang dikerjakan. Bila pemilik menyebut ID (`/next T09`), pakai ID itu.
2. Cek prasyarat: task sebelumnya `[x]`; `.env.local` dan `src/types/database.ts` ada bila task memakai Supabase. Bila belum, berhenti dan sebutkan apa yang harus dilakukan pemilik.
3. Baca section task itu di `docs/10-TASKS.md`, lalu hanya dokumen di baris "Baca" (UI: selalu `docs/09-DESIGN-SYSTEM.md` bagian terkait; auth atau demo: `docs/12-DEMO-MODE.md`).
4. Tulis rencana: daftar berkas (maks ~6; bila lebih, usulkan pemecahan dan berhenti). **Tampilkan rencana dan tunggu konfirmasi pemilik** ("ya" atau koreksi). Jangan menulis kode sebelum itu.
5. Setelah dikonfirmasi, kerjakan sebagai irisan vertikal utuh: schemas -> types -> queries -> actions -> komponen -> page. Cari dulu berkas atau komponen yang sudah ada sebelum membuat baru.
6. Jalankan `npm run typecheck && npm run lint && npm test && npm run build`. Perbaiki galat yang kamu sebabkan. Lampirkan hasil sebenarnya.
7. Task UI: bila ada browser, buka halamannya, ambil tangkapan layar 1280px dan 360px (terang dan gelap), bandingkan dengan `docs/09-DESIGN-SYSTEM.md` dan `design/reference.html`. Bila tidak ada browser, katakan itu.
8. Jalankan pemeriksaan `/review-diff` pada perubahanmu dan perbaiki semua FAIL.
9. Nilai setiap butir "Selesai bila": PASS atau FAIL dengan bukti. Butir yang butuh Supabase pemilik (login nyata, RLS, upload) = "perlu dicek pemilik" + langkah cek.
10. Bila semua PASS atau "perlu dicek pemilik": ubah baris task di `PROGRESS.md` menjadi `[x]` dengan tanggal dan catatan. Bila ada FAIL: biarkan `[ ]`, jelaskan.
11. Laporan akhir maksimal 12 baris (berkas, perintah dan hasil, penyimpangan, kebutuhan task berikutnya). Lalu tulis persis: "Selesai. Buka percakapan baru dan ketik /next untuk task berikutnya (Txx)." Berhenti.
