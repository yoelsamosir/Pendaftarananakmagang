"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal masuk");

      const next = params.get("next");
      if (next) {
        router.push(next);
      } else {
        router.push(json.role === "ADMIN" ? "/admin" : "/dashboard");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="text-center">
        <Link href="/" className="inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-balai-yanpus.svg" alt="Balai Layanan Perpustakaan" className="mx-auto h-9 w-auto" />
        </Link>
      </div>

      <div className="rounded-2xl border-t-4 border-amber-400 bg-white px-7 py-8 shadow-sm">
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Masuk</h1>
          <p className="mt-1 text-sm text-stone-600">Sistem Magang · peserta dan admin</p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-stone-900">
              Email <span className="text-red-800">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-3 text-sm focus:border-red-800 focus:outline-none focus:ring-2 focus:ring-red-800/15"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-stone-900">
                Password <span className="text-red-800">*</span>
              </label>
              <Link href="/forgot-password" className="text-xs font-medium text-red-800 hover:underline">
                Lupa password?
              </Link>
            </div>
            <div className="flex">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                className="w-full rounded-l-lg border border-stone-200 bg-white px-3 py-3 text-sm focus:border-red-800 focus:outline-none focus:ring-2 focus:ring-red-800/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="flex items-center rounded-r-lg border border-l-0 border-stone-200 bg-white px-3 text-stone-500 hover:text-stone-900"
              >
                <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  {showPassword ? (
                    <>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <path d="M1 1l22 22" />
                    </>
                  ) : (
                    <>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="!mt-8 w-full rounded-lg bg-red-800 px-6 py-3 text-sm font-medium text-white hover:bg-red-900 disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>

      <p className="text-center text-sm text-stone-600">
        Belum pernah mendaftar?{" "}
        <Link href="/daftar" className="font-medium text-red-800 hover:underline">
          Ajukan magang
        </Link>
      </p>
      <p className="text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900">
          <span aria-hidden>←</span> Kembali ke beranda
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
