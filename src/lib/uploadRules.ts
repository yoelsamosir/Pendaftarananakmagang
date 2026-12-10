// Aturan berkas unggahan yang dipakai di browser (pesan error per kolom)
// maupun di server. Cek ini hanya melihat nama, tipe, dan ukuran berkas;
// server tetap memverifikasi isi berkas lewat magic number (fileSignature.ts)
// karena tipe dari browser mudah dipalsukan.

export const ALLOWED_DOC_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const DOC_EXTENSIONS = [".pdf", ".doc", ".docx"];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png"];
export const PHOTO_EXTENSIONS = [".jpg", ".jpeg", ".png"];
export const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2MB

export type UploadKind = "document" | "photo";

function formatMb(bytes: number) {
  return `${(bytes / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}

// Mengembalikan pesan error berbahasa Indonesia, atau null kalau berkas lolos.
export function checkUpload(
  file: File | null | undefined,
  kind: UploadKind,
  label: string,
  required: boolean
): string | null {
  if (!file || file.size === 0) return required ? `${label} wajib diunggah` : null;

  const isPhoto = kind === "photo";
  const max = isPhoto ? MAX_PHOTO_SIZE : MAX_FILE_SIZE;
  if (file.size > max) {
    return `Ukuran ${label} maksimal ${formatMb(max)} (berkas Anda ${formatMb(file.size)})`;
  }

  const name = file.name.toLowerCase();
  const extOk = (isPhoto ? PHOTO_EXTENSIONS : DOC_EXTENSIONS).some((e) => name.endsWith(e));
  const typeOk = !file.type || (isPhoto ? ALLOWED_PHOTO_TYPES : ALLOWED_DOC_TYPES).includes(file.type);
  if (!extOk || !typeOk) {
    return isPhoto
      ? `${label} harus berupa gambar JPG atau PNG`
      : `${label} harus berformat PDF atau Word (.pdf, .doc, .docx)`;
  }
  return null;
}
