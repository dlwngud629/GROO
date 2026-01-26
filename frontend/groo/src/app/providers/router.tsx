// src/app/providers/router.tsx 예시
import { createBrowserRouter } from "react-router-dom";
import SplashPage from "../../pages/splash/ui/SplashPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SplashPage />, // ✅ 여기서 SplashPage를 먼저 보여주게 설정
  },
  // 기존 Home 경로는 /home 등으로 옮기거나 나중에 설정
]);
