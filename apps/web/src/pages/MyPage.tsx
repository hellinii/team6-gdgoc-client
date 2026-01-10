import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { css } from "@emotion/react";
import { getCurrentUser, type UserInfo } from "@/app/auth/auth.api";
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

const heroBadgesStyle = css`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 8px;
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
  margin-top: 16px;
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

const heroBioStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  line-height: 1.4;
  color: #b3b3b3;
  margin-top: 16px;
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
  background-color: #ffffff;
`;

const sectionStyle = css`
  display: flex;
  flex-direction: column;
  gap: 32px;
  align-items: flex-start;
  width: 100%;
  box-sizing: border-box;
`;

const sectionHeaderStyle = css`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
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

const stackCardStyle = css`
  background-color: #f5f5f5;
  border: 1px solid #eaeaea;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const stackCardHeaderStyle = css`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const stackCardTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #2c2c2c;
  margin: 0;
`;

const stackCardPercentStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 14px;
  color: #6e6e6e;
  margin: 0;
`;

const stackCardContentStyle = css`
  min-height: 120px;
  background-color: #ffffff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const stackCardPlaceholderStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  color: #b3b3b3;
  text-align: center;
`;

const projectCardStyle = css`
  background-color: #ffffff;
  border: 1px solid #eaeaea;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const projectCardImageStyle = css`
  width: 100%;
  height: 200px;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

const projectCardTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #2c2c2c;
  margin: 16px 16px 8px;
`;

const projectCardPlaceholderStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  color: #b3b3b3;
  margin: 0 16px 16px;
`;

const memberCardStyle = css`
  background-color: #ffffff;
  border: 1px solid #eaeaea;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
`;

const memberCardImageStyle = css`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #eaeaea;
  object-fit: cover;
`;

const memberCardNameStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #2c2c2c;
  margin: 0;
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

type PartMember = {
  id: number;
  name: string;
  profileImageUrl?: string;
  role?: string;
  generation?: number;
};

export function MyPage() {
  const { accessToken } = useAuth();
  const profileSectionRef = useRef<HTMLDivElement>(null);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOnboardingForm, setShowOnboardingForm] = useState(false);
  const [projects, setProjects] = useState<string[]>([]);
  const [partMembers, setPartMembers] = useState<PartMember[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);
  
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
              <p css={heroTitleStyle}>{userInfo.name || "사용자"}</p>
              {userInfo.major && <p css={heroSubtitleStyle}>{userInfo.major}</p>}
              <div css={heroBadgesStyle}>
                {userInfo.role && <span css={heroBadgeStyle}>{userInfo.role}</span>}
                {userInfo.generation && <span css={heroBadgeStyle}>{userInfo.generation}기</span>}
                {userInfo.techStacks && userInfo.techStacks.length > 0 && (
                  <span css={heroBadgeStyle}>{userInfo.techStacks[0]}</span>
                )}
              </div>
              {userInfo.snsLinks && userInfo.snsLinks.length > 0 && (
                <div css={heroSocialLinksStyle}>
                  {userInfo.snsLinks.map((link, idx) => {
                    const url = link.toLowerCase();
                    if (url.includes("linkedin")) {
                      return (
                        <a key={idx} href={link} target="_blank" rel="noopener noreferrer" css={heroSocialLinkStyle}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                          </svg>
                        </a>
                      );
                    } else if (url.includes("youtube")) {
                      return (
                        <a key={idx} href={link} target="_blank" rel="noopener noreferrer" css={heroSocialLinkStyle}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                          </svg>
                        </a>
                      );
                    } else if (url.includes("instagram")) {
                      return (
                        <a key={idx} href={link} target="_blank" rel="noopener noreferrer" css={heroSocialLinkStyle}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                          </svg>
                        </a>
                      );
                    }
                    return null;
                  })}
                </div>
              )}
              {userInfo.bio ? (
                <p css={heroBioStyle}>{userInfo.bio}</p>
              ) : (
                <p css={heroBioStyle}>등록된 내용이 없습니다.</p>
              )}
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
          <section css={sectionStyle} ref={profileSectionRef}>
            <div css={sectionHeaderStyle}>
              <p css={sectionTitleStyle}>StaCK</p>
              <div css={sectionButtonsStyle}>
                <button css={addButtonStyle} title="추가">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 2a1 1 0 0 1 1 1v4h4a1 1 0 1 1 0 2H9v4a1 1 0 1 1-2 0V9H3a1 1 0 1 1 0-2h4V3a1 1 0 0 1 1-1z"/>
                  </svg>
                </button>
                <button css={settingsButtonStyle} title="설정">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z"/>
                    <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a1.873 1.873 0 0 1-1.255 1.327l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a1.873 1.873 0 0 1 1.255 1.327l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a1.873 1.873 0 0 1 1.255-1.327l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a1.873 1.873 0 0 1-1.255-1.327l-.094-.319zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 1.255 1.327l.319.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.255 1.327l-.094.319c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-1.255-1.327l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094a1.873 1.873 0 0 0 1.255-1.327l.094-.319z"/>
                  </svg>
                </button>
              </div>
            </div>
            <div css={cardsGridStyle}>
              {userInfo.techStacks && userInfo.techStacks.length > 0 ? (
                userInfo.techStacks.map((stack, idx) => (
                  <div key={idx} css={stackCardStyle}>
                    <div css={stackCardHeaderStyle}>
                      <p css={stackCardTitleStyle}>Program</p>
                      <p css={stackCardPercentStyle}>%</p>
                    </div>
                    <div css={stackCardContentStyle}>
                      <p css={stackCardPlaceholderStyle}>{stack}</p>
                    </div>
                    <p css={placeholderTextStyle}>등록된 내용이 없습니다.</p>
                  </div>
                ))
              ) : (
                <>
                  {[1, 2, 3].map((idx) => (
                    <div key={idx} css={stackCardStyle}>
                      <div css={stackCardHeaderStyle}>
                        <p css={stackCardTitleStyle}>Program</p>
                        <p css={stackCardPercentStyle}>%</p>
                      </div>
                      <div css={stackCardContentStyle}>
                        <p css={stackCardPlaceholderStyle}>등록된 내용이 없습니다.</p>
                      </div>
                      <p css={placeholderTextStyle}>등록된 내용이 없습니다.</p>
                    </div>
                  ))}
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
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="#b3b3b3">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                      </svg>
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
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="#b3b3b3">
                          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                        </svg>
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
            <div css={cardsGridStyle}>
              {partMembers.length > 0 ? (
                partMembers.map((member) => (
                  <div key={member.id} css={memberCardStyle}>
                    <img
                      src={member.profileImageUrl || "https://via.placeholder.com/80"}
                      alt={member.name}
                      css={memberCardImageStyle}
                    />
                    <p css={memberCardNameStyle}>{member.name}</p>
                    <div css={memberCardBadgesStyle}>
                      {member.role && <span css={memberCardBadgeStyle}>{member.role}</span>}
                      {member.generation && <span css={memberCardBadgeStyle}>{member.generation}기</span>}
                    </div>
                    <p css={placeholderTextStyle}>등록된 사용자가 없습니다.</p>
                  </div>
                ))
              ) : (
                <>
                  {[1, 2, 3, 4].map((idx) => (
                    <div key={idx} css={memberCardStyle}>
                      <div css={memberCardImageStyle} />
                      <p css={memberCardNameStyle}>Text</p>
                      <div css={memberCardBadgesStyle}>
                        <span css={memberCardBadgeStyle}>DESIGN</span>
                        <span css={memberCardBadgeStyle}>MEMBER</span>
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
    </div>
  );
}
