# Report Harian — Draft Spesifikasi Form per Kategori

Status: DRAFT UNTUK REVIEW — belum menjadi form aktif dan belum mengubah database.

## Prinsip yang sudah disepakati
- Satu pintu masuk: Report Harian.
- Pilihan kategori: Gangguan FOT, FOC, Survey, Migrasi.
- Setiap kategori mempunyai field, instruksi, validasi, dan dokumentasi yang berbeda.
- Laporan harus dapat direkap dari satu pengalaman Report Harian.
- AppSheet dan alur produksi yang sudah berjalan tidak boleh terganggu.
- Form Gangguan FOT yang sudah dibuat tetap menjadi modul kategori, bukan menu utama tersendiri.

## Dasar dari data Report Harian yang ada
Tabel lama `trx_report_harian` mempunyai kolom: tanggal_pelaksanaan, kategori, deskripsi_pekerjaan, lokasi_pop, pelaksana, troubleshooting_awal, status_pekerjaan, foto_url, jam_mulai, jam_selesai, mttr, insiden_no, action_tindak_lanjut, resume_pekerjaan, status_akhir, link_laporan_pdf, dokumentasi_foto, dan raw_payload.

Kategori historis yang ditemukan: Gangguan FOC (28), Gangguan FOT (28), Improvement (11), Migrasi (1), Survey (1). Contoh kategori Survey yang ada: pengecekan bersama LCD GI Penggilingan - GI Rawaterate. Contoh Migrasi yang ada: migrasi layanan Clear Channel TP Gitet Deltamas - Gitet Cirata.

## A. Field umum yang diusulkan untuk semua kategori
Ini merupakan usulan pemetaan ke pola laporan lama; wajib dikonfirmasi terhadap proses tim:
- Tanggal pelaksanaan
- Kategori pekerjaan (terisi otomatis dari pilihan)
- Deskripsi / judul pekerjaan
- Lokasi POP / lokasi pekerjaan
- Nama pelaksana / anggota tim
- Jam mulai dan jam selesai
- Nomor insiden / tiket / WO (opsional sesuai kategori)
- Status pekerjaan
- Resume pekerjaan
- Action / tindak lanjut
- Dokumentasi foto dengan caption
- Catatan tambahan

## B. Gangguan FOT
Modul sudah dibuat di `gangguan-fot.html`. Scope yang telah disepakati: gangguan perangkat aktif, konektivitas layanan, dan konfigurasi; bukan gangguan fisik kabel/jalur FO. Contoh kategori: Link Down, No ARP, No WiFi, Configuration Error, VLAN/Routing, Port Down, Device Unreachable.

## C. FOC — field disepakati untuk rancangan form
Cakupan: gangguan fisik jaringan fiber optic, termasuk FO cut, loss tinggi, spanloss, core, konektor/ODF, dan Joint Closure. Form preview tersedia di `gangguan-foc-preview.html`; belum terhubung ke database.

### 1. Identitas laporan
- Tanggal pelaksanaan (wajib)
- Nomor WO / tiket (wajib)
- Nomor insiden (opsional)
- Nama POP (wajib)
- Area
- Nama pelaksana (wajib)
- Nama layanan / link terdampak
- SID / ID layanan
- Lokasi gangguan / koordinat

### 2. Identifikasi gangguan
- Jenis gangguan (wajib): FO Cut/kabel putus, Loss tinggi, Spanloss, Core bermasalah, Konektor/Patchcord, ODF, Joint Closure, Lainnya
- Dampak gangguan (wajib): Down total, Degradasi layanan, Intermittent, Tidak berdampak layanan
- Segmen kabel / rute
- Core terdampak
- Titik A / POP asal dan Titik B / POP tujuan
- Penyebab gangguan
- Jarak indikasi gangguan
- Deskripsi / kronologi gangguan (wajib)

### 3. Pengukuran sebelum perbaikan
- Alat ukur (OTDR, Optical Power Meter, Light Source, Lainnya)
- Panjang gelombang (nm)
- Redaman / power sebelum (dBm)
- Jarak indikasi OTDR (m)
- Catatan hasil pengukuran awal
- Bagian ini kondisional: diisi jika pengukuran awal dapat dilakukan.

### 4. Penanganan / action
- Tindakan perbaikan (wajib): penelusuran/lokalisir, splicing, penggantian kabel, perbaikan Joint Closure, perbaikan ODF/konektor, rerouting/penataan jalur, Lainnya
- Detail pekerjaan (wajib)
- Jumlah core diperbaiki
- Jumlah titik sambungan / joint
- Material yang digunakan dan jumlah/satuan
- Lokasi / koordinat titik perbaikan

### 5. Pengujian setelah perbaikan
- Redaman / power sesudah (dBm)
- Jarak event OTDR sesudah (m)
- Status link (wajib): Normal, Degradasi, Belum normal
- Status layanan (wajib): Up, Down, Monitoring
- Hasil pengujian / verifikasi (wajib)

### 6. Dokumentasi pekerjaan — multiple image
- Foto sebelum pekerjaan: multiple image, minimal 1 foto.
- Foto proses pekerjaan: multiple image, minimal 1 foto.
- Foto sesudah pekerjaan: multiple image, minimal 1 foto.
- Hasil OTDR: multiple image, kondisional jika tersedia.
- Hasil pengukuran lainnya: multiple image, kondisional jika tersedia.
- Setiap foto memiliki caption sendiri; dapat preview sebelum dikirim.
- Rancangan validasi file: JPG, PNG, WebP, maksimal 10 MB per foto.

