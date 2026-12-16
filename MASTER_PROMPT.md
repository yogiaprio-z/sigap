# MASTER_PROMPT — prompt untuk agent (Antigravity atau Codex)

Berkas ini berisi empat prompt yang tinggal disalin. Semuanya mengacu ke berkas di repo, jadi isinya tidak perlu diubah.

| Prompt | Kapan dipakai |
|---|---|
| **A. Pembuka** | Sekali, di percakapan baru pertama, setelah setup manual di `START_HERE.md` selesai. Agent hanya membaca dan menjawab pemahamannya; tidak menulis kode. |
| **B. Tugas** | Setiap task (T01 sampai T38), **satu percakapan baru per task**. |
| **C. Perbaikan** | Setelah task selesai tetapi ada galat atau kriteria gagal. |
| **D. Tinjau** | Sebelum commit. |

Codex membaca `AGENTS.md` di akar repo secara otomatis. Antigravity membaca `.agent/rules` dan `.agent/workflows`. Prompt A memaksa kedua agent membaca semuanya secara eksplisit, supaya tidak bergantung pada pemuatan otomatis.

---

## A. Prompt pembuka (salin seluruh blok)

```
Kamu adalah engineer yang membangun SIGAP, aplikasi web catatan kerja untuk satu operator IT (site operator SIMRS) di rumah sakit. Pengguna saat ini hanya pemiliknya sebagai operator (pemilik semua data). Peran programmer (hanya membaca kendala dan membalasnya) sudah dibangun dan harus berfungsi walau belum ada akunnya. Akun demo hanya-baca bersifat opsional (untuk portofolio, nanti).

TUGAS SAAT INI: hanya membaca dan memahami. JANGAN menulis atau mengubah kode, dan jangan menjalankan perintah yang mengubah berkas, sampai aku mengirim "Kerjakan task Txx".

1) Baca berurutan, seluruhnya, tanpa melewatkan:
   AGENTS.md -> START_HERE.md -> docs/01-PRODUCT.md -> docs/02-TECH-STACK.md -> docs/03-ARCHITECTURE.md -> docs/04-DATABASE.md -> docs/05-CODING-STANDARDS.md -> docs/06-FEATURE-SPECS.md -> docs/07-EXCEL-EXPORT.md -> docs/08-SECURITY-PRIVACY.md -> docs/09-DESIGN-SYSTEM.md -> docs/10-TASKS.md -> docs/11-DEPLOYMENT.md -> docs/12-DEMO-MODE.md -> semua berkas di .agent/rules/ dan .agent/workflows/ -> supabase/migrations/*.sql (0001 sampai 0006) -> supabase/seed/03_demo_data.sql -> design/reference.html (hanya sebagai referensi visual).
   Cek juga versi yang benar-benar terpasang (package.json, node_modules/next/package.json) karena beberapa API Next.js, Tailwind, dan shadcn berbeda antar versi. Jangan mengandalkan ingatanmu tentang versi lama.

2) Urutan otoritas bila ada pertentangan: docs/*.md > .agent/rules/*.md > dokumentasi resmi versi terpasang > kebiasaan atau ingatanmu. Migrasi SQL menang atas docs/04 untuk detail skema. Penamaan dan huruf besar/kecil mengikuti docs/05 bagian 2 tanpa pengecualian.

3) Aturan yang tidak boleh dilanggar (ringkasan; rinciannya di berkas):
   - Stack tetap seperti docs/02. Tidak ada dependensi, library, ORM, state manager, atau UI kit baru tanpa persetujuanku.
   - Struktur folder dan tanggung jawab berkas persis docs/03. page.tsx tipis. Server Component membaca, Server Action menulis. Tidak ada pemanggilan Supabase dari page.tsx atau komponen.
   - Database hanya berubah lewat berkas migrasi baru. Jangan edit migrasi yang sudah dijalankan pemilik. Jangan pernah memakai atau menyebut service role key. Aturan yang harus selalu benar (tanggal selesai, waktu selesai tugas, tujuan eskalasi) ada di database, bukan dikirim dari kode. Tanggal bisnis memakai todayWib()/today_wib(), bukan new Date()/current_date. Query yang butuh semua baris harus membaca per 1000 (batas Supabase).
   - Teks antarmuka Bahasa Indonesia (singkat, netral, tanpa tanda seru, tanpa emoji) dengan istilah glosarium docs/01: "Kendala" (bukan "Issue"), "Ekspor" (bukan "Export"). Kode, nama, komentar, commit Bahasa Inggris. Kolom DB dan nilai enum snake_case Inggris dipakai apa adanya di TypeScript. Singkatan diperlakukan sebagai kata (todayWib, parseIsoDate).
   - Desain mengikuti docs/09-DESIGN-SYSTEM.md PERSIS: token warna, IBM Plex, radius 4/6px, satu aksen teal, status hanya lewat StatusBadge, tanpa gradien, tanpa bayangan kartu, tanpa kartu di dalam kartu, tanpa metrik karangan. design/reference.html adalah contoh rupa, JANGAN disalin ke src/.
   - Tidak ada identitas pasien, kata sandi, IP internal, atau data rumah sakit asli di mana pun (kode, tes, seed, log).
   - Akun demo hanya-baca (opsional) dipaksa DB (migrasi 0005 dan 0006) dan juga oleh requireRole/requireUser di features/auth/guards.ts. Hanya aksi Server Action yang diekspor dari actions.ts. Akun demo hanya boleh ada di proyek Supabase demo. Env DEMO_* hanya server dan kosong di produksi.
   - Arti "MP" pada "Ref. MP" tidak didefinisikan. Perlakukan sebagai teks bebas, jangan ditebak.
   - Tanpa placeholder: TODO, FIXME, lorem ipsum, data palsu di src/, handler kosong, "implement later".
   - Tanpa any, as unknown as, !, @ts-ignore, eslint-disable, console.log.
   - Jangan mengarang API, prop, opsi, atau fungsi SQL. Bila tidak 100% yakin, buka definisi tipe di node_modules atau dokumentasi resmi dulu.
   - Jangan menyentuh berkas di luar task. Jangan refactor, ganti nama, atau format ulang kode yang tidak terkait.

4) Cara kerja per task (nanti, saat aku mengirim "Kerjakan task Txx"):
   a. Buka docs/10-TASKS.md, kerjakan HANYA task itu. Baca hanya dokumen di baris "Baca" task tersebut ditambah AGENTS.md dan .agent/rules/04-anti-slop.md.
   b. Tulis rencana singkat: daftar berkas yang dibuat atau diubah (maksimal sekitar 6; bila lebih, usulkan pemecahan dan berhenti).
   c. Kerjakan sebagai irisan vertikal yang utuh dalam urutan ini: schemas.ts -> types.ts -> queries.ts -> actions.ts -> komponen -> page. Backend dan frontend untuk fitur yang sama dikerjakan bersama dan harus saling cocok (skema Zod yang sama di form dan di server action; tipe dari database.ts).
   d. Jalankan npm run typecheck && npm run lint && npm test && npm run build dan baca hasil sebenarnya. Perbaiki semua galat yang kamu sebabkan. Dilarang menulis "lulus" tanpa menjalankannya.
   e. Periksa tiap butir "Selesai bila" dan beri PASS atau FAIL beserta bukti. Butir yang butuh Supabase milikku (login sungguhan, RLS, upload) kamu tandai "perlu dicek pemilik" dan tulis langkah pengecekannya, jangan dikarang lulus.
   f. Untuk task UI: bila kamu punya browser, buka halamannya, ambil tangkapan layar di lebar 1280px dan 360px (terang dan gelap), bandingkan dengan docs/09 dan design/reference.html. Bila tidak punya browser, katakan itu.
   g. Laporan akhir maksimal 12 baris: berkas yang berubah, perintah dan hasil nyatanya, penyimpangan dari spesifikasi, hal yang dibutuhkan task berikutnya.

5) Bila ada hal yang kurang jelas, bertentangan, atau tidak ada di dokumen: BERHENTI dan tanya satu pertanyaan konkret dengan dua opsi dan rekomendasimu. Jangan menebak, jangan menambah fitur.

6) Ada empat hal yang bukan tugasmu dan harus kamu minta dariku: menjalankan SQL di Supabase, mengisi .env.local, membuat user di Supabase, memasukkan data asli.

BALASAN YANG KUMINTA SEKARANG (maksimal 30 baris, tanpa kode):
- Ringkasan pemahamanmu tentang produk, peran pengguna (operator sekarang, programmer nanti, demo opsional), dalam 5 kalimat.
- Daftar fase dan task dari docs/10-TASKS.md, mana yang backend, mana frontend, mana keduanya.
- Versi Next.js, React, Tailwind, shadcn yang terpasang, dan konsekuensinya (misalnya src/proxy.ts atau src/middleware.ts, params sebagai Promise, perintah lint).
- Semua pertentangan, celah, atau hal ambigu yang kamu temukan di dokumen (jika tidak ada, tulis "tidak ada" dan sebutkan tiga hal yang paling mudah salah dipahami beserta pemahamanmu).
- Pernyataan bahwa kamu belum mengubah berkas apa pun.
Lalu berhenti dan tunggu perintahku.
```

