> **Status dokumen:** Kontrak ringkas ini merupakan referensi historis dan tidak lagi menjadi sumber kebenaran implementasi. Gunakan `docs/INPUT_PM_ISP_ONLINE_DATA_CONTRACT_V2.md`, yang diaudit langsung dari Form BB 9 tahap pada branch `preview-pages`. Jangan gunakan daftar field ringkas di bawah untuk membatasi payload atau menghilangkan field.

# Kontrak Data — INPUT PM ISP ONLINE

## Prinsip sumber kebenaran

Form/menu **INPUT PM ISP ONLINE versi terbaru** adalah acuan utama untuk isi dan struktur laporan. Record historis `trx_form_bb` id 94 hanya referensi kompatibilitas; tidak boleh membatasi atau menghilangkan field dari form terbaru.

Jika kolom tabel lama tidak mewakili makna field baru secara tepat, simpan field tersebut dalam struktur JSON laporan terbaru (misalnya `form_sections`) dan jangan memaksakan pemetaan ke kolom lama.

Dokumen ini disusun dari markup form dan fungsi `saveFormBbDraft()` pada branch `feature/input-pm-isp-online`. Ini adalah kontrak form/draft yang terverifikasi, bukan pernyataan bahwa submit online sudah aktif.

## 1. Identitas pekerjaan

| Nama field | ID kontrol | Sumber |
|---|---|---|
| Nomor WO | `bbDraftWo` | Input teknisi |
| Tanggal pelaksanaan | `bbDraftDate` | Input teknisi |
| Nama POP | `bbDraftPop` | Pilihan Master POP |
| Kode POP | `bbDraftKode` | Master POP, otomatis |
| Kategori POP | `bbDraftKategori` | Master POP, otomatis |
| Area | `bbDraftArea` | Master POP, otomatis |
| Building | `bbDraftBuilding` | Master POP, otomatis |
| Nama pelaksana | `bbDraftPelaksana` | Input teknisi |

## 2. Pengukuran Rectifier

Form menyediakan dua kelompok terpisah: `rectifier_1` dan `rectifier_2`. Masing-masing memuat:

| Field | Kontrol Rectifier 1 | Kontrol Rectifier 2 |
|---|---|---|
| Merk / brand | `bbRect1Merk` | `bbRect2Merk` |
| Tipe rectifier | `bbRect1Tipe` | `bbRect2Tipe` |
| Tegangan (VDC) | `bbRect1Volt` | `bbRect2Volt` |
| Kapasitas (A) | `bbRect1Kapasitas` | `bbRect2Kapasitas` |
| Load (A) | `bbRect1Load` | `bbRect2Load` |
| Utilisasi (%) | `bbRect1Util` | `bbRect2Util` |
| Jumlah slot modul | `bbRect1Slot` | `bbRect2Slot` |
| Jumlah modul power | `bbRect1Modul` | `bbRect2Modul` |

**Catatan:** tipe rectifier adalah tipe unit rectifier, bukan otomatis tipe modul power atau control. Jumlah modul power juga tidak boleh dianggap sebagai jumlah modul control.

## 3. Pemeriksaan Baterai

| Field | ID kontrol |
|---|---|
| Merk baterai | `bb_baterai_merk` |
| Tipe baterai | `bb_baterai_tipe` |
| Jumlah string | `bb_baterai_jumlah_string` |
| Tegangan Pack 1 (VDC) | `bb_baterai_tegangan_pack_1` |
| Tegangan Pack 2 (VDC) | `bb_baterai_tegangan_pack_2` |
| Kondisi baterai | `bb_baterai_kondisi` |

Jangan menyimpulkan rincian bank, jenis, kapasitas, atau tegangan tiap unit yang tidak dikumpulkan oleh form ini.

## 4. PLN / KWH

| Field | ID kontrol |
|---|---|
| ID pelanggan | `bb_pln_kwh_id_pelanggan` |
| Total daya (VA) | `bb_pln_kwh_total_daya_kwh` |
| Tegangan AC (VAC) | `bb_pln_kwh_tegangan_ac` |
| Angka meter KWH | `bb_pln_kwh_meter_kwh` |

Nama kontrol `total_daya_kwh` saat ini berlabel Total daya (VA). Saat membangun payload, pertahankan nilai dan makna label yang ditampilkan; jangan mengubah satuan menjadi kWh.

## 5. Genset

| Field | ID kontrol |
|---|---|
| Status genset | `bb_genset_status` |
| Merk genset | `bb_genset_merk` |
| Kapasitas (kVA) | `bb_genset_kapasitas` |
| Hasil uji / running test | `bb_genset_hasil_uji` |

