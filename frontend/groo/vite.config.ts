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
        registerType: "autoUpdate", // 새로운 버전이 나오면 자동으로 업데이트
        includeAssets: ["Logo.ico", "apple-touch-icon.png", "mask-icon.svg"],
        manifest: {
          name: "Groo",
          short_name: "Groo",
          description: "Groo - 부모와 아이의 감정을 연결하는 육아 도우미",
          theme_color: "#ffffff",
          icons: [
            {
              src: "pwa-192x192.png", // public 폴더에 나중에 넣을 이미지 파일명
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
          ],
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