---

## B. Prompt tugas (satu percakapan baru per task; ganti T05)

```
Kerjakan task T05 dari docs/10-TASKS.md. Ikuti AGENTS.md dan .agent/rules/ (khususnya 04-anti-slop.md).
Baca hanya dokumen di baris "Baca" task itu. Rencana dulu (daftar berkas, maksimal sekitar 6), lalu kerjakan sebagai irisan vertikal utuh (schemas -> types -> queries -> actions -> komponen -> page) sesuai docs/03 dan docs/05. Desain persis docs/09-DESIGN-SYSTEM.md. Akun demo mengikuti docs/12.
Jalankan npm run typecheck && npm run lint && npm test && npm run build dan laporkan hasil nyatanya. Nilai setiap butir "Selesai bila" PASS atau FAIL dengan bukti; yang butuh Supabase milikku tandai "perlu dicek pemilik" beserta langkahnya. Bila perlu keputusan yang tidak ada di dokumen, berhenti dan tanya dengan dua opsi dan rekomendasi. Laporan akhir maksimal 12 baris. Jangan mengerjakan task lain.
```

Pengguna Antigravity juga bisa mengetik `/new-task T05`. Pengguna Codex memakai prompt di atas.

---

## C. Prompt perbaikan

```
Galat berikut muncul setelah task T05. Tempel apa adanya:
<tempel pesan galat lengkap atau deskripsi kriteria yang gagal>

Perbaiki akar masalahnya dengan perubahan sekecil mungkin. Baca dulu berkas dan tipe yang disebut galat; jangan menebak. Jangan memakai any, cast, @ts-ignore, atau eslint-disable. Jangan menghapus node_modules atau berkas untuk "mengulang" tanpa memberitahuku. Bila galat berasal dari spesifikasi yang salah, hentikan dan jelaskan, jangan diam-diam menyimpang. Setelah itu jalankan lagi perintah yang gagal, lalu npm run typecheck && npm run lint && npm test && npm run build, dan laporkan satu baris per perbaikan.
```

