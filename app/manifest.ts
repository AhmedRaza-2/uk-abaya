import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "UK Abaya", short_name: "UK Abaya", start_url: "/", display: "standalone", background_color: "#f3f2f0", theme_color: "#3e182e", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }] };
}
