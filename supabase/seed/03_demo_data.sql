-- 03_demo_data.sql
-- Fictional demo data for the read-only demo accounts. Contains no patient identity and no real hospital data.
-- Run ONLY in the separate demo Supabase project (see docs/12-DEMO-MODE.md).
-- Prerequisite: migrations 0001-0005 and seeds 01-02 applied, and two users created in Authentication > Users.
-- Re-runnable: it deletes and recreates the demo operator's rows, with dates relative to today.
-- Run it again at the start of each month so "Bulan ini" always has data.
--
-- EDIT THE TWO EMAILS BELOW to the users you created.

do $$
declare
  demo_operator_email   constant text := 'demo.operator@sigap.example';
  demo_programmer_email constant text := 'demo.programmer@sigap.example';
  op_id uuid;
  pr_id uuid;
  n_logs int;
  n_issues int;
begin
  select id into op_id from auth.users where email = demo_operator_email;
  select id into pr_id from auth.users where email = demo_programmer_email;
  if op_id is null then raise exception 'Demo operator user not found: %', demo_operator_email; end if;
  if pr_id is null then raise exception 'Demo programmer user not found: %', demo_programmer_email; end if;

  update public.profiles set role = 'operator', is_demo = true, full_name = 'Operator Demo', job_title = 'Operator Site SIMRS' where id = op_id;
  update public.profiles set role = 'programmer', is_demo = true, full_name = 'Programmer Demo', job_title = 'Programmer SIMRS' where id = pr_id;

  -- Issues cascade to issue_events and attachments; work_logs.issue_id is set null.
  delete from public.work_logs where created_by = op_id;
  delete from public.coordinations where created_by = op_id;
  delete from public.module_analyses where created_by = op_id;
  delete from public.tasks where created_by = op_id;
  delete from public.notes where created_by = op_id;
  delete from public.issues where created_by = op_id;
  if not exists (select 1 from public.issues) then
    perform setval('public.issue_code_seq', 1, false);
  end if;

  -- Working days: n = 0 is the most recent weekday, n = 1 the one before, and so on.
  create temp table demo_days on commit drop as
    select d::date as day, (row_number() over (order by d desc) - 1)::int as n
    from generate_series(public.today_wib() - 60, public.today_wib(), interval '1 day') d
    where extract(isodow from d) <= 5;

  -- ISSUES ---------------------------------------------------------------
  create temp table demo_issue_src on commit drop as
  select * from (values
    ('i1', 19, 'IGD', 'EMR | Daftar Triage Pasien', 'Perawat IGD',
     'Daftar triage tidak menampilkan pasien baru setelah pendaftaran, harus muat ulang halaman beberapa kali.',
     'high', 'Antrean pasien IGD terlambat terlihat oleh perawat.',
     'Cek koneksi workstation normal. Masalah terjadi di dua komputer berbeda.',
     'Muat ulang halaman setiap pasien baru didaftarkan.',
     'escalated', 'Tim programmer SIMRS', 'Programmer Demo', null::int, 'MP-DEMO-014', null),
    ('i2', 15, 'Poli Mata', 'REGISTRASI | Pengaturan Kuota Poli', 'Petugas pendaftaran',
     'Kuota poli hari Kamis tidak tersimpan setelah diubah, kembali ke angka sebelumnya.',
     'medium', 'Jumlah pasien terdaftar melebihi kapasitas dokter.',
     'Perubahan kuota diulang dua kali, hasil sama. Poli lain normal.',
     'Kuota diatur manual oleh admin pendaftaran.',
     'in_progress', null, 'Operator Demo', null, 'MP-DEMO-017', null),
    ('i3', 12, 'Radiologi', 'RADIOLOGI | Verifikasi Hasil Expertise', 'Radiografer',
     'Hasil expertise sudah diverifikasi tetapi status di daftar masih menunggu verifikasi.',
     'medium', 'Hasil belum bisa dilihat dokter pengirim.',
     'Status berubah setelah halaman dimuat ulang beberapa menit kemudian.',
     'Informasikan dokter pengirim lewat telepon sambil menunggu status berubah.',
     'waiting_user', null, 'Operator Demo', null, null, null),
    ('i4', 9, 'Apotik / Farmasi', 'FARMASI | Daftar Resep Pasien', 'Apoteker',
     'Daftar resep lambat dibuka pada jam sibuk, sekitar 20 detik.',
     'low', 'Pelayanan resep sedikit melambat pada pukul 10.00 sampai 12.00.',
     'Waktu muat diukur tiga kali pada jam berbeda. Di luar jam sibuk normal.',
     null,
     'monitoring', null, 'Operator Demo', null, null, null),
    ('i5', 26, 'Hemodialisa', 'EMR | Rawat Jalan', 'Perawat Hemodialisa',
     'Pasien hemodialisa tidak dapat diterbitkan SEP karena rujukan tidak terbaca.',
     'high', 'Pendaftaran pasien terjadwal tertunda.',
     'Nomor rujukan sudah diperiksa ulang oleh petugas. Pesan galat sama pada dua pasien.',
     'Pendaftaran dilakukan manual setelah verifikasi ke petugas BPJS.',
     'resolved', 'Tim programmer SIMRS', 'Programmer Demo', 21, 'MP-DEMO-009',
     'Perbaikan dari programmer sudah diterapkan. Pendaftaran SEP kembali normal.'),
    ('i6', 22, 'Laboratorium', 'LABORATORIUM | Verifikasi Dokter Laboratorium', 'Analis laboratorium',
     'Tombol verifikasi tidak aktif untuk satu akun dokter.',
     'medium', 'Verifikasi hasil harus dilakukan oleh dokter lain.',
     'Akun lain berfungsi. Hak akses akun terkait perlu diperiksa.',
     'Verifikasi dititipkan ke dokter jaga.',
     'resolved', null, 'Operator Demo', 18, null,
     'Hak akses akun disesuaikan oleh admin sistem. Tombol verifikasi aktif kembali.'),
    ('i7', 6, 'Ruang Keuangan', 'KASIR | Penerimaan Harian Kasir', 'Petugas keuangan',
     'Total penerimaan harian berbeda dengan rekap manual selisih satu transaksi.',
     'high', 'Rekonsiliasi akhir hari tertunda.',
     'Selisih ditelusuri ke satu transaksi yang dibatalkan setelah tutup kasir.',
     'Rekap manual dipakai untuk sementara.',
     'open', null, null, null, 'MP-DEMO-021', null),
    ('i8', 3, 'Kiosk Pendaftaran Peserta', 'REGISTRASI | Registrasi', 'Petugas pendaftaran',
     'Kiosk kadang menampilkan layar kosong setelah pasien memilih poli tujuan.',
     'low', 'Pasien diarahkan ke loket manual.',
     'Terjadi dua kali dalam seminggu. Belum ada pola waktu yang jelas.',
     null,
     'open', null, 'Operator Demo', null, null, null)
  ) as v(key, days_ago, unit, menu, reporter, summary, priority, impact, initial_check, workaround, status, escalated_to, pic, resolved_days_ago, mp, final_note);

  create temp table demo_issue_map (key text, id uuid) on commit drop;

  with ins as (
    insert into public.issues (
      reported_date, unit_id, menu_ref_id, reporter, summary, priority, impact_note, initial_check, workaround,
      status, escalated_to, pic, resolved_date, mp_reference, final_note, created_by, created_at, updated_at
    )
    select
      public.today_wib() - s.days_ago, u.id, m.id, s.reporter, s.summary, s.priority::public.priority_level, s.impact,
      s.initial_check, s.workaround, s.status::public.issue_status, s.escalated_to, s.pic,
      case when s.resolved_days_ago is not null then public.today_wib() - s.resolved_days_ago end,
      s.mp, s.final_note, op_id,
      (public.today_wib() - s.days_ago) + time '09:00', (public.today_wib() - s.days_ago) + time '09:00'
    from demo_issue_src s
    join public.units u on u.name = s.unit
    left join public.menu_refs m on m.label = s.menu
    order by s.days_ago desc
    returning id, summary
  )
  insert into demo_issue_map (key, id)
  select s.key, ins.id from ins join demo_issue_src s on s.summary = ins.summary;

  get diagnostics n_issues = row_count;
  if n_issues <> 8 then raise exception 'Expected 8 demo issues, inserted %', n_issues; end if;

  -- ISSUE EVENTS -----------------------------------------------------------
  insert into public.issue_events (issue_id, event_type, body, created_by, created_at)
  select map.id, e.event_type::public.issue_event_type, e.body,
         case when e.event_type = 'programmer_reply' then pr_id else op_id end,
         (public.today_wib() - e.days_ago) + e.at::time
  from (values
    ('i1', 'note', 'Dicoba di dua komputer dan dua peramban, gejala sama.', 18, '10:15'),
    ('i1', 'status_change', 'Status: Terbuka -> Dalam proses', 18, '10:20'),
    ('i1', 'escalation', 'Diteruskan ke tim programmer SIMRS beserta rekaman layar tanpa data pasien.', 17, '08:40'),
    ('i1', 'status_change', 'Status: Dalam proses -> Diteruskan / menunggu analisis', 17, '08:41'),
    ('i1', 'programmer_reply', 'Sedang ditelusuri. Dugaan awal ada pada cache daftar triage. Mohon kabari jika gejala berubah.', 16, '14:05'),
    ('i2', 'note', 'Perubahan kuota diulang di jam berbeda, hasil tetap sama.', 14, '11:30'),
    ('i2', 'status_change', 'Status: Terbuka -> Dalam proses', 14, '11:35'),
    ('i3', 'note', 'Status berubah sendiri setelah beberapa menit. Menunggu konfirmasi radiografer apakah masih terjadi.', 10, '13:10'),
    ('i3', 'status_change', 'Status: Terbuka -> Menunggu user', 10, '13:12'),
    ('i4', 'note', 'Pengukuran waktu muat ditambah dua hari lagi sebelum diteruskan.', 7, '15:00'),
    ('i4', 'status_change', 'Status: Terbuka -> Dipantau', 7, '15:02'),
    ('i5', 'escalation', 'Diteruskan ke tim programmer SIMRS.', 25, '09:30'),
    ('i5', 'programmer_reply', 'Penyebab ditemukan pada format nomor rujukan. Perbaikan akan dirilis hari ini.', 22, '16:20'),
    ('i5', 'status_change', 'Status: Diteruskan / menunggu analisis -> Selesai', 21, '09:10'),
    ('i6', 'note', 'Hak akses akun dibandingkan dengan akun dokter lain. Ada satu peran yang belum terpasang.', 21, '10:00'),
    ('i6', 'status_change', 'Status: Terbuka -> Selesai', 18, '14:00'),
    ('i7', 'note', 'Selisih ditelusuri ke satu transaksi yang dibatalkan setelah tutup kasir. Menunggu data dari bagian keuangan.', 5, '09:45')
  ) as e(key, event_type, body, days_ago, at)
  join demo_issue_map map on map.key = e.key;

  -- WORK LOGS --------------------------------------------------------------
  insert into public.work_logs (
    log_date, start_time, end_time, unit_id, menu_ref_id, category_id, description, result, obstacle,
    follow_up, coordinated_with, mp_reference, status, notes, issue_id, created_by
  )
  select d.day, v.st::time, v.en::time, u.id, m.id, c.id, v.description, v.result, v.obstacle,
         v.follow_up, v.coord, v.mp, v.status::public.work_log_status, v.notes, map.id, op_id
  from (values
    (0, '08:00', '09:00', 'IGD', 'EMR | Daftar Triage Pasien', 'Monitoring SIMRS',
     'Memantau daftar triage pada jam awal shift dan mencatat waktu muat halaman.', 'Waktu muat rata-rata 6 detik.', 'Daftar baru terlihat setelah muat ulang.', 'Lanjut pantau besok pagi.', null, 'MP-DEMO-014', 'in_progress', null, 'i1'),
    (0, '10:00', '11:00', 'Kiosk Pendaftaran Peserta', 'REGISTRASI | Registrasi', 'Bantuan teknis',
     'Memeriksa kiosk pendaftaran yang menampilkan layar kosong setelah pilih poli.', 'Kiosk dimulai ulang dan berfungsi.', 'Gejala muncul lagi setelah 40 menit.', 'Catat waktu kejadian berikutnya.', 'Petugas pendaftaran', null, 'waiting', null, 'i8'),
    (1, '08:30', '09:15', 'Ruang Keuangan', 'KASIR | Penerimaan Harian Kasir', 'Pengecekan data',
     'Membandingkan total penerimaan harian dengan rekap manual petugas keuangan.', 'Selisih satu transaksi teridentifikasi.', 'Transaksi dibatalkan setelah tutup kasir.', 'Minta data pembatalan dari bagian keuangan.', 'Petugas keuangan', 'MP-DEMO-021', 'forwarded', 'Selisih bisa dilihat dari jam pembatalan transaksi.', 'i7'),
    (1, '13:00', '14:00', 'Apotik / Farmasi', 'FARMASI | Daftar Resep Pasien', 'Edukasi user',
     'Menjelaskan cara memakai filter tanggal agar daftar resep lebih cepat dimuat.', 'Apoteker memahami cara memakai filter.', null, null, 'Apoteker', null, 'done', null, null),
    (2, '09:00', '10:30', 'Poli Mata', 'REGISTRASI | Pengaturan Kuota Poli', 'Troubleshooting',
     'Mengulang pengaturan kuota poli hari Kamis dan memeriksa apakah tersimpan.', 'Kuota tidak tersimpan, kembali ke angka awal.', 'Masalah terulang pada percobaan kedua.', 'Teruskan ke programmer bila masih terjadi.', 'Petugas pendaftaran', 'MP-DEMO-017', 'in_progress', null, 'i2'),
    (2, '11:00', '11:45', 'Laboratorium', 'LABORATORIUM | Dasbor Laboratorium', 'Monitoring SIMRS',
     'Memeriksa dasbor laboratorium untuk memastikan hasil tampil tanpa jeda.', 'Dasbor normal.', null, null, null, null, 'done', null, null),
    (3, '08:00', '09:30', 'Radiologi', 'RADIOLOGI | Verifikasi Hasil Expertise', 'Identifikasi kendala',
     'Memeriksa hasil expertise yang sudah diverifikasi tetapi statusnya belum berubah.', 'Status berubah setelah beberapa menit.', 'Jeda sinkronisasi status.', 'Tunggu konfirmasi radiografer.', 'Radiografer', null, 'waiting', null, 'i3'),
    (3, '10:00', '12:00', 'Kiosk Pendaftaran Peserta', 'REGISTRASI | Registrasi', 'Pendampingan user',
     'Mendampingi petugas baru memakai alur registrasi pasien rawat jalan.', 'Petugas dapat melakukan registrasi mandiri.', null, 'Ulangi pendampingan untuk alur rujukan.', 'Petugas pendaftaran', null, 'done', null, null),
    (4, '09:00', '10:00', 'IGD', 'EMR | IGD', 'Pendampingan user',
     'Mendampingi perawat IGD mengisi data kunjungan pada jam ramai.', 'Pengisian selesai tanpa kendala.', null, null, 'Perawat IGD', null, 'done', null, null),
    (4, '14:00', '15:00', 'Administrasi Radiologi', 'RADIOLOGI | Dasbor Radiologi', 'Pelaporan',
     'Menyusun rekap jumlah pemeriksaan radiologi mingguan dari dasbor.', 'Rekap dikirim ke koordinator.', null, null, 'Koordinator radiologi', null, 'done', null, null),
    (5, '08:30', '10:00', 'Hemodialisa', 'EMR | Rawat Jalan', 'Konfigurasi / pembaruan',
     'Memeriksa pendaftaran pasien terjadwal setelah perbaikan dari programmer.', 'Pendaftaran SEP berhasil pada uji coba.', null, 'Pantau pendaftaran dua hari ke depan.', 'Perawat Hemodialisa', 'MP-DEMO-009', 'done', null, 'i5'),
    (5, '13:00', '14:00', 'Ruang Sudirman', 'LAPORAN | Laporan Kunjungan', 'Bantuan teknis',
     'Membantu mencetak laporan kunjungan bulanan ke format yang diminta.', 'Laporan tercetak sesuai format.', null, null, 'Petugas ruangan', null, 'done', null, null),
    (6, '09:00', '10:00', 'Laboratorium', 'LABORATORIUM | Verifikasi Dokter Laboratorium', 'Koordinasi',
     'Berkoordinasi dengan admin sistem soal tombol verifikasi akun dokter.', 'Hak akses disesuaikan.', null, null, 'Admin sistem', null, 'done', null, 'i6'),
    (6, '11:00', '12:00', 'Poli Mata', 'REGISTRASI | Pengaturan Kuota Poli', 'Identifikasi kendala',
     'Mencatat gejala perubahan kuota yang tidak tersimpan beserta langkah pengulangannya.', 'Langkah pengulangan tercatat.', 'Belum diketahui penyebabnya.', 'Buat catatan issue.', null, null, 'forwarded', null, 'i2'),
    (7, '08:00', '09:00', 'Kiosk Pendaftaran Peserta', 'REGISTRASI | Registrasi', 'Monitoring SIMRS',
     'Pengecekan rutin kiosk dan antrean pagi.', 'Semua kiosk berfungsi.', null, null, null, null, 'done', null, null),
    (7, '10:30', '11:30', 'Apotik / Farmasi', 'FARMASI | Daftar Resep Pasien', 'Identifikasi kendala',
     'Mengukur waktu muat daftar resep pada jam sibuk.', 'Rata-rata 18 detik pada pukul 10.30.', 'Lambat hanya pada jam sibuk.', 'Ukur lagi di luar jam sibuk.', 'Apoteker', null, 'in_progress', null, 'i4'),
    (8, '09:00', '10:00', 'IGD', 'EMR | Template SOAP', 'Edukasi user',
     'Menjelaskan penggunaan template SOAP kepada perawat IGD yang baru bergabung.', 'Perawat memahami cara memakai template.', null, null, 'Perawat IGD', null, 'done', 'Peserta lebih cepat paham dengan contoh langsung.', null),
    (8, '13:30', '14:30', 'Radiologi', 'RADIOLOGI | Dasbor Radiologi', 'Pengecekan data',
     'Mencocokkan jumlah pemeriksaan di dasbor dengan daftar kerja radiografer.', 'Jumlah sama.', null, null, 'Radiografer', null, 'done', null, null),
    (9, '08:30', '10:00', 'Hemodialisa', 'EMR | Rawat Jalan', 'Troubleshooting',
     'Menelusuri kegagalan penerbitan SEP pada pasien terjadwal.', 'Penyebab mengarah ke format nomor rujukan.', 'Pesan galat sama pada dua pasien.', 'Teruskan ke programmer.', 'Perawat Hemodialisa', 'MP-DEMO-009', 'forwarded', null, 'i5'),
    (10, '09:00', '11:00', 'Ruang Sudirman', 'LAPORAN | Laporan Pendaftaran', 'Pelaporan',
     'Menyiapkan laporan pendaftaran rawat inap untuk rapat bulanan.', 'Laporan selesai dan dikirim.', null, null, 'Kepala ruangan', null, 'done', null, null),
    (10, '13:00', '14:00', 'Kiosk Pendaftaran Peserta', 'REGISTRASI | Rujukan', 'Pendampingan user',
     'Mendampingi petugas memeriksa nomor rujukan sebelum registrasi.', 'Petugas dapat memeriksa mandiri.', null, null, 'Petugas pendaftaran', null, 'done', null, null),
    (11, '08:00', '09:00', 'IGD', 'EMR | Daftar Triage Pasien', 'Identifikasi kendala',
     'Menelusuri daftar triage yang tidak menampilkan pasien baru.', 'Gejala terkonfirmasi di dua komputer.', 'Penyebab belum diketahui.', 'Buat catatan issue dan teruskan.', 'Perawat IGD', 'MP-DEMO-014', 'forwarded', null, 'i1'),
    (12, '09:00', '10:30', 'Laboratorium', 'EMR | Laboratorium', 'Analisis modul baru',
     'Mempelajari alur permintaan pemeriksaan laboratorium dari EMR sampai hasil.', 'Alur tercatat di analisis modul.', null, 'Konfirmasi alur ke analis.', 'Analis laboratorium', null, 'done', null, null),
    (12, '13:00', '14:00', 'Ruang Keuangan', 'KASIR | Penerimaan Harian Kasir', 'Pendampingan user',
     'Mendampingi petugas keuangan memakai filter periode pada penerimaan harian.', 'Petugas memahami filter.', null, null, 'Petugas keuangan', null, 'done', null, null),
    (13, '08:30', '09:30', 'Poli Mata', 'REGISTRASI | Registrasi', 'Bantuan teknis',
     'Mengganti printer label yang tidak terbaca oleh peramban.', 'Printer terbaca setelah pengaturan ulang.', null, null, 'Petugas poli', null, 'done', null, null),
    (14, '09:00', '10:00', 'Apotik / Farmasi', 'FARMASI | Daftar Resep Pasien', 'Pengecekan data',
     'Memeriksa kesesuaian jumlah resep harian antara daftar dan rekap manual.', 'Jumlah sesuai.', null, null, 'Apoteker', null, 'done', null, null),
    (15, '08:00', '09:00', 'Kiosk Pendaftaran Peserta', 'REGISTRASI | Registrasi', 'Monitoring SIMRS',
     'Pengecekan rutin kiosk dan antrean pagi.', 'Semua kiosk berfungsi.', null, null, null, null, 'done', null, null),
    (15, '10:00', '11:30', 'Administrasi Radiologi', 'LAPORAN | Laporan Kunjungan', 'Dokumentasi MP',
     'Mendokumentasikan langkah pemeriksaan laporan kunjungan untuk tim.', 'Dokumen selesai disusun.', null, null, 'Koordinator radiologi', 'MP-DEMO-005', 'done', null, null),
    (16, '09:00', '10:00', 'IGD', 'EMR | IGD', 'Observasi / belajar',
     'Mengamati alur pasien IGD dari registrasi sampai triage untuk memahami titik tunggu.', 'Dua titik tunggu tercatat.', null, 'Bahas dengan kepala IGD.', null, null, 'done', 'Titik tunggu terbanyak ada di pencarian data pasien lama.', null),
    (17, '13:00', '14:30', 'Laboratorium', 'LABORATORIUM | Verifikasi Dokter Laboratorium', 'Identifikasi kendala',
     'Memeriksa tombol verifikasi yang tidak aktif pada satu akun dokter.', 'Akun lain berfungsi, hak akses akun terkait dicurigai.', null, 'Koordinasi dengan admin sistem.', 'Analis laboratorium', null, 'forwarded', null, 'i6'),
    (18, '09:00', '10:00', 'Ruang Sudirman', 'LAPORAN | Laporan Kunjungan', 'Pelaporan',
     'Menyusun laporan kunjungan mingguan dan mengirim ke kepala ruangan.', 'Laporan terkirim.', null, null, 'Kepala ruangan', null, 'done', null, null),
    (19, '08:30', '10:00', 'Poli Mata', 'REGISTRASI | Pengaturan Kuota Poli', 'Konfigurasi / pembaruan',
     'Memperbarui kuota poli sesuai jadwal dokter baru.', 'Kuota tersimpan untuk hari Senin sampai Rabu.', null, null, 'Petugas pendaftaran', null, 'done', null, null),
    (20, '10:00', '11:00', 'Hemodialisa', 'EMR | Rawat Jalan', 'Pendampingan user',
     'Mendampingi perawat membuat jadwal kunjungan berulang pasien terjadwal.', 'Jadwal berhasil dibuat.', null, null, 'Perawat Hemodialisa', null, 'done', null, null),
    (21, '09:00', '10:00', 'Kiosk Pendaftaran Peserta', 'REGISTRASI | Registrasi', 'Edukasi user',
     'Memberi panduan singkat kepada petugas tentang cara melayani pasien yang kesulitan memakai kiosk.', 'Petugas paham alur bantuan manual.', null, null, 'Petugas pendaftaran', null, 'done', null, null)
  ) as v(n, st, en, unit, menu, cat, description, result, obstacle, follow_up, coord, mp, status, notes, issue_key)
  join demo_days d on d.n = v.n
  join public.units u on u.name = v.unit
  join public.activity_categories c on c.name = v.cat
  left join public.menu_refs m on m.label = v.menu
  left join demo_issue_map map on map.key = v.issue_key;

  get diagnostics n_logs = row_count;
  if n_logs <> 34 then raise exception 'Expected 34 demo work logs, inserted %', n_logs; end if;

  -- COORDINATIONS ----------------------------------------------------------
  insert into public.coordinations (
    coord_date, coord_time, with_whom, role_team, medium, topic, info_given, agreement, pic_deadline,
    follow_up_status, mp_reference, issue_id, created_by
  )
  select d.day, v.t::time, v.whom, v.role_team, v.medium, v.topic, v.info, v.agreement, v.pic_deadline,
         v.fu, v.mp, map.id, op_id
  from (values
    (0, '11:30', 'Tim programmer SIMRS', 'Programmer', 'WhatsApp', 'Perkembangan analisis daftar triage IGD',
     'Gejala dan langkah pengulangan sudah dikirim.', 'Programmer akan mengecek cache daftar triage.', 'Tim programmer, pekan ini', 'Menunggu hasil analisis', 'MP-DEMO-014', 'i1'),
    (2, '14:00', 'Petugas pendaftaran Poli Mata', 'Pengguna', 'Tatap muka', 'Kuota poli tidak tersimpan',
     'Operator menjelaskan masalah sedang dicatat dan kuota diatur manual dulu.', 'Kuota diatur manual oleh admin pendaftaran sampai masalah selesai.', 'Admin pendaftaran, sementara', 'Berjalan', 'MP-DEMO-017', 'i2'),
    (5, '15:00', 'Admin sistem', 'Admin', 'Telepon', 'Hak akses akun dokter laboratorium',
     'Nama peran yang belum terpasang disampaikan.', 'Admin akan menambahkan peran yang kurang.', 'Admin sistem, hari ini', 'Selesai', null, 'i6'),
    (9, '10:30', 'Petugas BPJS rumah sakit', 'Pengguna', 'Telepon', 'Verifikasi nomor rujukan pasien terjadwal',
     'Format nomor rujukan yang gagal diterbitkan SEP.', 'Pendaftaran manual dilakukan sampai perbaikan rilis.', 'Petugas BPJS, hari ini', 'Selesai', 'MP-DEMO-009', 'i5'),
    (12, '09:30', 'Koordinator radiologi', 'Pengguna', 'Tatap muka', 'Format rekap pemeriksaan mingguan',
     'Contoh rekap dari dasbor diperlihatkan.', 'Format disetujui dan dikirim tiap Jumat.', 'Operator, tiap Jumat', 'Selesai', null, null),
    (16, '13:30', 'Kepala IGD', 'Pengguna', 'Tatap muka', 'Titik tunggu alur pasien IGD',
     'Hasil observasi dua titik tunggu.', 'Kepala IGD ingin pencarian pasien lama dibahas lebih lanjut.', 'Operator, pekan depan', 'Berjalan', null, null)
  ) as v(n, t, whom, role_team, medium, topic, info, agreement, pic_deadline, fu, mp, issue_key)
  join demo_days d on d.n = v.n
  left join demo_issue_map map on map.key = v.issue_key;

  -- MODULE ANALYSES --------------------------------------------------------
  insert into public.module_analyses (
    analysis_date, module_area, submodule, unit_user, scenario, user_need, prerequisites, test_steps,
    expected_result, observed_result, gap_risk, recommendation, confirmed_by, analysis_status, mp_reference, created_by
  )
  select d.day, v.module_area, v.submodule, v.unit_user, v.scenario, v.user_need, v.prereq, v.steps,
         v.expected, v.observed, v.gap, v.reco, v.confirmed, v.status, v.mp, op_id
  from (values
    (12, 'EMR', 'Laboratorium', 'Laboratorium',
     'Permintaan pemeriksaan laboratorium dari dokter sampai hasil terverifikasi.', 'Dokter ingin hasil terlihat segera setelah diverifikasi.',
     'Pasien uji fiktif dengan permintaan laboratorium rutin.', '1. Buat permintaan. 2. Input hasil. 3. Verifikasi dokter. 4. Cek tampilan di EMR.',
     'Hasil tampil di EMR setelah verifikasi.', 'Hasil tampil setelah verifikasi, jeda sekitar satu menit.', 'Jeda sinkronisasi belum jelas penyebabnya.',
     'Ukur jeda pada beberapa percobaan sebelum ditanyakan ke programmer.', 'Analis laboratorium', 'Menunggu konfirmasi', 'MP-DEMO-030'),
    (16, 'EMR', 'IGD', 'IGD',
     'Alur pasien IGD dari registrasi sampai triage.', 'Perawat ingin mengurangi waktu mencari data pasien lama.',
     'Akun perawat IGD.', '1. Registrasi pasien. 2. Cari data pasien lama. 3. Isi triage.',
     'Data pasien lama ditemukan dalam beberapa detik.', 'Pencarian memakai beberapa kata kunci sebelum ketemu.', 'Pencarian dengan nama saja kurang efektif.',
     'Latih petugas memakai nomor identitas internal yang tidak memuat data pasien pada catatan.', 'Kepala IGD', 'Selesai dianalisis', null),
    (19, 'REGISTRASI', 'Pengaturan Kuota Poli', 'Poli Mata',
     'Mengubah kuota poli mingguan.', 'Petugas ingin kuota bisa diubah tanpa bantuan admin.',
     'Akses pengaturan kuota.', '1. Buka pengaturan. 2. Ubah kuota. 3. Simpan. 4. Cek ulang.',
     'Kuota tersimpan.', 'Tersimpan untuk hari tertentu, tidak untuk Kamis.', 'Ada kemungkinan kondisi khusus pada hari tertentu.',
     'Dokumentasikan hari yang gagal dan teruskan ke programmer.', 'Petugas pendaftaran', 'Perlu tindak lanjut', 'MP-DEMO-017')
  ) as v(n, module_area, submodule, unit_user, scenario, user_need, prereq, steps, expected, observed, gap, reco, confirmed, status, mp)
  join demo_days d on d.n = v.n;

  -- TASKS ------------------------------------------------------------------
  insert into public.tasks (title, description, priority, status, due_date, issue_id, completed_at, created_by)
  select v.title, v.description, v.priority::public.priority_level, v.status::public.task_status,
         case when v.due_offset is not null then public.today_wib() + v.due_offset end,
         map.id,
         case when v.status = 'done' then now() - interval '2 days' end,
         op_id
  from (values
    ('Ukur waktu muat daftar resep di luar jam sibuk', 'Bandingkan dengan pengukuran jam sibuk.', 'low', 'todo', 3, 'i4'),
    ('Minta data pembatalan transaksi ke bagian keuangan', null, 'high', 'in_progress', 1, 'i7'),
    ('Catat waktu kejadian layar kosong kiosk', 'Tulis jam dan poli tujuan yang dipilih.', 'medium', 'in_progress', 2, 'i8'),
    ('Kirim rekap radiologi mingguan', null, 'medium', 'todo', 4, null),
    ('Jadwalkan pendampingan alur rujukan', null, 'medium', 'todo', -1, null),
    ('Pantau pendaftaran pasien hemodialisa', null, 'low', 'done', null, 'i5'),
    ('Perbarui catatan alur registrasi', null, 'low', 'done', null, null),
    ('Konfirmasi alur laboratorium ke analis', null, 'medium', 'todo', 7, null)
  ) as v(title, description, priority, status, due_offset, issue_key)
  left join demo_issue_map map on map.key = v.issue_key;

  -- NOTES ------------------------------------------------------------------
  insert into public.notes (title, content, tags, is_pinned, created_by)
  values
    ('Alur registrasi rawat jalan',
     E'1. Cari pasien di menu Registrasi.\n2. Periksa nomor rujukan.\n3. Pilih poli dan dokter.\n4. Cetak label.\nCatatan: jika rujukan tidak terbaca, cek ulang format nomor sebelum menghubungi programmer.',
     array['alur-registrasi', 'panduan'], true, op_id),
    ('Langkah dasar sebelum melapor ke programmer',
     E'- Ulangi masalah di dua komputer.\n- Catat waktu kejadian.\n- Ambil tangkapan layar tanpa data pasien.\n- Tulis langkah pengulangan.',
     array['panduan', 'issue'], true, op_id),
    ('Pertanyaan untuk analis laboratorium',
     E'Apakah hasil perlu diverifikasi dua kali untuk pemeriksaan tertentu? Bagaimana alur ulang pemeriksaan?',
     array['laboratorium'], false, op_id),
    ('Daftar poli dengan kuota khusus',
     E'Poli Mata memakai kuota berbeda pada hari Kamis. Konfirmasi ulang dengan petugas pendaftaran sebelum mengubah.',
     array['kuota', 'registrasi'], false, op_id),
    ('Jam sibuk SIMRS',
     E'Beban tertinggi terlihat pukul 10.00 sampai 12.00. Hindari pembaruan konfigurasi pada jam ini.',
     array['monitoring'], false, op_id);

  raise notice 'Demo data ready: % work logs, % issues.', n_logs, n_issues;
end
$$;
