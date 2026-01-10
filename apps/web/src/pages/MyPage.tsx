import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { css } from "@emotion/react";
import { motion, AnimatePresence } from "framer-motion";
import { getCurrentUser, type UserInfo, updateUserProfile } from "@/app/auth/auth.api";
import { useAuth } from "@/app/auth/auth.store";
import { http } from "@/shared/api/http";
import type { FieldStatus } from "@/shared/components/SelectionList";
import { exchangeToken } from "@/app/auth/auth.api";
import { setAuth } from "@/app/auth/auth.store";
import type { Role } from "@/app/auth/auth.types";

// Figma에서 가져온 이미지 URL
const imgBackgroundImage121 = "https://www.figma.com/api/mcp/asset/ad5a78bb-ac5f-4f26-9631-aefdf9b21c03";
const imgArrowRight = "https://www.figma.com/api/mcp/asset/8fb1e479-220b-40f9-a9ad-3c9cfb6a58d5";
const imgErrorOutline = "https://www.figma.com/api/mcp/asset/a5ef76f0-be9e-4df0-971c-eb0210908d90";

// JWT 디코딩 함수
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

// 검증 함수
function validateName(value: string): boolean {
  if (!value.trim()) return false;
  return /^[가-힣a-zA-Z\s]+$/.test(value);
}

function validateStudentId(value: string): boolean {
  if (!value.trim()) return false;
  return /^\d{8}$/.test(value);
}

function validateMajor(value: string): boolean {
  return value.trim() !== "";
}

function validateGeneration(value: string): boolean {
  if (!value.trim()) return false;
  const num = parseInt(value, 10);
  return !isNaN(num) && num >= 1 && num <= 5;
}

const containerStyle = css`
  background-color: #fafafa;
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-top: 0;
  overflow-x: hidden;
  overflow-y: auto;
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
  left: clamp(20px, 8.9%, 128px);
  bottom: 120px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1;
  width: calc(100% - clamp(40px, 17.8%, 256px));
  max-width: 1440px;
  padding: 0;
  margin: 0;
  box-sizing: border-box;
  text-align: left;
`;

const heroNameRowStyle = css`
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
`;

const heroTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 36px;
  line-height: 1.4;
  color: #ffffff;
  text-align: left;
  margin: 0;
  padding: 0;
`;

const heroSubtitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.4;
  color: #b3b3b3;
  text-align: left;
  margin: 0;
  padding: 0;
`;

const heroBadgesRowStyle = css`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 16px;
`;

const heroBadgesStyle = css`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
`;

const heroBadgeStyle = css`
  background-color: #4caf50;
  color: #ffffff;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 12px;
  white-space: nowrap;
`;

const heroSocialLinksStyle = css`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const heroSocialLinkStyle = css`
  width: 24px;
  height: 24px;
  cursor: pointer;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.7;
  }
  
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const heroBioContainerStyle = css`
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-top: 24px;
  width: 100%;
`;

const heroBioEditButtonStyle = css`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #eaeaea;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.7;
  }
  
  img {
    width: 16px;
    height: 16px;
  }
`;

const heroBioStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  line-height: 1.6;
  color: #b3b3b3;
  text-align: left;
  flex: 1;
  margin: 0;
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

const contentWrapperStyle = css`
  display: flex;
  flex-direction: column;
  gap: 96px;
  align-items: flex-start;
  width: 100%;
  max-width: 1440px;
  padding: 96px clamp(20px, 8.9%, 128px);
  box-sizing: border-box;
`;

const sectionStyle = css`
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: flex-start;
  width: 100%;
  box-sizing: border-box;
`;

const stackSectionStyle = css`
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

const sectionHeaderStyle = css`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 0;
`;

const stackSectionHeaderStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
  flex-shrink: 0;
`;

const stackSectionTitleRowStyle = css`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const sectionButtonsStyle = css`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const sectionButtonStyle = css`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.7;
  }
`;

const addButtonStyle = css`
  ${sectionButtonStyle}
  background-color: #eaeaea;
  color: #2c2c2c;
`;

const settingsButtonStyle = css`
  ${sectionButtonStyle}
  background-color: #fbbc04;
  color: #ffffff;
`;

const cardsGridStyle = css`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  width: 100%;
`;

const membersScrollContainerStyle = css`
  display: flex;
  gap: 24px;
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 8px;
  
  &::-webkit-scrollbar {
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f5f5f5;
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #eaeaea;
    border-radius: 4px;
    
    &:hover {
      background: #d0d0d0;
    }
  }
`;

const stackCardStyle = css`
  background-color: #f5f5f5;
  border: 1px solid #eaeaea;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: relative;
`;

const stackCardEditButtonsStyle = css`
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 8px;
  z-index: 10;
`;

const stackCardEditButtonStyle = css`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.7;
  }
`;

const stackCardModifyButtonStyle = css`
  ${stackCardEditButtonStyle}
  background-color: #ffffff;
  color: #2c2c2c;
`;

const stackCardDeleteButtonStyle = css`
  ${stackCardEditButtonStyle}
  background-color: #ea4335;
  color: #ffffff;
`;

const stackCardPercentStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 48px;
  font-weight: 600;
  color: #2c2c2c;
  margin: 0;
  line-height: 1;
`;

const stackCardContentStyle = css`
  min-height: 120px;
  background-color: #ffffff;
  border-radius: 8px;
  padding: 12px;
  display: grid;
  grid-template-columns: repeat(9, 1fr);
  grid-template-rows: repeat(7, 1fr);
  gap: 6px;
  align-items: center;
  justify-content: center;
`;

const stackCardDotStyle = css`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  aspect-ratio: 1;
`;

const stackCardDescriptionStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #6e6e6e;
  margin: 0;
`;

const projectCardStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`;

const projectCardEditButtonsStyle = css`
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 8px;
  z-index: 10;
`;

const projectCardModifyButtonStyle = css`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ffffff;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.7;
  }
  
  img {
    width: 12px;
    height: 12px;
  }
`;

const projectCardDeleteButtonStyle = css`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ea4335;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.7;
  }
  
  svg {
    width: 12px;
    height: 12px;
    color: #ffffff;
  }
`;

const projectCardImageStyle = css`
  width: 280px;
  height: 280px;
  background-color: #f5f5f5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  
  img {
    width: 80px;
    height: 80px;
    object-fit: contain;
  }
`;

const projectCardAddIconStyle = css`
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #eaeaea;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  
  svg {
    width: 16px;
    height: 16px;
    color: #2c2c2c;
  }
`;

const projectCardTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #2c2c2c;
  margin: 16px 0 8px;
  text-align: center;
`;

const projectCardPlaceholderStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  color: #b3b3b3;
  margin: 0;
  text-align: center;
`;

const memberCardStyle = css`
  background-color: #f5f5f5;
  border: 1px solid #eaeaea;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-width: 200px;
  flex-shrink: 0;
`;

const memberCardImageStyle = css`
  width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  background-color: #eaeaea;
  object-fit: cover;
  display: flex;
  align-items: center;
  justify-content: center;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 8px;
  }
`;

const memberCardNameStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #2c2c2c;
  margin: 0;
  text-align: center;
  line-height: 1.4;
`;

const memberCardBadgesStyle = css`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: center;
`;

const memberCardBadgeStyle = css`
  background-color: #eaeaea;
  color: #2c2c2c;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 8px;
`;

const placeholderTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  color: #b3b3b3;
  text-align: center;
  margin-top: 8px;
`;

// 플로팅 버튼 스타일
const floatingButtonContainerStyle = css`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  z-index: 1000;
  pointer-events: none;
`;

const floatingButtonBackdropStyle = css`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 999;
`;

const floatingButtonStyle = css`
  background-color: #2c2c2c;
  color: #ffffff;
  border: none;
  border-radius: 22px;
  padding: 12px 24px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  pointer-events: auto;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.9;
  }
`;

// 모달 스타일
const modalOverlayStyle = css`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
`;

const modalStyle = css`
  background-color: #fafafa;
  border-radius: 16px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: center;
  width: 380px;
  max-width: 380px;
  min-width: 380px;
  box-sizing: border-box;
`;

const modalHeaderStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
`;

const modalLogoStyle = css`
  width: 100.999px;
  height: 50px;
  position: relative;
  flex-shrink: 0;
  margin: 0 auto;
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

const modalTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  color: #2c2c2c;
  margin: 0;
  text-align: center;
`;

const modalMessageContainerStyle = css`
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 8px;
  width: 100%;
`;

const modalMessageStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #2c2c2c;
  margin: 0;
  text-align: left;
  
  .warning {
    color: #ef4444;
  }
`;

const modalButtonsStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 288px;
  align-items: stretch;
`;

const modalCancelButtonStyle = css`
  background-color: #f5f5f5;
  border: 1px solid #eaeaea;
  border-radius: 16px;
  padding: 3px 20px;
  height: 36px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 16px;
  color: #4b4b4b;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  outline: none;

  &:hover {
    background-color: #eaeaea;
  }
`;

const modalConfirmButtonStyle = css`
  background-color: #ef4444;
  border: none;
  border-radius: 16px;
  padding: 3px 20px;
  height: 36px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 16px;
  color: #ffffff;
  cursor: pointer;
  transition: opacity 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  outline: none;

  &:hover {
    opacity: 0.9;
  }
`;

// 수정 모달 폼 스타일
const editModalFormStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
`;

const editModalInputStyle = css`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  color: #2c2c2c;
  background-color: #ffffff;
  box-sizing: border-box;
  
  &:focus {
    outline: none;
    border-color: #4285f4;
  }
  
  &::placeholder {
    color: #b3b3b3;
  }
`;

const editModalTextareaStyle = css`
  ${editModalInputStyle}
  min-height: 100px;
  resize: vertical;
`;

const editModalLabelStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #2c2c2c;
  margin: 0;
`;

const editModalSnsInputContainerStyle = css`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const editModalSnsInputRowStyle = css`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const editModalAddButtonStyle = css`
  padding: 8px 16px;
  background-color: #eaeaea;
  border: none;
  border-radius: 8px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  color: #2c2c2c;
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:hover {
    background-color: #d1d1d1;
  }
`;

const editModalRemoveButtonStyle = css`
  padding: 4px 8px;
  background-color: #ea4335;
  border: none;
  border-radius: 4px;
  color: #ffffff;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.9;
  }
`;

const editModalStackRowStyle = css`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const editModalPercentInputStyle = css`
  ${editModalInputStyle}
  width: 100px;
  text-align: center;
`;

const sectionTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 36px;
  line-height: 1.4;
  color: #2c2c2c;
  text-align: left;
  letter-spacing: -0.09px;
  margin: 0;
  padding: 0;
`;

const profileCardStyle = css`
  background-color: #f5f5f5;
  border: 1px solid #eaeaea;
  border-radius: 16px;
  padding: 48px;
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 100%;
  max-width: 800px;
`;

const profileInfoRowStyle = css`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const profileLabelStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.4;
  color: #6e6e6e;
  margin: 0;
`;

const profileValueStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 20px;
  line-height: 1.4;
  color: #2c2c2c;
  margin: 0;
`;

const loadingStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  color: #6e6e6e;
  text-align: center;
  padding: 48px;
`;

const errorStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  color: #ea4335;
  text-align: center;
  padding: 48px;
`;

// 온보딩 폼 스타일
const onboardingFormStyle = css`
  display: flex;
  flex-direction: column;
  gap: 36px;
  width: 100%;
  max-width: 800px;
`;

const fieldGroupStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
`;

const fieldContainerStyle = css`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
`;

const inputWrapperStyle = css`
  position: relative;
  width: 100%;
`;

const inputBaseStyle = css`
  background-color: #f5f5f5;
  height: 36px;
  padding: 3px 20px;
  border-radius: 8px;
  width: 100%;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 1.4;
  color: #4b4b4b;
  box-sizing: border-box;
  border: 1px solid #eaeaea;
  transition: border-color 0.2s;
  caret-color: #3c79de;

  &::placeholder {
    color: #4b4b4b;
    opacity: 0.5;
  }

  &:focus {
    outline: none;
  }
`;

const inputStyle = (status: FieldStatus, hasValue: boolean) => css`
  ${inputBaseStyle}
  ${status === "focused" && hasValue
    ? `
    border-color: #c4d9fc;
    padding-left: 11px;
    padding-right: 11px;
  `
    : ""}
  ${status === "invalid"
    ? `
    border-color: #f8c5c0;
  `
    : ""}
  ${status === "empty" && hasValue === false
    ? `
    border-color: #f8c5c0;
    opacity: 0.5;
  `
    : ""}
`;

const floatingLabelStyle = (status: FieldStatus, hasValue: boolean, isFocused: boolean) => css`
  position: absolute;
  left: 11px;
  top: -7px;
  background: linear-gradient(to top, #f5f5f5 49.99%, transparent 50%);
  padding: 0 4px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 10px;
  line-height: 1.2;
  pointer-events: none;
  transition: color 0.2s;
  ${isFocused && hasValue
    ? `
    color: #80adf8;
  `
    : ""}
  ${!isFocused && hasValue
    ? `
    color: #cacaca;
  `
    : ""}
  ${status === "invalid"
    ? `
    color: #f18178;
  `
    : ""}
  ${status === "empty" && hasValue === false
    ? `
    color: #cacaca;
  `
    : ""}
`;

