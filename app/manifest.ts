import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "My Bitcoin Letter",
    short_name: "My Bitcoin Letter",
    description:
      "A free, private Bitcoin inheritance planner. Answer a few questions and print a clear letter your family can follow.",
    start_url: "/",
    display: "standalone",
    background_color: "#0c0c0c",
    theme_color: "#f7931a",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
