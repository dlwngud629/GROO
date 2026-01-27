// src/app/providers/router.tsx
import { createBrowserRouter } from "react-router-dom";
import SplashPage from "../../pages/splash/ui/SplashPage";
import LoginChoosePage from "../../pages/login/ui/LoginChoosePage";
import HomePage from "../../pages/home/ui/HomePage";
import LoginPage from "../../pages/login/ui/LoginPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SplashPage />,
  },
  {
    path: "/home",
    element: <HomePage />,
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
