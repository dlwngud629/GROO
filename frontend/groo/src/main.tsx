import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/providers/router";
import NetworkStatusBanner from "./shared/ui/NetworkStatus/NetworkStatusBanner";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <NetworkStatusBanner />
    <RouterProvider router={router} />
  </StrictMode>,
);
