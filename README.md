# Sistem Magang — Balai Layanan Perpustakaan DPAD DIY

Sistem informasi pendaftaran dan manajemen magang Balai Layanan Perpustakaan,
Dinas Perpustakaan dan Arsip Daerah DIY.

Situs live: https://pendaftarananakmagang.vercel.app

## Fitur

- **Publik**: informasi layanan, formulir pendaftaran tanpa akun (unggah surat
  permohonan & proposal), cek status pengajuan, perbaikan dokumen.
- **Peserta** (setelah diterima): data diri, jadwal ruangan, dokumen & surat,
  pengajuan selesai magang, pengaturan akun.
- **Admin**: verifikasi pengajuan, terbitkan surat penerimaan/selesai (PDF),
  kelola peserta, jadwal & ruangan, dokumen, template email, audit log,
  email log, dan error log.

## Teknologi

- Next.js 16 (App Router) + React 19, TypeScript, Tailwind CSS 4
- Supabase: Auth (login), Postgres (data, via Prisma 6), Storage (bucket privat `documents`)
- Nodemailer (Gmail SMTP) untuk email notifikasi, pdf-lib untuk surat PDF
- Vitest untuk test, Vercel untuk hosting

## Menjalankan di komputer sendiri

1. Pasang dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env`, lalu isi semua nilainya (URL & kunci
   Supabase, Gmail App Password, email & password admin awal).
3. Siapkan database (sekali saja untuk database baru):
   ```bash
   npm run db:push
   npm run db:seed
   ```
   `db:seed` membuat akun admin dari `ADMIN_EMAIL`/`ADMIN_PASSWORD` serta
   data contoh divisi dan ruangan (Ruang IT 1, Ruang IT 2, Ruang Meeting).
   Jangan jalankan `db:seed` di database live kecuali memang ingin ruangan
   contoh itu muncul kembali.
4. Jalankan:
   ```bash
   npm run dev
   ```
   lalu buka http://localhost:3000.

> Catatan: `.env` lokal biasanya menunjuk ke database Supabase yang sama
> dengan situs live, jadi data yang diubah saat mencoba di lokal ikut
> tersimpan sungguhan.

## Perintah lain

| Perintah | Fungsi |
|---|---|
| `npm test` | Menjalankan test (Vitest) |
| `npm run lint` | Cek kode dengan ESLint |
| `npm run build` | Build produksi |
| `npm run db:studio` | Membuka Prisma Studio untuk melihat isi database |

## Deploy

Setiap merge ke branch `main` otomatis di-deploy Vercel ke situs live; setiap
pull request mendapat deploy Preview. Variabel lingkungan diatur di
Vercel → project **pendaftarananakmagang** → Settings → Environment Variables
(sama dengan `.env.example`, ditambah `CRON_SECRET`).

**Keep-alive Supabase**: Supabase paket gratis mem-pause project yang tidak
aktif ±7 hari, dan selama di-pause situs tidak bisa dipakai. Vercel Cron
(`vercel.json`) memanggil `/api/cron/keep-alive` setiap hari pukul 07.00 WIB
untuk mencegahnya. Kalau situs tiba-tiba error, cek dulu status project di
dashboard Supabase.

## Struktur singkat

```
src/app/            halaman & API (App Router)
  admin/            dashboard admin
  dashboard/        dashboard peserta
  api/              route handler (auth, pengajuan, admin, file, cron)
src/components/     komponen UI bersama
src/lib/            logika bersama (auth, email, PDF, penomoran, aturan magang)
prisma/             skema database & seed
```
