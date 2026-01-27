// src/app/providers/router.tsx
import { createBrowserRouter } from "react-router-dom";
import SplashPage from "../../pages/splash/ui/SplashPage";
import LoginChoosePage from "../../pages/login/ui/LoginChoosePage";
import LoginPage from "../../pages/login/ui/LoginPage";
import ChildrenMainPage from "../../pages/main/ui/ChildrenMainPage";
import ParentMainPage from "../../pages/main/ui/ParentMainPage";
import SignupPage_1 from "../../pages/signup/ui/SignupPage_1";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SplashPage />,
  },
  {
    path: "/main/children",
    element: <ChildrenMainPage />,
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
  {
    path: "/signup/1",
    element: <SignupPage_1 />,
  },
]);
