import { cache } from "react";
import { createClient } from "./supabase/server";
import { prisma } from "./prisma";

export type SessionPayload = {
  userId: string;
  email: string;
  role: "ADMIN" | "PESERTA";
  name: string;
};

// Dipakai oleh Server Component (layout/page) & Route Handler untuk membaca
// pengguna yang sedang login. Role diambil dari Prisma User.role, BUKAN dari
// user_metadata Supabase Auth — user_metadata bisa diubah sendiri oleh
// pengguna yang sudah login lewat supabase.auth.updateUser({data:{...}}),
// jadi tidak boleh dipakai untuk keputusan otorisasi (terbukti: peserta bisa
// eskalasi ke ADMIN lewat panggilan itu). Prisma User.role hanya bisa diubah
// lewat kode server (decision route, seed), tidak terjangkau pengguna.
//
// Identitas diverifikasi dengan getClaims(): tanda tangan JWT dicek lokal
// memakai kunci publik (JWKS) project, tanpa panggilan jaringan ke Supabase
// Auth seperti getUser() -- ini yang membuat navigasi dashboard lambat.
// Karena token tetap sah sampai kedaluwarsa walau akun sudah dibanned,
// status nonaktif dicek dari Prisma User.isActive.
//
// Dibungkus cache() supaya layout dan page dalam satu request berbagi satu
// hasil, bukan memverifikasi + query ulang.
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  const claims = data?.claims;
  if (error || !claims?.sub || !claims.email) return null;

  const profile = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { role: true, name: true, isActive: true },
  });
  if (!profile || !profile.isActive) return null;

  return { userId: claims.sub, email: claims.email, role: profile.role, name: profile.name };
});
