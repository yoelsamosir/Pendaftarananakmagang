# Backup database

Backup dibuat otomatis oleh GitHub Actions (`.github/workflows/backup.yml`)
**setiap Minggu pukul 02.00 WIB**, dan bisa dijalankan manual kapan saja.

Isi setiap backup:

| File | Isi |
|---|---|
| `database-public.dump` | Semua tabel aplikasi (pengajuan, peserta, dokumen, surat, jadwal, log, dll.) |
| `auth-users.sql` | Akun login Supabase Auth (termasuk hash password) |
| `storage/` | Semua file unggahan dan surat PDF dari bucket `documents` |

Backup dikompres lalu **dienkripsi dengan password** (`BACKUP_PASSPHRASE`)
karena repo ini publik. Backup disimpan 90 hari, lalu terhapus otomatis.

## Menjalankan backup manual

GitHub → repo → tab **Actions** → **Backup database** → **Run workflow**.

## Mengunduh backup

GitHub → tab **Actions** → **Backup database** → pilih salah satu run yang
berhasil (centang hijau) → bagian **Artifacts** → klik nama backup untuk
mengunduh. Hasilnya file `.zip` berisi `backup-TANGGAL.tar.gz.gpg`.

## Membuka (dekripsi) backup

Butuh `gpg` (Windows: pasang [Gpg4win](https://www.gpg4win.org); sudah
tersedia di Git Bash) dan password backup.

```bash
gpg --decrypt backup-TANGGAL.tar.gz.gpg > backup.tar.gz
mkdir backup && tar -xzf backup.tar.gz -C backup
```

## Memulihkan

> Lakukan hanya kalau memang perlu — memulihkan akan menimpa data yang ada.
> Sebaiknya uji dulu di project Supabase baru/kosong.

1. **Tabel aplikasi** (butuh `pg_restore` versi 17):
   ```bash
   pg_restore --clean --if-exists --no-owner -d "$DIRECT_URL" backup/database-public.dump
   ```
2. **Akun login**: jalankan isi `backup/auth-users.sql` di Supabase
   Dashboard → SQL Editor (atau `psql "$DIRECT_URL" -f backup/auth-users.sql`).
3. **File storage**: unggah ulang isi folder `backup/storage/` ke bucket
   `documents` dengan struktur folder yang sama (`pengajuan/…`, `surat/…`).

## Secret yang dibutuhkan

Diatur di GitHub → Settings → Secrets and variables → Actions:
`DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
`BACKUP_PASSPHRASE`.
