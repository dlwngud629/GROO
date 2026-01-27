// src/app/providers/router.tsx
import { createBrowserRouter } from "react-router-dom";
import SplashPage from "../../pages/splash/ui/SplashPage";
import LoginChoosePage from "../../pages/login/ui/LoginChoosePage";
import LoginPage from "../../pages/login/ui/LoginPage";
import KidsMainPage from "../../pages/main/ui/KidsMainPage";
import ParentMainPage from "../../pages/main/ui/ParentMainPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SplashPage />,
  },
  {
    path: "/main/kids",
    element: <KidsMainPage />,
  },
  {
    path: "/main/parent",
    element: <ParentMainPage />,
  },
  {
    path: "/loginChoose",
    element: <LoginChoosePage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
]);
