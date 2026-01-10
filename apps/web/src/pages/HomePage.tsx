import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { css } from "@emotion/react";
import { http } from "@/shared/api/http";
import { useAuth } from "@/app/auth/auth.store";
import { exchangeToken } from "@/app/auth/auth.api";
import { setAuth } from "@/app/auth/auth.store";
import type { Role } from "@/app/auth/auth.types";

// Figma에서 가져온 이미지 URL (최신 버전)
const imgBackgroundImage121 = "https://www.figma.com/api/mcp/asset/ad5a78bb-ac5f-4f26-9631-aefdf9b21c03";
const imgBackgroundImage212 = "https://www.figma.com/api/mcp/asset/021df182-f8f9-40a7-bba2-f261f2503978";
const imgBackgroundImage19 = "https://www.figma.com/api/mcp/asset/59c1b973-7c29-4b0d-8c8a-15ea0d0f3901";
const imgAI = "https://www.figma.com/api/mcp/asset/1db79c39-d7bf-43fe-ba1c-9fbf6910eaa1";
const imgWebFrontend = "https://www.figma.com/api/mcp/asset/fdc0d2e3-b893-4f51-bfb0-a767841556ec";
const imgWebBackend = "https://www.figma.com/api/mcp/asset/8f9d159b-7cb1-491a-850c-428f049bf85b";
const imgDesign = "https://www.figma.com/api/mcp/asset/b6ee4959-3e06-4539-b2d5-b606724bfcb5";
const imgApp = "https://www.figma.com/api/mcp/asset/ac617e59-63ce-40cc-a6d2-981d61520c63";
const imgArrowRight = "https://www.figma.com/api/mcp/asset/8fb1e479-220b-40f9-a9ad-3c9cfb6a58d5";
const imgSession = "https://www.figma.com/api/mcp/asset/da916175-5733-437f-ab2f-44b761ff15cb";
const imgScrollUp = "https://www.figma.com/api/mcp/asset/016b325a-27a4-4951-a245-8de5565dd694";
const imgGoogleLogoGrayVector1 = "https://www.figma.com/api/mcp/asset/3a7423ec-f5a5-49bd-92f2-95392370ad99";
const imgGoogleLogoGrayVector2 = "https://www.figma.com/api/mcp/asset/32a9af83-7883-43b2-b6e5-6f80e8a62170";
const imgGoogleLogoGrayVector3 = "https://www.figma.com/api/mcp/asset/a44e6263-bc12-4c95-a34a-6e6146a13b00";
const imgGoogleLogoGrayVector4 = "https://www.figma.com/api/mcp/asset/0cd31e9e-b6f7-4f06-a2d2-65125f15857a";

const containerStyle = css`
  background-color: #fafafa;
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-top: 0; /* 네비게이션 바가 이미지 위에 있으므로 패딩 제거 */
  overflow-x: hidden; /* 가로 스크롤 방지 */
  overflow-y: auto; /* 세로 스크롤 허용 */
`;

const contentWrapperStyle = css`
  display: flex;
  flex-direction: column;
  gap: 96px;
  align-items: flex-start;
  width: 100%;
  max-width: 1440px;
  padding: 0;
  box-sizing: border-box;
`;

const heroSectionStyle = css`
  background-color: #121212;
  width: 100%;
  height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin: 0;
  padding: 0;
`;

const heroBackgroundStyle = css`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  margin: 0;
  padding: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
    margin: 0;
    padding: 0;
  }
`;

const heroContentStyle = css`
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1;
  font-family: "Pretendard Variable", sans-serif;
  font-size: clamp(32px, 4vw, 48px);
  line-height: 1;
  color: #ffffff;
  letter-spacing: -0.12px;
  width: 100%;
  max-width: 1440px;
  padding: 0;
  margin: 0;
  box-sizing: border-box;
  text-align: left;

  @media (max-width: 768px) {
    font-size: clamp(24px, 5vw, 32px);
  }
`;

const heroTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: clamp(32px, 4vw, 48px);
  line-height: 1;
  color: #ffffff;
  text-align: left;
  margin: 0;
  padding: 0;
  white-space: nowrap;
`;

const heroSubtitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: clamp(32px, 4vw, 48px);
  line-height: 1;
  color: #ffffff;
  text-align: left;
  margin: 0;
  padding: 0;
  margin-top: 16px;
  white-space: nowrap;
`;

const heroButtonStyle = css`
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 40px;
  background-color: #2c2c2c;
  height: 44px;
  padding: 3px 20px;
  border-radius: 22px;
  width: 120px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  z-index: 1;
  border: none;
  margin: 0;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.9;
  }

  p {
    font-family: "Pretendard Variable", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.4;
    color: #ffffff;
    margin: 0;
    padding: 0;
    white-space: nowrap;
  }
`;

