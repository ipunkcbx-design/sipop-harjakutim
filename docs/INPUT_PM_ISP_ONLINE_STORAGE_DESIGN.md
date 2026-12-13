# Rancangan Penyimpanan Online — INPUT PM ISP ONLINE

## Status dokumen

Rancangan untuk ditinjau pada branch `feature/input-pm-isp-online`. Belum berupa migration yang dijalankan, belum mengubah database, dan belum mengaktifkan submit online.

## 1. Prinsip

1. Form INPUT PM ISP ONLINE versi terbaru adalah sumber kebenaran.
2. Satu pengiriman menghasilkan satu row laporan di `public.trx_form_bb`.
3. Struktur lengkap form disimpan dalam `form_sections` JSONB, bukan dipangkas agar sama dengan record historis id 94.
4. Kolom lama seperti `no_wo`, `tanggal_pelaksanaan`, `nama_pop`, `kode_pop`, `kategori_pop`, `area`, `building`, `nama_pelaksana`, `status_pm`, `temuan`, `laporan_progress`, `rekomendasi` tetap diisi hanya bila maknanya sesuai.
5. Payload mentah/kompatibilitas dapat disimpan dalam `raw_payload`, tetapi jangan menaruh data URL base64 foto di sana.
6. AppSheet dan integrasi existing tidak boleh terganggu.

## 2. Kolom tambahan yang diusulkan pada `trx_form_bb`

Semua kolom baru nullable agar row lama dari AppSheet dan sistem existing tetap valid.

| Kolom usulan | Tipe | Fungsi |
|---|---|---|
| `client_submission_id` | uuid | ID unik yang dibuat sekali ketika draft siap dikirim; dipakai untuk idempotensi |
| `submitted_by_email` | text | Email akun Google yang mengirim, diambil dari sesi terautentikasi, bukan input bebas |
| `submission_status` | text | Status alur online: `submitted`, `pdf_pending`, `pdf_ready`, `pdf_failed` |
| `photo_manifest` | jsonb | Daftar foto dan path Storage privat per kategori |
| `pdf_storage_path` | text | Path PDF di Storage privat, bukan data PDF/base64 |
| `pdf_generated_at` | timestamptz | Waktu PDF berhasil dibuat |

Buat unique partial index pada `client_submission_id` ketika nilainya tidak null. Ini menjaga row lama yang tidak memiliki ID tetap aman dan mencegah dua row untuk satu ID pengiriman.

Sebelum migration disusun, periksa tipe `id`, identity/sequence, constraint, index, dan semua trigger yang sudah ada. Jangan mengasumsikan ID baru atau mengganti primary key.

## 3. Bentuk `form_sections` yang diusulkan

Pertahankan nama kelompok dan key yang disimpan draft saat ini:

```json
{
  "identitas": {
    "no_wo": "...",
    "tanggal_pelaksanaan": "...",
    "nama_pop": "...",
    "kode_pop": "...",
    "kategori_pop": "...",
    "area": "...",
    "building": "...",
    "nama_pelaksana": "..."
  },
  "rectifier_1": {
    "merk": "...",
    "tipe": "...",
    "tegangan": "...",
    "kapasitas": "...",
    "load": "...",
    "utilisasi": "...",
    "jumlah_slot": "...",
    "jumlah_modul": "..."
  },
  "rectifier_2": {},
  "baterai": {},
  "pln_kwh": {},
  "genset": {},
  "ac": {},
  "kesimpulan": {
    "status_pm": "...",
    "progress": "...",
    "temuan": "...",
    "laporan_progress": "...",
    "rekomendasi": "...",
    "catatan": "..."
  },
  "dokumentasi": {
    "photos": []
  }
}
```

Objek di atas adalah ilustrasi struktur, bukan contoh nilai wajib. Semua key kelompok harus mengikuti kontrak data form terbaru; objek rectifier_2, baterai, PLN/KWH, genset, dan AC diisi sesuai key draft yang telah didokumentasikan.

## 4. Manifest foto

