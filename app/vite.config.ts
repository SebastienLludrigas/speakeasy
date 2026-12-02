import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // A new version waits for the banner's button; the app never reloads by itself.
      registerType: "prompt",
      manifest: {
        name: "Speakeasy",
        short_name: "Speakeasy",
        display: "standalone",
        start_url: "/",
        scope: "/",
        background_color: "#FAF9F5",
        theme_color: "#FAF9F5",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // The app's own files only; Firebase's sign-in paths go to the network.
        globPatterns: ["**/*.{js,css,html,svg,png}"],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/__\//],
      },
    }),
  ],
});
