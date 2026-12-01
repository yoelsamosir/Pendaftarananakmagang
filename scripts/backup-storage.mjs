// Mengunduh semua file di bucket Supabase Storage `documents` (dokumen
// unggahan & surat PDF) ke folder tujuan, mempertahankan struktur foldernya.
// Dipakai oleh workflow .github/workflows/backup.yml.
//
// Pemakaian: node scripts/backup-storage.mjs <folder-tujuan>
// Butuh env: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const BUCKET = "documents";
const outDir = process.argv[2];
if (!outDir) {
  console.error("Pemakaian: node scripts/backup-storage.mjs <folder-tujuan>");
  process.exit(1);
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

async function listAll(prefix) {
  const files = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .list(prefix, { limit: 1000, offset });
    if (error) throw new Error(`list ${prefix || "/"}: ${error.message}`);
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      // Folder tidak punya id di Storage API.
      if (item.id === null) files.push(...(await listAll(path)));
      else files.push(path);
    }
    if (data.length < 1000) return files;
  }
}

const files = await listAll("");
for (const path of files) {
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) throw new Error(`download ${path}: ${error.message}`);
  const dest = join(outDir, path);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await data.arrayBuffer()));
}
await writeFile(join(outDir, "_daftar-file.json"), JSON.stringify(files, null, 2));
console.log(`Storage: ${files.length} file diunduh`);
