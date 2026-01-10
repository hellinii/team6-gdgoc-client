import { Link, useLocation, useNavigate } from "react-router-dom";
import { css } from "@emotion/react";
import { Outlet } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/auth/auth.store";
import { clearAuth } from "@/app/auth/auth.store";
import { logout } from "@/app/auth/auth.api";

// Figma에서 가져온 이미지 URL
const imgProfile = "https://www.figma.com/api/mcp/asset/44eb4efe-36a9-49d7-8920-a04799c25f47";

const layoutContainerStyle = css`
  width: 100%;
  min-height: 100vh;
  position: relative;
`;

const gnbContainerStyle = css`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 28px;
  pointer-events: none;
`;

const logoContainerStyle = css`
  position: absolute;
  top: 28px;
  left: clamp(20px, 8.9%, 128px);
  z-index: 1001;
  pointer-events: auto;
`;

const gnbLogoStyle = css`
  width: 100.999px;
  height: 50px;
  position: relative;
  flex-shrink: 0;
`;

const logoPartStyle = css`
  position: absolute;
  width: 15.039px;
  height: 45.098px;
  border-radius: 59.215px;
`;

const logoOffset = "23.36%";

const logoPart1Style = css`
  ${logoPartStyle}
  top: 28.91%;
  left: calc(53.28% + ${logoOffset});
  transform: rotate(59.039deg) skewX(358.031deg);
  background-color: #fbbc04;
  box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15);
`;

const logoPart2Style = css`
  ${logoPartStyle}
  top: 0;
  left: calc(0.71% + ${logoOffset});
  transform: rotate(59.039deg) skewX(358.031deg);
  background-color: #ea4335;
`;

const logoPart3Style = css`
  ${logoPartStyle}
  top: 0;
  left: calc(53.28% + ${logoOffset});
  transform: rotate(120.961deg) scaleY(-1) skewX(358.031deg);
  background-color: #0f9d58;
`;

const logoPart4Style = css`
  ${logoPartStyle}
  top: 28.91%;
  left: ${logoOffset};
  width: 15.039px;
  height: 46.732px;
  transform: rotate(120.961deg) scaleY(-1) skewX(358.031deg);
  background-color: #4285f4;
  box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15);
`;

const gnbContentStyle = css`
  display: flex;
  gap: 30px;
  align-items: flex-start;
  pointer-events: auto;
`;

const gnbBarStyle = css`
  backdrop-filter: blur(16px);
  background-color: rgba(234, 234, 234, 0.75);
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border-radius: 24px;
  width: 354px;
  position: relative;
  overflow: hidden; /* 배경 이미지가 넘치지 않도록 */
`;

const gnbBarBackgroundStyle = css`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  z-index: 0;
  max-width: 100%; /* 웹 너비를 넘지 않도록 */
`;

const gnbActiveBoxStyle = css`
  position: absolute;
  left: 4px;
  top: 4px;
  background-color: #ffffff;
  border-radius: 21px;
  width: 86px;
  height: calc(100% - 8px); /* top: 4px + bottom: 4px */
  transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1; /* 링크보다 뒤에 배치하여 배경처럼 보이도록 */
  pointer-events: none; /* 클릭 이벤트가 링크로 전달되도록 */
`;

const gnbLinkStyle = (isActive: boolean) => css`
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border-radius: 21px;
  text-decoration: none;
  transition: opacity 0.2s;
  position: relative;
  z-index: 2; /* 활성 박스보다 앞에 배치 */

  &:hover {
    opacity: 0.8;
  }

  p {
    font-family: "Pretendard Variable", sans-serif;
    font-weight: ${isActive ? 500 : 400};
    font-size: 16px;
    line-height: 1.4;
    color: #2c2c2c;
    margin: 0;
    white-space: nowrap;
    position: relative;
    z-index: 1; /* 텍스트가 활성 박스 위에 표시되도록 */
  }
`;

const profileButtonContainerStyle = css`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0;
`;

const profileButtonStyle = css`
  backdrop-filter: blur(16px);
  background-color: rgba(252, 201, 54, 0.75);
  width: 50px;
  height: 50px;
  border-radius: 25px;
  cursor: pointer;
  border: none;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: visible;
  transition: opacity 0.2s;
  flex-shrink: 0;

  &:hover {
    opacity: 0.9;
  }

  img {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
`;

const profileButtonExpandedStyle = (isExpanded: boolean) => css`
  backdrop-filter: blur(16px);
  background-color: rgba(252, 201, 54, 0.75);
  height: 50px;
  border-radius: ${isExpanded ? "25px" : "50%"};
  cursor: pointer;
  border: none;
  display: flex;
  align-items: center;
  justify-content: ${isExpanded ? "flex-start" : "center"};
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
  width: ${isExpanded ? "110px" : "50px"};
  padding: ${isExpanded ? "0 16px 0 12px" : "0"};
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1), 
              padding 0.3s cubic-bezier(0.4, 0, 0.2, 1),
              border-radius 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    opacity: 0.9;
  }
`;

const profileButtonTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  line-height: 1.4;
  color: #6e6e6e;
  margin: 0;
  padding: 0;
  white-space: nowrap;
  opacity: 0;
  width: 0;
  overflow: hidden;
  transition: opacity 0.2s 0.1s, width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
`;

const profileButtonTextVisibleStyle = css`
  ${profileButtonTextStyle}
  opacity: 1;
  width: auto;
  pointer-events: auto;
`;

const profileIconStyle = (isExpanded: boolean) => css`
  width: 20px;
  height: 20px;
  object-fit: contain;
  flex-shrink: 0;
  margin-right: ${isExpanded ? "12px" : "0"};
  margin-left: ${isExpanded ? "0" : "0"};
  pointer-events: none;
  transition: margin-right 0.3s cubic-bezier(0.4, 0, 0.2, 1);
`;

const mainContentStyle = css`
  width: 100%;
  position: relative;
  z-index: 0; /* 네비게이션 바가 위에 오도록 */
