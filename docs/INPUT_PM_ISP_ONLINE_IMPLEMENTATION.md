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
- UI form menampilkan peringatan bahwa data belum dikirim ke Supabase.
- Daftar PM membaca data `appState.data.trx_form_bb`.
- Fungsi `exportFormBbReportPdf()` sudah tersedia untuk mengekspor PDF dari baris laporan aktif; perlu audit apakah output dapat dipakai sebagai PDF final otomatis setelah insert.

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
