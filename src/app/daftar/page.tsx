"use client";

import { useEffect, useRef, useState, FormEvent, FocusEvent, ReactNode } from "react";
import Link from "next/link";
import PublicNavbar from "@/components/PublicNavbar";
import DatePickerField from "@/components/DatePickerField";
import { minRencanaMulaiDate, MIN_DAYS_BEFORE_MULAI } from "@/lib/internshipRules";
import { fieldClass, fileFieldClass } from "@/lib/formStyles";
import {
  FIELD_LABELS,
  FILE_FIELDS,
  firstErrorField,
  validateApplication,
  type FieldErrors,
} from "@/lib/applicationForm";
import { JENIS_KELAMIN_OPTIONS } from "@/lib/constants";

function readForm(form: HTMLFormElement) {
  const values: Record<string, string> = {};
  const files: Record<string, File | null> = {};
  for (const [key, value] of new FormData(form).entries()) {
    if (typeof value === "string") values[key] = value;
  }
  for (const f of FILE_FIELDS) {
    const input = form.elements.namedItem(f.name) as HTMLInputElement | null;
    files[f.name] = input?.files?.[0] ?? null;
  }
  return { values, files };
}

function scrollToField(name: string) {
  const el = document.querySelector<HTMLElement>(`[data-field="${name}"]`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea")?.focus({ preventScroll: true });
}

type Division = { id: string; name: string };

export default function DaftarPage() {
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ nomorPengajuan: string } | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const errorBoxRef = useRef<HTMLDivElement>(null);
  const errorList = Object.keys(FIELD_LABELS).filter((k) => fieldErrors[k]);

  useEffect(() => {
    fetch("/api/divisions")
      .then((r) => r.json())
      .then((d) => setDivisions(d.divisions ?? []))
      .catch(() => {});
  }, []);

  function showErrors(next: FieldErrors) {
    setFieldErrors(next);
    const first = firstErrorField(next);
    if (first) requestAnimationFrame(() => scrollToField(first));
  }

  function clearError(name: string) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  // Saat pindah dari kolom yang sudah diisi, langsung beri tahu kalau
  // formatnya salah (mis. email/telepon). Kolom kosong baru ditandai saat
  // tombol Kirim ditekan, supaya tidak mengganggu selagi mengisi.
  function handleBlur(e: FocusEvent<HTMLFormElement>) {
    const target = e.target as unknown as HTMLInputElement;
    const name = target.name;
    if (!name || !(name in FIELD_LABELS) || target.type === "file" || !target.value) return;
    const { values, files } = readForm(e.currentTarget);
    const msg = validateApplication(values, files)[name];
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (msg) next[name] = msg;
      else delete next[name];
      return next;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const { values, files } = readForm(form);
    const clientErrors = validateApplication(values, files);
    if (Object.keys(clientErrors).length > 0) {
      showErrors(clientErrors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        body: new FormData(form),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.fieldErrors) {
          showErrors(json.fieldErrors);
          return;
        }
        throw new Error(json.error || "Gagal mengirim pengajuan");
      }
      setResult({ nomorPengajuan: json.nomorPengajuan });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      requestAnimationFrame(() => errorBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="flex min-h-full flex-col">
        <PublicNavbar />
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
            ✓
          </div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            Pengajuan Berhasil Dikirim
          </h1>
          <p className="mt-3 text-stone-600">
            Nomor pengajuan Anda adalah
          </p>
          <p className="mt-1 text-2xl font-mono font-bold text-red-800">
            {result.nomorPengajuan}
          </p>
          <p className="mt-3 max-w-md text-sm text-stone-500">
            Simpan nomor ini untuk memeriksa status pengajuan Anda. Notifikasi
            juga akan dikirim ke email yang Anda daftarkan.
          </p>
          <div className="mt-8 flex gap-3">
            <Link
              href="/status"
              className="rounded-md bg-red-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-900"
            >
              Cek Status Pengajuan
            </Link>
            <Link
              href="/"
              className="rounded-md border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <PublicNavbar />
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-serif font-bold text-stone-900">
          Formulir Pendaftaran Magang
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Anda tidak perlu membuat akun untuk mengajukan magang. Akun akan
          dibuatkan sistem apabila pengajuan Anda diterima.
        </p>

        {error && (
          <div ref={errorBoxRef} className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {errorList.length > 0 && (
          <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <p className="font-semibold">
              Ada {errorList.length} isian yang belum lengkap atau salah:
            </p>
            <ul className="mt-2 space-y-1">
              {errorList.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => scrollToField(name)}
                    className="text-left underline decoration-red-300 underline-offset-2 hover:decoration-red-800"
                  >
                    <span className="font-medium">{FIELD_LABELS[name]}</span>: {fieldErrors[name]}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          onBlur={handleBlur}
          onChange={(e) => clearError((e.target as unknown as HTMLInputElement).name)}
          noValidate
          className="mt-8 space-y-10"
        >
          {/* Honeypot anti-bot: disembunyikan dari pengguna asli lewat CSS,
              tidak pakai display:none/hidden agar tidak mudah dideteksi bot. */}
          <div
            aria-hidden="true"
            className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden"
          >
            <label htmlFor="website">Jangan isi kolom ini</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <fieldset className="space-y-4">
            <legend className="text-base font-semibold text-stone-900">
              1. Data Pribadi
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama Lengkap" name="namaLengkap" required error={fieldErrors.namaLengkap} />
              <FieldShell name="jenisKelamin" label="Jenis Kelamin" required error={fieldErrors.jenisKelamin}>
                <div className="flex gap-3" role="radiogroup" aria-labelledby="jenisKelamin-label">
                  {JENIS_KELAMIN_OPTIONS.map((opt) => (
                    <label
                      key={opt}
                      className={`flex flex-1 cursor-pointer items-center gap-2 rounded-lg border bg-white px-3 py-2.5 text-sm text-stone-900 has-[:checked]:border-red-800 has-[:checked]:bg-red-50 ${
                        fieldErrors.jenisKelamin ? "border-red-600 ring-2 ring-red-600/15" : "border-stone-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="jenisKelamin"
                        value={opt}
                        className="accent-red-800"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </FieldShell>
              <Field label="Email" name="email" type="email" required error={fieldErrors.email} placeholder="nama@gmail.com" />
              <Field label="Nomor Telepon" name="telepon" type="tel" required error={fieldErrors.telepon} placeholder="08xxxxxxxxxx" />
              <DatePickerField
                label="Tanggal Lahir"
                name="tanggalLahir"
                maxDate={new Date()}
              />
            </div>
            <Field label="Alamat" name="alamat" textarea error={fieldErrors.alamat} />
            <PhotoField error={fieldErrors.pas_foto} onPicked={() => clearError("pas_foto")} />
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-base font-semibold text-stone-900">
              2. Data Pendidikan
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Kampus / Sekolah / Instansi"
                name="institusi"
                required error={fieldErrors.institusi}
              />
              <Field label="Fakultas" name="fakultas" required error={fieldErrors.fakultas} />
              <Field label="Program Studi" name="programStudi" required error={fieldErrors.programStudi} />
              <Field label="NIM / NIS" name="nimNis" required error={fieldErrors.nimNis} />
              <Field label="Semester / Kelas" name="semesterKelas" required error={fieldErrors.semesterKelas} />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-base font-semibold text-stone-900">
              3. Data Magang
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-stone-700">
                  Jenis / Kategori Magang
                </label>
                <select
                  name="jenisMagang"
                  defaultValue=""
                  className={fieldClass()}
                >
                  <option value="" disabled hidden>
                    Pilih jenis magang
                  </option>
                  <option value="Mandiri">Mandiri</option>
                  <option value="Wajib">Wajib</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-stone-700">
                  Divisi / Bagian (jika sudah diketahui)
                </label>
                <select
                  name="divisiId"
                  className={fieldClass()}
                >
                  <option value="">Belum ditentukan</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <DatePickerField
                label="Rencana Mulai"
                name="rencanaMulai"
                required
                minDate={minRencanaMulaiDate()}
                error={fieldErrors.rencanaMulai}
                onChange={() => clearError("rencanaMulai")}
              />
              <DatePickerField
                label="Rencana Selesai"
                name="rencanaSelesai"
                required
                minDate={new Date()}
                error={fieldErrors.rencanaSelesai}
                onChange={() => clearError("rencanaSelesai")}
              />
            </div>
            <p className="text-xs text-stone-500">
              Rencana mulai magang minimal {MIN_DAYS_BEFORE_MULAI} hari dari
              hari ini, agar admin memiliki waktu untuk memverifikasi
              pengajuan Anda.
            </p>
            <Field label="Catatan Tambahan" name="catatan" textarea error={fieldErrors.catatan} />
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-base font-semibold text-stone-900">
              4. Dokumen
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Nomor Surat Permohonan dari Kampus/Sekolah"
                name="nomorSuratAsal"
                placeholder="mis. 434/I.A2/MG-SI/2026"
              />
              <DatePickerField
                label="Tanggal Surat Permohonan"
                name="tanggalSuratAsal"
                maxDate={new Date()}
              />
            </div>
            <p className="-mt-2 text-xs text-stone-500">
              Nomor dan tanggal surat pengantar/permohonan magang yang
              diterbitkan kampus/sekolah Anda (tertera pada surat yang
              diunggah di bawah). Isi jika sudah tersedia — jika belum,
              kolom ini bisa dilengkapi admin saat verifikasi.
            </p>
            <FileField
              label="Surat Izin / Permohonan Magang"
              name="dokumen_surat_permohonan"
              required
              error={fieldErrors.dokumen_surat_permohonan}
            />
            <FileField
              label="Proposal Magang"
              name="dokumen_proposal"
              required
              error={fieldErrors.dokumen_proposal}
            />
            <FileField
              label="Pedoman Magang dari Kampus/Sekolah/Instansi (opsional)"
              name="dokumen_pedoman"
              error={fieldErrors.dokumen_pedoman}
            />
            <p className="text-xs text-stone-500">
              Format PDF atau Word, maksimal 5MB per dokumen.
            </p>
          </fieldset>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-red-800 px-6 py-3 text-sm font-semibold text-white hover:bg-red-900 disabled:opacity-60"
          >
            {submitting ? "Mengirim..." : "Kirim Pengajuan"}
          </button>
        </form>
      </div>
    </div>
  );
}

function FieldShell({
  name,
  label,
  required,
  error,
  hint,
  children,
}: {
  name: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div data-field={name}>
      <label id={`${name}-label`} htmlFor={name} className="mb-1 block text-sm font-medium text-stone-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 flex items-start gap-1 text-sm text-red-700">
          <span aria-hidden>⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  textarea,
  placeholder,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  textarea?: boolean;
  placeholder?: string;
  error?: string;
}) {
  const common = {
    id: name,
    name,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${name}-error` : undefined,
    className: fieldClass(!!error),
  };
  return (
    <FieldShell name={name} label={label} required={required} error={error}>
      {textarea ? <textarea {...common} rows={3} /> : <input {...common} type={type} />}
    </FieldShell>
  );
}

function FileField({
  label,
  name,
  required,
  error,
}: {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
}) {
  return (
    <FieldShell name={name} label={label} required={required} error={error}>
      <input
        id={name}
        type="file"
        name={name}
        accept=".pdf,.doc,.docx"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={fileFieldClass(!!error)}
      />
    </FieldShell>
  );
}

function PhotoField({ error, onPicked }: { error?: string; onPicked: () => void }) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <FieldShell
      name="pas_foto"
      label="Pas Foto"
      required
      error={error}
      hint="JPG atau PNG, maksimal 2 MB. Foto formal, wajah terlihat jelas, latar polos (ukuran 3×4 disarankan)."
    >
      <div className="flex items-center gap-4">
        <div className="flex h-28 w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-stone-200 bg-white text-center text-xs text-stone-400">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Pratinjau pas foto" className="h-full w-full object-cover" />
          ) : (
            "Belum ada foto"
          )}
        </div>
        <input
          id="pas_foto"
          type="file"
          name="pas_foto"
          accept=".jpg,.jpeg,.png"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "pas_foto-error" : undefined}
          onChange={(e) => {
            const file = e.target.files?.[0];
            setPreview(file && file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
            onPicked();
          }}
          className={fileFieldClass(!!error)}
        />
      </div>
    </FieldShell>
  );
}
