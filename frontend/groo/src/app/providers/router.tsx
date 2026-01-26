// src/app/providers/router.tsx 예시
import { createBrowserRouter } from "react-router-dom";
import SplashPage from "../../pages/splash/ui/SplashPage";
import LoginPage from "../../pages/login/ui/LoginPage";
import HomePage from "../../pages/home/ui/HomePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SplashPage />, // ✅ 여기서 SplashPage를 먼저 보여주게 설정
  },
  {
    path: "/home",
    element: <HomePage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
]);
