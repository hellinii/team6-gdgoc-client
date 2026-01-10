import { http } from "@/shared/api/http";
import type { TokenResponse } from "./auth.types";

export async function exchangeToken(): Promise<TokenResponse> {
  return http<TokenResponse>("/api/v1/auth/token", {
    method: "POST",
    credentials: "include"
  });
}

// 사용자 정보 타입 (백엔드 응답에 맞게 수정 필요)
export type UserInfo = {
  id: number;
  email: string;
  name?: string;
  studentId?: string;
  major?: string;
  generation?: number;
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
    const userInfo = await http<UserInfo>("/api/v1/members/me", {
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
