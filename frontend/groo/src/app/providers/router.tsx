// src/app/providers/router.tsx
import { createBrowserRouter } from "react-router-dom";
import ParentLayout from "../layout/ParentLayout";
import SplashPage from "../../pages/splash/ui/SplashPage";
import LoginChoosePage from "../../pages/login/ui/LoginChoosePage";
import LoginPage from "../../pages/login/ui/LoginPage";
import ChildrenMainPage from "../../pages/main/ui/ChildrenMainPage";
import ParentMainPage from "../../pages/main/ui/ParentMainPage";
import SignupPage_1 from "../../pages/signup/ui/SignupPage_1";
import SignupPage_2 from "../../pages/signup/ui/SignupPage_2";
import SignupPage_3 from "../../pages/signup/ui/SignupPage_3";
import SignupPage_4 from "../../pages/signup/ui/SignupPage_4";
import SignupPage_5 from "../../pages/signup/ui/SignupPage_5";
import SignupPage_6 from "../../pages/signup/ui/SignupPage_6";
import SignupPage_finish from "../../pages/signup/ui/SignupPage_finish";
import ProfileEditPage from "../../pages/profile/ui/ProfileEditPage";
import ChildEditPage from "../../pages/profile/ui/ChildEditPage";
import MyCommunityPage from "../../pages/profile/ui/MyCommunityPage";
import SettingsPage from "../../pages/profile/ui/SettingsPage";
import AvatarPage from "../../pages/avatar/ui/avatar";
import DailyReportPage from "../../pages/report/ui/DailyReportPage";
import MonthlyReportPage from "../../pages/report/ui/MonthlyReportPage";
import CalendarPage from "../../pages/calendar/ui/CalendarPage";
import PolicyPage from "../../pages/policy/ui/PolicyPage";
import PolicyDetailPage from "../../pages/policy/ui/PolicyDetailPage";
import ParentChatPage from "../../pages/chat/ui/ParentChatPage";
import ChildrenChatPage from "../../pages/chat/ui/ChildrenChatPage";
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
    path: "/avatar",
    element: <AvatarPage />,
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
        path: "/profile/child/:childId",
        element: <ChildEditPage />,
      },
      {
        path: "/profile/community",
        element: <MyCommunityPage />,
      },
      {
        path: "/profile/settings",
        element: <SettingsPage />,
      },
      {
        path: "/reports",
        element: <DailyReportPage />,
      },
      {
        path: "/report/monthly",
        element: <MonthlyReportPage />,
      },
      {
        path: "/calendar",
        element: <CalendarPage />,
      },
      {
        path: "/policy",
        element: <PolicyPage />,
      },
      {
        path: "/policy/:policyId",
        element: <PolicyDetailPage />,
      },
      {
        path: "/boards",
        element: <BoardPage />,
      },
    ],
  },
  {
    path: "/chat/parent",
    element: <ParentChatPage />,
  },
  {
    path: "/chat/children",
    element: <ChildrenChatPage />,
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
  {
    path: "/signup/1",
    element: <SignupPage_1 />,
  },
  {
    path: "/signup/2",
    element: <SignupPage_2 />,
  },
  {
    path: "/signup/3",
    element: <SignupPage_3 />,
  },
  {
    path: "/signup/4",
    element: <SignupPage_4 />,
  },
  {
    path: "/signup/5",
    element: <SignupPage_5 />,
  },
  {
    path: "/signup/6",
    element: <SignupPage_6 />,
  },
  {
    path: "/signup/finish",
    element: <SignupPage_finish />,
  },
]);
