# 12 — Mode demo (akun demo hanya-baca)

**Status: opsional.** Selama SIGAP hanya dipakai pemiliknya, bagian ini tidak perlu dijalankan: tidak ada proyek demo, tidak ada variabel `DEMO_*`, dan halaman masuk tidak menampilkan tombol demo. Kodenya tetap dibangun (kecil) supaya dapat diaktifkan kapan saja hanya dengan membuat proyek demo dan mengisi variabel.

Tujuan: pengunjung (calon pemberi kerja, penguji, atau rekan) dapat membuka SIGAP lewat satu klik di halaman masuk, melihat semua halaman dengan data fiktif, tanpa bisa mengubah apa pun.

## 1. Aturan keras

1. **Akun demo hanya boleh ada di proyek Supabase demo yang terpisah**, yaitu proyek yang hanya berisi data fiktif. Jangan pernah membuat akun demo di proyek yang berisi data kerja asli: programmer demo dapat membaca SEMUA issue di proyeknya.
2. **Hanya-baca dipaksa oleh database**, bukan oleh tampilan. Migrasi `0005_demo_mode.sql` menambahkan `profiles.is_demo` dan kebijakan RLS `restrictive` yang menolak semua INSERT/UPDATE/DELETE (termasuk Storage) untuk akun bertanda demo; migrasi `0006` menambahkan hal yang sama untuk `issue_reads`. Pengguna tidak dapat mengubah `is_demo` sendiri (grant kolom di 0002 hanya mengizinkan `full_name` dan `job_title`).
3. **Lapisan kedua di kode**: setiap Server Action yang mengubah data menolak akun demo dengan pesan `Akun demo hanya dapat melihat data.` sebelum menyentuh database, supaya pengunjung mendapat pesan yang jelas, bukan galat RLS.
4. **Kata sandi akun demo dianggap publik.** Pakai kata sandi yang tidak dipakai di tempat lain. Kredensial demo hanya ada di variabel lingkungan server (tanpa awalan `NEXT_PUBLIC_`), tidak pernah dikirim ke browser, tidak pernah ditulis di kode, README, atau log.
5. Kata sandi demo tidak dapat diubah lewat aplikasi (ditolak `requireUser`). Siapa pun yang tahu kata sandinya secara teori masih dapat mengubahnya lewat API Supabase Auth; dampaknya hanya demo berhenti bekerja sampai pemilik mengatur ulang di dashboard, jadi tetap rahasiakan kata sandinya.
6. Tidak ada akun demo "tulis". Tidak ada tombol reset. Data demo diperbarui dengan menjalankan ulang `supabase/seed/03_demo_data.sql`.

## 2. Variabel lingkungan (semua opsional, hanya server)

| Variabel | Isi |
|---|---|
| `DEMO_OPERATOR_EMAIL`, `DEMO_OPERATOR_PASSWORD` | Akun demo operator |
| `DEMO_PROGRAMMER_EMAIL`, `DEMO_PROGRAMMER_PASSWORD` | Akun demo programmer |

Tombol demo untuk sebuah peran tampil hanya bila pasangan email dan kata sandinya terisi. Di deployment produksi variabel ini tidak diisi, sehingga bagian demo tidak muncul.

## 3. Perubahan kode (spesifikasi)

