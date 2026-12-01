import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { photos, site } from "~/content/site";

export const alt = "Chiro Sint-Jan Houthulst: elke zondag Chiro";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(
  process.cwd(),
  "node_modules/@fontsource/apfel-grotezk/files",
);

export default async function OpenGraphImage() {
  const [bold, regular] = await Promise.all([
    readFile(join(fontDir, "apfel-grotezk-latin-700-normal.woff")),
    readFile(join(fontDir, "apfel-grotezk-latin-400-normal.woff")),
  ]);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#fcfcfe",
        fontFamily: "Apfel Grotezk",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 560,
          padding: "64px 56px",
          background: "#7a1e3a",
          color: "#f6e4e8",
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 400, opacity: 0.85 }}>
          {site.name}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 104,
            fontWeight: 700,
            lineHeight: 0.95,
            letterSpacing: -3,
          }}
        >
          <span>Elke zondag</span>
          <span>Chiro.</span>
        </div>
        <div style={{ fontSize: 30, fontWeight: 400, opacity: 0.85 }}>
          chirohouthulst.be
        </div>
      </div>
      <img
        src={photos.leiding.src}
        alt=""
        width={640}
        height={630}
        style={{ objectFit: "cover" }}
      />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Apfel Grotezk", data: bold, weight: 700, style: "normal" },
        { name: "Apfel Grotezk", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
