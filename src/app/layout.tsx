import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Daftar magang di Balai Layanan Perpustakaan DPAD DIY secara online: isi formulir, unggah dokumen, dan pantau status pengajuan Anda.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Sistem Magang | Balai Layanan Perpustakaan Pemda DIY",
  description,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Sistem Magang Balai Layanan Perpustakaan",
    title: "Pendaftaran Magang Online | Balai Layanan Perpustakaan DPAD DIY",
    description,
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-900">
        {children}
      </body>
    </html>
  );
}
