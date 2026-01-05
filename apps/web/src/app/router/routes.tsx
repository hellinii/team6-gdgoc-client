import { Navigate, createBrowserRouter } from "react-router-dom";
import { Layout } from "@/shared/components/Layout";
import { LandingPage } from "@/pages/LandingPage";
import { AboutPage } from "@/pages/AboutPage";
import { MembersPage } from "@/pages/MembersPage";
import { MemberDetailPage } from "@/pages/MemberDetailPage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { AdminPage } from "@/pages/AdminPage";
import { AuthCallbackPage } from "@/pages/AuthCallbackPage";
import { RequireAuth, RequireRole } from "./guards";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/auth/callback", element: <AuthCallbackPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: "/members", element: <MembersPage /> },
          { path: "/members/:memberId", element: <MemberDetailPage /> },
          { path: "/projects", element: <ProjectsPage /> }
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
