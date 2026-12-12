# SIPOP Google OAuth — Admin & Teknisi

## Perubahan aplikasi

- Login Admin dan Teknisi memakai Google OAuth Supabase.
- Hak akses ditentukan oleh `public.sipop_user_access`, bukan berdasarkan pilihan tab login.
- Email yang tidak ada di allowlist, atau akses yang dinonaktifkan, akan ditolak.
- User/Viewer lama tetap dapat memakai login username/password yang sudah tersedia.
- Tabel allowlist hanya dapat dibaca oleh pengguna yang sedang login untuk baris emailnya sendiri. Client tidak diberi izin menambah atau mengubah daftar akses.

## Langkah aktivasi Supabase

1. Buka Supabase Dashboard untuk project SIPOP.
2. Masuk ke **SQL Editor**.
3. Jalankan migration berikut secara berurutan di SQL Editor:
   - `supabase/migrations/20261212000100_sipop_google_oauth_user_access.sql`
   - `supabase/migrations/20261212000200_allow_sipop_admins_update_pm_history_pdf_link.sql`
4. Pastikan hasil eksekusi keduanya berhasil dan tabel `public.sipop_user_access` berisi 2 Admin dan 9 Teknisi.
5. Buka **Authentication → Providers → Google** dan pastikan provider Google aktif serta Client ID dan Client Secret OAuth Google sudah diisi.
6. Buka **Authentication → URL Configuration**. Tambahkan URL website SIPOP yang sedang dipakai sebagai Redirect URL yang diizinkan. Nilainya harus sama dengan URL halaman yang mengawali login; aplikasi mengirim `window.location.origin + window.location.pathname` sebagai `redirectTo`.
7. Jika menggunakan domain preview atau domain produksi yang berbeda, daftarkan masing-masing URL yang benar.

## Daftar akses yang dimasukkan oleh migration

### Admin
- jakban.harjakutim@gmail.com — Admin ISP
- ipunkcbx@gmail.com — Purnomosidi

### Teknisi
- ridhanhakim@gmail.com — Ridhan Hibatul Hakimi
- hasan.syazali@gmail.com — Hasan Syazali
- senggol.city@gmail.com — Rusdiansyah
- sitepoe86@gmail.com — Roni Lumbarta Sitepu
- bayu.devanda@gmail.com — Bayu Devanda P
- ahmadfakih825@gmail.com — Ahmad Fsqih
- rizki_ado@yahoo.co.id — Mohamad Rizki
- bambangpriyanto917@gmail.com — Bambang Priyanto
- jikije@gmail.com — Herdyatmoko

## Cara pengguna login

1. Buka halaman SIPOP.
2. Pada tab **User / Viewer**, teknisi menekan **Masuk Teknisi dengan Google**.
3. Pilih akun Google yang emailnya sudah didaftarkan.
4. Setelah kembali ke SIPOP, aplikasi memeriksa email dan role dari tabel allowlist.
5. Teknisi yang lolos akan masuk dengan label **Teknisi**. Menu administrasi tetap tersembunyi.

Admin tetap memakai tab **Admin ISP → Masuk Admin dengan Google**.

## Catatan keamanan dan operasional

- Supabase Auth membuat identitas pengguna saat login Google pertama kali; tidak perlu membuat password bersama.
- Jangan pernah menaruh Supabase `service_role` key di `index.html`.
- Penambahan, perubahan role, atau penonaktifan akun dilakukan melalui Supabase SQL Editor oleh admin yang berwenang.
- Jika tabel/migration belum dijalankan, login akan ditolak dengan pesan bahwa hak akses SIPOP belum dapat diperiksa.
- Perubahan ini menyiapkan autentikasi dan role. Hak akses baca/tulis pada setiap tabel operasional tetap harus mengikuti RLS tabel tersebut; jangan menganggap login berhasil otomatis memberi izin menulis data PM.
