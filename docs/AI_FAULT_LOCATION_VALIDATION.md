# AI Fault Location — Checklist Validasi Tahap OCR & Draft Segmen

Dokumen ini adalah prosedur uji untuk branch `feature/ai-fault-location-menu`. Ini bukan persetujuan untuk mengaktifkan prediksi atau menyimpan data ke Supabase.

## Batas keselamatan

- Uji hanya pada branch fitur / staging.
- Jangan merge ke `main` dan jangan mengubah skema, RLS, Auth, Storage, atau tabel operasional.
- OCR, pasangan kode–koordinat, panjang, dan urutan segmen adalah kandidat sampai diverifikasi Admin terhadap dokumen asli.
- Jangan mengubah jarak OTDR menjadi jarak lurus peta.
- Jangan menggambar lintasan kabel aktual hanya dari urutan titik koordinat.

## A. Uji OCR dokumen aktivasi

Untuk setiap dokumen, catat nama file, jenis (JPG/PNG/PDF), jumlah halaman, dan hasil pemeriksaan manual.

| Kasus | Data yang diuji | Kriteria lulus |
|---|---|---|
| A1 | JPG/PNG yang jelas | OCR selesai; teks dan kandidat ekstraksi tampil |
| A2 | PDF 1 halaman | Halaman terbaca dan teks tampil |
| A3 | PDF lebih dari 5 halaman | Hanya 5 halaman pertama diproses dan batas ini diinformasikan |
| A4 | File di atas 15 MB | Ditolak dengan pesan ukuran |
| A5 | Format tidak didukung | Ditolak tanpa menjalankan OCR |
| A6 | Dokumen tanpa koordinat | Tidak membuat pasangan koordinat palsu |
| A7 | Kode mengandung O/0 atau I/1 | Ditandai untuk koreksi Admin; tidak dianggap pasti |
| A8 | Koordinat tanpa kode yang meyakinkan | Ditampilkan sebagai objek belum teridentifikasi |
| A9 | Dokumen baru dipilih | Hasil pasangan dan draft dokumen sebelumnya dibersihkan |

Catat untuk setiap objek: kode OCR, kode hasil koreksi, koordinat pada dokumen asli, koordinat hasil OCR, dan keputusan Admin.

## B. Uji pasangan kode–koordinat

- Pasangan pada baris/posisi visual yang sama harus cocok dengan dokumen.
- Pasangan pada baris terdekat hanya boleh menjadi kandidat; Admin memeriksa tata letak dokumen.
- Jika satu koordinat dapat dipasangkan ke lebih dari satu kode, sistem tidak boleh memaksakan pasangan yang tidak meyakinkan.
- Pastikan tanda minus lintang/bujur, urutan latitude–longitude, dan rentang koordinat benar.
- Koreksi teks OCR manual harus memperbarui pilihan objek pada pembuat segmen.
- Jika koreksi manual menghasilkan pasangan yang meragukan, objek harus tetap tidak teridentifikasi.

## C. Uji Draft Segmen Kabel

| Kasus | Aksi | Kriteria lulus |
|---|---|---|
| C1 | Tambah segmen dengan dua objek berbeda dan panjang positif | Draft tampil dengan status menunggu verifikasi |
| C2 | Objek awal kosong atau tujuan kosong | Ditolak |
| C3 | Objek awal sama dengan tujuan | Ditolak |
| C4 | Panjang kosong, nol, negatif, atau bukan angka | Ditolak |
| C5 | Tambah pasangan arah yang sama dua kali | Duplikasi ditolak |
| C6 | Hapus satu draft lalu tambah draft baru | Nomor urut tetap unik dan berurutan |
| C7 | Ganti dokumen aktivasi | Semua draft dokumen sebelumnya dibersihkan |
| C8 | Ekspor tanpa draft | Tidak menghasilkan file kosong |
| C9 | Ekspor draft yang ada | JSON memuat dokumen sumber, waktu ekspor, status belum terverifikasi, dan urutan segmen |
| C10 | Muat ulang halaman | Draft sementara hilang; UI tidak boleh mengklaim draft tersimpan |

**Catatan temuan kode untuk diperiksa sebelum uji browser:** properti `sequence` saat ini ditetapkan dari jumlah draft ketika draft baru ditambahkan, sedangkan tampilan memakai indeks daftar. Setelah draft tengah dihapus, penambahan berikutnya berpotensi membuat nilai `sequence` duplikat di JSON ekspor. Perlu dinormalisasi berdasarkan urutan daftar sebelum ekspor atau setiap kali daftar berubah.

**Catatan traceability:** kolom catatan sumber/halaman dokumen saat ini belum diwajibkan. Sebelum draft dipakai sebagai referensi resmi, setiap segmen harus memiliki bukti sumber yang dapat ditelusuri (nama dokumen dan halaman/rujukan). Draft tetap non-resmi sampai Admin mengesahkan.

## D. Gerbang sebelum rancangan penyimpanan permanen

Penyimpanan permanen belum boleh dibuat sebelum seluruh hal berikut disetujui:

1. Struktur objek dan segmen disepakati (ID objek, kode, koordinat, urutan, panjang, jenis kabel).
2. Setiap segmen memiliki sumber bukti dan status verifikasi Admin.
3. Perubahan/relokasi jalur dapat direpresentasikan sebagai versi atau periode berlaku, bukan menimpa histori lama.
4. Arah segmen dan panjang optik/kabel dibedakan dari jarak geografis.
5. Ada proses koreksi, audit trail, dan penonaktifan data yang salah.
6. Pengujian dilakukan pada beberapa format dokumen aktivasi nyata dan hasilnya dibandingkan dengan pemeriksaan manual.

## Hasil pengujian

Isi setelah pengujian browser dengan dokumen nyata:

- Tanggal uji:
- Penguji:
- Dokumen dan format:
- Jumlah halaman:
- Jumlah kode objek benar:
- Jumlah koordinat benar:
- Jumlah pasangan benar:
- Jumlah pasangan perlu koreksi:
- Jumlah segmen benar:
- Temuan / screenshot:
- Keputusan Admin:
