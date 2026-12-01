// Alamat publik situs, dipakai untuk metadata (pratinjau tautan), sitemap,
// dan robots.txt. Di Vercel diambil dari NEXT_PUBLIC_SITE_URL.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://pendaftarananakmagang.vercel.app"
).replace(/\/$/, "");