const sectionStyle = css`
  display: flex;
  flex-direction: column;
  gap: 128px;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 1440px;
  padding: 0 clamp(20px, 8.9%, 128px);
  margin: 0;
  box-sizing: border-box;
`;

// Intro Section 전용 스타일 - 화면 중앙에 배치
const introSectionStyle = css`
  display: flex;
  flex-direction: column;
  gap: 128px;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 1440px;
  padding: 0 clamp(20px, 8.9%, 128px);
  margin: 0 auto;
  min-height: 100vh;
  box-sizing: border-box;
`;

const introTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 36px;
  line-height: 1.4;
  color: #2c2c2c;
  text-align: center;
  letter-spacing: -0.09px;
  margin: 0;
  padding: 0;
`;

const cardsContainerStyle = css`
  display: flex;
  gap: 24px;
  align-items: stretch;
  width: 100%;
  max-width: 1185px;
  flex-wrap: nowrap;
  justify-content: center;

  @media (max-width: 1024px) {
    flex-direction: column;
    flex-wrap: wrap;
  }
`;

const cardStyle = css`
  background-color: #f5f5f5;
  border: 1px solid #eaeaea;
  border-radius: 16px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
  justify-content: flex-start;
  flex: 1 1 0;
  min-width: 0;
  align-self: stretch;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  }
  
  @media (max-width: 1024px) {
    min-width: 100%;
    max-width: 100%;
    align-self: auto;
  }
`;

const cardTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 32px;
  line-height: 1.2;
  color: #6e6e6e;
  margin: 0;
`;

const cardTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 20px;
  line-height: 1.4;
  color: #b3b3b3;
  margin: 0;
  text-align: center;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 0;

  p {
    margin: 0;
    line-height: 1.4;
  }
`;

const sectionTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  color: #6e6e6e;
  margin: 0;
`;

const activitiesSectionStyle = css`
  display: flex;
  gap: clamp(20px, 15.8%, 227px);
  align-items: flex-start;
  width: 100%;
  max-width: 1440px;
  padding: 0 clamp(20px, 8.9%, 128px);
  box-sizing: border-box;
  flex-wrap: wrap;

  @media (max-width: 1024px) {
    flex-direction: column;
    gap: 40px;
  }
`;

const activitiesContainerStyle = css`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 882px;
  flex: 1;
  min-width: 0; /* flex-wrap 시 줄바꿈을 위해 */
`;

const activityCardStyle = css`
  background-color: #f5f5f5;
  border-radius: 16px;
  min-height: 360px;
  height: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  flex-wrap: wrap;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 768px) {
    flex-direction: column;
    height: auto;
  }
`;

const activityImageStyle = css`
  width: 360px;
  min-width: 200px;
  height: 360px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    width: 100%;
    height: 200px;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
  }
`;

const activityContentStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 32px;
  width: 522px;
  min-width: 0;
  flex: 1;
  height: 360px;
  justify-content: center;
  box-sizing: border-box;

  @media (max-width: 768px) {
    width: 100%;
    height: auto;
    min-height: 200px;
  }
`;

const activityTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  color: #6e6e6e;
  margin: 0;
`;

const activityTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 20px;
  line-height: 1.4;
  color: #b3b3b3;
  margin: 0;
`;

const partSectionStyle = css`
  position: relative;
  width: 100%;
  overflow: hidden;
  max-width: 100vw;
  margin: 0;
  padding: 0;
  padding-top: 96px;
  padding-bottom: 100px;
  min-height: 100vh;
`;

const partBackgroundStyle = css`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100vw;
  height: 100%;
  z-index: 0;
  margin: 0;
  padding: 0;
  overflow: hidden;

  img {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(90deg);
    width: 100vh;
    height: 100vw;
    min-width: 100%;
    min-height: 100%;
    object-fit: cover;
    object-position: center;
    pointer-events: none;
    opacity: 0.45;
  }
`;


const partContentStyle = css`
  position: relative;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 clamp(20px, 8.9%, 128px);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  z-index: 1;
  box-sizing: border-box;

  @media (max-width: 1024px) {
    flex-direction: column;
    gap: 40px;
  }
`;

const partDescriptionStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 882px;
`;

const partDescriptionTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  line-height: 1.4;
  color: #2c2c2c;
  margin: 0;
