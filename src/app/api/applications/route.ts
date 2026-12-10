import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { applicationSchema } from "@/lib/validation";
import { generateNomorPengajuan } from "@/lib/nomor";
import { saveUploadedFile } from "@/lib/storage";
import { sendNotificationEmail } from "@/lib/email";
import { writeAuditLog } from "@/lib/audit";
import { INSTANSI_NAME } from "@/lib/constants";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { detectDocumentType, detectImageType } from "@/lib/fileSignature";
import { FILE_FIELDS, validateApplication } from "@/lib/applicationForm";

export async function POST(req: NextRequest) {
  const formData = await req.formData();

  // Honeypot: field ini disembunyikan dari pengguna asli lewat CSS, bot
  // pengisi form otomatis biasanya tetap mengisinya. Balas seolah sukses
  // (tanpa memproses apa pun) supaya bot tidak mendapat sinyal terdeteksi.
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return NextResponse.json(
      { nomorPengajuan: "MAG-0000-0000", id: "ignored" },
      { status: 201 }
    );
  }

  const values: Record<string, string> = {};
  const files: Record<string, File | null> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value;
  }
  for (const f of FILE_FIELDS) {
    const v = formData.get(f.name);
    files[f.name] = v instanceof File ? v : null;
  }

  // Validasi dulu: pesan per kolom dikirim balik supaya formulir bisa
  // menandai kolom yang salah/belum diisi.
  const fieldErrors = validateApplication(values, files);

  // Cek isi berkas yang sesungguhnya (magic number), bukan cuma ekstensi.
  for (const f of FILE_FIELDS) {
    const file = files[f.name];
    if (fieldErrors[f.name] || !file || file.size === 0) continue;
    const ok = f.kind === "photo" ? await detectImageType(file) : await detectDocumentType(file);
    if (!ok) {
      fieldErrors[f.name] =
        f.kind === "photo"
          ? `${f.label} bukan gambar JPG/PNG yang valid`
          : `${f.label} bukan berkas PDF atau Word yang valid`;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { error: "Masih ada isian yang belum lengkap atau salah", fieldErrors },
      { status: 400 }
    );
  }
  const data = applicationSchema.parse(values);
  const mulai = new Date(data.rencanaMulai);
  const selesai = new Date(data.rencanaSelesai);

  // Batas anti-spam hanya menghitung kiriman yang sudah lolos validasi, jadi
  // pendaftar yang salah isi beberapa kali tidak terkunci. 20/jam per IP
  // cukup longgar untuk satu kelas yang mendaftar dari WiFi kampus yang sama.
  const ip = getClientIp(req);
  const ipOk = await checkRateLimit(`daftar:ip:${ip}`, 20, 60 * 60 * 1000);
  if (!ipOk) {
    return NextResponse.json(
      { error: "Terlalu banyak pendaftaran dari jaringan ini. Coba lagi dalam 1 jam." },
      { status: 429 }
    );
  }
  const emailOk = await checkRateLimit(
    `daftar:email:${data.email.toLowerCase()}`,
    3,
    24 * 60 * 60 * 1000
  );
  if (!emailOk) {
    return NextResponse.json(
      {
        error:
          "Email ini sudah mengirim beberapa pengajuan hari ini. Coba lagi besok, atau cek status pengajuan sebelumnya.",
      },
      { status: 429 }
    );
  }

  const nomorPengajuan = await generateNomorPengajuan();

  const application = await prisma.application.create({
    data: {
      nomorPengajuan,
      status: "DIAJUKAN",
      namaLengkap: data.namaLengkap,
      jenisKelamin: data.jenisKelamin,
      email: data.email,
      telepon: data.telepon,
      alamat: data.alamat || null,
      tanggalLahir: data.tanggalLahir ? new Date(data.tanggalLahir) : null,
      institusi: data.institusi,
      fakultas: data.fakultas || null,
      programStudi: data.programStudi || null,
      nimNis: data.nimNis || null,
      semesterKelas: data.semesterKelas || null,
      jenisMagang: data.jenisMagang || null,
      rencanaMulai: mulai,
      rencanaSelesai: selesai,
      durasi: data.durasi || null,
      divisiId: data.divisiId || null,
      catatan: data.catatan || null,
      nomorSuratAsal: data.nomorSuratAsal || null,
      tanggalSuratAsal: data.tanggalSuratAsal
        ? new Date(data.tanggalSuratAsal)
        : null,
    },
  });

  const docs = FILE_FIELDS.flatMap((f) => {
    const file = files[f.name];
    return file && file.size > 0 ? [{ file, type: f.type }] : [];
  });

  for (const d of docs) {
    const saved = await saveUploadedFile(d.file, `pengajuan/${application.id}`);
    await prisma.document.create({
      data: {
        category: "PENGAJUAN",
        type: d.type,
        fileName: saved.fileName,
        storedPath: saved.storedPath,
        mimeType: saved.mimeType,
        size: saved.size,
        applicationId: application.id,
      },
    });
  }

  await writeAuditLog({
    action: "PENGAJUAN_DIBUAT",
    entityType: "Application",
    entityId: application.id,
    after: { nomorPengajuan, namaLengkap: data.namaLengkap },
  });

  await sendNotificationEmail({
    to: data.email,
    subject: `Pengajuan Magang Diterima Sistem - ${nomorPengajuan}`,
    body: `Terima kasih ${data.namaLengkap}, pengajuan magang Anda di ${INSTANSI_NAME} telah kami terima dengan nomor pengajuan ${nomorPengajuan}. Anda dapat memeriksa status pengajuan kapan saja melalui halaman Cek Status pada website kami.`,
    type: "PENGAJUAN_DIBUAT",
    applicationId: application.id,
  });

  return NextResponse.json({ nomorPengajuan, id: application.id }, { status: 201 });
}
