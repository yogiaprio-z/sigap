-- 01_units_categories.sql
-- Units come from the units that appear in the operator log. More can be added from the app.
insert into public.units (name) values
  ('Kiosk Pendaftaran Peserta'),
  ('IGD'),
  ('Radiologi'),
  ('Administrasi Radiologi'),
  ('Poli Mata'),
  ('Hemodialisa'),
  ('Laboratorium'),
  ('Ruang Sudirman'),
  ('Ruang Keuangan'),
  ('Apotik / Farmasi'),
  ('Lainnya')
on conflict (name) do nothing;

-- Categories come from the 'Kategori Aktivitas' dropdown of the operator log.
-- Colors are used as backgrounds under white text on the calendar, so each has contrast >= 4.5:1 with white (docs/09 section 2.4).
insert into public.activity_categories (name, color, sort_order) values
  ('Pendampingan user', '#1d4ed8', 1),
  ('Bantuan teknis', '#0e7490', 2),
  ('Identifikasi kendala', '#b91c1c', 3),
  ('Troubleshooting', '#c2410c', 4),
  ('Koordinasi', '#6d28d9', 5),
  ('Monitoring SIMRS', '#0369a1', 6),
  ('Pengecekan data', '#a16207', 7),
  ('Dokumentasi MP', '#4b5563', 8),
  ('Analisis modul baru', '#be185d', 9),
  ('Konfigurasi / pembaruan', '#15803d', 10),
  ('Edukasi user', '#4338ca', 11),
  ('Pelaporan', '#4d7c0f', 12),
  ('Observasi / belajar', '#78716c', 13)
on conflict (name) do nothing;