`;

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const [activeBoxLeft, setActiveBoxLeft] = useState("4px");
  const [isProfileExpanded, setIsProfileExpanded] = useState(false);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement | null>(null);
  const profileButtonRef = useRef<HTMLDivElement | null>(null);
  const { isAuthenticated } = useAuth();

  // 현재 경로에 따라 활성 링크 결정
  const getActivePath = () => {
    if (currentPath === "/home" || currentPath === "/home-authenticated") {
      return "about";
    }
    if (currentPath.startsWith("/members")) {
      return "members";
    }
    if (currentPath.startsWith("/projects")) {
      return "projects";
    }
    if (currentPath.startsWith("/mypage")) {
      return "mypage";
    }
    return "about"; // 기본값
  };

  const activePath = getActivePath();

  // 실제 링크의 중심축을 기준으로 활성 박스 위치 계산
  useEffect(() => {
    const updateActiveBoxPosition = () => {
      const activeIndex = activePath === "about" ? 0 : activePath === "members" ? 1 : activePath === "projects" ? 2 : 3;
      const activeLink = linkRefs.current[activeIndex];
      const bar = barRef.current;
      
      if (activeLink && bar) {
        // 활성 링크의 실제 위치와 너비 계산 (bar 기준)
        const barRect = bar.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        
        // 링크의 중심 위치 계산
        const linkCenter = linkRect.left - barRect.left + linkRect.width / 2;
        
        // 활성 박스의 너비(86px)를 고려하여 중심에 맞춤
        const activeBoxWidth = 86; // gnbActiveBoxStyle의 width
        const left = linkCenter - activeBoxWidth / 2;
        
        setActiveBoxLeft(`${left}px`);
      }
    };

    // 초기 위치 설정
    updateActiveBoxPosition();

    // 리사이즈 및 페이지 전환 시 위치 업데이트
    window.addEventListener("resize", updateActiveBoxPosition);
    const timeoutId = setTimeout(updateActiveBoxPosition, 100); // 페이지 전환 후 약간의 지연

    return () => {
      window.removeEventListener("resize", updateActiveBoxPosition);
      clearTimeout(timeoutId);
    };
  }, [activePath, currentPath]);

  // 프로필 버튼 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileButtonRef.current && !profileButtonRef.current.contains(event.target as Node)) {
        setIsProfileExpanded(false);
      }
    };

    if (isProfileExpanded) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileExpanded]);

  const handleProfileToggle = () => {
    setIsProfileExpanded(!isProfileExpanded);
  };

  const handleProfileTextClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isProfileExpanded && isAuthenticated) {
      // 확장된 상태에서 텍스트 클릭 시 로그아웃
      handleLogout();
    } else if (isProfileExpanded && !isAuthenticated) {
      // 확장된 상태에서 텍스트 클릭 시 로그인
      handleLogin();
    }
  };

  const handleLogin = () => {
    setIsProfileExpanded(false);
    // 구글 로그인 페이지로 리다이렉트
    const oauthUrl = import.meta.env.VITE_OAUTH_START_URL || "https://gdgoc.mooo.com/oauth2/authorization/google";
    window.location.href = oauthUrl;
  };

  const handleLogout = async () => {
    setIsProfileExpanded(false);
    // 백엔드 로그아웃 API 호출 (세션 및 쿠키 정리)
    await logout();
    // 클라이언트에서도 인증 상태 클리어
    clearAuth();
    navigate("/", { replace: true });
  };

  return (
    <div css={layoutContainerStyle}>
      {/* Logo - 상단 고정 */}
      <div css={logoContainerStyle}>
        <div css={gnbLogoStyle}>
          <div css={logoPart1Style} />
          <div css={logoPart2Style} />
          <div css={logoPart3Style} />
          <div css={logoPart4Style} />
        </div>
      </div>
      
      {/* GNB (Global Navigation Bar) - 중앙 정렬 플로팅 */}
      <nav css={gnbContainerStyle}>
        <div css={gnbContentStyle}>
          <div css={gnbBarStyle} ref={barRef}>
            {/* 활성 박스 (링크 뒤에 배치, 배경처럼 보이도록) */}
            <div css={[gnbActiveBoxStyle, { left: activeBoxLeft }]} />
            {/* 링크들 (활성 박스 위에 배치) */}
            <Link 
              to="/home" 
              css={gnbLinkStyle(activePath === "about")}
              ref={(el) => { linkRefs.current[0] = el; }}
            >
              <p>About us</p>
            </Link>
            <Link 
              to="/members" 
              css={gnbLinkStyle(activePath === "members")}
              ref={(el) => { linkRefs.current[1] = el; }}
            >
              <p>Member</p>
            </Link>
            <Link 
              to="/projects" 
              css={gnbLinkStyle(activePath === "projects")}
              ref={(el) => { linkRefs.current[2] = el; }}
            >
              <p>Project</p>
            </Link>
            <Link 
              to="/mypage" 
              css={gnbLinkStyle(activePath === "mypage")}
              ref={(el) => { linkRefs.current[3] = el; }}
            >
              <p>My page</p>
            </Link>
          </div>
          <div css={profileButtonContainerStyle} ref={profileButtonRef}>
            <button 
              css={profileButtonExpandedStyle(isProfileExpanded)} 
              onClick={handleProfileToggle}
            >
              <img src={imgProfile} alt="Profile" css={profileIconStyle(isProfileExpanded)} />
              <span 
                css={isProfileExpanded ? profileButtonTextVisibleStyle : profileButtonTextStyle}
                onClick={handleProfileTextClick}
                style={{ cursor: isProfileExpanded ? "pointer" : "default" }}
              >
                Logout
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main css={mainContentStyle}>
        <Outlet />
      </main>
    </div>
  );
}
