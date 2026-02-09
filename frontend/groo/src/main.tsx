import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { registerSW } from "virtual:pwa-register";
import { router } from "./app/providers/router";
import NetworkStatusBanner from "./shared/ui/NetworkStatus/NetworkStatusBanner";
import "./index.css";

// PWA 서비스 워커 등록 (자동 업데이트 설정)
registerSW({ immediate: true });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <NetworkStatusBanner />
    <RouterProvider router={router} />
  </StrictMode>,
);