Simpan metadata foto dalam `form_sections.dokumentasi.photos` dan/atau kolom `photo_manifest` dengan bentuk konsisten:

```json
[
  {
    "category": "rectifier",
    "storage_path": "email-login/submission-uuid/rectifier-01.jpg",
    "file_name": "rectifier-01.jpg",
    "mime_type": "image/jpeg",
    "size_bytes": 123456
  }
]
```

Path contoh hanya menunjukkan pola. Nilai email, UUID, nama file, MIME, dan ukuran harus berasal dari sesi dan file aktual. Bucket foto tetap privat. Akses foto menggunakan signed URL berdurasi terbatas setelah policy memvalidasi peran dan kepemilikan.

Kebijakan bucket migration #3 saat ini mengizinkan upload berdasarkan folder email dan pembacaan Admin/Technician. Verifikasi bahwa policy pembacaan sesuai dengan kebutuhan admin dan teknisi sebelum digunakan; jangan mengubah policy produksi tanpa pengujian.

## 5. Idempotensi dan alur kirim

1. Saat draft pertama kali dipersiapkan untuk dikirim, buat `client_submission_id` UUID dan simpan bersama draft lokal.
2. Jika koneksi gagal, pertahankan UUID dan draft yang sama.
3. Upload foto menggunakan path yang stabil berdasarkan email + UUID + kategori/nomor foto.
4. Lakukan INSERT dengan `client_submission_id` yang sama.
5. Jika respons INSERT terputus, cek row berdasarkan UUID sebelum mencoba INSERT lagi.
6. Jangan membuat UUID baru saat retry.
7. Hapus draft lokal hanya setelah row tersimpan dan seluruh foto terverifikasi tersedia di Storage; jika ada bagian gagal, pertahankan draft dan tampilkan status retry.

Jangan mengandalkan `upsert` tanpa unique constraint yang sudah diverifikasi.

## 6. Status yang ditampilkan ke teknisi

Status UI yang disarankan:

- `Draft`: tersimpan di perangkat.
- `Mengirim`: proses upload dan INSERT berlangsung.
- `Berhasil Terkirim`: row laporan tersimpan.
- `Membuat PDF`: proses pembuatan PDF berjalan.
- `PDF Siap`: PDF tersedia dan path tersimpan.
- `Gagal / Perlu Kirim Ulang`: upload atau INSERT gagal; draft dan ID pengiriman tetap dipertahankan.

Status UI dapat lebih rinci daripada kolom database. Jangan tandai `Berhasil Terkirim` sebelum server mengonfirmasi row dan seluruh foto wajib sudah terverifikasi.

## 7. PDF

Fungsi saat ini membuka print dialog browser; itu bukan pembuatan PDF otomatis. Untuk PDF otomatis, gunakan proses server-side yang membaca row laporan yang sudah tersimpan, menghasilkan PDF, lalu menyimpannya ke bucket privat khusus PDF (atau bucket privat yang dipisah secara jelas).

Simpan path pada `pdf_storage_path` dan waktu pada `pdf_generated_at`. Akses PDF melalui signed URL untuk pengguna yang berhak. Jangan membuat bucket publik atau menyimpan service-role key di browser.

PDF dibuat setelah data dan dokumentasi berhasil disimpan. Jika PDF gagal, jangan ulangi INSERT laporan; ulangi hanya pekerjaan pembuatan PDF untuk row yang sama.

## 8. Keamanan dan kompatibilitas

- `submitted_by_email` harus diisi dari JWT/session Google yang tervalidasi; jangan percaya nilai email dari browser.
- RLS INSERT harus membatasi akun aktif pada allowlist SIPOP.
- Admin dapat membaca semua laporan dan dokumentasi sesuai policy yang diuji.
- Teknisi hanya boleh membaca/akses dokumen miliknya jika itu aturan yang dipilih; pastikan policy tabel dan Storage konsisten.
- Jangan menambah UPDATE/DELETE untuk teknisi tanpa kebutuhan dan policy yang jelas.
- Jangan mengubah grant SELECT existing atau integrasi AppSheet tanpa audit dampaknya.
- Tidak ada service-role key di frontend.
- Batasi ukuran, MIME, dan jumlah foto sesuai kebutuhan operasional dan batas bucket.