`;

const partChipsStyle = css`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
`;

const partChipStyle = (isActive: boolean, partColor: string) => css`
  background-color: ${isActive ? partColor : "#e1e1e1"};
  border: 1.4px solid ${isActive ? partColor : "#eaeaea"};
  border-radius: 14px;
  padding: 2.1px 11.2px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;

  &:hover {
    background-color: ${isActive ? partColor : "#d1d1d1"};
  }

  p {
    font-family: "Pretendard Variable", sans-serif;
    font-size: 16.8px;
    line-height: 1.4;
    color: ${isActive ? "#2c2c2c" : "#8e8e8e"};
    margin: 0;
    transition: color 0.2s;
  }
`;

const partCardsContainerStyle = css`
  position: relative;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  margin-top: 196px;
  min-height: 1488px;
  height: auto;
  overflow: visible;
  z-index: 1;
  padding: 0 clamp(20px, 8.9%, 128px);
  padding-bottom: 100px;
  box-sizing: border-box;
`;

const partCardStyle = (backgroundColor: string) => css`
  position: absolute;
  width: 379px;
  height: 504px;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 32px;
  overflow: hidden;
  background-color: ${backgroundColor};
`;

const partCardImageStyle = css`
  position: absolute;
  inset: 0;
  z-index: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    border-radius: 16px;
    pointer-events: none;
  }
`;

const partCardContentStyle = css`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 100%;
  max-width: 331px;
  box-sizing: border-box;
`;

const partCardTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 32px;
  line-height: 1.2;
  margin: 0;
  color: #ffffff;
`;

const partCardTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 20px;
  line-height: 1.2;
  color: #ffffff;
  margin: 0;
`;

const partCardChipsStyle = css`
  display: flex;
  flex-direction: column;
  gap: 11.2px;
`;

const partCardChipStyle = css`
  background-color: #b5e1cb;
  border-radius: 10px;
  padding: 2.1px 11.2px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: fit-content;

  p {
    font-family: "Pretendard Variable", sans-serif;
    font-size: 18px;
    line-height: 1.4;
    color: #064225;
    margin: 0;
  }
`;

const sessionSectionStyle = css`
  display: flex;
  flex-direction: column;
  gap: 48px;
  align-items: flex-start;
  width: 100%;
  max-width: 1440px;
  padding: 0 clamp(20px, 8.9%, 128px);
  box-sizing: border-box;
`;

const sessionHeaderStyle = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`;

const sessionCardsStyle = css`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 1185px;

  @media (max-width: 1024px) {
    flex-direction: column;
  }
`;

const sessionCardsWrapperStyle = css`
  display: flex;
  gap: 24px;
  width: 100%;
  flex-wrap: wrap;

  @media (max-width: 1024px) {
    flex-direction: column;
  }
`;

const sessionCardStyle = css`
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 379px;
  min-width: 0;
  flex: 1;
  height: auto;
  min-height: 566px;

  @media (max-width: 1024px) {
    width: 100%;
    max-width: 379px;
  }
`;

const sessionCardImageStyle = css`
  width: 100%;
  max-width: 379px;
  aspect-ratio: 1;
  border-radius: 16px;
  background-color: #e1e1e1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  }

  img {
    width: 60px;
    height: 60px;
  }
`;

const sessionCardTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  color: #2c2c2c;
  margin: 0;
`;

const sessionCardTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  line-height: 1.4;
  color: #6e6e6e;
  margin: 0;
`;

const sessionPaginationStyle = css`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
`;

const sessionPaginationButtonStyle = css`
  padding: 8px 16px;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  background-color: #ffffff;
  color: #2c2c2c;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;

  &:hover:not(:disabled) {
    background-color: #f5f5f5;
    border-color: #d1d1d1;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const sessionPaginationInfoStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  color: #6e6e6e;
`;

const footerStyle = css`
  width: 100%;
  position: relative;
  padding: 104px 0 120px;
  min-height: auto;
  overflow: visible;
`;

const footerContentStyle = css`
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 clamp(20px, 8.9%, 128px);
  padding-bottom: 0;
  display: flex;
  align-items: flex-end;
  justify-content: flex-start;
  gap: 212px;
  box-sizing: border-box;
  position: relative;
  min-height: auto;
`;

const footerLeftStyle = css`
  flex: 1 1 0;
  min-width: 800px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
`;

const footerLeftContentStyle = css`
  width: 331px;
  display: flex;
  flex-direction: column;
  gap: 50px;
  align-items: flex-start;
`;

const footerLogoStyle = css`
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: flex-start;
`;

const footerLogoIconStyle = css`
  width: 40px;
  height: 40px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const footerLogoBracketLeftStyle = css`
  position: absolute;
  left: 6px;
  top: 50%;
  transform: translateY(-50%) rotate(-45deg);
  width: 16px;
  height: 16px;
  border-left: 2.5px solid #8e8e8e;
  border-bottom: 2.5px solid #8e8e8e;
  box-sizing: border-box;
