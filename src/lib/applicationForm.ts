// Validasi formulir pendaftaran yang dijalankan di browser (pesan error per
// kolom sebelum dikirim) DAN di server (sumber kebenaran), supaya keduanya
// selalu memberi pesan yang sama untuk kolom yang sama.
import { applicationSchema } from "./validation";
import { checkUpload, type UploadKind } from "./uploadRules";
import { minRencanaMulaiIso, MIN_DAYS_BEFORE_MULAI } from "./internshipRules";

export const FILE_FIELDS: {
  name: string;
  type: string;
  label: string;
  kind: UploadKind;
  required: boolean;
}[] = [
  { name: "pas_foto", type: "PAS_FOTO", label: "Pas foto", kind: "photo", required: true },
  { name: "dokumen_surat_permohonan", type: "SURAT_PERMOHONAN", label: "Surat Izin/Permohonan Magang", kind: "document", required: true },
  { name: "dokumen_proposal", type: "PROPOSAL", label: "Proposal Magang", kind: "document", required: true },
  { name: "dokumen_pedoman", type: "PEDOMAN", label: "Pedoman Magang", kind: "document", required: false },
];

// Urutan kolom sesuai tampilan formulir: dipakai untuk menggulir ke kolom
// salah yang paling atas dan menyusun ringkasan error.
export const FIELD_LABELS: Record<string, string> = {
  namaLengkap: "Nama Lengkap",
  jenisKelamin: "Jenis Kelamin",
  email: "Email",
  telepon: "Nomor Telepon",
  tanggalLahir: "Tanggal Lahir",
  alamat: "Alamat",
  pas_foto: "Pas Foto",
  institusi: "Kampus / Sekolah / Instansi",
  fakultas: "Fakultas",
  programStudi: "Program Studi",
  nimNis: "NIM / NIS",
  semesterKelas: "Semester / Kelas",
  jenisMagang: "Jenis Magang",
  divisiId: "Divisi",
  rencanaMulai: "Rencana Mulai",
  rencanaSelesai: "Rencana Selesai",
  catatan: "Catatan Tambahan",
  nomorSuratAsal: "Nomor Surat Permohonan",
  tanggalSuratAsal: "Tanggal Surat Permohonan",
  dokumen_surat_permohonan: "Surat Izin / Permohonan Magang",
  dokumen_proposal: "Proposal Magang",
  dokumen_pedoman: "Pedoman Magang",
};
export const FIELD_ORDER = Object.keys(FIELD_LABELS);

export type FieldErrors = Record<string, string>;

function formatTanggal(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function validateApplication(
  values: Record<string, string>,
  files: Record<string, File | null>,
  now = new Date()
): FieldErrors {
  const errors: FieldErrors = {};

  // Kolom yang tidak terkirim sama sekali (mis. radio belum dipilih) dianggap
  // kosong, supaya pesannya tetap "wajib diisi", bukan pesan bawaan zod.
  const filled: Record<string, string> = {};
  for (const key of Object.keys(applicationSchema.shape)) filled[key] = values[key] ?? "";
  const parsed = applicationSchema.safeParse({ ...values, ...filled });
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !errors[key]) errors[key] = issue.message;
    }
  }

  const mulai = values.rencanaMulai;
  const selesai = values.rencanaSelesai;
  if (mulai && !errors.rencanaMulai) {
    const min = minRencanaMulaiIso(now);
    if (mulai < min) {
      errors.rencanaMulai = `Rencana mulai minimal ${MIN_DAYS_BEFORE_MULAI} hari dari hari ini (paling cepat ${formatTanggal(min)})`;
    }
  }
  if (mulai && selesai && !errors.rencanaSelesai && selesai < mulai) {
    errors.rencanaSelesai = "Rencana selesai tidak boleh sebelum rencana mulai";
  }

  for (const f of FILE_FIELDS) {
    const msg = checkUpload(files[f.name], f.kind, f.label, f.required);
    if (msg) errors[f.name] = msg;
  }

  return errors;
}

export function firstErrorField(errors: FieldErrors): string | undefined {
  return FIELD_ORDER.find((name) => errors[name]) ?? Object.keys(errors)[0];
}