### 7. Summary pekerjaan
- Status pekerjaan (wajib): Done, Progress, Pending
- Status akhir layanan: Normal, Monitoring, Belum normal
- Jam mulai dan jam selesai
- Resume pekerjaan (wajib)
- Temuan yang belum selesai
- Action / tindak lanjut
- Catatan tambahan

Catatan: field pengukuran awal/akhir dan hasil OTDR bersifat kondisional sesuai kondisi gangguan. Preview saat ini belum menyimpan laporan atau foto.
## D. Survey — rancangan awal, perlu validasi tim
- Tujuan / jenis survey
- Pemohon / PIC / kontak lapangan
- Lokasi / site tujuan dan koordinat
- Titik awal dan akhir rencana (bila survey jalur)
- Kondisi akses dan lingkungan
- Infrastruktur eksisting yang ditemukan
- Kebutuhan perangkat / material / kapasitas (bila relevan)
- Kendala lapangan
- Hasil pengukuran / observasi
- Rekomendasi dan kesimpulan
- Foto lokasi dan dokumentasi koordinat

## E. Migrasi — rancangan awal, perlu validasi tim
- Nomor insiden / WO / permintaan migrasi
- Nama layanan / pelanggan / SID
- Titik / POP / perangkat sumber (sebelum)
- Titik / POP / perangkat tujuan (sesudah)
- Kondisi konfigurasi / topologi sebelum
- Rencana perubahan / metode migrasi
- Jadwal / window pekerjaan dan PIC koordinasi
- Checklist pre-check
- Detail pelaksanaan dan perubahan konfigurasi/jalur
- Checklist post-check (status link, reachability, layanan, parameter terkait)
- Hasil uji layanan dan waktu downtime (jika terjadi)
- Rencana rollback dan status pelaksanaannya
- Persetujuan / konfirmasi pihak terkait
- Dokumentasi sebelum, proses, sesudah

## Rancangan penyimpanan — belum diterapkan
Saat ini Gangguan FOT menyimpan ke tabel khusus `trx_gangguan_fot` dan `trx_gangguan_fot_dokumentasi`, sedangkan daftar Report Harian SIPOP membaca `trx_report_harian`. Dengan demikian, data FOT belum otomatis menjadi satu daftar Report Harian.

Sebelum mengaktifkan empat kategori dalam satu rekap, perlu diputuskan model data terpusat yang aman. Rekomendasi awal: buat tabel induk baru khusus Report Harian generasi baru dan tabel detail per kategori, tanpa mengubah atau menulis ke tabel lama AppSheet. Setelah model disepakati, data ringkasan kategori bisa ditampilkan bersama dalam satu daftar Report Harian. Jangan mengubah `trx_report_harian` atau menjalankan migrasi produksi sebelum persetujuan desain.

## Hal yang harus dipastikan sebelum form Survey dan Migrasi diaktifkan
1. Apakah FOC memang khusus gangguan fisik fiber optic (FO cut, loss, OTDR, splicing), atau cakupannya lebih luas?
2. Untuk Survey, apakah fokusnya survey jalur FO, survey lokasi POP/perangkat, atau keduanya?
3. Untuk Migrasi, apakah yang dicatat migrasi layanan/link, migrasi perangkat, relokasi jalur FO, atau seluruhnya?
4. Apakah jam mulai/selesai, nomor insiden/WO, dan foto sebelum-proses-sesudah wajib untuk semua kategori atau kondisional?
5. Apakah rekap baru boleh berdiri pada tabel baru terpisah dari data lama, selama seluruh kategori tampil pada satu halaman Report Harian?

Catatan: Bagian D–E masih usulan teknis awal dan perlu divalidasi. FOC sudah disepakati sebagai rancangan field, tetapi preview belum menjadi form aktif dan belum terhubung ke penyimpanan.


## Keputusan bersama — lokasi dan pelaksana (FOT & FOC)
- Nama POP/Lokasi menggunakan searchable dropdown dari `public.master_pop` (seluruh wilayah, bukan dibatasi Jakarta Utara/Selatan).
- Jika lokasi belum ada di Master POP, teknisi memilih opsi lokasi tambahan dan mengetik nama lokasi tersebut. Nilai tambahan hanya dicatat pada laporan; tidak otomatis menambah `master_pop`. Admin dapat memvalidasi kemudian.
- Nama pelaksana menggunakan EnumList / multi-select dari akun Google aktif yang terdaftar pada `public.sipop_user_access`.
- Akun yang sedang login otomatis terpilih; teknisi dapat menambah/mengurangi anggota tim.
- Identitas akun (email) dipakai untuk referensi, nama tampilan dipakai pada laporan.
- FOT dan FOC preview telah disesuaikan pada branch pengembangan.

### Catatan akses yang masih menghalangi daftar tim penuh
Policy SELECT saat ini pada `sipop_user_access` hanya mengizinkan pengguna membaca baris akunnya sendiri. Karena itu query dari browser belum dapat menampilkan semua akun aktif untuk EnumList. Jangan mengubah policy secara otomatis. Sebelum multi-select seluruh tim dapat diuji, perlu disepakati mekanisme akses aman (misalnya RPC/view terbatas yang hanya mengembalikan email, display_name, role untuk akun aktif, atau policy SELECT yang disetujui).