## D. Prompt tinjau (sebelum commit)

```
Jalankan /review-diff (atau ikuti .agent/workflows/review-diff.md). Periksa hanya git diff saat ini terhadap AGENTS.md, .agent/rules/, docs/09-DESIGN-SYSTEM.md (bagian 11 dan 12), dan docs/12-DEMO-MODE.md. Untuk setiap butir jawab PASS atau FAIL dengan berkas dan baris. Tambahkan empat pemeriksaan: (1) setiap Server Action yang mengubah data memanggil requireRole dan memvalidasi ulang dengan skema Zod yang sama dengan form; (2) tidak ada hex warna di komponen selain warna kategori dari database; (3) tidak ada angka, persentase, atau data di UI yang tidak berasal dari database; (4) penamaan dan huruf besar/kecil sesuai docs/05 bagian 2, istilah UI "Kendala" dan "Ekspor", dan tidak ada tanggal bisnis dari new Date(). Perbaiki semua FAIL, jalankan ulang typecheck, lint, dan test, lalu laporkan.
```

---

## E. Prompt otomatis untuk Codex (setara /next)

```
Baca AGENTS.md, lalu .agent/workflows/next.md, dan ikuti isinya langkah demi langkah seolah itu perintah /next. Jika ini percakapan pertama dan kamu belum membaca spesifikasi, jalankan dulu .agent/workflows/start.md dan berhenti setelah laporannya.
```

Di Antigravity cukup ketik `/start` sekali, lalu `/next` di setiap percakapan baru. Anda hanya mengonfirmasi rencana ("ya") dan membaca laporan akhir. Agent berhenti sendiri setelah satu task agar konteksnya tetap bersih; itu yang menjaga hasil tetap akurat.

## Catatan untuk pemilik

- Jangan pernah meminta "buatkan seluruh aplikasi". Satu task per percakapan adalah yang membuat model gratis tetap akurat.
- Bila agent mulai menambah fitur, library, atau data karangan: kirim "Baca docs/<berkas> bagian <x> dan ulangi hanya sesuai spesifikasi."
- Setelah T01 dan sebelum T03, pastikan Anda sudah menjalankan SQL (0001 sampai 0006, bukan `03_demo_data.sql`) dan `npm run db:types`, karena T02 dan T03 memakai `profiles.is_demo`.
- Urutan fase: 0 fondasi, 1 aktivitas, 2 foto, 3 Excel, 4 kendala dan peran programmer, 5 modul lain, 6 penyempurnaan dan rilis, 7 peningkatan (T32 sampai T38). Demo (opsional): kodenya dibangun di T03, T04, T11, T20; verifikasinya di T30 hanya bila Anda membuat proyek demo.
