# Pemetaan Field Form BB — INPUT PM ISP ONLINE

## Prinsip acuan data

**Form/menu INPUT PM ISP ONLINE versi terbaru adalah acuan utama struktur dan kelengkapan laporan.** Contoh record Supabase id 94 hanya dipakai sebagai referensi kompatibilitas terhadap data historis dan nama kolom yang sudah ada, bukan sebagai batasan untuk mengurangi atau mengubah kelengkapan form terbaru.

Jika field pada form terbaru belum memiliki pasangan di tabel/format historis, pertahankan field tersebut dalam struktur laporan baru (misalnya pada `form_sections` atau struktur payload yang disepakati). Jangan membuang, menyederhanakan, atau memaksa field baru agar menyerupai record 94. Untuk kolom tabel lama, isi hanya bila makna field benar-benar cocok; selain itu biarkan tidak dipetakan sampai skema penyimpanan diperluas atau disepakati.

Dokumen ini memetakan field form terbaru terhadap struktur historis yang tersedia. Pemetaan ini belum mengaktifkan INSERT.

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
3. Field `progress` dan `laporan_progress` kini sudah tersedia terpisah pada UI. Pemetaan `progress` ke `form_sections.kesimpulan.progress` merupakan penambahan key baru (belum terlihat pada sampel `form_sections` id 94), sedangkan `raw_payload.progress` dan `raw_payload.laporan_progress` sudah terlihat pada struktur historis. `catatan` tetap field terpisah dan jangan digabungkan ke dua field tersebut.
4. Jalankan dan verifikasi migration Storage/RLS sebelum upload foto atau INSERT online.
5. Verifikasi mekanisme pembuatan PDF dan kolom tujuan link PDF. Fungsi cetak browser saat ini belum membuat file PDF server-side.
6. Setelah seluruh poin diverifikasi, implementasikan payload builder, upload, INSERT idempotent, PDF, dan retry. Sampai saat itu draft lokal tetap dipertahankan.


## 10. Status verifikasi implementasi berikutnya

Pemeriksaan ulang terhadap fungsi `saveFormBbDraft()` pada branch `feature/input-pm-isp-online` mengonfirmasi nama field draft yang benar-benar disimpan oleh UI. Draft menyimpan:
- `rectifier_1` dan `rectifier_2`: `merk`, `tipe`, `tegangan`, `kapasitas`, `load`, `utilisasi`, `jumlah_slot`, `jumlah_modul`.
- `baterai`: `merk`, `tipe`, `jumlah_string`, `tegangan_pack_1`, `tegangan_pack_2`, `kondisi`.
- `pln_kwh`: `id_pelanggan`, `total_daya_kwh`, `tegangan_ac`, `meter_kwh`.
- `genset`: `status`, `merk`, `kapasitas`, `hasil_uji`.
- `ac`: `status`, `suhu_ruangan`, `catatan`.
- `kesimpulan`: `status_pm`, `progress`, `temuan`, `laporan_progress`, `rekomendasi`, `catatan`.

Catatan teknis:
- `tipe` pada draft rectifier belum dapat dianggap sebagai `modul_power` atau `modul_control`; jangan dipetakan ke salah satunya.
- `jumlah_modul` pada draft belum membedakan jumlah modul power dan control; jangan dipetakan ke kolom historis yang lebih spesifik tanpa keputusan.
- `tegangan_pack_1` dan `tegangan_pack_2` sudah punya kandidat pasangan historis, tetapi field baterai lainnya belum cukup untuk merekonstruksi detail Bank 1/Bank 2.
- Foto masih berupa data URL JPEG di draft lokal. Saat online nanti, setiap foto harus diunggah ke Storage dan payload hanya menyimpan path/URL referensi, bukan base64.
- Fungsi penyimpanan saat ini tetap hanya menyimpan draft ke `localStorage`; tidak ada INSERT Supabase dari fungsi ini.

Karena perbedaan granularitas tersebut, tahap aman berikutnya adalah menyepakati beberapa field UI yang ambigu dan daftar nilai status sebelum membuat payload INSERT. Jangan mengaktifkan tombol submit online berdasarkan tebakan pemetaan.
