import { http } from "@/shared/api/http";
import type { TokenResponse } from "./auth.types";

export async function exchangeToken(): Promise<TokenResponse> {
  return http<TokenResponse>("/api/v1/auth/token", {
    method: "POST",
    credentials: "include"
  });
}

/**
 * 로그아웃 API 호출
 * 백엔드에서 세션 및 쿠키를 정리하기 위해 호출
 */
export async function logout(): Promise<void> {
  try {
    await http("/api/v1/auth/logout", {
      method: "POST",
      credentials: "include"
    });
  } catch (err) {
    // 로그아웃 API 실패해도 클라이언트에서는 로그아웃 처리
    console.error("Logout API error:", err);
  }
}

// 사용자 정보 타입 (백엔드 응답에 맞게 수정 필요)
export type UserInfo = {
  id: number;
  email: string;
  name?: string;
  studentId?: string;
  major?: string;
  generation?: number;
  bio?: string;
  profileImageUrl?: string;
  role?: string;
  techStacks?: string[];
  snsLinks?: string[];
  // onboarding 완료 여부를 나타내는 필드가 있을 수 있음
  [key: string]: unknown;
};

/**
 * 현재 사용자 정보를 가져옴
 * @returns 사용자 정보 또는 null (가입 안 된 사용자)
 */
export async function getCurrentUser(token: string | null): Promise<UserInfo | null> {
  if (!token) {
    return null;
  }

  try {
    const userInfo = await http<UserInfo>("/api/v1/users/me", {
      method: "GET",
      token,
      credentials: "include"
    });
    return userInfo;
  } catch (err) {
    // 401 또는 404면 가입 안 된 사용자
    if (err instanceof Error && (err.message.includes("401") || err.message.includes("404"))) {
      return null;
    }
    throw err;
  }
}

/**
 * 사용자가 가입(onboarding)을 완료했는지 확인
 * @returns true: 가입 완료, false: 가입 미완료
 */
export async function isOnboardingCompleted(token: string | null): Promise<boolean> {
  const userInfo = await getCurrentUser(token);
  // 사용자 정보가 있고, 필수 필드(name, studentId 등)가 있으면 가입 완료로 간주
  return userInfo !== null && Boolean(userInfo.name && userInfo.studentId);
}

/**
 * 사용자 프로필 업데이트
 */
export async function updateUserProfile(
  token: string | null,
  data: {
    bio?: string;
    profileImageUrl?: string;
    techStacks?: string[];
    snsLinks?: string[];
  }
): Promise<UserInfo> {
  if (!token) {
    throw new Error("인증 토큰이 필요합니다.");
  }

  return http<UserInfo>("/api/v1/users/me", {
    method: "PATCH",
    body: data,
    token,
    credentials: "include"
  });
}
