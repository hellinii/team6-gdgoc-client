import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { css } from "@emotion/react";
import { motion, AnimatePresence } from "framer-motion";
import { http } from "@/shared/api/http";
import { SelectionList, type FieldStatus } from "@/shared/components/SelectionList";
import { exchangeToken } from "@/app/auth/auth.api";
import { setAuth } from "@/app/auth/auth.store";
import type { Role } from "@/app/auth/auth.types";

// localStorage에서 직접 읽기 (useAuth() 사용 시 무한 루프 방지)
function getAccessToken(): string | null {
  try {
    const data = JSON.parse(localStorage.getItem("club.auth") || "null");
    return data?.accessToken || null;
  } catch {
    return null;
  }
}

function isAuthenticated(): boolean {
  return getAccessToken() !== null;
}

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

// Figma에서 가져온 이미지 URL
const imgBackgroundImage141 = "https://www.figma.com/api/mcp/asset/9ba514d7-5d88-4931-ba40-6359bb7686a1";
const imgArrowDropDown = "https://www.figma.com/api/mcp/asset/bc11875e-3394-4f65-a915-177aecf74223";
const imgArrowDropUp = "https://www.figma.com/api/mcp/asset/e7cb48ba-ddbb-4782-bc15-5f65c5c48283";
const imgInfoOutline = "https://www.figma.com/api/mcp/asset/3700c283-a094-4208-b08a-6976a693f314";
const imgClose = "https://www.figma.com/api/mcp/asset/b7b3fc2d-e8ce-41e6-9d2f-0ede59c6a145";
const imgErrorOutline = "https://www.figma.com/api/mcp/asset/a5ef76f0-be9e-4df0-971c-eb0210908d90";
const imgLine = "https://www.figma.com/api/mcp/asset/97398af8-1610-4e13-ba9f-c09a431fb6c4";

// 학과 목록 (사용자 제공 리스트, 가나다순 정렬)
const majors = [
  "건설시스템공학과",
  "건설환경융합공학과",
  "건축기계설비공학과",
  "건축학부(건축공학전공)",
  "경영학과(경영학전공)",
  "경영학과(글로벌테크노경영전공)",
  "금속공예디자인학과",
  "기계공학과",
  "기계시스템공학부",
  "기계시스템디자인공학과",
  "기계자동차공학과",
  "디자인학과(산업디자인전공)",
  "디자인학과(시각디자인전공)",
  "도예학과",
  "문예창작학과",
  "MSDE학과",
  "바이오메디컬학과",
  "벤처경영학과",
  "산업공학과(ITM전공)",
  "산업공학과(산업정보시스템전공)",
  "스마트ICT융합공학과",
  "스포츠과학과",
  "안경광학과",
  "안전공학과",
  "영어과",
  "영어영문학과",
  "융합기계공학과",
  "인공지능응용학과",
  "정보통신융합공학과",
  "정밀화학과",
  "조형예술학과",
  "지능형반도체공학과",
  "전기정보공학과",
  "전자공학과",
  "컴퓨터공학과",
  "문화예술학과",
  "미래에너지융합학과",
  "신소재공학과",
  "식품생명공학과",
  "행정학과",
  "헬스피트니스학과",
  "화공생명공학과",
  "환경공학과"
].sort((a, b) => a.localeCompare(b, "ko"));

const containerStyle = (isAnyDropdownOpen: boolean) => css`
  background-color: ${isAnyDropdownOpen ? "#fafafa" : "transparent"};
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
`;

const backgroundImageStyle = css`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center center;
  }
`;

const modalStyle = (showConfirmDialog: boolean) => css`
  position: relative;
  background-color: #fafafa;
  border-radius: 16px;
  padding: ${showConfirmDialog ? "40px" : "40px"};
  display: flex;
  flex-direction: column;
  gap: ${showConfirmDialog ? "24px" : "36px"};
  align-items: center;
  z-index: 1;
  width: 380px;
  max-width: 380px;
  min-width: 380px;
  box-sizing: border-box;
  transition: gap 0.4s cubic-bezier(0.4, 0, 0.2, 1);
`;

const headerStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
`;

const googleLogoStyle = css`
  width: 100.999px;
  height: 50px;
  position: relative;
  flex-shrink: 0;
  margin: 0 auto;
  /* 로고의 실제 중앙을 계산하여 오프셋 조정 */
  /* 로고 파트들이 left: 0 ~ 53.28% 범위에 있으므로, 실제 로고 너비는 약 53.28% */
  /* 로고의 실제 중앙은 약 26.64% 지점이므로, 컨테이너 중앙(50%)에서 오른쪽으로 이동 */
  /* 계산: (50% - 26.64%) = 23.36% 오른쪽 이동 필요 */
  /* 하지만 로고 컨테이너 자체는 중앙에 두고, 내부 요소만 조정 */
`;

const logoPartStyle = css`
  position: absolute;
  width: 15.039px;
  height: 45.098px;
  border-radius: 59.215px;
`;

/* 로고의 실제 중앙을 계산: 로고 파트들이 left: 0 ~ 53.28% 범위에 있으므로, 실제 로고 너비는 약 53.28% */
/* 로고의 실제 중앙은 약 26.64% 지점이므로, 컨테이너 중앙(50%)과 맞추기 위해 모든 파트를 오른쪽으로 이동 */
/* 이동량: 50% - 26.64% = 23.36% */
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

const titleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  color: #2c2c2c;
  margin: 0;
  text-align: center;
`;