`;

const footerLogoBracketRightStyle = css`
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%) rotate(135deg);
  width: 16px;
  height: 16px;
  border-right: 2.5px solid #8e8e8e;
  border-top: 2.5px solid #8e8e8e;
  box-sizing: border-box;
`;

const footerLogoTextStyle = css`
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: flex-start;

  p {
    font-family: "Pretendard Variable", sans-serif;
    font-size: 16px;
    line-height: 22.4px;
    color: #6e6e6e;
    margin: 0;
    font-weight: 400;
    
    &:first-of-type {
      text-align: right;
    }
  }
`;

const footerCopyrightStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  line-height: 22.4px;
  color: #6e6e6e;
  margin: 0;
  text-align: center;
  align-self: stretch;
`;

const footerLinksStyle = css`
  width: 425px;
  display: flex;
  flex-direction: column;
  gap: 42px;
  align-items: flex-start;
`;

const footerLinkRowStyle = css`
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: flex-start;
`;

const footerLinkStyle = css`
  padding: 4px 8px;
  border-radius: 15px;
  cursor: pointer;
  transition: opacity 0.2s;
  background: none;
  border: none;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: inherit;

  &:hover {
    opacity: 0.7;
  }

  p {
    font-family: "Pretendard Variable", sans-serif;
    font-size: 16px;
    line-height: 22.4px;
    color: #4b4b4b;
    margin: 0;
    font-weight: 400;
    text-align: center;
    white-space: nowrap;
  }
`;

const scrollUpButtonStyle = css`
  position: fixed;
  bottom: 40px;
  right: clamp(20px, 8.9%, 128px);
  background-color: #2c2c2c;
  width: 44px;
  height: 44px;
  border-radius: 22px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  transition: opacity 0.2s, transform 0.2s;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

  &:hover {
    opacity: 0.9;
    transform: translateY(-2px);
  }

  img {
    width: 24px;
    height: 24px;
    object-fit: contain;
    transform: rotate(180deg);
  }
`;

// API 응답 타입 정의
interface Activity {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
}

interface Session {
  id: number;
  week: number;
  title: string;
  content: string;
  partName: string;
}

interface ActivitiesResponse {
  code: string;
  message: string;
  data: Activity[];
}

interface SessionsResponse {
  code: string;
  message: string;
  data: Session[];
}

