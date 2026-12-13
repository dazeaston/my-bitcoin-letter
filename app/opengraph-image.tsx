import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "My Bitcoin Letter – free Bitcoin inheritance letter for your family";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const icon = await readFile(path.join(process.cwd(), "public", "icon-192.png"));
  const iconSrc = `data:image/png;base64,${icon.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#0c0c0c",
          color: "#f4f4f5",
          padding: "80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 36 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={iconSrc} width={72} height={72} alt="" />
          <div
            style={{
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#f7931a",
            }}
          >
            My Bitcoin Letter
          </div>
        </div>
        <div style={{ width: 96, height: 8, background: "#f7931a", marginBottom: 32 }} />
        <div style={{ fontSize: 56, fontWeight: 650, lineHeight: 1.15 }}>
          A free Bitcoin inheritance letter your family can follow.
        </div>
      </div>
    ),
    size,
  );
}