## 6. Pendingin ruangan (AC)

| Field | ID kontrol |
|---|---|
| Status AC | `bb_ac_status` |
| Suhu ruangan (°C) | `bb_ac_suhu_ruangan` |
| Catatan pemeriksaan | `bb_ac_catatan` |

## 7. Summary pekerjaan

| Field | ID kontrol | Aturan |
|---|---|---|
| Status PM | `bb_kesimpulan_status_pm` | Nilai saat ini berupa teks; enum belum ditetapkan |
| Progress / Kegiatan yang Dilakukan | `bb_kesimpulan_progress` | Isi kegiatan yang dilakukan selama PM |
| Temuan | `bb_kesimpulan_temuan` | Hanya isi jika temuan belum selesai pada hari yang sama |
| Laporan Progress | `bb_kesimpulan_laporan_progress` | Ringkasan hasil / tindak lanjut |
| Rekomendasi tindak lanjut | `bb_kesimpulan_rekomendasi` | Saran tindak lanjut |
| Catatan tambahan | `bb_kesimpulan_catatan` | Field tersendiri, jangan digabung ke progress/laporan progress |

Jika temuan ditemukan tetapi sudah diselesaikan pada hari yang sama, catat kegiatan pada Progress dan Laporan Progress; jangan masukkan ke Temuan.

## 8. Dokumentasi foto

Form menyediakan enam kategori foto:

- `rectifier`
- `baterai`
- `genset`
- `ac`
- `before`
- `after`

Foto dikompres oleh `formBbCompressPhoto()` menjadi JPEG data URL untuk penyimpanan draft lokal. Pada pengiriman online, data URL tidak boleh dimasukkan ke kolom JSON laporan. Upload binary foto ke bucket Storage privat, lalu simpan path referensinya dalam struktur dokumentasi laporan.

## 9. Bentuk draft yang saat ini tersimpan

Fungsi `saveFormBbDraft()` menyimpan kelompok berikut:

```text
draft_id
no_wo
tanggal_pelaksanaan
nama_pop
kode_pop
kategori_pop
area
building
nama_pelaksana
rectifier_1 { merk, tipe, tegangan, kapasitas, load, utilisasi, jumlah_slot, jumlah_modul }
rectifier_2 { merk, tipe, tegangan, kapasitas, load, utilisasi, jumlah_slot, jumlah_modul }
baterai { merk, tipe, jumlah_string, tegangan_pack_1, tegangan_pack_2, kondisi }
pln_kwh { id_pelanggan, total_daya_kwh, tegangan_ac, meter_kwh }
genset { status, merk, kapasitas, hasil_uji }
ac { status, suhu_ruangan, catatan }
kesimpulan { status_pm, progress, temuan, laporan_progress, rekomendasi, catatan }
photos { rectifier, baterai, genset, ac, before, after }
status_pm
saved_at
```

## 10. Aturan rancangan penyimpanan online

1. Pertahankan seluruh kelompok dan field form di atas tanpa dikurangi.
2. Gunakan satu record laporan per pengiriman; simpan seluruh struktur form terbaru dalam JSONB agar field yang belum punya kolom lama tetap terjaga.
3. Kolom tabel lama hanya diisi jika padanan semantik dan satuannya sudah benar-benar cocok.
4. Simpan foto di Storage privat dengan path terstruktur dan simpan path, kategori, nama file, serta metadata seperlunya pada data laporan.
5. Tambahkan identitas pengirim dan ID pengiriman unik untuk mencegah duplikasi saat retry.
6. Draft lokal harus tetap tersedia jika upload atau INSERT gagal.
7. Jangan aktifkan INSERT/submit online sampai kontrak ini ditinjau, migration Storage/RLS diverifikasi, dan strategi PDF otomatis ditetapkan.

## 11. Yang belum ditentukan

- Nilai baku/enum untuk Status PM, Status genset, Status AC, dan Kondisi baterai.
- Apakah field identitas teknisi harus diambil dari akun login atau tetap dari input Nama Pelaksana.
- Format nomor/ID unik untuk idempotensi pengiriman.
- Struktur metadata foto dan apakah perlu lebih dari satu foto per kategori.
- Mekanisme PDF otomatis (server-side/edge function) dan lokasi penyimpanan/link PDF.
- Konfirmasi apakah seluruh field opsional atau ada validasi wajib tambahan di luar Nomor WO, Tanggal, POP, dan Nama Pelaksana.