## 9. Pemeriksaan wajib sebelum migration

1. Ambil schema aktual `trx_form_bb`: tipe kolom, default, identity, constraints, indexes, triggers, grants, RLS policies.
2. Periksa apakah ada nama kolom tambahan atau trigger dari integrasi AppSheet.
3. Periksa semua query dashboard/detail/PDF agar kolom tambahan tidak mengubah perilaku.
4. Tentukan bucket privat untuk PDF dan policy baca/download.
5. Tinjau migration #3; belum dijalankan.
6. Susun migration tambahan yang hanya menambah kolom nullable dan unique partial index, setelah hasil pemeriksaan aktual tersedia.
7. Uji dengan akun teknisi, admin, akun non-allowlist, dan sesi anon pada lingkungan aman.

## 10. Belum dikerjakan / bukan klaim selesai

- Tidak ada perubahan database yang dijalankan.
- Migration #3 belum diaplikasikan.
- Belum ada migration tambahan untuk kolom usulan.
- Browser belum upload foto atau INSERT laporan online.
- Belum ada worker/Edge Function pembuat PDF otomatis.
- Belum ada perubahan pada produksi atau workflow AppSheet.


## 11. Keputusan arsitektur setelah audit Supabase (13 Desember 2026)

Disepakati menggunakan tabel existing `public.trx_form_bb` untuk laporan online. Seluruh struktur form 9 tahap terbaru disimpan di `form_sections` JSONB. Kolom lama hanya diisi jika makna dan satuannya benar-benar cocok. Data historis 94 record dan integrasi AppSheet wajib dipertahankan.

Audit read-only menemukan `id` sudah berupa BIGINT identity dengan sequence, RLS aktif, policy SELECT `read_all_bb` untuk authenticated, belum ada policy INSERT, dan bucket `pm-isp-dokumentasi` belum ada. Tidak ditemukan trigger pada `trx_form_bb` saat audit. Rincian lengkap ada di `docs/INPUT_PM_ISP_ONLINE_SUPABASE_AUDIT_20261213.md`.

Keputusan ini hanya menyetujui desain. Migration belum dijalankan dan tidak ada perubahan database.


## 12. Keputusan operasional coexistence AppSheet dan SIPOP (13 Desember 2026)

Keputusan pengguna: **AppSheet tetap menjadi aplikasi input utama untuk operasional harian sampai SIPOP benar-benar stabil dan bebas dari bug kritis.** SIPOP dikembangkan dan diuji secara bertahap; belum menggantikan AppSheet.

Ketentuan kompatibilitas:
1. AppSheet tetap menggunakan alur Google Sheet dan Google Apps Script/Webhook yang sedang berjalan.
2. Jangan memutus, mengganti, atau mengubah integrasi AppSheet sebagai bagian dari migration SIPOP.
3. Perubahan schema harus additive dan kompatibel; jangan rename/drop kolom lama atau mengubah arti/satuan kolom yang dipakai AppSheet.
4. Laporan dari AppSheet yang tersinkron ke Supabase dan laporan yang kelak dikirim langsung dari SIPOP harus dapat dibedakan asalnya dan tidak boleh terduplikasi.
5. Pengujian SIPOP dilakukan tanpa mengganggu input harian AppSheet. Gunakan data uji dan akun yang disetujui.
6. Cutover hanya dilakukan setelah seluruh uji form, validasi, offline/draft, foto, sinkronisasi, idempotensi, PDF, role Admin/Teknisi, dan pemantauan dashboard lulus; pengguna memberikan persetujuan eksplisit.
7. Sampai cutover disetujui, AppSheet tetap jalur produksi utama dan SIPOP merupakan jalur pengujian.

Keputusan ini tidak mengaktifkan online submission, tidak menerapkan migration, dan tidak mengubah sistem produksi.
