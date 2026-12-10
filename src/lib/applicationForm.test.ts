import { describe, it, expect } from "vitest";
import { validateApplication, firstErrorField } from "./applicationForm";
import { checkUpload } from "./uploadRules";
import { detectImageType } from "./fileSignature";

// 10 Des 2026 10.00 WIB -> rencana mulai paling cepat 17 Des 2026.
const NOW = new Date("2026-12-10T03:00:00Z");

const validValues = {
  namaLengkap: "Najmi Fitria",
  jenisKelamin: "Perempuan",
  email: "najmi@gmail.com",
  telepon: "081234567890",
  institusi: "Universitas Negeri Yogyakarta",
  fakultas: "FBSB",
  programStudi: "Ilmu Perpustakaan",
  nimNis: "21001234",
  semesterKelas: "7",
  rencanaMulai: "2027-01-04",
  rencanaSelesai: "2027-02-26",
};

function file(name: string, type: string, size = 1000) {
  return new File([new Uint8Array(size)], name, { type });
}

const validFiles = {
  pas_foto: file("foto.jpg", "image/jpeg"),
  dokumen_surat_permohonan: file("surat.pdf", "application/pdf"),
  dokumen_proposal: file("proposal.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
  dokumen_pedoman: null,
};

describe("validateApplication", () => {
  it("lolos untuk isian lengkap yang benar", () => {
    expect(validateApplication(validValues, validFiles, NOW)).toEqual({});
  });

  it("menandai setiap kolom wajib yang kosong dengan pesan sendiri", () => {
    const errors = validateApplication({}, {}, NOW);
    expect(errors.namaLengkap).toBe("Nama lengkap wajib diisi");
    expect(errors.jenisKelamin).toBe("Pilih jenis kelamin");
    expect(errors.email).toBe("Email wajib diisi");
    expect(errors.telepon).toBe("Nomor telepon wajib diisi");
    expect(errors.pas_foto).toBe("Pas foto wajib diunggah");
    expect(errors.dokumen_proposal).toBe("Proposal Magang wajib diunggah");
    expect(errors.dokumen_pedoman).toBeUndefined(); // opsional
    expect(firstErrorField(errors)).toBe("namaLengkap");
  });

  it("memberi pesan format yang jelas untuk isian yang salah", () => {
    const errors = validateApplication(
      { ...validValues, email: "najmi@", telepon: "08abc" },
      validFiles,
      NOW
    );
    expect(errors.email).toMatch(/Format email tidak valid/);
    expect(errors.telepon).toMatch(/hanya boleh berisi angka/);
  });

  it("menolak rencana mulai kurang dari 7 hari dan selesai sebelum mulai", () => {
    const errors = validateApplication(
      { ...validValues, rencanaMulai: "2026-12-16", rencanaSelesai: "2026-12-01" },
      validFiles,
      NOW
    );
    expect(errors.rencanaMulai).toMatch(/paling cepat 17 Desember 2026/);
    expect(errors.rencanaSelesai).toBe("Rencana selesai tidak boleh sebelum rencana mulai");
  });

  it("menolak jenis kelamin di luar pilihan", () => {
    expect(validateApplication({ ...validValues, jenisKelamin: "X" }, validFiles, NOW).jenisKelamin).toBe(
      "Pilih jenis kelamin"
    );
  });
});

describe("checkUpload", () => {
  it("menolak pas foto yang bukan gambar atau terlalu besar", () => {
    expect(checkUpload(file("foto.pdf", "application/pdf"), "photo", "Pas foto", true)).toMatch(/JPG atau PNG/);
    expect(checkUpload(file("foto.jpg", "image/jpeg", 3 * 1024 * 1024), "photo", "Pas foto", true)).toMatch(
      /maksimal 2 MB/
    );
  });

  it("menolak dokumen berformat gambar", () => {
    expect(checkUpload(file("surat.png", "image/png"), "document", "Surat", true)).toMatch(/PDF atau Word/);
  });
});

describe("detectImageType", () => {
  it("mengenali JPEG dan PNG dari isi berkas, bukan ekstensi", async () => {
    const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0])], "a.jpg");
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], "a.png");
    const fake = new File([new Uint8Array([0x25, 0x50, 0x44, 0x46, 0, 0, 0, 0])], "a.jpg");
    expect(await detectImageType(jpeg)).toBe("jpeg");
    expect(await detectImageType(png)).toBe("png");
    expect(await detectImageType(fake)).toBeNull();
  });
});
