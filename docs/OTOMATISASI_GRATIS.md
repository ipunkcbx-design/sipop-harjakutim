# Rancangan Otomatisasi SIPOP Tanpa TinyFish

Status: rancangan migrasi; belum mengubah alur produksi.

## Tujuan
Mengurangi ketergantungan SIPOP pada otomasi browser berbayar (TinyFish) dan memanfaatkan layanan yang sudah digunakan dengan paket gratis selama masih dalam kuota.

## Arsitektur yang dituju

1. **Frontend SIPOP → Supabase**
   - Form mengirim data langsung melalui Supabase client/API.
   - Validasi tetap dilakukan di aplikasi dan database.
   - Hak akses mengikuti role dan RLS yang sudah berlaku.
   - Jangan menaruh Supabase service-role key atau secret di frontend.

2. **Supabase**
   - Menjadi sumber data utama untuk laporan dan status proses.
   - Gunakan constraint/ID unik dan operasi upsert yang tepat untuk mencegah data ganda.
   - Edge Functions hanya untuk proses server-side yang memang diperlukan; pantau kuota paket gratis.
   - Jadwal terotomasi memakai fasilitas database terjadwal hanya jika tersedia dan sesuai kuota.

3. **Google Apps Script**
   - Pertahankan uploader PDF Google Drive yang sudah ada.
   - Gunakan ID laporan sebagai kunci idempotensi agar retry tidak membuat file duplikat.
   - Simpan status upload dan URL Drive; jangan menghapus atau menimpa arsip yang sudah benar tanpa verifikasi.

4. **Telegram Bot**
   - Untuk notifikasi status yang diperlukan.
   - Token bot hanya disimpan di server-side properties/secret, bukan di kode frontend.

5. **Playwright**
   - Dipakai untuk pengujian regresi browser (login, navigasi, pengisian form, dan alur PDF).
   - Bukan sebagai mekanisme utama input data produksi dan bukan layanan hosting.

## Batas biaya dan kuota
- Target biaya layanan tambahan: Rp0 dengan memanfaatkan free tier.
- Gratis bukan berarti tanpa batas. Kuota, batas eksekusi, penyimpanan, jeda proyek, dan kebijakan provider dapat berubah.
- Hindari layanan AI/API berbayar dan layanan otomasi browser berbayar pada alur rutin.
- Jika kuota gratis tidak mencukupi, hentikan atau antrekan pekerjaan secara aman; jangan diam-diam mengaktifkan layanan berbayar.

## Tahapan migrasi aman
1. Inventarisasi seluruh pemanggilan TinyFish dan otomasi yang masih aktif.
2. Audit alur frontend, Supabase, Apps Script, dan konfigurasi tanpa mengubah data produksi.
3. Buat staging/backup dan catat cara rollback.
4. Implementasikan satu alur pada satu waktu, mulai dari input laporan langsung ke Supabase.
5. Uji RLS untuk Admin, Teknisi, dan NOC; pastikan NOC tetap sesuai hak baca yang telah ditetapkan.
6. Uji pencegahan duplikasi, retry, sinkronisasi, PDF Drive, dan notifikasi.
7. Jalankan regresi pada Report Harian, PM ISP, PM UGC, dan PM OSP Ritel.
8. Nonaktifkan TinyFish hanya setelah alur pengganti lulus uji dan diverifikasi Admin.

## Batasan perubahan
- Jangan mengubah desain menu mobile yang telah disetujui.
- Jangan menambah fitur baru di luar kebutuhan migrasi.
- Jangan mengubah skema database, RLS, atau konfigurasi produksi tanpa audit dan rencana rollback.
- Jangan menghapus data, arsip PDF, atau konfigurasi lama selama masa transisi.

## Kriteria selesai
- Alur input laporan tidak membutuhkan TinyFish.
- Data tersimpan satu kali dan dapat dipulihkan/ditelusuri.
- PDF tetap terunggah ke folder Drive yang benar tanpa duplikasi.
- Hak akses dan alur laporan lama tetap berfungsi.
- Pengujian regresi lulus dan rollback terdokumentasi.
