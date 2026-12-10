// Kolom isian sengaja putih di atas latar krem halaman supaya jelas
// terlihat, dengan garis yang lebih tegas dan sorotan merah saat diisi.
// FIELD_LOOK = tampilan saja (tanpa lebar/padding) untuk kolom yang ukurannya
// diatur sendiri, mis. kolom kecil di samping tombol.
export const FIELD_LOOK =
  "rounded-lg border border-stone-300 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-800 focus:outline-none focus:ring-2 focus:ring-red-800/15";

export const FIELD_CLASS = `w-full px-3 py-2.5 ${FIELD_LOOK}`;

export const FILE_FIELD_CLASS =
  "block w-full rounded-lg border border-dashed border-stone-300 bg-white p-2 text-sm text-stone-600 file:mr-4 file:rounded-md file:border-0 file:bg-red-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-red-800 hover:file:bg-red-100";

// Tampilan kolom yang salah/belum diisi: garis & sorotan merah.
const FIELD_LOOK_INVALID =
  "rounded-lg border border-red-600 bg-white text-sm text-stone-900 placeholder:text-stone-400 ring-2 ring-red-600/15 focus:outline-none focus:ring-red-600/25";

export function fieldClass(invalid?: boolean) {
  return `w-full px-3 py-2.5 ${invalid ? FIELD_LOOK_INVALID : FIELD_LOOK}`;
}

export function fileFieldClass(invalid?: boolean) {
  return invalid
    ? FILE_FIELD_CLASS.replace("border-stone-300", "border-red-600 ring-2 ring-red-600/15")
    : FILE_FIELD_CLASS;
}
