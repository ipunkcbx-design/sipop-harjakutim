# Pemetaan Field Form BB — INPUT PM ISP ONLINE

Dokumen ini memisahkan field yang benar-benar tersedia pada form web saat ini dari nama field historis yang terlihat pada contoh record Supabase id 94. Pemetaan ini belum mengaktifkan INSERT.

## 1. Identitas

| Field UI / draft | Kolom tabel | form_sections.identitas | raw_payload |
|---|---|---|---|
| Nomor WO | no_wo | no_wo | no_wo |
| Tanggal pelaksanaan | tanggal_pelaksanaan | tanggal_pelaksanaan | tanggal_pelaksanaan |
| Nama POP | nama_pop | nama_pop | nama_pop |
| Kode POP | kode_pop | belum ada pada contoh identitas | belum terlihat pada raw_payload contoh |
| Kategori POP | kategori_pop | kategori_pop | kategori_pop |
| Area | area | area | area |
| Building | building | building | building |
| Nama pelaksana | nama_pelaksana | nama_pelaksana | nama_pelaksana |

## 2. Rectifier

| Field UI / draft | form_sections | raw_payload historis |
|---|---|---|
| Rectifier 1 merk | rectifier_1.merk | merk_rectifier |
| Rectifier 1 tegangan | rectifier_1.tegangan | tegangan_rectifier |
| Rectifier 1 kapasitas | rectifier_1.kapasitas_rectifier | kapasitas_rectifier |
| Rectifier 1 load | rectifier_1.load_rectifier | load_rectifier |
| Rectifier 1 utilisasi | rectifier_1.presentase_utilisasi | presentase_utilisasi_recti |
| Rectifier 1 jumlah slot | rectifier_1.jumlah_slot | jumlah_slot_modul |
| Rectifier 1 jumlah modul power | rectifier_1.jumlah_modul_terpasang | jumlah_modul_power_terpasang |
| Rectifier 1 tipe rectifier | belum ada field setara yang terkonfirmasi | belum ada field setara yang terkonfirmasi |
| Rectifier 2 merk | rectifier_2.merk | merk_rectifier_2 |
| Rectifier 2 tegangan | rectifier_2.tegangan | tegangan_rectifier_2 |
| Rectifier 2 kapasitas | rectifier_2.kapasitas_rectifier | kapasitas_rectifier_2 |
| Rectifier 2 load | rectifier_2.load_rectifier | load_rectifier_2 |
| Rectifier 2 utilisasi | rectifier_2.presentase_utilisasi | presentasi_utilisasi_recti_2 |
| Rectifier 2 jumlah slot | rectifier_2.jumlah_slot | jumlah_slot_modul_2 |
| Rectifier 2 jumlah modul power | rectifier_2.jumlah_modul_terpasang | jumlah_modul_power_terpasang_2 |
| Rectifier 2 tipe rectifier | belum ada field setara yang terkonfirmasi | tipe_modul_power_2 / tipe_modul_control_2 adalah tipe modul, bukan tipe rectifier |

Catatan: draft UI saat ini tidak memiliki input eksplisit untuk modul control atau kapasitas modul terpasang. Jangan menyalin nilai field tersebut dari record lain atau mengarangnya.

## 3. Baterai

| Field UI / draft | form_sections.baterai | raw_payload historis |
|---|---|---|
| Merk baterai | bank_1_merk | merk_batre_bank_1 |
| Tipe baterai | bank_1_tipe | tipe_batre_1 |
| Jumlah string | belum ada field setara yang terkonfirmasi | belum ada field setara yang terkonfirmasi |
| Tegangan Pack 1 | bank_1_tegangan_pack | tegangan_pack_1 |
| Tegangan Pack 2 | bank_2_tegangan_pack | tegangan_pack_2 |
| Kondisi baterai | belum ada field setara yang terkonfirmasi | health_accu (makna harus dikonfirmasi sebelum dipakai) |

Draft UI belum mengumpulkan Bank 2 secara lengkap, jenis baterai, kapasitas bank, dan tegangan tiap unit baterai. Field-field tersebut tidak boleh diisi otomatis.

## 6. Summary Pekerjaan (form UI diperbarui)