const cursorStyle = css`
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  width: 2px;
  height: 18px;
  background-color: #3c79de;
  border-radius: 1px;
  pointer-events: none;
  animation: blink 1s infinite;

  @keyframes blink {
    0%, 50% {
      opacity: 1;
    }
    51%, 100% {
      opacity: 0;
    }
  }
`;

const cursorErrorStyle = css`
  ${cursorStyle}
  background-color: #d53d30;
`;

const hintStyle = css`
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: flex-start;
`;

const errorIconSmallStyle = css`
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const successTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 10px;
  line-height: 1.2;
  color: #0e8f50;
  margin: 0;
`;

const errorTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 10px;
  line-height: 1.2;
  color: #d53d30;
  margin: 0;
`;

const topErrorStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  margin-bottom: 16px;
`;

const topErrorIconStyle = css`
  width: 33px;
  height: 33px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const topErrorTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 16.8px;
  color: #d53d30;
  margin: 0;
`;

const buttonStyle = (isEnabled: boolean) => css`
  background-color: ${isEnabled ? "#2c2c2c" : "#eaeaea"};
  cursor: ${isEnabled ? "pointer" : "not-allowed"};
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 3px 20px;
  border-radius: 18px;
  width: 100%;
  max-width: 300px;
  border: none;
  transition: opacity 0.2s;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 1.4;
  color: ${isEnabled ? "#ffffff" : "#b3b3b3"};
  text-align: center;

  &:hover {
    opacity: ${isEnabled ? 0.9 : 1};
  }

  &:active {
    opacity: ${isEnabled ? 0.8 : 1};
  }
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
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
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

type PartMember = {
  id: number;
  name: string;
  profileImageUrl?: string;
  role?: string;
  generation?: number;
};

export function MyPage() {
  const navigate = useNavigate();
  const { accessToken } = useAuth();
  const profileSectionRef = useRef<HTMLDivElement>(null);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOnboardingForm, setShowOnboardingForm] = useState(false);
  const [projects, setProjects] = useState<string[]>([]);
  const [partMembers, setPartMembers] = useState<PartMember[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);
  const [isStackEditMode, setIsStackEditMode] = useState(false);
  const [showClearAllModal, setShowClearAllModal] = useState(false);
  
  // 수정 모달 상태
  const [editingItem, setEditingItem] = useState<{
    type: 'bio' | 'profileImage' | 'snsLinks' | 'stack' | null;
    index?: number;
    data?: any;
  }>({ type: null });
  
  // 수정 폼 상태
  const [editBio, setEditBio] = useState("");
  const [editProfileImageUrl, setEditProfileImageUrl] = useState("");
  const [editSnsLinks, setEditSnsLinks] = useState<string[]>([]);
  const [editStackName, setEditStackName] = useState("");
  const [editStackPercent, setEditStackPercent] = useState(0);
  
  // 온보딩 폼 상태
  const [formData, setFormData] = useState({
    name: "",
    studentId: "",
    major: "",
    generation: ""
  });
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showTopError, setShowTopError] = useState(false);

  const scrollToProfile = () => {
    if (profileSectionRef.current) {
      profileSectionRef.current.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
    }
  };

  // 필드 상태 계산
  const getFieldStatus = (name: string, value: string): FieldStatus => {
    const touched = touchedFields.has(name);
    const isFocused = focusedField === name;
    const hasValue = value.trim() !== "";

    if (!touched && !hasValue) return "default";
    if (isFocused && hasValue) return "focused";
    if (!hasValue) return "empty";

    let isValid = false;
    switch (name) {
      case "name":
        isValid = validateName(value);
        break;
      case "studentId":
        isValid = validateStudentId(value);
        break;
      case "major":
        isValid = validateMajor(value);
        break;
      case "generation":
        isValid = validateGeneration(value);
        break;
    }

    return isValid ? "valid" : "invalid";
  };

  // 전체 폼 검증
  const formValidation = useMemo(() => {
    const hasEmptyFields =
      !formData.name.trim() ||
      !formData.studentId.trim() ||
      !formData.major.trim() ||
      !formData.generation.trim();

    const hasInvalidFields =
      !validateName(formData.name) ||
      !validateStudentId(formData.studentId) ||
      !validateMajor(formData.major) ||
      !validateGeneration(formData.generation);

    return {
      hasEmptyFields,
      hasInvalidFields,
      isValid: !hasEmptyFields && !hasInvalidFields
    };
  }, [formData]);

  const isFormValid = useMemo(() => {
    return formValidation.isValid;
  }, [formValidation]);

  // 에러 메시지 생성
  const getErrorMessage = (name: string, value: string): string | null => {
    const status = getFieldStatus(name, value);
    if (status === "empty") {
      switch (name) {
        case "name":
          return "이름을 입력하세요.";
        case "studentId":
          return "학번을 입력하세요.";
        case "major":
          return "전공을 입력하세요.";
        case "generation":
          return "기수를 입력하세요.";
      }
    }
    if (status === "invalid") {
      switch (name) {
        case "name":
          return "잘못된 형식입니다.";
        case "studentId":
          return "8자리 숫자를 입력하세요.";
        case "major":
          return "전공을 입력하세요.";
        case "generation":
          return "1부터 5까지의 숫자를 입력하세요.";
        default:
          return null;
      }
    }
    return null;
  };

  // 온보딩 제출 핸들러
  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setTouchedFields(new Set(["name", "studentId", "major", "generation"]));

    if (!isFormValid) {
      setShowTopError(true);
      setTimeout(() => {
        setShowTopError(false);
      }, 5000);
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const generation = parseInt(formData.generation, 10);
      if (generation < 1 || generation > 5) {
        throw new Error("기수는 1부터 5까지 입력할 수 있습니다.");
      }

      const requestBody = {
        name: formData.name.trim(),
        studentId: formData.studentId.trim(),
        major: formData.major.trim(),
        generation: generation
      };

      // 온보딩 API 호출
      await http("/api/v1/users/me/onboarding", {
        method: "POST",
        body: requestBody,
        token: accessToken,
        credentials: "include"
      });

      // 온보딩 완료 후 토큰 교환
      const tokenResponse = await exchangeToken();
      const token = tokenResponse.data.token;
      
      const decoded = decodeJWT(token);
      const role: Role = 
        (decoded?.role as Role) || 
        (decoded?.authority as Role) || 
        ((decoded?.authorities as any)?.[0] as Role) ||
        ((decoded?.roles as any)?.[0] as Role) ||
        "MEMBER";

      setAuth(token, role);

      // 프로필 정보 다시 불러오기
      const user = await getCurrentUser(token);
      if (user) {
        setUserInfo(user);
        setShowOnboardingForm(false);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "온보딩 중 오류가 발생했습니다.");
      console.error("Onboarding error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setTouchedFields((prev) => new Set(prev).add(name));
  };

  // 프로필 bio 수정 핸들러
  const handleEditBio = () => {
    setEditBio(userInfo?.bio || "");
    setEditingItem({ type: 'bio' });
  };

  // 프로필 이미지 수정 핸들러
  const handleEditProfileImage = () => {
    setEditProfileImageUrl(userInfo?.profileImageUrl || "");
    setEditingItem({ type: 'profileImage' });
  };

  // SNS 링크 수정 핸들러
  const handleEditSnsLinks = () => {
    setEditSnsLinks(userInfo?.snsLinks || []);
    setEditingItem({ type: 'snsLinks' });
  };

  // Stack 수정 핸들러
  const handleEditStack = (index: number) => {
    const stacks = userInfo?.techStacks || [];
    setEditStackName(stacks[index] || "");
    // 퍼센트는 임시로 계산 (실제로는 백엔드에서 받아와야 함)
    setEditStackPercent(43);
    setEditingItem({ type: 'stack', index });
  };

  // Stack 삭제 핸들러
  const handleDeleteStack = async (index: number) => {
    if (!userInfo || !accessToken) return;
    
    const stacks = [...(userInfo.techStacks || [])];
    stacks.splice(index, 1);
    
    // null이나 undefined 값 제거
    const filteredStacks = stacks.filter(stack => stack != null && stack.trim() !== "");
    
    try {
      console.log("Deleting stack, new stacks:", filteredStacks);
      const updated = await updateUserProfile(accessToken, {
        techStacks: filteredStacks
      });
      setUserInfo(updated);
    } catch (err) {
      console.error("Failed to delete stack:", err);
      alert("스택 삭제에 실패했습니다.");
    }
  };

  // 프로필 업데이트 핸들러
  const handleUpdateProfile = async () => {
    if (!accessToken) return;

    try {
      let updateData: any = {};

      if (editingItem.type === 'bio') {
        // bio는 빈 문자열도 허용할 수 있으므로 항상 포함
        updateData.bio = editBio;
      } else if (editingItem.type === 'profileImage') {
        // profileImageUrl은 빈 문자열도 허용할 수 있으므로 항상 포함
        updateData.profileImageUrl = editProfileImageUrl || null;
      } else if (editingItem.type === 'snsLinks') {
        // 빈 배열도 허용
        updateData.snsLinks = editSnsLinks.filter(link => link.trim() !== "");
      } else if (editingItem.type === 'stack' && editingItem.index !== undefined) {
        const stacks = [...(userInfo?.techStacks || [])];
        if (editStackName.trim()) {
          stacks[editingItem.index] = editStackName.trim();
          // null이나 undefined 값 제거
          updateData.techStacks = stacks.filter(stack => stack != null && stack.trim() !== "");
        } else {
          // 스택 이름이 비어있으면 해당 인덱스 제거
          stacks.splice(editingItem.index, 1);
          // null이나 undefined 값 제거
          updateData.techStacks = stacks.filter(stack => stack != null && stack.trim() !== "");
        }
      }

      console.log("Updating profile with data:", updateData);
      const updated = await updateUserProfile(accessToken, updateData);
      setUserInfo(updated);
      setEditingItem({ type: null });
    } catch (err) {
      console.error("Failed to update profile:", err);
      alert("프로필 업데이트에 실패했습니다.");
    }
  };

  // 프로젝트 삭제 핸들러
  const handleDeleteProject = async (index: number) => {
    if (!accessToken) return;
    // 프로젝트 삭제는 현재 API가 없으므로 로컬 상태만 업데이트
    const newProjects = projects.filter((_, i) => i !== index);
    setProjects(newProjects);
  };

  const handleFocus = (name: string) => {
    setFocusedField(name);
  };

  const handleBlur = (name: string) => {
    setTimeout(() => {
      setFocusedField(null);
      setTouchedFields((prev) => new Set(prev).add(name));
    }, 200);
  };

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        setLoading(true);
        if (!accessToken) {
          setLoading(false);
          return;
        }

        const user = await getCurrentUser(accessToken);
        if (user) {
          setUserInfo(user);
          setShowOnboardingForm(false);
        } else {
          // 404 에러는 프로필이 아직 생성되지 않았을 수 있음
          setShowOnboardingForm(true);
        }
      } catch (err) {
        console.error("Failed to fetch user info:", err);
        // 404 에러는 프로필이 아직 생성되지 않았을 수 있음
        if (err instanceof Error && err.message.includes("404")) {
          setShowOnboardingForm(true);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserInfo();
  }, [accessToken]);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!accessToken || !userInfo) return;
      try {
        setProjectsLoading(true);
        const projectList = await http<string[]>("/api/v1/users/me/projects", {
          method: "GET",
          token: accessToken,
          credentials: "include"
        });
        setProjects(projectList || []);
      } catch (err) {
        console.error("Failed to fetch projects:", err);
        setProjects([]);
      } finally {
        setProjectsLoading(false);
      }
    };

    const fetchPartMembers = async () => {
      if (!accessToken || !userInfo) return;
      try {
        setMembersLoading(true);
        const members = await http<PartMember[]>("/api/v1/users/me/part-members", {
          method: "GET",
          token: accessToken,
          credentials: "include"
        });
        setPartMembers(members || []);
      } catch (err) {
        console.error("Failed to fetch part members:", err);
        setPartMembers([]);
      } finally {
        setMembersLoading(false);
      }
    };

    if (userInfo && !showOnboardingForm) {
      fetchProjects();
      fetchPartMembers();
    }
  }, [accessToken, userInfo, showOnboardingForm]);

  return (
    <div css={containerStyle}>
      {/* Hero Section */}
      <section css={heroSectionStyle}>
        <div css={heroBackgroundStyle}>
          <img src={imgBackgroundImage121} alt="" />
        </div>
        <div css={heroContentStyle}>
          {userInfo && !loading && !showOnboardingForm ? (
            <>
              {/* 이름과 전공을 같은 줄에 */}
              <div css={heroNameRowStyle}>
                <p css={heroTitleStyle}>{userInfo.name || "사용자"}</p>
                {userInfo.major && <p css={heroSubtitleStyle}>{userInfo.major}</p>}
              </div>
              
              {/* 배지들과 SNS 아이콘을 같은 줄에 */}
              <div css={heroBadgesRowStyle}>
                <div css={heroBadgesStyle}>
                  {userInfo.role && <span css={heroBadgeStyle}>{userInfo.role}</span>}
                  {userInfo.generation && <span css={heroBadgeStyle}>{userInfo.generation}기</span>}
                  {userInfo.techStacks && userInfo.techStacks.length > 0 && (
                    <span css={heroBadgeStyle}>{userInfo.techStacks[0]}</span>
                  )}
                </div>
                <div css={heroSocialLinksStyle}>
                  {userInfo.snsLinks && userInfo.snsLinks.length > 0 && (
                    <>
                      {userInfo.snsLinks.map((link, idx) => {
                        const url = link.toLowerCase();
                        if (url.includes("github")) {
                          return (
                            <a key={idx} href={link} target="_blank" rel="noopener noreferrer" css={heroSocialLinkStyle}>
                              <img src="/Girhub.png" alt="GitHub" width="24" height="24" />
                            </a>
                          );
                        } else if (url.includes("instagram")) {
                          return (
                            <a key={idx} href={link} target="_blank" rel="noopener noreferrer" css={heroSocialLinkStyle}>
                              <img src="/Instagram.png" alt="Instagram" width="24" height="24" />
                            </a>
                          );
                        } else if (url.includes("notion")) {
                          return (
                            <a key={idx} href={link} target="_blank" rel="noopener noreferrer" css={heroSocialLinkStyle}>
                              <img src="/Notion.png" alt="Notion" width="24" height="24" />
                            </a>
                          );
                        }
                        return null;
                      })}
                    </>
                  )}
                  {isStackEditMode && (
                    <button css={heroBioEditButtonStyle} title="SNS 링크 수정" onClick={handleEditSnsLinks}>
                      <img src="/edit.svg" alt="수정" width="16" height="16" />
                    </button>
                  )}
                </div>
              </div>
              
              <div css={heroBioContainerStyle}>
                {isStackEditMode && (
                  <button css={heroBioEditButtonStyle} title="수정" onClick={handleEditBio}>
                    <img src="/edit.svg" alt="수정" width="16" height="16" />
                  </button>
                )}
                {userInfo.bio ? (
                  <p css={heroBioStyle}>{userInfo.bio}</p>
                ) : (
                  <p css={heroBioStyle}>등록된 내용이 없습니다.</p>
                )}
              </div>
            </>
          ) : (
            <p css={heroTitleStyle}>My Page</p>
          )}
        </div>
        <button css={heroButtonStyle} onClick={scrollToProfile}>
          <p>더 알아보기</p>
          <div style={{ transform: "rotate(90deg)", width: "12px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img src={imgArrowRight} alt="" style={{ width: "20px", height: "12px" }} />
          </div>
        </button>
      </section>

      <div css={contentWrapperStyle}>
        {/* StaCK Section */}
        {userInfo && !loading && !showOnboardingForm && (
          <section css={stackSectionStyle} ref={profileSectionRef}>
            <div css={stackSectionHeaderStyle}>
              <div css={stackSectionTitleRowStyle}>
                <p css={sectionTitleStyle}>StaCK</p>
                <div css={sectionButtonsStyle}>
                  <button css={addButtonStyle} title="추가">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                      <path d="M8 2a1 1 0 0 1 1 1v4h4a1 1 0 1 1 0 2H9v4a1 1 0 1 1-2 0V9H3a1 1 0 1 1 0-2h4V3a1 1 0 0 1 1-1z"/>
                    </svg>
                  </button>
                  <button 
                    css={settingsButtonStyle} 
                    title="설정"
                    onClick={() => setIsStackEditMode(!isStackEditMode)}
                  >
                    <img src="/option.svg" alt="설정" width="16" height="16" />
                  </button>
                </div>
              </div>
            </div>
            <div css={cardsGridStyle}>
              {userInfo.techStacks && userInfo.techStacks.length > 0 ? (
                userInfo.techStacks.map((stack, idx) => {
                  // 색상 배열 (피그마 디자인에 맞춰 노란색, 파란색, 초록색 등)
                  const colors = ['#fbbc04', '#4285f4', '#34a853', '#ea4335', '#9c27b0'];
                  const cardColor = colors[idx % colors.length];
                  const percent = Math.floor(Math.random() * 50) + 30; // 임시 퍼센트 값
                  
                  return (
                    <div key={idx} css={stackCardStyle}>
                      {isStackEditMode && (
                        <div css={stackCardEditButtonsStyle}>
                          <button css={stackCardModifyButtonStyle} title="수정" onClick={() => handleEditStack(idx)}>
                            <img src="/edit.svg" alt="수정" width="12" height="12" />
                          </button>
                          <button css={stackCardDeleteButtonStyle} title="삭제" onClick={() => handleDeleteStack(idx)}>
                            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M3 8a1 1 0 0 1 1-1h8a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1z"/>
                            </svg>
                          </button>
                        </div>
                      )}
                      <p css={stackCardPercentStyle}>{percent}%</p>
                      <div css={stackCardContentStyle}>
                        {Array.from({ length: 63 }).map((_, dotIdx) => {
                          const filled = dotIdx < (percent / 100 * 63);
                          return (
                            <div 
                              key={dotIdx} 
                              css={stackCardDotStyle}
                              style={{ 
                                backgroundColor: filled ? cardColor : '#eaeaea'
                              }}
                            />
                          );
                        })}
                      </div>
                      <p css={stackCardDescriptionStyle}>
                        {stack || '등록된 내용이 없습니다.'}
                      </p>
                    </div>
                  );
                })
              ) : (
                <>
                  {[1, 2, 3].map((idx) => {
                    const colors = ['#fbbc04', '#4285f4', '#34a853'];
                    const cardColor = colors[idx - 1];
                    const percent = [43, 48, 52][idx - 1];
                    
                    return (
                      <div key={idx} css={stackCardStyle}>
                        {isStackEditMode && (
                          <div css={stackCardEditButtonsStyle}>
                            <button css={stackCardModifyButtonStyle} title="수정" onClick={() => handleEditStack(idx)}>
                              <img src="/edit.svg" alt="수정" width="12" height="12" />
                            </button>
                            <button css={stackCardDeleteButtonStyle} title="삭제" onClick={() => handleDeleteStack(idx)}>
                              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M3 8a1 1 0 0 1 1-1h8a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1z"/>
                              </svg>
                            </button>
                          </div>
                        )}
                        <p css={stackCardPercentStyle}>{percent}%</p>
                        <div css={stackCardContentStyle}>
                          {Array.from({ length: 63 }).map((_, dotIdx) => {
                            const filled = dotIdx < (percent / 100 * 63);
                            return (
                              <div 
                                key={dotIdx} 
                                css={stackCardDotStyle}
                                style={{ 
                                  backgroundColor: filled ? cardColor : '#eaeaea'
                                }}
                              />
                            );
                          })}
                        </div>
                        <p css={stackCardDescriptionStyle}>등록된 내용이 없습니다.</p>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </section>
        )}

        {/* Project Section */}
        {userInfo && !loading && !showOnboardingForm && (
          <section css={sectionStyle}>
            <p css={sectionTitleStyle}>Project</p>
            <div css={cardsGridStyle}>
              {projects.length > 0 ? (
                projects.map((project, idx) => (
                  <div key={idx} css={projectCardStyle}>
                    <div css={projectCardImageStyle}>
                      <img src="https://www.figma.com/api/mcp/asset/da916175-5733-437f-ab2f-44b761ff15cb" alt="Project" />
                      {isStackEditMode && (
                        <div css={projectCardEditButtonsStyle}>
                          <button css={projectCardModifyButtonStyle} title="수정" onClick={() => {
                            // 프로젝트 수정 기능은 추후 구현
                            alert("프로젝트 수정 기능은 추후 구현 예정입니다.");
                          }}>
                            <img src="/edit.svg" alt="수정" width="12" height="12" />
                          </button>
                          <button css={projectCardDeleteButtonStyle} title="삭제" onClick={() => handleDeleteProject(idx)}>
                            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M3 8a1 1 0 0 1 1-1h8a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1z"/>
                            </svg>
                          </button>
                        </div>
                      )}
                      {!isStackEditMode && (
                        <div css={projectCardAddIconStyle}>
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 2a1 1 0 0 1 1 1v4h4a1 1 0 1 1 0 2H9v4a1 1 0 1 1-2 0V9H3a1 1 0 1 1 0-2h4V3a1 1 0 0 1 1-1z"/>
                          </svg>
                        </div>
                      )}
                    </div>
                    <p css={projectCardTitleStyle}>Project Title</p>
                    <p css={projectCardPlaceholderStyle}>등록된 내용이 없습니다.</p>
                  </div>
                ))
              ) : (
                <>
                  {[1, 2, 3].map((idx) => (
                    <div key={idx} css={projectCardStyle}>
                      <div css={projectCardImageStyle}>
                        <img src="https://www.figma.com/api/mcp/asset/da916175-5733-437f-ab2f-44b761ff15cb" alt="Project" />
                        {isStackEditMode && (
                          <div css={projectCardEditButtonsStyle}>
                            <button css={projectCardModifyButtonStyle} title="수정">
                              <img src="/edit.svg" alt="수정" width="12" height="12" />
                            </button>
                            <button css={projectCardDeleteButtonStyle} title="삭제">
                              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M3 8a1 1 0 0 1 1-1h8a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1z"/>
                              </svg>
                            </button>
                          </div>
                        )}
                        {!isStackEditMode && (
                          <div css={projectCardAddIconStyle}>
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M8 2a1 1 0 0 1 1 1v4h4a1 1 0 1 1 0 2H9v4a1 1 0 1 1-2 0V9H3a1 1 0 1 1 0-2h4V3a1 1 0 0 1 1-1z"/>
                            </svg>
                          </div>
                        )}
                      </div>
                      <p css={projectCardTitleStyle}>Project Title</p>
                      <p css={projectCardPlaceholderStyle}>등록된 내용이 없습니다.</p>
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>
        )}

        {/* DESIGN Members Section */}
        {userInfo && !loading && !showOnboardingForm && (
          <section css={sectionStyle}>
            <p css={sectionTitleStyle}>DESIGN Members</p>
            <div css={membersScrollContainerStyle}>
              {partMembers.length > 0 ? (
                partMembers.map((member) => (
                  <div key={member.id} css={memberCardStyle}>
                    <div css={memberCardImageStyle}>
                      {member.profileImageUrl ? (
                        <img src={member.profileImageUrl} alt={member.name} />
                      ) : (
                        <img src="/Gender=Male 1.png" alt={member.name} />
                      )}
                    </div>
                    <p css={memberCardNameStyle}>{member.name}</p>
                    <div css={memberCardBadgesStyle}>
                      <span css={memberCardBadgeStyle}>DESIGN</span>
                      {member.role && <span css={memberCardBadgeStyle}>{member.role}</span>}
                      {member.generation && <span css={memberCardBadgeStyle}>{member.generation}기</span>}
                    </div>
                  </div>
                ))
              ) : (
                <>
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <div key={idx} css={memberCardStyle}>
                      <div css={memberCardImageStyle}>
                        <img src="/Gender=Male 1.png" alt="Member" />
                      </div>
                      <p css={memberCardNameStyle}>Text Text</p>
                      <div css={memberCardBadgesStyle}>
                        <span css={memberCardBadgeStyle}>DESIGN</span>
                        <span css={memberCardBadgeStyle}>MEMBER</span>
                        <span css={memberCardBadgeStyle}>5th</span>
                      </div>
                      <p css={placeholderTextStyle}>등록된 사용자가 없습니다.</p>
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>
        )}

        {/* Profile Section (Onboarding Form) */}
        {!loading && showOnboardingForm && (
          <section css={sectionStyle} ref={profileSectionRef}>
            <p css={sectionTitleStyle}>프로필</p>
            <div css={profileCardStyle}>
              <p css={profileLabelStyle} style={{ fontSize: "16px", marginBottom: "8px" }}>
                프로필 정보를 찾을 수 없습니다. 온보딩을 완료해주세요.
              </p>
              
              <form css={onboardingFormStyle} onSubmit={handleOnboardingSubmit}>
                {showTopError && (
                  <div css={topErrorStyle}>
                    <div css={topErrorIconStyle}>
                      <img src={imgErrorOutline} alt="" />
                    </div>
                    <p css={topErrorTextStyle}>모든 필드를 올바르게 입력해주세요.</p>
                  </div>
                )}

                {formError && (
                  <div css={topErrorStyle}>
                    <div css={topErrorIconStyle}>
                      <img src={imgErrorOutline} alt="" />
                    </div>
                    <p css={topErrorTextStyle}>{formError}</p>
                  </div>
                )}

                {/* 이름 입력 */}
                <div css={fieldGroupStyle}>
                  <div css={fieldContainerStyle}>
                    <div css={inputWrapperStyle}>
                      <input
                        css={inputStyle(getFieldStatus("name", formData.name), formData.name.trim() !== "")}
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        onFocus={() => handleFocus("name")}
                        onBlur={() => handleBlur("name")}
                        placeholder={focusedField !== "name" && formData.name.trim() === "" ? "이름" : ""}
                        required
                      />
                      {(focusedField === "name" || formData.name.trim() !== "" || touchedFields.has("name")) && (
                        <>
                          {focusedField === "name" && (
                            <div css={getFieldStatus("name", formData.name) === "invalid" ? cursorErrorStyle : cursorStyle} />
                          )}
                          <div css={floatingLabelStyle(getFieldStatus("name", formData.name), formData.name.trim() !== "", focusedField === "name")}>
                            이름
                          </div>
                        </>
                      )}
                    </div>
                    {touchedFields.has("name") && (getFieldStatus("name", formData.name) === "invalid" || getFieldStatus("name", formData.name) === "empty") && (
                      <div css={hintStyle}>
                        <div css={errorIconSmallStyle}>
                          <img src={imgErrorOutline} alt="" />
                        </div>
                        <p css={errorTextStyle}>{getErrorMessage("name", formData.name)}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 학번 입력 */}
                <div css={fieldGroupStyle}>
                  <div css={fieldContainerStyle}>
                    <div css={inputWrapperStyle}>
                      <input
                        css={inputStyle(getFieldStatus("studentId", formData.studentId), formData.studentId.trim() !== "")}
                        name="studentId"
                        type="text"
                        value={formData.studentId}
                        onChange={handleChange}
                        onFocus={() => handleFocus("studentId")}
                        onBlur={() => handleBlur("studentId")}
                        placeholder={focusedField !== "studentId" && formData.studentId.trim() === "" ? "학번" : ""}
                        required
                      />
                      {(focusedField === "studentId" || formData.studentId.trim() !== "" || touchedFields.has("studentId")) && (
                        <>
                          {focusedField === "studentId" && (
                            <div css={getFieldStatus("studentId", formData.studentId) === "invalid" ? cursorErrorStyle : cursorStyle} />
                          )}
                          <div css={floatingLabelStyle(getFieldStatus("studentId", formData.studentId), formData.studentId.trim() !== "", focusedField === "studentId")}>
                            학번
                          </div>
                        </>
                      )}
                    </div>
                    {touchedFields.has("studentId") && (
                      <>
                        {getFieldStatus("studentId", formData.studentId) === "valid" && (
                          <div css={hintStyle}>
                            <p css={successTextStyle}>사용 가능한 형식입니다.</p>
                          </div>
                        )}
                        {(getFieldStatus("studentId", formData.studentId) === "invalid" || getFieldStatus("studentId", formData.studentId) === "empty") && (
                          <div css={hintStyle}>
                            <div css={errorIconSmallStyle}>
                              <img src={imgErrorOutline} alt="" />
                            </div>
                            <p css={errorTextStyle}>{getErrorMessage("studentId", formData.studentId)}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* 전공 입력 */}
                <div css={fieldGroupStyle}>
                  <div css={fieldContainerStyle}>
                    <div css={inputWrapperStyle}>
                      <input
                        css={inputStyle(getFieldStatus("major", formData.major), formData.major.trim() !== "")}
                        name="major"
                        type="text"
                        value={formData.major}
                        onChange={handleChange}
                        onFocus={() => handleFocus("major")}
                        onBlur={() => handleBlur("major")}
                        placeholder={focusedField !== "major" && formData.major.trim() === "" ? "전공" : ""}
                        required
                      />
                      {(focusedField === "major" || formData.major.trim() !== "" || touchedFields.has("major")) && (
                        <>
                          {focusedField === "major" && (
                            <div css={getFieldStatus("major", formData.major) === "invalid" ? cursorErrorStyle : cursorStyle} />
                          )}
                          <div css={floatingLabelStyle(getFieldStatus("major", formData.major), formData.major.trim() !== "", focusedField === "major")}>
                            전공
                          </div>
                        </>
                      )}
                    </div>
                    {touchedFields.has("major") && (getFieldStatus("major", formData.major) === "invalid" || getFieldStatus("major", formData.major) === "empty") && (
                      <div css={hintStyle}>
                        <div css={errorIconSmallStyle}>
                          <img src={imgErrorOutline} alt="" />
                        </div>
                        <p css={errorTextStyle}>{getErrorMessage("major", formData.major)}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 기수 입력 */}
                <div css={fieldGroupStyle}>
                  <div css={fieldContainerStyle}>
                    <div css={inputWrapperStyle}>
                      <input
                        css={inputStyle(getFieldStatus("generation", formData.generation), formData.generation.trim() !== "")}
                        name="generation"
                        type="number"
                        min="1"
                        max="5"
                        value={formData.generation}
                        onChange={handleChange}
                        onFocus={() => handleFocus("generation")}
                        onBlur={() => handleBlur("generation")}
                        placeholder={focusedField !== "generation" && formData.generation.trim() === "" ? "기수 (1-5)" : ""}
                        required
                      />
                      {(focusedField === "generation" || formData.generation.trim() !== "" || touchedFields.has("generation")) && (
                        <>
                          {focusedField === "generation" && (
                            <div css={getFieldStatus("generation", formData.generation) === "invalid" ? cursorErrorStyle : cursorStyle} />
                          )}
                          <div css={floatingLabelStyle(getFieldStatus("generation", formData.generation), formData.generation.trim() !== "", focusedField === "generation")}>
                            기수
                          </div>
                        </>
                      )}
                    </div>
                    {touchedFields.has("generation") && (
                      <>
                        {getFieldStatus("generation", formData.generation) === "valid" && (
                          <div css={hintStyle}>
                            <p css={successTextStyle}>사용 가능한 형식입니다.</p>
                          </div>
                        )}
                        {(getFieldStatus("generation", formData.generation) === "invalid" || getFieldStatus("generation", formData.generation) === "empty") && (
                          <div css={hintStyle}>
                            <div css={errorIconSmallStyle}>
                              <img src={imgErrorOutline} alt="" />
                            </div>
                            <p css={errorTextStyle}>{getErrorMessage("generation", formData.generation)}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* 완료 버튼 */}
                <button css={buttonStyle(isFormValid && !isSubmitting)} type="submit" disabled={!isFormValid || isSubmitting}>
                  {isSubmitting ? "처리 중..." : "완료"}
                </button>
              </form>
            </div>
          </section>
        )}
      </div>

      {/* Footer */}
      <footer css={footerStyle}>
        <div css={footerContentStyle}>
          <div css={footerLeftStyle}>
            <div css={footerLeftContentStyle}>
              <div css={footerLogoStyle}>
                <div css={footerLogoIconStyle}>
                  <img src="/Symbol.svg" alt="GDGoC Logo" />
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
                <div css={footerLinkStyle} onClick={() => navigate("/home")}>
                  <p>About us</p>
                </div>
                <div css={footerLinkStyle} onClick={() => navigate("/members")}>
                  <p>Member</p>
                </div>
                <div css={footerLinkStyle} onClick={() => navigate("/projects")}>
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

      {/* 플로팅 모두 지우기 버튼 */}
      {isStackEditMode && !showClearAllModal && (
        <div css={floatingButtonContainerStyle}>
          <button css={floatingButtonStyle} onClick={() => setShowClearAllModal(true)}>
            모두 지우기
          </button>
        </div>
      )}

      {/* 초기화 확인 모달 */}
      <AnimatePresence>
        {showClearAllModal && (
          <motion.div
            css={modalOverlayStyle}
            onClick={() => setShowClearAllModal(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              css={modalStyle}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <div css={modalHeaderStyle}>
                <div css={modalLogoStyle}>
                  <div css={logoPart1Style} />
                  <div css={logoPart2Style} />
                  <div css={logoPart3Style} />
                  <div css={logoPart4Style} />
                </div>
                <h2 css={modalTitleStyle}>GDGoC 회원정보 초기화</h2>
              </div>
              <div css={modalMessageContainerStyle}>
                <div css={topErrorIconStyle}>
                  <img src={imgErrorOutline} alt="" />
                </div>
                <div css={modalMessageStyle}>
                  <p>내 회원정보를 초기화하시겠어요?</p>
                  <p className="warning">회원정보를 다시 복구할 수 없습니다.</p>
                </div>
              </div>
              <div css={modalButtonsStyle}>
                <button css={modalCancelButtonStyle} onClick={() => setShowClearAllModal(false)} type="button">
                  그만두기
                </button>
                <button 
                  css={modalConfirmButtonStyle} 
                  onClick={async () => {
                    if (!accessToken) return;
                    try {
                      await updateUserProfile(accessToken, { techStacks: [] });
                      const updated = await getCurrentUser(accessToken);
                      if (updated) {
                        setUserInfo(updated);
                      }
                    } catch (err) {
                      console.error("Failed to clear stacks:", err);
                      alert("초기화에 실패했습니다.");
                    }
                    setIsStackEditMode(false);
                    setShowClearAllModal(false);
                  }} 
                  type="button"
                >
                  삭제하기
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 수정 모달 */}
      <AnimatePresence>
        {editingItem.type && (
          <motion.div
            css={modalOverlayStyle}
            onClick={() => setEditingItem({ type: null })}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              css={modalStyle}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              {editingItem.type === 'bio' && (
                <>
                  <h2 css={modalTitleStyle}>소개 수정</h2>
                  <div css={editModalFormStyle}>
                    <label css={editModalLabelStyle}>소개</label>
                    <textarea
                      css={editModalTextareaStyle}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      placeholder="자기소개를 입력하세요"
                      rows={5}
                    />
                  </div>
                  <div css={modalButtonsStyle}>
                    <button css={modalCancelButtonStyle} onClick={() => setEditingItem({ type: null })} type="button">
                      취소
                    </button>
                    <button css={modalConfirmButtonStyle} onClick={handleUpdateProfile} type="button">
                      저장
                    </button>
                  </div>
                </>
              )}

              {editingItem.type === 'profileImage' && (
                <>
                  <h2 css={modalTitleStyle}>프로필 이미지 수정</h2>
                  <div css={editModalFormStyle}>
                    <label css={editModalLabelStyle}>이미지 URL</label>
                    <input
                      css={editModalInputStyle}
                      type="text"
                      value={editProfileImageUrl}
                      onChange={(e) => setEditProfileImageUrl(e.target.value)}
                      placeholder="이미지 URL을 입력하세요"
                    />
                  </div>
                  <div css={modalButtonsStyle}>
                    <button css={modalCancelButtonStyle} onClick={() => setEditingItem({ type: null })} type="button">
                      취소
                    </button>
                    <button css={modalConfirmButtonStyle} onClick={handleUpdateProfile} type="button">
                      저장
                    </button>
                  </div>
                </>
              )}

              {editingItem.type === 'snsLinks' && (
                <>
                  <h2 css={modalTitleStyle}>SNS 링크 수정</h2>
                  <div css={editModalFormStyle}>
                    <label css={editModalLabelStyle}>SNS 링크</label>
                    <div css={editModalSnsInputContainerStyle}>
                      {editSnsLinks.map((link, idx) => (
                        <div key={idx} css={editModalSnsInputRowStyle}>
                          <input
                            css={editModalInputStyle}
                            type="text"
                            value={link}
                            onChange={(e) => {
                              const newLinks = [...editSnsLinks];
                              newLinks[idx] = e.target.value;
                              setEditSnsLinks(newLinks);
                            }}
                            placeholder="SNS 링크를 입력하세요"
                          />
                          <button
                            css={editModalRemoveButtonStyle}
                            onClick={() => {
                              const newLinks = editSnsLinks.filter((_, i) => i !== idx);
                              setEditSnsLinks(newLinks);
                            }}
                            type="button"
                          >
                            삭제
                          </button>
                        </div>
                      ))}
                      <button
                        css={editModalAddButtonStyle}
                        onClick={() => setEditSnsLinks([...editSnsLinks, ""])}
                        type="button"
                      >
                        + 링크 추가
                      </button>
                    </div>
                  </div>
                  <div css={modalButtonsStyle}>
                    <button css={modalCancelButtonStyle} onClick={() => setEditingItem({ type: null })} type="button">
                      취소
                    </button>
                    <button css={modalConfirmButtonStyle} onClick={handleUpdateProfile} type="button">
                      저장
                    </button>
                  </div>
                </>
              )}

              {editingItem.type === 'stack' && editingItem.index !== undefined && (
                <>
                  <h2 css={modalTitleStyle}>스택 수정</h2>
                  <div css={editModalFormStyle}>
                    <label css={editModalLabelStyle}>스택 이름</label>
                    <input
                      css={editModalInputStyle}
                      type="text"
                      value={editStackName}
                      onChange={(e) => setEditStackName(e.target.value)}
                      placeholder="스택 이름을 입력하세요"
                    />
                    <label css={editModalLabelStyle}>퍼센트</label>
                    <div css={editModalStackRowStyle}>
                      <input
                        css={editModalPercentInputStyle}
                        type="number"
                        min="0"
                        max="100"
                        value={editStackPercent}
                        onChange={(e) => setEditStackPercent(parseInt(e.target.value) || 0)}
                        placeholder="0"
                      />
                      <span>%</span>
                    </div>
                  </div>
                  <div css={modalButtonsStyle}>
                    <button css={modalCancelButtonStyle} onClick={() => setEditingItem({ type: null })} type="button">
                      취소
                    </button>
                    <button css={modalConfirmButtonStyle} onClick={handleUpdateProfile} type="button">
                      저장
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
