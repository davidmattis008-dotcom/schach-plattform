import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "CHESSCAGE",
    short_name: "CHESSCAGE",
    description: "Dein Schachtraining und deine Partienanalyse – allein und im Verein.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    related_applications: [
      {
        platform: "webapp",
        url: "https://www.chesscage.com/manifest.webmanifest",
        id: "https://www.chesscage.com/",
      },
    ],
    launch_handler: {
      client_mode: "navigate-existing",
    },
    background_color: "#000000",
    theme_color: "#000000",
    icons: [
      {
        src: "/chess-logo-192.png?v=12",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/chess-logo-512.png?v=12",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/chess-logo-192-maskable.png?v=12",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/chess-logo-512-maskable.png?v=12",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
