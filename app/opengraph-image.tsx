import { ImageResponse } from "next/og";

export const alt = "My Bitcoin Letter – free Bitcoin inheritance letter for your family";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
        <div
          style={{
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#f7931a",
            marginBottom: 28,
          }}
        >
          My Bitcoin Letter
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
