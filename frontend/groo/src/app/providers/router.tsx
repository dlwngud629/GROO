// src/app/providers/router.tsx
import { createBrowserRouter } from "react-router-dom";
import ParentLayout from "../layout/ParentLayout";
import SplashPage from "../../pages/splash/ui/SplashPage";
import LoginChoosePage from "../../pages/login/ui/LoginChoosePage";
import LoginPage from "../../pages/login/ui/LoginPage";
import ChildrenMainPage from "../../pages/main/ui/ChildrenMainPage";
import ParentMainPage from "../../pages/main/ui/ParentMainPage";
import ProfileEditPage from "../../pages/profile/ui/ProfileEditPage";
import DailyReportPage from "../../pages/report/ui/DailyReportPage";
import CalendarPage from "../../pages/calendar/ui/CalendarPage";
import PolicyPage from "../../pages/policy/ui/PolicyPage";
import ChatPage from "../../pages/chat/ui/ChatPage";
import BoardPage from "../../pages/board/ui/BoardPage";
import PostDetail from "../../pages/board/ui/PostDetail";
import PostCreate from "../../pages/board/ui/PostCreate";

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
    element: <ParentLayout />,
    children: [
      {
        path: "/main/parent",
        element: <ParentMainPage />,
      },
      {
        path: "/profile",
        element: <ProfileEditPage />,
      },
      {
        path: "/reports",
        element: <DailyReportPage />,
      },
      {
        path: "/calendar",
        element: <CalendarPage />,
      },
      {
        path: "/policies",
        element: <PolicyPage />,
      },
      {
        path: "/chat",
        element: <ChatPage />,
      },
      {
        path: "/boards",
        element: <BoardPage />,
      },
    ],
  },
  {
    path: "/boards/create",
    element: <PostCreate />,
  },
  {
    path: "/boards/:postId",
    element: <PostDetail />,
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
