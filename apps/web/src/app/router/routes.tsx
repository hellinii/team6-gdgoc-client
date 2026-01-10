import { Navigate, createBrowserRouter } from "react-router-dom";
import { Layout } from "@/shared/components/Layout";
import { LandingPage } from "@/pages/LandingPage";
import { AboutPage } from "@/pages/AboutPage";
import { HomePage } from "@/pages/HomePage";
import { MembersPage } from "@/pages/MembersPage";
import { MemberDetailPage } from "@/pages/MemberDetailPage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { AdminPage } from "@/pages/AdminPage";
import { AuthCallbackPage } from "@/pages/AuthCallbackPage";
import { WelcomePage } from "@/pages/WelcomePage";
import { MyPage } from "@/pages/MyPage";
import { RequireAuth, RequireRole } from "./guards";

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  // /welcome은 Layout 밖에 배치하여 네비게이션 바 없이 전체 화면으로 표시
  // WelcomePage 내부에서 직접 인증 확인 (RequireAuth 사용 시 무한 루프 방지)
  { path: "/welcome", element: <WelcomePage /> },
  {
    element: <Layout />,
    children: [
      { path: "/about", element: <AboutPage /> },
      { path: "/home", element: <HomePage /> }, // 인증 없이 누구나 접근 가능, HomePage에서 인증 상태 확인
      { path: "/auth/callback", element: <AuthCallbackPage /> },
      { path: "/login", element: <AuthCallbackPage /> }, // 백엔드가 /login?error로 리다이렉트하는 경우 처리
      {
        element: <RequireAuth />,
        children: [
          { path: "/home-authenticated", element: <HomePage /> }, // 인증 후 리다이렉트용 (선택사항)
          { path: "/members", element: <MembersPage /> },
          { path: "/members/:memberId", element: <MemberDetailPage /> },
          { path: "/projects", element: <ProjectsPage /> },
          { path: "/mypage", element: <MyPage /> }
        ]
      },
      {
        element: <RequireRole allow={["CORE", "PRESIDENT"]} />,
        children: [{ path: "/admin", element: <AdminPage /> }]
      },
      { path: "*", element: <Navigate to="/" replace /> }
    ]
  }
]);
