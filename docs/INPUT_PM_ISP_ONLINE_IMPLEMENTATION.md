# INPUT PM ISP ONLINE

## Tujuan

Mengubah alur PM ISP (Form BB) dari draft lokal menjadi input operasional online yang disimpan ke Supabase dan menghasilkan PDF final setelah pengiriman berhasil.

## Keputusan UX

- Nama menu teknisi: **INPUT PM ISP ONLINE**.
- Form tetap mobile-first; perubahan tidak boleh merusak tampilan HP yang sudah ada.
- Admin tetap dapat memantau daftar, detail, dokumentasi, dan PDF laporan.
- Teknisi hanya mendapatkan akses operasional yang diperlukan; menu administrasi tetap khusus Admin.
- Status pengiriman harus jelas: Draft, Mengirim, Berhasil Terkirim, Membuat PDF, PDF Siap, atau Gagal.
- Jangan menampilkan status berhasil sebelum Supabase mengonfirmasi penyimpanan.
- Kegagalan jaringan tidak boleh menghapus data input; simpan antrean lokal untuk dicoba kirim ulang.

## Kondisi kode saat ini (hasil audit)

- Menu Operasional sudah memuat navigasi `formbb`.
- Halaman PM ISP memiliki tombol **Buat Laporan PM**.
- Form saat ini adalah rancangan sembilan tahap dan `saveFormBbDraft()` hanya menyimpan ke `localStorage` dengan kunci `sipop_formbb_drafts_v1`.
- Draft browser saat ini memakai kelompok `rectifier_1`, `rectifier_2`, `baterai`, `pln_kwh`, `genset`, `ac`, dan `kesimpulan`; struktur ini belum sama dengan JSON historis.
- Daftar PM membaca data `appState.data.trx_form_bb`.
- Fungsi `exportFormBbReportPdf()` membuka jendela cetak dan memanggil print; ini bukan proses pembuatan PDF otomatis yang tersimpan di server.

## Hasil pemeriksaan record historis Supabase

Pengguna memberikan satu contoh aktual `public.trx_form_bb`, record **id 94**. Struktur `form_sections` yang terlihat pada record tersebut:

- `identitas`: `area`, `no_wo`, `building`, `nama_pop`, `kategori_pop`, `nama_pelaksana`, `tanggal_pelaksanaan`.
- `rectifier_1`: `merk`, `tegangan`, `jumlah_slot`, `modul_power`, `modul_control`, `load_rectifier`, `status_utilisasi`, `kapasitas_rectifier`, `presentase_utilisasi`, `jumlah_modul_terpasang`, `kapasitas_modul_terpasang`.
- `rectifier_2`: `ada` dan parameter rectifier kedua.
- `baterai`: status Bank 2, merk/tipe/jenis, unit Bank 1, kapasitas, dan tegangan pack.
- `kwh_genset_ac`: keberadaan AC/KWH/Genset, data genset, data listrik, status AC, dan suhu ruangan.
- `kesimpulan`: `temuan`, `rekomendasi`, `laporan_progress`.

Contoh record 94 memperlihatkan beberapa nilai non-null: `rectifier_1.merk = "Tidak"`, `modul_power = "2"`, `modul_control = "2"`, `load_rectifier = "Ok"`, `kapasitas_rectifier = 0.58`, `jumlah_modul_terpasang = "2"`, dan `kapasitas_modul_terpasang = "3"`. Karena satu sampel ini sebagian besar kosong, ia mengonfirmasi nama/kelompok field, tetapi belum membuktikan seluruh aturan nilai atau field wajib.

`raw_payload` adalah objek field datar dengan banyak nama lama AppSheet, termasuk `merk_rectifier`, `tipe_modul_power`, `tipe_modul_control`, `jumlah_modul_power_terpasang`, `kapasitas_modul_power_terpasang`, `tegangan_rectifier`, `tegangan_pack_1`, `id_pel_listrik`, `total_daya_kwh`, `status_genset`, `suhu_ruangan`, `temuan`, `rekomendasi`, dan `laporan_progress`. Terdapat juga banyak field dokumentasi, misalnya `foto_rectifier`, `foto_display_rectifier`, `foto_batre_bank_1`, `foto_genset_run`, dan foto sebelum/sesudah kebersihan.

### Keputusan pemetaan

- Payload baru harus mengisi **kedua** bentuk: `form_sections` terkelompok dan `raw_payload` datar, agar konsisten dengan pembaca laporan dan histori.
- Field identitas tingkat atas pada tabel (`no_wo`, `tanggal_pelaksanaan`, `nama_pelaksana`, `nama_pop`, `kode_pop`, `kategori_pop`, `area`, `building`) harus tetap diisi, tidak hanya ditaruh di JSON.
- Field nilai numerik yang memang numerik harus dikonversi dengan validasi; field Enum/teks seperti contoh `"2"` jangan dipaksa menjadi angka tanpa pemeriksaan definisi form.
- Foto draft saat ini disimpan sebagai data URL base64. Sebelum insert, foto harus diunggah ke private Storage dan JSON hanya menyimpan referensi/path yang disepakati; jangan simpan base64 mentah di JSON laporan.
- Jangan mengarang isi field lama yang tidak tersedia di UI draft. Perluas pemetaan hanya setelah field UI dan aturan pengisiannya diverifikasi.

## Tahapan implementasi

1. **Audit skema dan izin Supabase** — pastikan kolom tabel `trx_form_bb`, format `form_sections` / `raw_payload`, relasi dokumentasi, serta RLS/GRANT untuk INSERT oleh role teknisi.
2. **Submit online** — validasi wajib, upload foto ke penyimpanan yang sesuai, insert satu record dengan identitas teknisi dari sesi Google yang tervalidasi, dan cegah duplikasi saat retry.
3. **PDF final** — setelah insert berhasil, bentuk PDF dari record yang tersimpan, simpan ke lokasi yang disepakati, lalu update tautan PDF dengan izin terbatas.
4. **Riwayat dan retry** — tampilkan status kirim, tautan PDF, dan mekanisme retry yang aman tanpa membuat record ganda.
5. **Uji peran** — uji teknisi (termasuk `ispjakutim.jakban@gmail.com`) dan Admin; pastikan teknisi tidak dapat mengakses menu administrasi atau mengubah laporan yang bukan haknya.

## Prasyarat sebelum mengaktifkan submit

Jangan mengaktifkan tombol kirim online atau menghapus mode draft sampai skema tabel, kebijakan RLS, kapasitas penyimpanan foto, dan alur PDF terverifikasi di proyek Supabase aktif. Jangan menebak nama kolom atau mengubah kebijakan akses secara luas.

## SQL audit skema

Jalankan di Supabase SQL Editor untuk mengambil kolom tabel yang ada:

```sql
SELECT
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'trx_form_bb'
ORDER BY ordinal_position;
```

Audit policy dan grants:

```sql
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'trx_form_bb'
ORDER BY policyname;

SELECT
  grantee,
  privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name = 'trx_form_bb'
ORDER BY grantee, privilege_type;
```
