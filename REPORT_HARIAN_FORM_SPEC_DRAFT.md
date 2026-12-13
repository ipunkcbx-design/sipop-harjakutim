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

## C. FOC — rancangan awal, perlu validasi teknis tim
Maksud FOC dan cakupan aktivitas harus dipastikan. Jika yang dimaksud adalah gangguan fisik fiber optic, field yang diusulkan:
- Nomor insiden / tiket
- Nama layanan / link terdampak
- Titik A dan titik B / POP terkait
- Lokasi indikasi gangguan dan segmen kabel
- Jenis indikasi (putus kabel, loss tinggi, spanloss, core bermasalah, konektor/ODF, lainnya)
- Hasil pengukuran awal (alat, panjang gelombang bila relevan, nilai dB, jarak/lokasi indikasi)
- Aktivitas penanganan (penelusuran, pengamanan lokasi, splicing, penggantian/penataan kabel, lainnya)
- Core / joint / titik perbaikan (bila relevan)
- Hasil pengukuran akhir dan uji layanan
- Status layanan setelah penanganan
- Foto sebelum, proses, sesudah; foto alat ukur bila ada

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

## Hal yang harus dipastikan sebelum form FOC, Survey, dan Migrasi diaktifkan
1. Apakah FOC memang khusus gangguan fisik fiber optic (FO cut, loss, OTDR, splicing), atau cakupannya lebih luas?
2. Untuk Survey, apakah fokusnya survey jalur FO, survey lokasi POP/perangkat, atau keduanya?
3. Untuk Migrasi, apakah yang dicatat migrasi layanan/link, migrasi perangkat, relokasi jalur FO, atau seluruhnya?
4. Apakah jam mulai/selesai, nomor insiden/WO, dan foto sebelum-proses-sesudah wajib untuk semua kategori atau kondisional?
5. Apakah rekap baru boleh berdiri pada tabel baru terpisah dari data lama, selama seluruh kategori tampil pada satu halaman Report Harian?

Catatan: Bagian C–E adalah usulan teknis awal, bukan field yang sudah disetujui pengguna. Jangan mengaktifkan form berdasarkan rancangan ini sebelum divalidasi.