| Berkas | Perubahan |
|---|---|
| `src/lib/env.ts` | Tambah 4 variabel demo sebagai `z.string().min(1).optional()`. Tetap melempar galat jelas untuk 3 variabel wajib. Variabel demo tidak boleh diekspor ke kode klien. |
| `src/features/auth/demo.ts` | Baru. `import 'server-only'`. `getAvailableDemoRoles(): Array<'operator' \| 'programmer'>` (peran dengan pasangan lengkap) dan `getDemoCredentials(role)`. Fungsi murni `isValidDemoAccount(profile, role): boolean` (profil `is_demo === true` dan `role` cocok). |
| `src/features/auth/schemas.ts` | `demoRoleSchema = z.enum(['operator', 'programmer'])`. |
| `src/features/auth/guards.ts` | Baru. `requireUser()` dan `requireRole(role)` mengembalikan `{ ok: true, user } \| { ok: false, error }`; urutan pemeriksaan: sesi, peran, akun demo (pesan di butir 3 aturan keras). |
| `src/features/auth/actions.ts` | `loginAsDemo(role)`: validasi dengan `demoRoleSchema`, ambil kredensial server, `signInWithPassword`, lalu baca `profiles`; bila `isValidDemoAccount` salah, **langsung `signOut` dan gagal** dengan "Akun demo tidak tersedia." (pengaman bila env salah menunjuk ke akun asli). Sukses: redirect `/dashboard` (operator) atau `/issues` (programmer). Penolakan akun demo ada di `src/features/auth/guards.ts` (`requireUser`, `requireRole`; berkas server-only, BUKAN berkas `'use server'`), bukan di `actions.ts`. `actions.ts` hanya mengekspor `login`, `loginAsDemo`, `logout` dan aksi lain yang memang fungsi aksi. |
| `src/features/auth/queries.ts` | `getCurrentUser()` juga mengembalikan `is_demo: boolean`. |
| `src/features/auth/components/login-form.tsx` | Menerima prop `demoRoles`; bila tidak kosong, tampilkan bagian "Coba tanpa akun" sesuai `docs/09` bagian 7.1 (satu tombol per peran, masing-masing form action ke `loginAsDemo`). |
| `src/components/layout/demo-banner.tsx` | Baru. Pita sesuai `docs/09` bagian 5. Dirender di `(app)/layout.tsx` hanya bila `user.is_demo`. |
| `src/features/attachments/components/photo-uploader.tsx` | Prop `isDemo`; bila benar, ganti area unggah dengan teks "Unggah foto dinonaktifkan di akun demo." |
| Semua `actions.ts` yang mengubah data | Gunakan `requireRole(...)` atau `requireUser()` (lihat docs/05) sehingga penolakan demo berlaku seragam, termasuk `replyToIssue`, `updateProfile` dan `changePassword`. Pengecualian: `markIssueRead` tidak menulis untuk akun demo dan tidak menampilkan galat. |
| Pengujian | `demo.test.ts`: `getAvailableDemoRoles` untuk kombinasi env (kosong, hanya operator, lengkap, pasangan setengah terisi), dan `isValidDemoAccount` (demo benar, bukan demo, peran tidak cocok). |

Yang tetap diizinkan untuk akun demo: membaca semua halaman, memakai filter dan pencarian, membuka formulir (sampai tombol Simpan), dan Ekspor Excel (hanya membaca).

## 4. Menyiapkan proyek demo (dikerjakan pemilik)

1. Buat proyek Supabase **baru** khusus demo (Singapore). Jalankan `0001` sampai `0006`, lalu `seed/01` dan `seed/02` (urutan di docs/04).
2. Authentication > Sign In / Providers: matikan "Allow new users to sign up".
3. Authentication > Users > Add user: buat dua pengguna (centang auto confirm), misalnya `demo.operator@...` dan `demo.programmer@...`, dengan kata sandi unik.
4. Buka `supabase/seed/03_demo_data.sql`, ubah dua email di bagian atas agar sama dengan pengguna di langkah 3, lalu jalankan di SQL Editor. Skrip menandai kedua akun sebagai demo, mengatur peran, dan mengisi sekitar 22 hari kerja data fiktif. Aman dijalankan ulang.
5. Buat proyek Vercel kedua untuk demo dengan variabel `NEXT_PUBLIC_*` milik proyek demo ditambah 4 variabel `DEMO_*`.
6. Jalankan daftar periksa di bagian 5.

## 5. Daftar periksa demo

- [ ] Halaman masuk menampilkan dua tombol demo; di deployment produksi tidak tampil
- [ ] Demo Operator: semua menu terbuka dan terisi; banner demo tampil
- [ ] Demo Operator: mengubah kata sandi ditolak dengan pesan yang sama
- [ ] Demo Operator: menyimpan aktivitas menampilkan "Akun demo hanya dapat melihat data." dan tidak ada baris baru di database
- [ ] Demo Operator: unggah foto dinonaktifkan; Ekspor Excel berhasil diunduh
- [ ] Demo Programmer: hanya Kendala dan Pengaturan; membalas kendala ditolak dengan pesan yang sama; `/work-logs` dialihkan ke `/issues`
- [ ] Di SQL Editor sebagai pengguna demo (atau lewat klien dengan sesi demo), INSERT langsung ke `work_logs` ditolak RLS
- [ ] Mengirim env demo yang menunjuk akun non-demo: `loginAsDemo` menolak dan keluar sesi
- [ ] Tidak ada kata sandi demo di bundle klien (cari di `.next/static`) maupun di git

## 6. Batasan yang jujur

- Data demo berisi tanggal relatif terhadap hari skrip dijalankan. Setelah sebulan, filter default "Bulan ini" akan kosong. Jalankan ulang `03_demo_data.sql` di awal tiap bulan (pg_cron di Supabase bisa dipakai nanti, tidak termasuk MVP).
- Data demo tidak berisi foto karena foto harus diunggah lewat aplikasi dan akun demo tidak boleh mengunggah. Galeri foto di demo kosong. Pemilik boleh mengunggah beberapa foto fiktif sendiri memakai akun lain di proyek demo, lalu mengaitkannya; itu di luar MVP.
- Karena kata sandi demo publik, siapa pun dapat membuka akun demo bersamaan. Itu aman karena hanya-baca dan datanya fiktif.