export function HomePage() {
  const navigate = useNavigate();
  const { accessToken, isAuthenticated } = useAuth();
  const introSectionRef = useRef<HTMLDivElement>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [currentSessionPage, setCurrentSessionPage] = useState(1);
  const sessionsPerPage = 3;

  // 파트별 색상 정의 (파스텔톤)
  const partColors: Record<string, string> = {
    AI: "#A8E6CF", // 연한 초록
    App: "#FFE5B4", // 연한 노랑
    "Web Frontend": "#FFB3BA", // 연한 빨강
    "Web Backend": "#B3D9FF", // 연한 파랑
    Design: "#D3D3D3" // 연한 회색
  };
  
  // JWT 디코딩 함수
  const decodeJWT = (token: string): { role?: Role; [key: string]: unknown } | null => {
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
  };

  // 토큰 교환 처리 중복 방지용 ref
  const tokenExchangeRef = useRef(false);

  // 인증 상태 확인 및 토큰 교환 처리
  useEffect(() => {
    const currentPath = window.location.pathname;
    const hasTempToken = document.cookie.includes("tempToken");
    
    console.log("=== HomePage 인증 확인 ===");
    console.log("Current path:", currentPath);
    console.log("Token exists:", !!accessToken);
    console.log("Is authenticated:", isAuthenticated);
    console.log("Has tempToken cookie:", hasTempToken);
    console.log("All cookies:", document.cookie);
    console.log("Referrer:", document.referrer);
    
    // 이미 /auth/callback이나 /welcome 경로에 있으면 리다이렉트하지 않음 (무한 루프 방지)
    if (currentPath === "/auth/callback" || currentPath === "/welcome") {
      console.log("HomePage: 이미 인증 처리 중인 경로이므로 리다이렉트하지 않음");
      return;
    }
    
    // /home-authenticated 경로에서는 토큰 교환을 시도하지 않음 (이미 인증 완료)
    if (currentPath === "/home-authenticated") {
      console.log("HomePage: /home-authenticated 경로 -> 이미 인증 완료된 사용자");
      return;
    }
    
    // ⚠️ 중요: 백엔드는 구글 로그인 시 무조건 /home으로 리다이렉트함
    // 토큰이 없고 /home 경로에 있으면 (구글 로그인 직후) 토큰 교환 시도
    // tempToken 쿠키가 있든 없든 백엔드가 /home으로 리다이렉트했다는 것은 인증이 완료되었다는 의미
    if (!accessToken && currentPath === "/home" && !tokenExchangeRef.current) {
      console.log("HomePage: 토큰 없음 + /home 경로 -> 구글 로그인 직후로 판단, 토큰 교환 시작");
      console.log("tempToken 쿠키:", hasTempToken ? "있음" : "없음 (백엔드가 세션 기반일 수 있음)");
      
      // 중복 실행 방지
      tokenExchangeRef.current = true;
      
      const exchangeAndSaveToken = async () => {
        try {
          // 백엔드가 세션 기반 인증을 사용할 수도 있으므로 쿠키 없이도 시도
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
          
          console.log("=== HomePage: 토큰 교환 완료 ===");
          console.log("Role:", role);
          console.log("==============================");
          
          // 토큰 저장
          setAuth(token, role);
          
          // /home-authenticated로 리다이렉트
          navigate("/home-authenticated", { replace: true });
        } catch (err) {
          console.error("HomePage: 토큰 교환 실패", err);
          // 토큰 교환 실패 시 ref 초기화하여 재시도 가능하도록
          tokenExchangeRef.current = false;
          // 에러가 발생해도 공개 페이지로 표시 (로그인하지 않은 사용자도 볼 수 있음)
          console.log("HomePage: 토큰 교환 실패 -> 공개 페이지로 표시");
        }
      };
      
      exchangeAndSaveToken();
      return;
    }
    
    // 토큰이 없으면 로그인 필요 (하지만 공개 페이지이므로 그냥 표시)
    if (!accessToken) {
      console.log("HomePage: 토큰 없음 -> 공개 페이지로 표시");
      return;
    }
    
    // ⚠️ 중요: /home 또는 /home-authenticated 경로에 있으면 가입 완료된 사용자로 간주
    // 백엔드가 /home으로 리다이렉트했다는 것은 가입 완료되었다는 의미
    console.log("HomePage: /home 경로 → 가입 완료된 사용자 (백엔드 리다이렉트 기준)");
    console.log("=========================");
  }, [accessToken, isAuthenticated, navigate]);
  
  // Activities와 Sessions 데이터 가져오기
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await http<ActivitiesResponse>("/api/v1/activities/intro");
        if (response.data) {
          setActivities(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch activities:", error);
      }
    };

    const fetchSessions = async () => {
      try {
        const response = await http<SessionsResponse>("/api/v1/sessions/intro");
        if (response.data) {
          setSessions(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch sessions:", error);
      }
    };

    fetchActivities();
    fetchSessions();
  }, []);

  // 스크롤 버튼 표시/숨김
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollButton(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToIntro = () => {
    if (introSectionRef.current) {
      introSectionRef.current.scrollIntoView({ behavior: "smooth" });
    } else {
      // 첫 번째 섹션으로 스크롤
      window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
    }
  };

  return (
    <div css={containerStyle}>
      {/* Hero Section - 전체 화면을 채우도록 contentWrapper 밖에 배치 */}
      <section css={heroSectionStyle}>
          <div css={heroBackgroundStyle}>
            <img src={imgBackgroundImage121} alt="" />
          </div>
          <div css={heroContentStyle}>
            <p css={heroTitleStyle}>
              Google Developer Groups on Campus
            </p>
            <p css={heroSubtitleStyle}>Seoultech University</p>
          </div>
          <button css={heroButtonStyle} onClick={scrollToIntro}>
            <p>더 알아보기</p>
            <div style={{ transform: "rotate(90deg)", width: "12px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <img src={imgArrowRight} alt="" style={{ width: "20px", height: "12px" }} />
            </div>
          </button>
        </section>

      <div css={contentWrapperStyle}>
        {/* Intro Section - 화면 중앙에 배치 */}
        <section css={introSectionStyle} ref={introSectionRef}>
          <p css={introTitleStyle}>
            GDGoC는 기술을 배우는 곳이자 사람을 연결하고
            <br />
            아이디어를 현실로 만드는 캠퍼스 기반 성장 플랫폼입니다.
          </p>
          <div css={cardsContainerStyle}>
            <div css={cardStyle}>
              <p css={cardTitleStyle}>Connect</p>
              <div css={cardTextStyle}>
                <p>다양한 배경을 가진 개발자들을</p>
                <p>연결합니다. 거주하고 있는 지역의</p>
                <p>개발자를 만나보세요. 다양한 기업과</p>
                <p>산업계 배경을 포함한 모든 분들을</p>
                <p>환영합니다!</p>
              </div>
            </div>
            <div css={cardStyle}>
              <p css={cardTitleStyle}>Learn</p>
              <div css={cardTextStyle}>
                <p>다양한 세션과 워크샵들을 통해</p>
                <p>새로운 기술에 대해 배워보세요. 여러</p>
                <p>기술에 대한 핸즈온 워크샵, 트레이닝,</p>
                <p>이벤트, 토크 밋업들을 만나실 수</p>
                <p>있습니다.</p>
              </div>
            </div>
            <div css={cardStyle}>
              <p css={cardTitleStyle}>Grow</p>
              <div css={cardTextStyle}>
                <p>여러분의 지식과 연결고리들을</p>
                <p>프로덕트를 만드는 데에 적용해보세요.</p>
                <p>여러분이 커뮤니티에서 받았던 것들을</p>
                <p>다른 분들에게 나눠주세요.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Activities Section */}
        <section css={activitiesSectionStyle}>
          <p css={sectionTitleStyle}>Activities</p>
          <div css={activitiesContainerStyle}>
            {activities.slice(0, 3).map((activity) => (
              <div key={activity.id} css={activityCardStyle}>
                <div css={activityImageStyle}>
                  <img src={activity.imageUrl || imgBackgroundImage212} alt={activity.name} />
                </div>
                <div css={activityContentStyle}>
                  <p css={activityTitleStyle}>{activity.name}</p>
                  <div css={activityTextStyle}>
                    {activity.description.split('\n').map((line, index) => (
                      <p key={index}>{line}</p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Part Section */}
        <section css={partSectionStyle}>
          <div css={partBackgroundStyle}>
            <img src={imgBackgroundImage19} alt="" />
          </div>
          <div css={partContentStyle}>
            <p css={sectionTitleStyle}>Part</p>
            <div css={partDescriptionStyle}>
              <p css={partDescriptionTextStyle}>
                GDGoC는 5개의 파트로 구성되어 있습니다. 디자인, 개발 파트 등
                <br />
                여러 파트원들과 함께 프로젝트를 수행하며 협업 경험을 쌓을 수 있습니다.
              </p>
              <div css={partChipsStyle}>
                <div 
                  css={partChipStyle(selectedPart === "AI", partColors.AI)}
                  onClick={() => setSelectedPart(selectedPart === "AI" ? null : "AI")}
                >
                  <p>AI</p>
                </div>
                <div 
                  css={partChipStyle(selectedPart === "App", partColors.App)}
                  onClick={() => setSelectedPart(selectedPart === "App" ? null : "App")}
                >
                  <p>App</p>
                </div>
                <div 
                  css={partChipStyle(selectedPart === "Web Frontend", partColors["Web Frontend"])}
                  onClick={() => setSelectedPart(selectedPart === "Web Frontend" ? null : "Web Frontend")}
                >
                  <p>Web Frontend</p>
                </div>
                <div 
                  css={partChipStyle(selectedPart === "Web Backend", partColors["Web Backend"])}
                  onClick={() => setSelectedPart(selectedPart === "Web Backend" ? null : "Web Backend")}
                >
                  <p>Web Backend</p>
                </div>
                <div 
                  css={partChipStyle(selectedPart === "Design", partColors.Design)}
                  onClick={() => setSelectedPart(selectedPart === "Design" ? null : "Design")}
                >
                  <p>Design</p>
                </div>
              </div>
            </div>
          </div>
          <div css={partCardsContainerStyle}>
            {/* AI Card */}
            <div css={[partCardStyle("#0f9d58"), { left: "127px", top: "0px" }]}>
              <div css={partCardImageStyle}>
                <img src={imgAI} alt="" />
              </div>
              <div css={partCardContentStyle}>
                <div>
                  <p css={partCardTitleStyle}>AI</p>
                  <p css={partCardTextStyle}>
                    Java부터 시작하여 Spring과 Database를 거쳐 배포까지의 과정을 함께 고민하고 학습합니다.
                  </p>
                </div>
                <div css={partCardChipsStyle}>
                  <div css={partCardChipStyle}>
                    <p>서버 애플리케이션 구축</p>
                  </div>
                  <div css={partCardChipStyle}>
                    <p>관계형 데이터베이스</p>
                  </div>
                  <div css={partCardChipStyle}>
                    <p>스프링 프레임 워크</p>
                  </div>
                  <div css={partCardChipStyle}>
                    <p>AWS 기반</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Web Frontend Card */}
            <div css={[partCardStyle("#ea4335"), { left: "528px", top: "343px" }]}>
              <div css={partCardImageStyle}>
                <img src={imgWebFrontend} alt="" />
              </div>
              <div css={partCardContentStyle}>
                <div>
                  <p css={partCardTitleStyle}>
                    Web
                    <br />
                    Frontend
                  </p>
                  <p css={partCardTextStyle}>
                    React를 중심으로 컴포넌트 설계, 상태 관리, API 통신 등 웹 프론트엔드 핵심 기술을 체계적으로 학습하고, 실제 동작하는 웹 서비스를 구현하며 개발 역량을 쌓아갑니다.
                  </p>
                </div>
                <div css={partCardChipsStyle}>
                  <div css={[partCardChipStyle, { backgroundColor: "#f8c5c0" }]}>
                    <p style={{ color: "#621c16" }}>웹 서비스 개발</p>
                  </div>
                  <div css={[partCardChipStyle, { backgroundColor: "#f8c5c0" }]}>
                    <p style={{ color: "#621c16" }}>UI 구현과 서버 통신</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Web Backend Card */}
            <div css={[partCardStyle("#4285f4"), { left: "827px", top: "774px" }]}>
              <div css={partCardImageStyle}>
                <img src={imgWebBackend} alt="" />
              </div>
              <div css={partCardContentStyle}>
                <div>
                  <p css={partCardTitleStyle}>
                    Web
                    <br />
                    Backend
                  </p>
                  <p css={partCardTextStyle}>
                    React를 중심으로 컴포넌트 설계, 상태 관리, API 통신 등 웹 프론트엔드 핵심 기술을 체계적으로 학습하고, 실제 동작하는 웹 서비스를 구현하며 개발 역량을 쌓아갑니다.
                  </p>
                </div>
                <div css={partCardChipsStyle}>
                  <div css={[partCardChipStyle, { backgroundColor: "#c4d9fc" }]}>
                    <p style={{ color: "#2c2c2c" }}>피그마와 같은 협업툴 스터디</p>
                  </div>
                  <div css={[partCardChipStyle, { backgroundColor: "#c4d9fc" }]}>
                    <p style={{ color: "#2c2c2c" }}>UX/UI 전반적 과정</p>
                  </div>
                  <div css={[partCardChipStyle, { backgroundColor: "#c4d9fc" }]}>
                    <p style={{ color: "#2c2c2c" }}>새로운 프로덕트</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Design Card */}
            <div css={[partCardStyle("#e1e1e1"), { left: "292px", top: "946px" }]}>
              <div css={partCardImageStyle}>
                <img src={imgDesign} alt="" />
                <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.1)", borderRadius: "16px" }} />
              </div>
              <div css={partCardContentStyle}>
                <div>
                  <p css={[partCardTitleStyle, { color: "#2c2c2c" }]}>Design</p>
                  <p css={[partCardTextStyle, { color: "#2c2c2c" }]}>
                    UX/UI 기초, 브랜딩, 디자인 시스템부터 사용자 테스트(UT)까지, 프로덕트 디자인의 전 과정을 익히며, 타 파트와의 원활하고 건강한 협업 방식을 함께 배웁니다.
                  </p>
                </div>
                <div css={partCardChipsStyle}>
                  <div css={[partCardChipStyle, { backgroundColor: "#f5f5f5" }]}>
                    <p style={{ color: "#2c2c2c" }}>피그마와 같은 협업툴 스터디</p>
                  </div>
                  <div css={[partCardChipStyle, { backgroundColor: "#f5f5f5" }]}>
                    <p style={{ color: "#2c2c2c" }}>UX/UI 전반적 과정</p>
                  </div>
                  <div css={[partCardChipStyle, { backgroundColor: "#f5f5f5" }]}>
                    <p style={{ color: "#2c2c2c" }}>새로운 프로덕트</p>
                  </div>
                </div>
              </div>
            </div>

            {/* App Card */}
            <div css={[partCardStyle("#fbbc04"), { left: "933px", top: "186px" }]}>
              <div css={partCardImageStyle}>
                <img src={imgApp} alt="" style={{ transform: "translate(-50%, -50%) rotate(270deg)", position: "absolute", top: "50%", left: "50%", width: "532px", height: "380px", objectFit: "cover", objectPosition: "center" }} />
              </div>
              <div css={partCardContentStyle}>
                <div>
                  <p css={partCardTitleStyle}>App</p>
                  <p css={partCardTextStyle}>
                    Swift의 현대적인 언어를 기반으로 UIKit과 SwiftUI 프레임워크를 심도있게 다루고, Protocal-Oriented Programing을 적용한 유연하고 확장 가능한 앱 설계를 학습합니다.
                  </p>
                </div>
                <div css={partCardChipsStyle}>
                  <div css={[partCardChipStyle, { backgroundColor: "#feeab1" }]}>
                    <p style={{ color: "#694f02" }}>Android 앱 서비스</p>
                  </div>
                  <div css={[partCardChipStyle, { backgroundColor: "#feeab1" }]}>
                    <p style={{ color: "#694f02" }}>Swift와 UI Kit</p>
                  </div>
                  <div css={[partCardChipStyle, { backgroundColor: "#feeab1" }]}>
                    <p style={{ color: "#694f02" }}>왕초보 스터디</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Session Section */}
        <section css={sessionSectionStyle}>
          <div css={sessionHeaderStyle}>
            <p css={sectionTitleStyle}>Session</p>
            {sessions.length > 3 && (
              <div css={sessionPaginationStyle}>
                <button 
                  css={sessionPaginationButtonStyle}
                  onClick={() => setCurrentSessionPage(prev => Math.max(1, prev - 1))}
                  disabled={currentSessionPage === 1}
                >
                  이전
                </button>
                <span css={sessionPaginationInfoStyle}>
                  {currentSessionPage} / {Math.ceil(sessions.length / sessionsPerPage)}
                </span>
                <button 
                  css={sessionPaginationButtonStyle}
                  onClick={() => setCurrentSessionPage(prev => Math.min(Math.ceil(sessions.length / sessionsPerPage), prev + 1))}
                  disabled={currentSessionPage >= Math.ceil(sessions.length / sessionsPerPage)}
                >
                  다음
                </button>
              </div>
            )}
          </div>
          <div css={sessionCardsStyle}>
            <div css={sessionCardsWrapperStyle}>
              {sessions.length > 3 ? (
                sessions.slice((currentSessionPage - 1) * sessionsPerPage, currentSessionPage * sessionsPerPage).map((session) => (
                  <div key={session.id} css={sessionCardStyle}>
                    <div css={sessionCardImageStyle}>
                      <img src={imgSession} alt={session.title} />
                    </div>
                    <p css={sessionCardTitleStyle}>{session.title}</p>
                    <p css={sessionCardTextStyle}>
                      {session.content.split('\n').map((line, index, array) => (
                        <span key={index}>
                          {line}
                          {index < array.length - 1 && <br />}
                        </span>
                      ))}
                    </p>
                  </div>
                ))
              ) : (
                sessions.map((session) => (
                  <div key={session.id} css={sessionCardStyle}>
                    <div css={sessionCardImageStyle}>
                      <img src={imgSession} alt={session.title} />
                    </div>
                    <p css={sessionCardTitleStyle}>{session.title}</p>
                    <p css={sessionCardTextStyle}>
                      {session.content.split('\n').map((line, index, array) => (
                        <span key={index}>
                          {line}
                          {index < array.length - 1 && <br />}
                        </span>
                      ))}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer css={footerStyle}>
        <div css={footerContentStyle}>
          <div css={footerLeftStyle}>
            <div css={footerLeftContentStyle}>
              <div css={footerLogoStyle}>
                <div css={footerLogoIconStyle}>
                  <div css={footerLogoBracketLeftStyle} />
                  <div css={footerLogoBracketRightStyle} />
                </div>
                <div css={footerLogoTextStyle}>
                  <p>Google Developer Groups on Campus</p>
                  <p>Seoultech University</p>
                </div>
              </div>
              <p css={footerCopyrightStyle}>© 2026 Seoultech GDGoC. All rights reserved.</p>
            </div>
            <div css={footerLinksStyle}>
              <div css={footerLinkRowStyle}>
                <a 
                  href="https://www.instagram.com/gdgoc_seoultech?igsh=eTE2YXRhNmw4cDZp" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  css={footerLinkStyle}
                >
                  <p>Instagram</p>
                </a>
                <a 
                  href="https://github.com/GDGOC-SeoulTech" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  css={footerLinkStyle}
                >
                  <p>Github</p>
                </a>
              </div>
              <div css={footerLinkRowStyle}>
                <div css={footerLinkStyle} onClick={() => navigate("/about")}>
                  <p>About us</p>
                </div>
                <div css={footerLinkStyle} onClick={() => navigate("/member")}>
                  <p>Member</p>
                </div>
                <div css={footerLinkStyle} onClick={() => navigate("/project")}>
                  <p>Project</p>
                </div>
                <div css={footerLinkStyle} onClick={() => navigate("/mypage")}>
                  <p>My page</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
      {showScrollButton && (
        <button css={scrollUpButtonStyle} onClick={scrollToTop}>
          <img src={imgScrollUp} alt="Scroll to top" />
        </button>
      )}
    </div>
  );
}
