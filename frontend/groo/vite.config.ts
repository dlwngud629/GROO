import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiProxyTarget = env.VITE_API_PROXY || "http://localhost:8080";
  const aiProxyTarget = env.VITE_AI_PROXY || "http://localhost:8081";

  return {
    assetsInclude: ["**/*.glb"],
    plugins: [
      react(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["Logo.ico", "Logo.png", "apple-touch-icon.png"],
        manifest: {
          name: "Groo",
          short_name: "Groo",
          description: "Groo - 부모와 아이의 감정을 연결하는 육아 도우미",
          theme_color: "#F9F5F0",
          background_color: "#F9F5F0",
          display: "standalone",
          orientation: "portrait",
          start_url: "/",
          icons: [
            {
              src: "pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5MB로 제한 확장
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/hangeul\.pstatic\.net\/.*$/,
              handler: "CacheFirst",
              options: {
                cacheName: "naver-fonts",
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
              handler: "CacheFirst",
              options: {
                cacheName: "images",
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true, // 개발 모드에서도 PWA 활성화
          type: "module",
        },
      }),
    ],
    server: {
      host: true,
      allowedHosts: true,
      port: 5173,
      proxy: {
        "/api": {
          target: apiProxyTarget,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path,
        },
        "/ai": {
          target: aiProxyTarget,
          changeOrigin: true,
          ws: true,
          rewrite: (path) => path.replace(/^\/ai/, ""),
        },
        "/ws": {
          target: aiProxyTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
  };
});
