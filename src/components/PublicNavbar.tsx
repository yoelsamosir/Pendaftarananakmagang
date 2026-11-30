"use client";

import { useState } from "react";
import Link from "next/link";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/#layanan", label: "Layanan" },
  { href: "/#persyaratan", label: "Persyaratan" },
  { href: "/#alur", label: "Alur" },
  { href: "/#faq", label: "FAQ" },
  { href: "/status", label: "Cek Status" },
  { href: "/login", label: "Masuk" },
];

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 shrink items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-balai-yanpus.svg"
            alt="Balai Layanan Perpustakaan"
            className="h-auto w-28 shrink-0 sm:w-40"
          />
          <span className="hidden border-l border-stone-200 pl-3 leading-tight sm:block">
            <span className="block text-sm font-semibold text-stone-900">Sistem Magang</span>
            <span className="block text-xs text-stone-500">Balai Layanan Perpustakaan DPAD DIY</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-stone-600 md:flex">
          {links
            .filter((l) => l.label !== "Masuk")
            .map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-red-800">
                {l.label}
              </Link>
            ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/daftar"
            className="whitespace-nowrap rounded-lg bg-red-800 px-3 py-2 text-sm font-medium text-white hover:bg-red-900 sm:px-4"
          >
            Daftar Magang
          </Link>
          <Link
            href="/login"
            className="hidden items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-900 hover:bg-stone-50 md:inline-flex"
          >
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
            </svg>
            Masuk
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700 md:hidden"
          >
            <span className="text-lg leading-none">{open ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-stone-200 bg-white px-4 py-3 md:hidden">
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-red-800"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
