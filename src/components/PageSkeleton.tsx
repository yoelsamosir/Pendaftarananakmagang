// Kerangka abu-abu berkedip yang langsung tampil di area konten dashboard
// saat pindah menu, sementara data halaman berikutnya dimuat di server.
export default function PageSkeleton() {
  return (
    <div className="animate-pulse" role="status" aria-live="polite">
      <span className="sr-only">Memuat…</span>
      <div className="h-7 w-56 rounded-md bg-stone-200" />
      <div className="mt-2 h-4 w-80 max-w-full rounded bg-stone-200" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-lg border border-stone-200 bg-white" />
        ))}
      </div>
      <div className="mt-6 rounded-lg border border-stone-200 bg-white p-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="mb-3 h-4 rounded bg-stone-100 last:mb-0" />
        ))}
      </div>
    </div>
  );
}