const formStyle = (showConfirmDialog: boolean, isAnyDropdownOpen: boolean) => css`
  display: flex;
  flex-direction: column;
  gap: 36px;
  align-items: center;
  justify-content: center;
  width: 300px;
  ${showConfirmDialog || isAnyDropdownOpen ? "display: none;" : ""}
`;

const confirmDialogContentStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
`;

const confirmDialogButtonsStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 288px;
  align-items: stretch;
`;

const confirmDialogCancelButtonStyle = css`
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

const confirmDialogConfirmButtonStyle = css`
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

const dialogMessageContainerStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
`;

// 리스트 선택 화면 스타일
const listSelectionContentStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 36px;
  width: 380px;
  max-width: 380px;
  min-width: 380px;
  box-sizing: border-box;
`;

const listSelectionContainerStyle = (compact: boolean) => css`
  width: 300px;
  max-width: 300px;
  min-width: 300px;
  display: flex;
  flex-direction: column;
  gap: ${compact ? "16px" : "20px"};
  align-items: center;
`;

const listSelectionBoxStyle = (compact: boolean) => css`
  background-color: #f5f5f5;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  padding: 16px;
  width: 300px;
  max-width: 300px;
  min-width: 300px;
  height: ${compact ? "auto" : "300px"};
  max-height: ${compact ? "none" : "300px"};
  min-height: ${compact ? "auto" : "300px"};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 0;
  box-sizing: border-box;
  margin-top: 4px;
`;

const listSelectionItemsStyle = css`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0;
  overflow-y: auto;
  overflow-x: hidden;
  min-height: 0;
  width: 100%;
  padding-right: 0;
  
  &::-webkit-scrollbar {
    width: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background-color: #b3b3b3;
    border-radius: 2px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background-color: #999;
  }
`;

const listSelectionHeaderStyle = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: calc(100% - 8px);
  gap: 8px;
  padding: 0;
  position: sticky;
  top: 0;
  background-color: #f5f5f5;
  z-index: 10;
  margin-bottom: 8px;
`;

const listSelectionHeaderTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 1.4;
  color: #4b4b4b;
  flex: 1;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const selectArrowStyle = (isOpen: boolean) => css`
  position: absolute;
  right: 7px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s;

  img {
    width: 10px;
    height: 5px;
    object-fit: contain;
  }
`;

const listSelectionHeaderArrowStyle = css`
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  img {
    width: 10px;
    height: 5px;
    object-fit: contain;
  }
`;

const listSelectionItemStyle = css`
  padding: 7.5px 0;
  cursor: pointer;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 1.4;
  color: #4b4b4b;
  text-align: left;
  background: none;
  border: none;
  min-height: 32px;
  display: flex;
  align-items: center;
  width: calc(100% - 8px);
  transition: background-color 0.1s;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
`;

const listSelectionDividerStyle = css`
  height: 0;
  width: calc(100% - 8px);
  margin: 0;
  border: none;
  position: relative;

  img {
    width: 100%;
    height: 1px;
    object-fit: cover;
    display: block;
  }
`;


const listSelectionSearchInputStyle = css`
  background: none;
  border: none;
  height: auto;
  padding: 0;
  flex: 1;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 1.4;
  color: #4b4b4b;
  box-sizing: border-box;
  caret-color: #3c79de;
  cursor: text;
  outline: none;

  &::placeholder {
    color: #4b4b4b;
    opacity: 0.5;
  }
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
  caret-color: transparent;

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

