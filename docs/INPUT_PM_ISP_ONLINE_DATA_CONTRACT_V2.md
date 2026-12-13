# Kontrak Payload Supabase — Form BB 9 Tahap (Sumber Aktual)

Tanggal audit: 13 Desember 2026

## Status dan sumber kebenaran

Dokumen ini menggantikan pemetaan field ringkas sebelumnya untuk proses implementasi INPUT PM ISP ONLINE. Sumber aktual yang diperiksa adalah `preview/form-bb-9-tahap.html` pada branch `preview-pages`, SHA `3666489f52a133e612c8256831ee671507e00b41`.

**Form BB 9 tahap yang telah diuji pengguna adalah sumber kebenaran.** Jangan menggunakan kontrak ringkas lama atau record historis id 94 untuk memangkas field.

Implementasi saat ini masih preview: teks disimpan di localStorage, foto di IndexedDB. Belum ada payload submit online ke Supabase.

## Struktur tahap

| Tahap | Kelompok sumber | Catatan |
|---|---|---|
| 1 | Identitas Pekerjaan | NO WO, tanggal, pelaksana, POP, kategori, building, area |
| 2 | Form Rectifier | Rectifier 1 dan opsi Rectifier 2; modul, kapasitas, load, utilisasi, tegangan, foto |
| 3 | FORM BATRE | Bank 1–14; merk, jenis, tipe, kapasitas, tegangan pack, 4 tegangan unit, foto, kondisi ada bank berikutnya |
| 4 | FORM KWH + FORM GENSET | KWH/PLN dan detail genset, aki, pengukuran tegangan/arus berbeban dan tanpa beban, foto |
| 5 | FORM AIRCON + Form Grounding | AC 1–8, spesifikasi, serial number, tanggal, enam kategori foto per AC, temuan/status AC; pengukuran grounding dan foto |
| 6 | Form Perangkat + Form Inverter | Perangkat 1–20; inverter, input/output, status, foto |
| 7 | FORM ACPDB + FORM DCPDB | ACPDB 1/3 phasa, MCB utama dan cabang; DCPDB hingga 5 panel, Single/Coupled dan cabang; arrester dan foto |
| 8 | FORM Room Layout + FORM SLD | Dokumen teknis room layout dan single line diagram |
| 9 | FORM ENVIRONMENT + Form Dokumentasi | Suhu, alarm, pintu, APAR, kondisi bangunan; foto before/proses/after; Progress, Laporan Progress, Temuan, Rekomendasi, Tanda Tangan |

## Inventaris field statis pada deklarasi awal groups

Jumlah berikut adalah field yang dideklarasikan langsung sebelum field dinamis ditambahkan. Ini bukan total akhir seluruh kontrol setelah generator Bank, AC, perangkat, ACPDB, dan DCPDB berjalan.

| Kelompok | Field statis awal |
|---|---:|
| Identitas Pekerjaan | 7 |
| Form Rectifier | 25 |
| FORM BATRE | 32 |
| FORM KWH | 16 |
| FORM GENSET | 34 |
| FORM AIRCON | 130 |
| Form Grounding | 4 |
| Form Perangkat | 0 (dibangun dinamis) |
| Form Inverter | 13 |
| FORM ACPDB | 25 |
| FORM DCPDB | 2 (dibangun dinamis) |
| Form Room Layout | 1 |
| Form SLD | 1 |
| FORM ENVIRONMENT | 28 |
| Form Dokumentasi | 17 |

## Field dinamis wajib dipertahankan

- Battery Bank: pola field Bank 1 sampai 14. Tiap bank mencakup merk, jenis, tipe, kapasitas, tegangan pack, tegangan unit 1–4, foto, serta pertanyaan apakah bank berikutnya ada.
- AC: AC 1 sampai 8. Tiap unit mencakup merk, tipe, jenis, PK, freon, tahun manufaktur, tanggal instalasi, serial indoor/outdoor, foto indoor/outdoor/nameplate/filter-cleaning/pengukuran suhu/setelah PM. Ditambah Temuan dan Rekomendasi AC serta Status AC POP.
- Perangkat: Perangkat 1 sampai 20; perangkat pertama langsung tersedia dan perangkat berikutnya menggunakan pertanyaan keberadaan. Tiap perangkat memuat merk/hostname, type, sumber power, status, dan foto.
- ACPDB: pilihan 1 Phasa atau 3 Phasa. Fasa aktif menampilkan MCB utama dan jumlah cabang fase terkait. Cabang maksimum 8 per fase; tiap cabang memiliki merk, nama beban, kapasitas, load, utilisasi.
- DCPDB: hingga 5 panel. Setiap panel memuat jenis panel, ID/nama, sumber input rectifier, tegangan input DC, MCB utama, load/utilisasi, konfigurasi cabang Single (maksimum 12) atau Coupled (dua kelompok rectifier masing-masing maksimum 6), arrester, kondisi terminal/kabel, dan dokumentasi.
- Form dokumentasi: empat foto Before, empat Proses, empat After, Progress, Laporan Progress, Temuan, Rekomendasi, Tanda Tangan.

