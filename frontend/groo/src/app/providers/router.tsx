// src/app/providers/router.tsx 예시
import { createBrowserRouter } from "react-router-dom";
import SplashPage from "../../pages/splash/ui/SplashPage";
import KidsMainPage from "../../pages/main/ui/KidsMainPage";
import ParentMainPage from "../../pages/main/ui/ParentMainPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SplashPage />, // ✅ 여기서 SplashPage를 먼저 보여주게 설정
  },
  {
    path: "/main/kids",
    element: <KidsMainPage />,
  },
  {
    path: "/main/parent",
    element: <ParentMainPage />,
  },
]);