Form kini memisahkan empat hal:
- `progress`: kegiatan yang dilakukan selama pekerjaan PM. Disimpan dalam `form_sections.kesimpulan.progress` dan `raw_payload.progress`.
- `temuan`: hanya diisi jika temuan belum dapat diselesaikan pada hari yang sama. Disimpan dalam `form_sections.kesimpulan.temuan`, `raw_payload.temuan`, dan kolom tabel `temuan`.
- `laporan_progress`: ringkasan laporan progress. Disimpan dalam `form_sections.kesimpulan.laporan_progress`, `raw_payload.laporan_progress`, dan kolom tabel `laporan_progress`.
- `rekomendasi`: tindak lanjut, disimpan dalam JSON dan kolom tabel yang sesuai.

Jika temuan sudah diselesaikan pada hari yang sama, petunjuk form meminta teknisi mencatatnya pada Progress dan Laporan Progress, bukan pada Temuan.

## 4. PLN / KWH

| Field UI / draft | form_sections.kwh_genset_ac | raw_payload historis |
|---|---|---|
| ID pelanggan | id_pel_listrik | id_pel_listrik |
| Total daya (VA) | daya_listrik_kwh | daya_listrik_kwh |
| Tegangan AC | belum ada field setara yang terkonfirmasi | belum ada field setara yang terkonfirmasi |
| Angka meter KWH | belum ada field setara yang terkonfirmasi | form_kwh / status_kwh tidak dianggap angka meter tanpa konfirmasi |

## 5. Genset dan AC

| Field UI / draft | form_sections.kwh_genset_ac | raw_payload historis |
|---|---|---|
| Status genset | ada_genset (boolean perlu normalisasi setelah nilai UI disepakati) | ada_genset / status_genset (status_genset belum terlihat pada contoh raw_payload) |
| Merk genset | merk_genset | merk_genset |
| Kapasitas genset | kapasitas_genset | kapasitas_genset |
| Hasil running test | belum ada field setara yang terkonfirmasi | hour_meter / fuel_level bukan pengganti hasil running test |
| Status AC | status_ac_pop | status_ac_pop |
| Suhu ruangan | suhu_ruangan | suhu_ruangan |
| Catatan AC | belum ada field setara yang terkonfirmasi | belum ada field setara yang terkonfirmasi |

## 7. Kesimpulan

| Field UI / draft | Kolom tabel | form_sections.kesimpulan | raw_payload |
|---|---|---|---|
| Status PM | status_pm | belum ada field status_pm pada contoh kesimpulan | belum ada field status_pm yang terkonfirmasi |
| Temuan | temuan | temuan | temuan |
| Rekomendasi | rekomendasi | rekomendasi | rekomendasi |
| Progress / kegiatan dilakukan | belum ada pada contoh kesimpulan (ditambahkan sebagai key baru) | progress (key sudah ada pada raw_payload historis) |
| Temuan | temuan | temuan |
| Laporan Progress | laporan_progress | laporan_progress |
| Rekomendasi | rekomendasi | rekomendasi |
| Catatan tambahan | belum ada padanan pasti | belum ada padanan pasti |

Jangan memetakan catatan tambahan menjadi laporan_progress sebelum arti dan aturan pengisiannya disepakati.

## 8. Dokumentasi foto

Form web saat ini mengumpulkan enam kategori: `rectifier`, `baterai`, `genset`, `ac`, `before`, dan `after`. Sampel historis memakai nama yang lebih spesifik, misalnya `foto_rectifier`, `foto_display_rectifier`, `foto_batre_bank_1`, `foto_genset_run`, `foto_before_kebersihan_no_1`, dan `foto_after_kebersihan_no_1`.

Kategori foto UI belum cukup untuk memilih satu nama field historis secara aman pada seluruh jenis dokumentasi. Perlu keputusan apakah foto disimpan dalam daftar JSON referensi Storage baru atau ditautkan ke field foto historis yang tepat. Jangan masukkan data URL base64 ke `raw_payload`.

## 9. Keputusan sebelum submit online

1. Lengkapi/konfirmasi field UI yang belum tersedia jika memang wajib untuk laporan operasional.
2. Sepakati makna dan nilai Enum untuk status rectifier, status genset, status AC, status PM, dan kondisi baterai.
3. Konfirmasi field progres pekerjaan: form saat ini memiliki `catatan`, tetapi belum ada input terpisah bernama `progress` atau `laporan_progress`.
4. Jalankan dan verifikasi migration Storage/RLS sebelum upload foto atau INSERT online.
5. Verifikasi mekanisme pembuatan PDF dan kolom tujuan link PDF. Fungsi cetak browser saat ini belum membuat file PDF server-side.
6. Setelah seluruh poin diverifikasi, implementasikan payload builder, upload, INSERT idempotent, PDF, dan retry. Sampai saat itu draft lokal tetap dipertahankan.