const selectInputStyle = (status: FieldStatus, hasValue: boolean, isOpen: boolean) => css`
  ${inputBaseStyle}
  padding-right: 44px;
  cursor: pointer;
  display: flex;
  align-items: center;
  ${isOpen || (status === "focused" && hasValue)
    ? `
    border-color: #c4d9fc;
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
  ${isOpen && hasValue
    ? `
    color: #4b4b4b;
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

const hintIconStyle = css`
  width: 10.667px;
  height: 10.667px;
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

const hintTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 10px;
  line-height: 1.2;
  color: #b3b3b3;
  margin: 0;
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
  width: 300px;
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

const closeButtonStyle = css`
  position: absolute;
  top: 16px;
  right: 16px;
  background-color: #eaeaea;
  border: 1px solid #e1e1e1;
  border-radius: 14px;
  padding: 2px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }

  &:active {
    opacity: 0.6;
  }

  img {
    width: 12px;
    height: 12px;
    object-fit: contain;
  }
`;

// 검증 함수
function validateLastName(value: string): boolean {
  if (!value.trim()) return false;
  return /^[가-힣a-zA-Z]+$/.test(value);
}

function validateFirstName(value: string): boolean {
  if (!value.trim()) return false;
  return /^[가-힣a-zA-Z]+$/.test(value);
}

function validateStudentId(value: string): boolean {
  if (!value.trim()) return false;
  return /^\d{8}$/.test(value);
}

function validateMajor(value: string): boolean {
  return value.trim() !== "" && majors.includes(value);
}

function validateTerm(value: string): boolean {
  return value.trim() !== "";
}

function validatePart(value: string): boolean {
  return value.trim() !== "";
}

export function WelcomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const accessToken = getAccessToken();
  const [formData, setFormData] = useState({
    lastName: "",
    firstName: "",
    studentId: "",
    major: "",
    term: "",
    part: ""
  });
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const [isNavigatingAway, setIsNavigatingAway] = useState(false);
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set());
  const [showTopError, setShowTopError] = useState(false);
  const [isMajorDropdownOpen, setIsMajorDropdownOpen] = useState(false);
  const [isTermDropdownOpen, setIsTermDropdownOpen] = useState(false);
  const [isPartDropdownOpen, setIsPartDropdownOpen] = useState(false);
  const [majorSearchQuery, setMajorSearchQuery] = useState("");
  const partDropdownOpenRef = useRef<(() => void) | null>(null);
  
  const isAnyDropdownOpen = isMajorDropdownOpen || isTermDropdownOpen || isPartDropdownOpen;
  const currentDropdownField = isMajorDropdownOpen ? "major" : isTermDropdownOpen ? "term" : isPartDropdownOpen ? "part" : null;
  
  const handleDropdownOpenChange = useCallback((fieldName: string, isOpen: boolean) => {
    if (fieldName === "major") {
      setIsMajorDropdownOpen(isOpen);
    } else if (fieldName === "term") {
      setIsTermDropdownOpen(isOpen);
    } else if (fieldName === "part") {
      setIsPartDropdownOpen(isOpen);
    } else {
      setOpenDropdowns((prev) => {
        const next = new Set(prev);
        if (isOpen) {
          next.add(fieldName);
        } else {
          next.delete(fieldName);
        }
        return next;
      });
    }
  }, []);

  // 폼에 변경사항이 있는지 확인
  const hasFormChanges = useMemo(() => {
    const hasChanges =
      formData.lastName.trim() !== "" ||
      formData.firstName.trim() !== "" ||
      formData.studentId.trim() !== "" ||
      formData.major.trim() !== "" ||
      formData.term.trim() !== "" ||
      formData.part.trim() !== "";
    return hasChanges;
  }, [formData]);

  // 브라우저 이탈 방지 (beforeunload)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasFormChanges && !isNavigatingAway) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasFormChanges, isNavigatingAway]);

  // React Router 네비게이션 감지 (popstate 이벤트)
  useEffect(() => {
    if (!hasFormChanges) {
      return;
    }

    const handlePopState = (e: PopStateEvent) => {
      if (!isNavigatingAway) {
        e.preventDefault();
        setShowConfirmDialog(true);
        setPendingNavigation(() => () => {
          setIsNavigatingAway(true);
          window.history.back();
        });
        // 현재 경로로 되돌리기
        window.history.pushState(null, "", location.pathname);
      }
    };

    // 현재 상태를 히스토리에 추가
    window.history.pushState(null, "", location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [hasFormChanges, isNavigatingAway, location.pathname]);

  // 인증 확인 - 백엔드가 /welcome으로 리다이렉트했다면 회원가입 필요
  useEffect(() => {
    const token = getAccessToken();
    const currentPath = window.location.pathname;
    const hasTempToken = document.cookie.includes("tempToken");
    
    console.log("=== WelcomePage 인증 확인 ===");
    console.log("Current path:", currentPath);
    console.log("Token exists:", !!token);
    console.log("Has tempToken cookie:", hasTempToken);
    
    // ⚠️ 가입 완료 판단 기준 (백엔드 리다이렉트 경로 기준으로 통일):
    // 1. 백엔드가 /welcome으로 리다이렉트 → 회원가입 필요 (tempToken 쿠키만 있음, 토큰 없음)
    // 2. 백엔드가 /home으로 리다이렉트 → 가입 완료 (토큰 교환 필요)
    // 3. /welcome 경로에 있으면 무조건 회원가입 필요로 간주 (토큰이 있어도 무시)
    
    // 토큰이 없고 tempToken 쿠키도 없으면 AuthCallbackPage로 리다이렉트
    if (!token && !hasTempToken) {
      if (currentPath !== "/auth/callback" && currentPath !== "/login") {
        console.log("WelcomePage: 토큰 없음 + tempToken 쿠키 없음 -> /auth/callback으로 리다이렉트");
        navigate("/auth/callback", { replace: true });
      }
      return;
    }
    
    // ⚠️ 중요: /welcome 경로에 있는 사용자는 회원가입이 필요한 사용자
    // 백엔드가 /welcome으로 리다이렉트했다는 것은 회원가입이 필요하다는 의미
    // 따라서 토큰이 있어도 WelcomePage에 머물러야 함 (폼 제출 시에만 토큰 교환)
    console.log("WelcomePage: /welcome 경로 → 회원가입 필요 (백엔드 리다이렉트 기준)");
    console.log("=============================");
  }, [navigate]);

  // 필드 상태 계산
  const getFieldStatus = (name: string, value: string): FieldStatus => {
    const touched = touchedFields.has(name);
    const isFocused = focusedField === name;
    const hasValue = value.trim() !== "";

    if (!touched && !hasValue) return "default";
    if (isFocused && hasValue) return "focused";
    if (!hasValue) return "empty";

    // 검증
    let isValid = false;
    switch (name) {
      case "lastName":
        isValid = validateLastName(value);
        break;
      case "firstName":
        isValid = validateFirstName(value);
        break;
      case "studentId":
        isValid = validateStudentId(value);
        break;
      case "major":
        isValid = validateMajor(value);
        break;
      case "term":
        isValid = validateTerm(value);
        break;
      case "part":
        isValid = validatePart(value);
        break;
    }

    return isValid ? "valid" : "invalid";
  };

  // 전체 폼 검증
  const formValidation = useMemo(() => {
    const hasEmptyFields =
      !formData.lastName.trim() ||
      !formData.firstName.trim() ||
      !formData.studentId.trim() ||
      !formData.major.trim() ||
      !formData.term.trim() ||
      !formData.part.trim();

    const hasInvalidFields =
      !validateLastName(formData.lastName) ||
      !validateFirstName(formData.firstName) ||
      !validateStudentId(formData.studentId) ||
      !validateMajor(formData.major) ||
      !validateTerm(formData.term) ||
      !validatePart(formData.part);

    return {
      hasEmptyFields,
      hasInvalidFields,
      isValid: !hasEmptyFields && !hasInvalidFields
    };
  }, [formData]);

  // 에러 메시지 생성
  const getErrorMessage = (name: string, value: string): string | null => {
    const status = getFieldStatus(name, value);
    if (status === "empty") {
      switch (name) {
        case "lastName":
          return "성을 입력하세요.";
        case "firstName":
          return "이름을 입력하세요.";
        case "studentId":
          return "학번을 입력하세요.";
        case "major":
          return "전공을 선택하세요.";
        case "term":
          return "기수를 선택하세요.";
        case "part":
          return "파트를 선택하세요.";
      }
    }
    if (status === "invalid") {
      switch (name) {
        case "lastName":
        case "firstName":
          return "잘못된 형식입니다.";
        case "studentId":
          return "잘못된 형식입니다.";
        case "major":
          return "잘못된 형식입니다.";
        default:
          return null;
      }
    }
    return null;
  };

  const isFormValid = useMemo(() => {
    return formValidation.isValid;
  }, [formValidation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 모든 필드를 touched로 표시
    setTouchedFields(new Set(["lastName", "firstName", "studentId", "major", "term", "part"]));

    if (!isFormValid) {
      // 비활성화된 버튼 클릭 시 상단 오류 메시지 표시
      setShowTopError(true);
      // 5초 후 자동으로 숨김
      setTimeout(() => {
        setShowTopError(false);
      }, 5000);
      return;
    }
    
    setShowTopError(false);

    setError(null);
    setIsSubmitting(true);

    try {
      console.log("=== WelcomePage: Onboarding 시작 ===");
      console.log("Has tempToken cookie:", document.cookie.includes("tempToken"));
      console.log("Current accessToken:", accessToken ? "Present" : "Missing");
      console.log("====================================");

      const generation = parseInt(formData.term, 10);
      
      // generation이 유효한 숫자인지 확인
      if (isNaN(generation)) {
        throw new Error("기수를 올바르게 선택해주세요.");
      }
      
      // generation 범위 확인 (1-5)
      if (generation < 1 || generation > 5) {
        throw new Error("기수는 1부터 5까지 선택할 수 있습니다.");
      }

      const requestBody = {
        name: `${formData.lastName}${formData.firstName}`.trim(),
        studentId: formData.studentId.trim(),
        major: formData.major.trim(),
        generation: generation
      };

      // 요청 본문 검증
      if (!requestBody.name || requestBody.name.length === 0) {
        throw new Error("이름을 입력해주세요.");
      }
      if (!requestBody.studentId || requestBody.studentId.length !== 8) {
        throw new Error("학번은 8자리 숫자여야 합니다.");
      }
      if (!requestBody.major || requestBody.major.length === 0) {
        throw new Error("전공을 선택해주세요.");
      }

      // 요청 본문 로깅 (디버깅용)
      const hasTempToken = document.cookie.includes("tempToken");
      
      console.log("=== Onboarding Request ===");
      console.log("Request body:", requestBody);
      console.log("Request body JSON:", JSON.stringify(requestBody));
      console.log("--- 인증 정보 ---");
      console.log("Has tempToken cookie:", hasTempToken);
      console.log("Current accessToken:", accessToken ? "Present" : "Missing");
      console.log("AccessToken preview:", accessToken ? `${accessToken.substring(0, 20)}...` : "Missing");
      
      // onboarding API 호출 시 인증 방법 결정
      // 1. tempToken 쿠키가 있으면 쿠키 사용 (구글 로그인 직후)
      // 2. 없으면 현재 accessToken 사용 (이미 토큰이 있는 경우)
      const tokenToUse = hasTempToken ? null : accessToken; // 쿠키가 있으면 null (쿠키 사용), 없으면 accessToken 사용
      
      console.log("--- 인증 방법 결정 ---");
      console.log("Using authentication:", tokenToUse ? "Authorization header (Bearer token)" : "tempToken cookie");
      if (tokenToUse) {
        console.log("⚠️ 토큰을 사용하여 인증 (tempToken 쿠키 없음)");
      } else {
        console.log("✅ tempToken 쿠키를 사용하여 인증");
      }
      console.log("========================");

      // onboarding API 호출
      // tempToken 쿠키가 있으면 쿠키로 인증, 없으면 Authorization 헤더로 인증
      await http("/api/v1/users/me/onboarding", {
        method: "POST",
        body: requestBody,
        token: tokenToUse // 쿠키가 있으면 null (쿠키 사용), 없으면 accessToken 사용
      });

      console.log("=== Onboarding 성공 - 토큰 교환 시작 ===");
      
      // ⚠️ 중요: 회원가입 완료 후에만 토큰 교환 진행
      // onboarding 성공 후 최종 토큰을 받아서 저장
      const tokenResponse = await exchangeToken();
      const finalToken = tokenResponse.data.token;
      
      // 최종 토큰에서 role 추출
      const decoded = decodeJWT(finalToken);
      const finalRole: Role = 
        (decoded?.role as Role) || 
        (decoded?.authority as Role) || 
        ((decoded?.authorities as any)?.[0] as Role) ||
        ((decoded?.roles as any)?.[0] as Role) ||
        "USER"; // 회원가입 완료 후에는 기본적으로 USER 역할
      
      console.log("=== 최종 토큰 교환 완료 ===");
      console.log("Final role:", finalRole);
      console.log("Is PENDING:", finalRole === "PENDING");
      console.log("===========================");
      
      // 최종 토큰 저장
      setAuth(finalToken, finalRole);
      
      // 회원가입 완료 후 홈으로 리다이렉트
      console.log("✅ 회원가입 완료 -> /home-authenticated로 리다이렉트");
      navigate("/home-authenticated", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "정보 저장 중 오류가 발생했습니다.");
      console.error("Profile update error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setTouchedFields((prev) => new Set(prev).add(name));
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

  const handleClose = () => {
    // X 버튼 클릭 시 항상 다이얼로그 표시
    setShowConfirmDialog(true);
    setPendingNavigation(() => () => {
      setIsNavigatingAway(true);
      navigate("/", { replace: true });
    });
  };

  // navigate 함수 래핑하여 페이지 이탈 감지
  const handleNavigate = (to: string, options?: { replace?: boolean }) => {
    if (hasFormChanges && !isNavigatingAway) {
      setShowConfirmDialog(true);
      setPendingNavigation(() => () => {
        setIsNavigatingAway(true);
        navigate(to, options || {});
      });
    } else {
      setIsNavigatingAway(true);
      navigate(to, options || {});
    }
  };

  const handleConfirmDialogConfirm = () => {
    setShowConfirmDialog(false);
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  };

  const handleConfirmDialogCancel = () => {
    setShowConfirmDialog(false);
    setPendingNavigation(null);
    // 현재 경로로 되돌리기
    window.history.pushState(null, "", location.pathname);
  };

  const majorOptions = majors.map((major) => ({
    value: major,
    label: major
  }));

  const termOptions = [
    { value: "1", label: "1기" },
    { value: "2", label: "2기" },
    { value: "3", label: "3기" },
    { value: "4", label: "4기" },
    { value: "5", label: "5기" }
  ];

  const partOptions = [
    { value: "app", label: "앱" },
    { value: "web-frontend", label: "웹 프론트엔드" },
    { value: "web-backend", label: "웹 백엔드" },
    { value: "design", label: "디자인" },
    { value: "ai", label: "AI" }
  ];

  return (
    <div css={containerStyle(isAnyDropdownOpen)}>
      {/* 배경 이미지 */}
      <div css={backgroundImageStyle}>
        <img src={imgBackgroundImage141} alt="" />
      </div>

      {/* 모달 */}
      <motion.div
        css={modalStyle(showConfirmDialog)}
        initial={false}
        animate={{
          gap: showConfirmDialog ? 24 : 36
        }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* 닫기 버튼 */}
        {!showConfirmDialog && (
          <button css={closeButtonStyle} onClick={handleClose} type="button">
            <img src={imgClose} alt="닫기" />
          </button>
        )}

        {/* 헤더 */}
        <motion.div
          css={headerStyle}
          initial={false}
          animate={{
            opacity: showConfirmDialog ? 1 : 1
          }}
        >
          {/* Google 로고 */}
          <div css={googleLogoStyle}>
            <div css={logoPart1Style} />
            <div css={logoPart2Style} />
            <div css={logoPart3Style} />
            <div css={logoPart4Style} />
          </div>
          <h1 css={titleStyle}>GDGoC 계정 생성</h1>
        </motion.div>

        {/* 상단 오류 메시지 */}
        <AnimatePresence>
          {showTopError && !showConfirmDialog && (
            <motion.div
              css={topErrorStyle}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <div css={topErrorIconStyle}>
                <img src={imgErrorOutline} alt="" />
              </div>
              <p css={topErrorTextStyle}>필수 정보를 입력하세요.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 확인 다이얼로그 내용 */}
        <AnimatePresence mode="wait">
          {showConfirmDialog ? (
            <motion.div
              key="confirm-dialog"
              css={confirmDialogContentStyle}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            >
              <div css={dialogMessageContainerStyle}>
                <div css={topErrorIconStyle}>
                  <img src={imgErrorOutline} alt="" />
                </div>
                <p css={topErrorTextStyle}>
                  회원가입을 취소하시겠어요?<br />
                  지금까지 입력한 정보는 저장되지 않습니다.
                </p>
              </div>
              <div css={confirmDialogButtonsStyle}>
                <button css={confirmDialogCancelButtonStyle} onClick={handleConfirmDialogCancel} type="button">
                  계속하기
                </button>
                <button css={confirmDialogConfirmButtonStyle} onClick={handleConfirmDialogConfirm} type="button">
                  그만두기
                </button>
              </div>
            </motion.div>
          ) : isAnyDropdownOpen ? (
            <motion.div
              key="list-selection"
              css={listSelectionContentStyle}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* X 버튼 */}
              <button
                css={closeButtonStyle}
                onClick={() => {
                  if (currentDropdownField === "major") {
                    setIsMajorDropdownOpen(false);
                    setMajorSearchQuery("");
                  } else if (currentDropdownField === "term") {
                    setIsTermDropdownOpen(false);
                  } else if (currentDropdownField === "part") {
                    setIsPartDropdownOpen(false);
                  }
                }}
                type="button"
              >
                <img src={imgClose} alt="닫기" />
              </button>

              {/* 전공 선택 화면 */}
              {isMajorDropdownOpen && (
                <div css={listSelectionContainerStyle(false)}>
                  {/* 검색 입력 (헤더에 통합) */}
                  <div css={listSelectionBoxStyle(false)}>
                    {/* 선택된 항목 헤더 (검색 가능) - 고정 위치 */}
                    {formData.major ? (
                      <>
                        <div css={listSelectionHeaderStyle}>
                          <input
                            css={listSelectionSearchInputStyle}
                            type="text"
                            value={majorSearchQuery}
                            onChange={(e) => setMajorSearchQuery(e.target.value)}
                            placeholder={formData.major}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <div
                            css={listSelectionHeaderArrowStyle}
                            onClick={() => {
                              setIsMajorDropdownOpen(false);
                              setMajorSearchQuery("");
                            }}
                          >
                            <img src={imgArrowDropUp} alt="" />
                          </div>
                        </div>
                        <div css={listSelectionDividerStyle}>
                          <img src={imgLine} alt="" />
                        </div>
                      </>
                    ) : (
                      <div css={listSelectionHeaderStyle}>
                        <input
                          css={listSelectionSearchInputStyle}
                          type="text"
                          value={majorSearchQuery}
                          onChange={(e) => setMajorSearchQuery(e.target.value)}
                          placeholder="전공 검색"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div
                          css={listSelectionHeaderArrowStyle}
                          onClick={() => {
                            setIsMajorDropdownOpen(false);
                            setMajorSearchQuery("");
                          }}
                        >
                          <img src={imgArrowDropUp} alt="" />
                        </div>
                      </div>
                    )}

                    {/* 필터링된 전공 리스트 - 스크롤 가능 */}
                    <div css={listSelectionItemsStyle}>
                      {majorOptions
                        .filter((opt) => opt.value !== formData.major && opt.label.toLowerCase().includes(majorSearchQuery.toLowerCase()))
                        .map((option, index, filtered) => (
                          <div key={option.value}>
                            <button
                              type="button"
                              css={listSelectionItemStyle}
                              onClick={() => {
                                setFormData((prev) => ({ ...prev, major: option.value }));
                                setTouchedFields((prev) => new Set(prev).add("major"));
                                setIsMajorDropdownOpen(false);
                                setMajorSearchQuery("");
                                handleBlur("major");
                              }}
                            >
                              {option.label}
                            </button>
                            {index < filtered.length - 1 && (
                              <div css={listSelectionDividerStyle}>
                                <img src={imgLine} alt="" />
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 기수 선택 화면 */}
              {isTermDropdownOpen && (
                <div css={listSelectionContainerStyle(false)}>
                  {/* 기수 리스트 */}
                  <div css={listSelectionBoxStyle(true)}>
                    <div css={listSelectionItemsStyle}>
                      {/* 선택된 항목 헤더 */}
                      {formData.term ? (
                        <>
                          <div css={listSelectionHeaderStyle} style={{ marginBottom: "8px" }}>
                            <div css={listSelectionHeaderTextStyle}>{`${formData.term}기`}</div>
                            <div
                              css={listSelectionHeaderArrowStyle}
                              onClick={() => {
                                setIsTermDropdownOpen(false);
                              }}
                            >
                              <img src={imgArrowDropUp} alt="" />
                            </div>
                          </div>
                          <div css={listSelectionDividerStyle}>
                            <img src={imgLine} alt="" />
                          </div>
                        </>
                      ) : (
                        <div css={listSelectionHeaderStyle} style={{ marginBottom: "8px" }}>
                          <div css={listSelectionHeaderTextStyle}></div>
                          <div
                            css={listSelectionHeaderArrowStyle}
                            onClick={() => {
                              setIsTermDropdownOpen(false);
                            }}
                          >
                            <img src={imgArrowDropUp} alt="" />
                          </div>
                        </div>
                      )}

                      {/* 기수 리스트 */}
                      {termOptions
                        .filter((opt) => opt.value !== formData.term)
                        .map((option, index, filteredArray) => (
                          <div key={option.value}>
                            <button
                              type="button"
                              css={listSelectionItemStyle}
                              onClick={() => {
                                setFormData((prev) => ({ ...prev, term: option.value }));
                                setTouchedFields((prev) => new Set(prev).add("term"));
                                setIsTermDropdownOpen(false);
                                handleBlur("term");
                                // 기수 선택 완료 시 파트 드롭다운 자동 열기
                                setTimeout(() => {
                                  setIsPartDropdownOpen(true);
                                }, 100);
                              }}
                            >
                              {`${option.value}기`}
                            </button>
                            {index < filteredArray.length - 1 && (
                              <div css={listSelectionDividerStyle}>
                                <img src={imgLine} alt="" />
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* 파트 필드 (기수 리스트 밑에 항상 표시) */}
                  <div css={fieldContainerStyle}>
                    <div css={inputWrapperStyle}>
                      <div 
                        css={selectInputStyle(getFieldStatus("part", formData.part), formData.part.trim() !== "", true)} 
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          setIsTermDropdownOpen(false);
                          setIsPartDropdownOpen(true);
                        }}
                      >
                        {formData.part ? partOptions.find((opt) => opt.value === formData.part)?.label || formData.part : ""}
                      </div>
                      <div css={floatingLabelStyle(getFieldStatus("part", formData.part), formData.part.trim() !== "", false)}>
                        파트
                      </div>
                      <div css={selectArrowStyle(false)} onClick={() => {
                        setIsTermDropdownOpen(false);
                        setIsPartDropdownOpen(true);
                      }}>
                        <img src={imgArrowDropDown} alt="" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 파트 선택 화면 */}
              {isPartDropdownOpen && (
                <div css={listSelectionContainerStyle(true)}>
                  {/* 기수 필드와 파트 리스트를 하나의 컨테이너로 통합 */}
                  <div css={fieldContainerStyle}>
                    {/* 기수 필드 (닫힌 상태로 표시) */}
                    <div css={inputWrapperStyle}>
                      <div 
                        css={selectInputStyle(getFieldStatus("term", formData.term), formData.term.trim() !== "", true)} 
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          setIsPartDropdownOpen(false);
                          setIsTermDropdownOpen(true);
                        }}
                      >
                        {formData.term ? `${formData.term}기` : ""}
                      </div>
                      <div css={floatingLabelStyle(getFieldStatus("term", formData.term), formData.term.trim() !== "", false)}>
                        기수
                      </div>
                      <div css={selectArrowStyle(false)} onClick={() => {
                        setIsPartDropdownOpen(false);
                        setIsTermDropdownOpen(true);
                      }}>
                        <img src={imgArrowDropDown} alt="" />
                      </div>
                    </div>
                    
                    {/* 파트 리스트 (기수 필드 바로 밑) */}
                    <div css={listSelectionBoxStyle(true)}>
                      <div css={listSelectionItemsStyle}>
                        {/* 선택된 항목 헤더 */}
                        {formData.part && (
                          <>
                            <div css={listSelectionHeaderStyle}>
                              <div css={listSelectionHeaderTextStyle}>
                                {partOptions.find((opt) => opt.value === formData.part)?.label || formData.part}
                              </div>
                              <div
                                css={listSelectionHeaderArrowStyle}
                                onClick={() => {
                                  setIsPartDropdownOpen(false);
                                }}
                              >
                                <img src={imgArrowDropUp} alt="" />
                              </div>
                            </div>
                            <div css={listSelectionDividerStyle}>
                              <img src={imgLine} alt="" />
                            </div>
                          </>
                        )}

                        {/* 파트 리스트 */}
                        {partOptions
                          .filter((opt) => opt.value !== formData.part)
                          .map((option, index, filteredArray) => (
                            <div key={option.value}>
                              <button
                                type="button"
                                css={listSelectionItemStyle}
                                onClick={() => {
                                  setFormData((prev) => ({ ...prev, part: option.value }));
                                  setTouchedFields((prev) => new Set(prev).add("part"));
                                  setIsPartDropdownOpen(false);
                                  handleBlur("part");
                                }}
                              >
                                {option.label}
                              </button>
                              {index < filteredArray.length - 1 && (
                                <div css={listSelectionDividerStyle}>
                                  <img src={imgLine} alt="" />
                                </div>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              css={formStyle(showConfirmDialog, isAnyDropdownOpen)}
              initial={{ opacity: 1, height: "auto" }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* 성 입력 */}
              <div css={fieldGroupStyle}>
                <div css={fieldContainerStyle}>
                  <div css={inputWrapperStyle}>
                    <input
                      css={inputStyle(getFieldStatus("lastName", formData.lastName), formData.lastName.trim() !== "")}
                      name="lastName"
                      type="text"
                      value={formData.lastName}
                      onChange={handleChange}
                      onFocus={() => handleFocus("lastName")}
                      onBlur={() => handleBlur("lastName")}
                      placeholder={focusedField !== "lastName" && formData.lastName.trim() === "" ? "성" : ""}
                      required
                    />
                    {(focusedField === "lastName" || formData.lastName.trim() !== "" || touchedFields.has("lastName")) && (
                      <>
                        {focusedField === "lastName" && (
                          <div css={getFieldStatus("lastName", formData.lastName) === "invalid" ? cursorErrorStyle : cursorStyle} />
                        )}
                        <div css={floatingLabelStyle(getFieldStatus("lastName", formData.lastName), formData.lastName.trim() !== "", focusedField === "lastName")}>
                          성
                        </div>
                      </>
                    )}
                  </div>
                  {touchedFields.has("lastName") && (getFieldStatus("lastName", formData.lastName) === "invalid" || getFieldStatus("lastName", formData.lastName) === "empty") && (
                    <div css={hintStyle}>
                      <div css={errorIconSmallStyle}>
                        <img src={imgErrorOutline} alt="" />
                      </div>
                      <p css={errorTextStyle}>{getErrorMessage("lastName", formData.lastName)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* 이름 입력 */}
              <div css={fieldGroupStyle}>
                <div css={fieldContainerStyle}>
                  <div css={inputWrapperStyle}>
                    <input
                      css={inputStyle(getFieldStatus("firstName", formData.firstName), formData.firstName.trim() !== "")}
                      name="firstName"
                      type="text"
                      value={formData.firstName}
                      onChange={handleChange}
                      onFocus={() => handleFocus("firstName")}
                      onBlur={() => handleBlur("firstName")}
                      placeholder={focusedField !== "firstName" && formData.firstName.trim() === "" ? "이름" : ""}
                      required
                    />
                    {(focusedField === "firstName" || formData.firstName.trim() !== "" || touchedFields.has("firstName")) && (
                      <>
                        {focusedField === "firstName" && (
                          <div css={getFieldStatus("firstName", formData.firstName) === "invalid" ? cursorErrorStyle : cursorStyle} />
                        )}
                        <div css={floatingLabelStyle(getFieldStatus("firstName", formData.firstName), formData.firstName.trim() !== "", focusedField === "firstName")}>
                          이름
                        </div>
                      </>
                    )}
                  </div>
                  {touchedFields.has("firstName") && (getFieldStatus("firstName", formData.firstName) === "invalid" || getFieldStatus("firstName", formData.firstName) === "empty") && (
                    <div css={hintStyle}>
                      <div css={errorIconSmallStyle}>
                        <img src={imgErrorOutline} alt="" />
                      </div>
                      <p css={errorTextStyle}>{getErrorMessage("firstName", formData.firstName)}</p>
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

              {/* 전공 선택 */}
              <div css={fieldGroupStyle}>
                <div css={fieldContainerStyle}>
                  <div css={inputWrapperStyle}>
                    <SelectionList
                      value={formData.major}
                      options={majorOptions}
                      placeholder="전공"
                      status={getFieldStatus("major", formData.major)}
                      hasValue={formData.major.trim() !== ""}
                      isFocused={focusedField === "major"}
                      onFocus={() => handleFocus("major")}
                      onBlur={() => handleBlur("major")}
                      onChange={(value) => {
                        setFormData((prev) => ({ ...prev, major: value }));
                        setTouchedFields((prev) => new Set(prev).add("major"));
                        handleBlur("major");
                      }}
                      getDisplayValue={(value) => value}
                      allowSearch={true}
                      onOpenChange={(isOpen) => handleDropdownOpenChange("major", isOpen)}
                    />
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

              {/* 기수 선택 */}
              <div css={fieldGroupStyle}>
                <div css={fieldContainerStyle}>
                  <div css={inputWrapperStyle}>
                    <SelectionList
                      value={formData.term}
                      options={termOptions}
                      placeholder="기수"
                      status={getFieldStatus("term", formData.term)}
                      hasValue={formData.term.trim() !== ""}
                      isFocused={focusedField === "term"}
                      onFocus={() => handleFocus("term")}
                      onBlur={() => handleBlur("term")}
                      onChange={(value) => {
                        setFormData((prev) => ({ ...prev, term: value }));
                        setTouchedFields((prev) => new Set(prev).add("term"));
                        handleBlur("term");
                        // 기수 선택 완료 시 파트 드롭다운 자동 열기
                        if (partDropdownOpenRef.current) {
                          setTimeout(() => {
                            partDropdownOpenRef.current?.();
                          }, 300);
                        }
                      }}
                      getDisplayValue={(value) => `${value}기`}
                      compact={true}
                      onOpenChange={(isOpen) => handleDropdownOpenChange("term", isOpen)}
                    />
                  </div>
                  {touchedFields.has("term") && (getFieldStatus("term", formData.term) === "invalid" || getFieldStatus("term", formData.term) === "empty") && (
                    <div css={hintStyle}>
                      <div css={errorIconSmallStyle}>
                        <img src={imgErrorOutline} alt="" />
                      </div>
                      <p css={errorTextStyle}>{getErrorMessage("term", formData.term)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* 파트 선택 */}
              <div css={fieldGroupStyle}>
                <div css={fieldContainerStyle}>
                  <div css={inputWrapperStyle}>
                    <SelectionList
                      value={formData.part}
                      options={partOptions}
                      placeholder="파트"
                      status={getFieldStatus("part", formData.part)}
                      hasValue={formData.part.trim() !== ""}
                      isFocused={focusedField === "part"}
                      onFocus={() => handleFocus("part")}
                      onBlur={() => handleBlur("part")}
                      onChange={(value) => {
                        setFormData((prev) => ({ ...prev, part: value }));
                        setTouchedFields((prev) => new Set(prev).add("part"));
                        handleBlur("part");
                      }}
                      getDisplayValue={(value) => partOptions.find((opt) => opt.value === value)?.label || value}
                      compact={true}
                      onOpenChange={(isOpen) => handleDropdownOpenChange("part", isOpen)}
                    />
                  </div>
                  {touchedFields.has("part") && (getFieldStatus("part", formData.part) === "invalid" || getFieldStatus("part", formData.part) === "empty") && (
                    <div css={hintStyle}>
                      <div css={errorIconSmallStyle}>
                        <img src={imgErrorOutline} alt="" />
                      </div>
                      <p css={errorTextStyle}>{getErrorMessage("part", formData.part)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* 완료 버튼 */}
              <button css={buttonStyle(isFormValid)} type="submit" disabled={!isFormValid}>
                완료
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
