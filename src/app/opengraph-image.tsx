import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Gambar pratinjau saat tautan situs dibagikan (WhatsApp, Facebook, X, dll).
export const alt = "Sistem Informasi Manajemen Magang Balai Layanan Perpustakaan Pemda DIY";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const lambang = await readFile(join(process.cwd(), "src/app/icon.png"));
  const lambangSrc = `data:image/png;base64,${lambang.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#fbf9ec",
          color: "#1f1d16",
        }}
      >
        <div style={{ display: "flex", flex: 1, alignItems: "center", padding: "0 80px", gap: 64 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 30, fontWeight: 600, color: "#b11e21" }}>
              Layanan Penelitian dan Magang
            </div>
            <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1, marginTop: 16 }}>
              Pendaftaran Magang Online
            </div>
            <div style={{ fontSize: 32, color: "#5f5a48", marginTop: 24 }}>
              Balai Layanan Perpustakaan · DPAD DIY
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 300,
              height: 300,
              background: "white",
              borderRadius: 32,
              border: "2px solid #e3dfc4",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={lambangSrc} width={176} height={228} />
          </div>
        </div>
        <div style={{ display: "flex", height: 24, background: "#460809" }} />
      </div>
    ),
    { ...size }
  );
}