## Cara menyimpan payload di Supabase

Satu laporan = satu row di `public.trx_form_bb`.

- `form_sections jsonb`: menyimpan semua jawaban form 9 tahap secara lengkap, terstruktur per kelompok dan nama field sumber. Jangan membuang field dinamis atau nilai yang tersembunyi karena kondisi; nilai yang pernah diisi harus tetap dapat dipulihkan sesuai aturan final.
- Kolom legacy di `trx_form_bb`: hanya diisi jika padanan semantik dan satuan sudah terverifikasi.
- `raw_payload jsonb`: opsional untuk payload asli/compatibility; jangan masukkan base64 atau binary foto.
- Foto/dokumen: upload binary ke Storage privat; JSON hanya menyimpan metadata/path. Tanda tangan perlu diputuskan apakah disimpan sebagai file image di Storage atau struktur data terpisah yang aman.
- Metadata pengiriman: gunakan `client_submission_id` UUID stabil untuk idempotensi; identitas akun harus berasal dari sesi/JWT terverifikasi, bukan field email bebas dari browser.

## Ringkasan payload konseptual

```json
{
  "identitas": {},
  "rectifier": {
    "rectifier_1": {},
    "rectifier_2": {}
  },
  "battery_banks": [],
  "kwh": {},
  "genset": {},
  "air_conditioners": [],
  "grounding": {},
  "devices": [],
  "inverter": {},
  "acpdb": {},
  "dcpdb_panels": [],
  "room_layout": {},
  "sld": {},
  "environment": {},
  "documentation": {
    "before": [],
    "process": [],
    "after": [],
    "progress": "",
    "laporan_progress": "",
    "temuan": "",
    "rekomendasi": "",
    "signature_storage_path": null
  }
}
```

Objek di atas adalah rancangan normalisasi konseptual, bukan key payload yang sudah diterapkan. Implementasi harus menyimpan label/kunci sumber dengan pemetaan eksplisit agar tidak mengubah arti data. Daftar key final harus dihasilkan dari seluruh kontrol aktual dan diuji terhadap field yang dinamis.

## Aturan summary pekerjaan dari pengguna

- Progress = kegiatan yang dilakukan teknisi.
- Temuan hanya diisi jika belum diselesaikan pada hari yang sama.
- Jika temuan selesai di hari yang sama, catat di Progress dan Laporan Progress, bukan Temuan.
- Laporan Progress = ringkasan hasil pekerjaan.
- Rekomendasi = saran tindak lanjut untuk temuan yang belum selesai.

## Aturan operasional AppSheet-first

- AppSheet tetap menjadi jalur input utama produksi sampai SIPOP bebas bug kritis dan disetujui untuk cutover.
- Google Sheet, Apps Script/Webhook, dan integrasi AppSheet existing harus tetap berjalan.
- Migration harus additive/kompatibel; jangan rename/drop kolom legacy atau mengubah arti/satuan yang dipakai AppSheet.
- Sumber AppSheet dan SIPOP harus dapat dibedakan dan dicegah duplikasi.
- Pengujian SIPOP dilakukan tanpa mengganggu input harian AppSheet.

## Yang belum boleh diasumsikan

- Field Required/Valid If final belum disamakan dengan AppSheet.
- Enum dan aturan kondisional lengkap belum diaudit terhadap konfigurasi AppSheet.
- Rumus KWH dan rumus utilisasi harus dicocokkan dengan ekspresi AppSheet sebelum disahkan.
- Nama kelompok JSON final, struktur foto multi-file, serta penyimpanan tanda tangan masih perlu finalisasi.
- Belum ada submit online, Storage upload, atau PDF otomatis.

## Keamanan dan batas perubahan

Audit schema Supabase dilakukan read-only. Migration belum dijalankan. PR #6 tetap Draft. AppSheet tetap produksi utama. Dokumen ini mendeskripsikan kontrak aktual dan keputusan desain, bukan menyatakan integrasi sudah selesai.
