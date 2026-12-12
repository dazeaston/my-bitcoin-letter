import { ImageResponse } from "next/og";

export const alt = "Bitcoin Inheritance Planner";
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
        <div style={{ width: 96, height: 8, background: "#f7931a", marginBottom: 32 }} />
        <div style={{ fontSize: 64, fontWeight: 650, lineHeight: 1.15 }}>
          Leave clear instructions so your family can recover your Bitcoin.
        </div>
      </div>
    ),
    size,
  );
}
