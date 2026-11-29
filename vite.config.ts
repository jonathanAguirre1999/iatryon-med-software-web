import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    vue(),

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        name: "IATRYON",
        short_name: "IATRYON",

        description: "Sistema de gestión de pacientes y citas médicas",

        theme_color: "#0A40C4",
        background_color: "#eef3ff",

        display: "standalone",

        start_url: "/",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },

      workbox: {
        navigateFallback: "/index.html",

        runtimeCaching: [],
      },
    }),
  ],
});
