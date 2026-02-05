// src/app/providers/router.tsx
import { createBrowserRouter } from "react-router-dom";
import ParentLayout from "../layout/ParentLayout";
import PageTransition from "../layout/PageTransition";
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
import ChildListPage from "../../pages/profile/ui/ChildListPage";
import ChildEditPage from "../../pages/profile/ui/ChildEditPage";
import MyCommunityPage from "../../pages/profile/ui/MyCommunityPage";
import SettingsPage from "../../pages/profile/ui/SettingsPage";
import AvatarPage from "../../pages/avatar/ui/avatar";
import MonthlyReportPage from "../../pages/report/ui/MonthlyReportPage";
import ChildReportPage from "../../pages/report/ui/ChildReportPage";
import ParentReportPage from "../../pages/report/ui/ParentReportPage";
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
    element: (
      <PageTransition>
        <SplashPage />
      </PageTransition>
    ),
  },
  {
    path: "/main/children",
    element: (
      <PageTransition>
        <ChildrenMainPage />
      </PageTransition>
    ),
  },
  {
    path: "/avatar",
    element: (
      <PageTransition>
        <AvatarPage />
      </PageTransition>
    ),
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
        path: "/profile/children",
        element: <ChildListPage />,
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
        path: "/report/child",
        element: <ChildReportPage />,
      },
      {
        path: "/report/parent",
        element: <ParentReportPage />,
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
    element: (
      <PageTransition>
        <ParentChatPage />
      </PageTransition>
    ),
  },
  {
    path: "/chat/children",
    element: (
      <PageTransition>
        <ChildrenChatPage />
      </PageTransition>
    ),
  },
  {
    path: "/boards/create",
    element: (
      <PageTransition>
        <PostCreate />
      </PageTransition>
    ),
  },
  {
    path: "/boards/:postId",
    element: (
      <PageTransition>
        <PostDetail />
      </PageTransition>
    ),
  },
  {
    path: "/loginChoose",
    element: (
      <PageTransition>
        <LoginChoosePage />
      </PageTransition>
    ),
  },
  {
    path: "/login",
    element: (
      <PageTransition>
        <LoginPage />
      </PageTransition>
    ),
  },
  {
    path: "/signup/1",
    element: (
      <PageTransition>
        <SignupPage_1 />
      </PageTransition>
    ),
  },
  {
    path: "/signup/2",
    element: (
      <PageTransition>
        <SignupPage_2 />
      </PageTransition>
    ),
  },
  {
    path: "/signup/3",
    element: (
      <PageTransition>
        <SignupPage_3 />
      </PageTransition>
    ),
  },
  {
    path: "/signup/4",
    element: (
      <PageTransition>
        <SignupPage_4 />
      </PageTransition>
    ),
  },
  {
    path: "/signup/5",
    element: (
      <PageTransition>
        <SignupPage_5 />
      </PageTransition>
    ),
  },
  {
    path: "/signup/6",
    element: (
      <PageTransition>
        <SignupPage_6 />
      </PageTransition>
    ),
  },
  {
    path: "/signup/finish",
    element: (
      <PageTransition>
        <SignupPage_finish />
      </PageTransition>
    ),
  },
]);
