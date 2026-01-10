import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { exchangeToken } from "@/app/auth/auth.api";
import { setAuth } from "@/app/auth/auth.store";
import type { Role } from "@/app/auth/auth.types";
import { WelcomePage } from "./WelcomePage";

// localStorage에서 직접 읽기 (useAuth() 사용 시 무한 루프 방지)
function readAuthFromStorage() {
  try {
    const data = JSON.parse(localStorage.getItem("club.auth") || "null");
    return {
      accessToken: data?.accessToken || null,
      role: data?.role || null,
      isAuthenticated: Boolean(data?.accessToken)
    };
  } catch {
    return { accessToken: null, role: null, isAuthenticated: false };
  }
}

function decodeJWT(token: string): { role?: Role; [key: string]: unknown } | null {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showWelcomePage, setShowWelcomePage] = useState(false); // WelcomePage 렌더링 여부
  const [isPendingUser, setIsPendingUser] = useState(false); // PENDING 유저 여부 (렌더링 중 호출 방지)
  const hasProcessed = useRef(false); // 무한 루프 방지

  // 토큰 교환 처리 (한 번만 실행)
  useEffect(() => {
    // 이미 처리 중이면 무시
    if (hasProcessed.current) {
      return;
    }

    // localStorage에서 직접 읽어서 이미 인증된 경우 처리
    const authState = readAuthFromStorage();
    const currentPath = window.location.pathname;
    const hasTempToken = document.cookie.includes("tempToken");
    
    console.log("=== AuthCallbackPage 초기 상태 확인 ===");
    console.log("Current path:", currentPath);
    console.log("Is authenticated:", authState.isAuthenticated);
    console.log("Has tempToken cookie:", hasTempToken);
    console.log("=====================================");
    
    // ⚠️ 중요: tempToken 쿠키가 있으면 백엔드에서 구글 로그인 후 리다이렉트한 것이므로
    // 토큰 교환이 필요함. localStorage에 토큰이 있어도 tempToken이 있으면 토큰 교환 진행
    // (로그아웃 후 다시 로그인한 경우를 처리하기 위함)
    
    // 이미 인증된 상태이고 토큰이 있고, tempToken 쿠키가 없으면 (이미 가입 완료된 사용자, 재방문)
    if (authState.isAuthenticated && authState.accessToken && !hasTempToken && !hasProcessed.current) {
      hasProcessed.current = true;
      setIsLoading(false);
      // 이미 가입 완료된 사용자는 홈으로 리다이렉트
      console.log("✅ 이미 인증된 사용자 (tempToken 없음) -> /home-authenticated로 리다이렉트");
      navigate("/home-authenticated", { replace: true });
      return;
    }
    
    // tempToken 쿠키가 있으면 토큰 교환이 필요함 (로그아웃 후 다시 로그인한 경우 포함)
    if (hasTempToken) {
      console.log("✅ tempToken 쿠키 발견 -> 토큰 교환 진행");
    }

    // 즉시 로그 출력 (컴포넌트가 렌더링되었는지 확인)
    console.log("=== AuthCallbackPage 컴포넌트 렌더링됨 ===");
    console.log("Current URL:", window.location.href);
    console.log("Pathname:", window.location.pathname);
    console.log("Search:", window.location.search);
    console.log("Hash:", window.location.hash);

    // URL 파라미터 확인 (백엔드가 /login?error로 리다이렉트한 경우)
    const urlParams = new URLSearchParams(window.location.search);
    const errorParam = urlParams.get("error");
    
    console.log("URL params:", Object.fromEntries(urlParams));
    console.log("Error param:", errorParam);
    
    if (errorParam) {
      console.error("OAuth 인증 에러:", errorParam);
      hasProcessed.current = true;
      setIsLoading(false);
      setError(`인증 실패: ${errorParam}`);
      return;
    }

    async function handleCallback() {
      // 처리 시작 표시
      hasProcessed.current = true;
      
      try {
        // 쿠키 확인
        console.log("=== AuthCallbackPage: 쿠키 확인 ===");
        console.log("All cookies:", document.cookie);
        const hasTempToken = document.cookie.includes("tempToken");
        console.log("Has tempToken cookie:", hasTempToken);
        console.log("Current path:", window.location.pathname);
        console.log("===================================");
        
        // tempToken 쿠키가 없으면 에러
        if (!hasTempToken) {
          throw new Error("인증 쿠키가 없습니다. 다시 로그인해주세요.");
        }
        
        // ⚠️ 중요: 백엔드가 리다이렉트한 경로로 판단 (가입 완료 기준 통일)
        // - /welcome으로 리다이렉트됨 → 회원가입 필요 (토큰 교환 안 함)
        // - /home으로 리다이렉트됨 → 이미 가입 완료 (토큰 교환 필요)
        const currentPath = window.location.pathname;
        
        console.log("--- 가입 완료 판단 기준 (백엔드 리다이렉트 경로) ---");
        console.log("Current path:", currentPath);
        
        if (currentPath === "/welcome") {
          // 백엔드가 /welcome으로 리다이렉트 → 회원가입 필요
          console.log("✅ 백엔드가 /welcome으로 리다이렉트 → 회원가입 필요 (토큰 교환 안 함)");
          setIsLoading(false);
          setIsPendingUser(true);
          setShowWelcomePage(true);
        } else if (currentPath === "/home" || currentPath === "/home-authenticated") {
          // 백엔드가 /home으로 리다이렉트 → 이미 가입 완료, 토큰 교환 필요
          console.log("✅ 백엔드가 /home으로 리다이렉트 → 이미 가입 완료, 토큰 교환 시작");
          
          const tokenResponse = await exchangeToken();
          const token = tokenResponse.data.token;
          
          // JWT 토큰에서 role 추출
          const decoded = decodeJWT(token);
          const role: Role = 
            (decoded?.role as Role) || 
            (decoded?.authority as Role) || 
            ((decoded?.authorities as any)?.[0] as Role) ||
            ((decoded?.roles as any)?.[0] as Role) ||
            "MEMBER"; // 기본값
          
          console.log("=== 토큰 교환 완료 ===");
          console.log("Role:", role);
          console.log("=====================");
          
          // 토큰 저장
          setAuth(token, role);
          setIsLoading(false);
          
          // 홈으로 리다이렉트
          navigate("/home-authenticated", { replace: true });
        } else {
          // 예상치 못한 경로 → /welcome으로 리다이렉트
          console.log("⚠️ 예상치 못한 경로:", currentPath, "→ /welcome으로 리다이렉트");
          setIsLoading(false);
          setIsPendingUser(true);
          navigate("/welcome", { replace: true });
        }
      } catch (err) {
        setIsLoading(false);
        const errorMessage = err instanceof Error ? err.message : "인증 처리 중 오류가 발생했습니다.";
        console.error("=== Auth callback error ===");
        console.error("Error:", err);
        console.error("Error message:", errorMessage);
        console.error("Error stack:", err instanceof Error ? err.stack : "No stack");
        console.error("========================");
        setError(errorMessage);
      }
    }

    handleCallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 의존성 배열을 비워서 한 번만 실행되도록 함

  // WelcomePage 렌더링 (토큰 교환 후 또는 이미 인증된 상태)
  if (showWelcomePage) {
    return <WelcomePage />;
  }

  if (isLoading) {
    return (
      <div>
        <h2>로그인 처리 중...</h2>
        <p>잠시만 기다려주세요.</p>
        <p>URL: {window.location.href}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h2>인증 오류</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/", { replace: true })}>홈으로 돌아가기</button>
      </div>
    );
  }

  return null;
}
