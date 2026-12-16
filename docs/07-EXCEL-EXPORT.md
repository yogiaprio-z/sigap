# 07 — Excel export specification

Route: `GET /api/export/excel` (Node runtime, `export const runtime = 'nodejs'`, `export const maxDuration = 60`).
Query (validate with Zod): `from` (YYYY-MM-DD, req), `to` (req, >= from, max span 366 days), `sheets` (comma list of `work_logs,issues,coordinations,analyses,summary`, default all), `photos` (`1`/`0`, default `1`).
Auth required; operator only; uses the user's session (RLS). Never the service role.
Every data query pages through `.range()` in blocks of 1000 until a block is shorter (docs/04): a year of logs can exceed the 1000-row response limit and would otherwise be cut silently.
`maxDuration`: use 60 only if the current Vercel plan allows it; otherwise use the plan's maximum and lower the photo cap below.
Response headers: content type `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, `Content-Disposition: attachment; filename="Log_Operator_Site_SIMRS_<from>_<to>.xlsx"`.

## Sheets (names and headers must match the operator's existing workbook)
### "Log Harian" (rows from `work_logs` where `log_date` in range, ascending by date then `start_time` then `created_at`)
Headers, in order:
`Tanggal | Hari | Jam Mulai | Jam Selesai | Unit/Instalasi | Modul / Menu SIMRS | Kategori Aktivitas | Uraian Aktivitas / Langkah | Hasil / Output | Kendala / Temuan | Tindak Lanjut | Koordinasi dengan | Ref. MP / Tiket | Bukti / Dokumen | Status | Catatan / Pembelajaran`
- Tanggal: real Excel date, format `dd/mm/yyyy`. Hari: Indonesian day name.
- Bukti / Dokumen: text `"<n> foto — lihat sheet Lampiran Foto, no. <a>-<b>"` or `-`.
- Status: Indonesian label.

### "Issue Tracker" (issues with `reported_date` in range, or still open at export time — include both, ordered by `reported_date`)
`Tgl Dilaporkan | No. Referensi | Unit / Instalasi | Modul / Menu SIMRS | Pelapor / User | Ringkasan Kendala | Dampak / Prioritas | Pemeriksaan Awal | Tindakan / Solusi Sementara | Status | Eskalasi ke | PIC Tindak Lanjut | Tgl Selesai | Ref. MP | Hasil Akhir / Catatan`
- Dampak / Prioritas: `"<Prioritas label> - <impact_note>"` (or only the label when no note).

### "Koordinasi" (`coord_date` in range)
`Tanggal | Waktu | Dengan Siapa | Peran / Tim | Media | Topik / Kebutuhan | Informasi yang Disampaikan | Kesepakatan / Hasil | PIC & Batas Waktu | Status / Tindak Lanjut | Ref. MP / Bukti`

### "Analisis Modul" (`analysis_date` in range)
`Tanggal | Modul / Area | Submodul / Menu | Unit / User | Skenario / Proses Bisnis | Kebutuhan / Tujuan User | Prasyarat / Data Uji | Langkah Pengujian / Analisis | Hasil yang Diharapkan | Hasil yang Diamati | Gap / Kendala / Risiko | Rekomendasi / Tindak Lanjut | Dikonfirmasi oleh | Status Analisis | Ref. MP / Dokumen`

### "Rekap" (static numbers computed in code, not formulas)
Rows: Periode (from - to) · Catatan aktivitas · Kendala dilaporkan · Koordinasi tercatat · Kendala selesai pada periode · Kendala masih terbuka (saat export) · Analisis modul dibuat. Then a small table: aktivitas per unit, aktivitas per modul/area.

### "Lampiran Foto" (only if `photos=1`)
Columns: `No | Tanggal | Unit | Aktivitas | Keterangan Foto | Foto`.
- One row per photo, numbered continuously; the number is what "Log Harian > Bukti / Dokumen" refers to.
- "Aktivitas": first 80 chars of the description. Includes photos of work logs in range, and, if the issues sheet is selected, issue photos (prefix `[ISS-...]`), and, if the analyses sheet is selected, module analysis photos in range (prefix `[Analisis]`, text = module area + submodule).
- Image: downloaded via user session from Storage, resized with `sharp` to max 480 px wide, JPEG quality 70, embedded with ExcelJS `addImage` and placed inside a 320x240 px cell area (keep aspect ratio). Row height 190 pt.
- Hard cap 150 photos per export. If exceeded return HTTP 413 with JSON `{ error: 'Terlalu banyak foto. Persempit periode atau matikan foto.' }`; the UI shows it as a toast.
- Download images with concurrency 5; if one image fails, write "Foto tidak dapat dimuat" in the cell and continue.

## Styling (`lib/excel/styles.ts`)
Header row: bold white text on dark teal fill, wrap text, vertical center, thin borders. Data cells: wrap text, vertical top, thin borders. Freeze the header row. Auto filter on header. Column widths: date 12, short text 18-24, long text 45-60. Landscape page setup, fit to 1 page wide. Font Calibri 10. No colors beyond header and status text.

## Code structure
`lib/excel/workbook.ts` exports `buildWorkbook(data, options): Promise<ExcelJS.Workbook>`; each sheet in `lib/excel/sheets/*.ts` exports `addXSheet(workbook, rows)`. Builders are pure (no I/O) except `photos.ts`, which receives an `getImage(path)` function so it can be tested with a stub. Route handler only: validate -> load data -> build -> respond.

## Tests
Build a workbook with 3 fictional rows; assert sheet names, header arrays exactly as above, row counts, date cell type, Indonesian day names, and the "Bukti" text. Test photo cap error path.
