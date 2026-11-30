import { NextRequest, NextResponse } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Selalu refresh sesi Supabase Auth dulu agar token tetap valid di seluruh situs.
  const { supabaseResponse, userId } = await updateSupabaseSession(req);

  const isPesertaArea = pathname.startsWith("/dashboard");
  const isAdminArea = pathname.startsWith("/admin");

  if (!isPesertaArea && !isAdminArea) return supabaseResponse;

  if (!userId) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Cek peran (admin vs peserta) sengaja tidak di sini: layout /admin dan
  // /dashboard sudah memanggil getSession() dan mengarahkan ke area yang
  // benar, jadi query Prisma tambahan per request di sini hanya memperlambat.
  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
