import { z } from "zod";
import { PASSWORD_RULES } from "./passwordRules";
import { JENIS_KELAMIN_OPTIONS } from "./constants";

// Dipakai di form pendaftaran awal maupun saat peserta mengedit data sendiri
// (participant/me) supaya keduanya konsisten -- sebelumnya PATCH data peserta
// tidak divalidasi sama sekali, jadi format nomor telepon bisa dilewati.
const teleponSchema = z
  .string()
  .min(1, "Nomor telepon wajib diisi")
  .regex(/^[0-9+\-\s]+$/, "Nomor telepon hanya boleh berisi angka (boleh diawali +)")
  .min(9, "Nomor telepon terlalu pendek, minimal 9 angka")
  .max(20, "Nomor telepon terlalu panjang");

export const applicationSchema = z.object({
  namaLengkap: z
    .string()
    .trim()
    .min(1, "Nama lengkap wajib diisi")
    .min(3, "Nama lengkap minimal 3 huruf")
    .max(200, "Nama lengkap terlalu panjang"),
  jenisKelamin: z.enum(JENIS_KELAMIN_OPTIONS, { error: "Pilih jenis kelamin" }),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid, contoh: nama@gmail.com"),
  telepon: teleponSchema,
  alamat: z.string().max(500, "Alamat terlalu panjang (maksimal 500 karakter)").optional(),
  tanggalLahir: z.string().optional(),

  institusi: z.string().trim().min(1, "Kampus/sekolah/instansi wajib diisi").max(200),
  fakultas: z.string().trim().min(1, "Fakultas wajib diisi").max(200),
  programStudi: z.string().trim().min(1, "Program studi wajib diisi").max(200),
  nimNis: z.string().trim().min(1, "NIM/NIS wajib diisi").max(50),
  semesterKelas: z.string().trim().min(1, "Semester/kelas wajib diisi").max(50),

  jenisMagang: z.string().optional(),
  rencanaMulai: z.string().min(1, "Pilih tanggal rencana mulai"),
  rencanaSelesai: z.string().min(1, "Pilih tanggal rencana selesai"),
  durasi: z.string().optional(),
  divisiId: z.string().optional(),
  catatan: z.string().max(1000, "Catatan terlalu panjang (maksimal 1000 karakter)").optional(),
  nomorSuratAsal: z.string().optional(),
  tanggalSuratAsal: z.string().optional(),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Dipakai untuk password baru (bukan login) — cukup kuat untuk akun admin
// maupun peserta. Aturannya sendiri didefinisikan sekali di lib/passwordRules.ts
// (dipakai juga oleh checklist di client) supaya tidak ada dua sumber kebenaran.
const strongPassword = PASSWORD_RULES.reduce(
  (schema, rule) => schema.refine(rule.test, `Password harus: ${rule.message.toLowerCase()}`),
  z.string()
);

export const setupPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: strongPassword,
    confirmPassword: z.string().min(8),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
    newPassword: strongPassword,
    confirmPassword: z.string().min(8),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter").max(100, "Nama terlalu panjang"),
});

export const updateParticipantDataSchema = z.object({
  telepon: teleponSchema.optional(),
  alamat: z.string().max(500).optional().nullable(),
  fakultas: z.string().max(200).optional().nullable(),
  programStudi: z.string().max(200).optional().nullable(),
  nimNis: z.string().max(50).optional().nullable(),
  semesterKelas: z.string().max(50).optional().nullable(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Format email tidak valid"),
});

export const lengkapiBerkasSchema = z.object({
  nomor: z.string().min(1, "Nomor pengajuan wajib diisi"),
  email: z.string().email("Format email tidak valid"),
});
