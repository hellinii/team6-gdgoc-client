import { env } from "@/shared/config/env";
import { clearAuth } from "@/app/auth/auth.store";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function http<T>(
  path: string,
  opts?: { method?: HttpMethod; body?: unknown; token?: string | null; credentials?: RequestCredentials }
): Promise<T> {
  const url = `${env.API_BASE_URL}${path}`;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(opts?.token ? { Authorization: `Bearer ${opts.token}` } : {})
  };
  const body = opts?.body ? JSON.stringify(opts.body) : undefined;
  
  // 디버깅용 로깅
  if ((opts?.method === "POST" || opts?.method === "PATCH" || opts?.method === "PUT") && opts?.body) {
    console.log("=== HTTP Request ===");
    console.log("URL:", url);
    console.log("Method:", opts.method);
    console.log("Headers:", headers);
    console.log("Body:", body);
    console.log("==================");
  }
  
  const res = await fetch(url, {
    method: opts?.method ?? "GET",
    headers,
    body,
    credentials: opts?.credentials ?? "include"
  });

  // ⚠️ 중요: /api/v1/auth/token API 호출 시 401 에러는 토큰 교환 실패를 의미하므로
  // 이미 저장된 토큰을 삭제하지 않음 (토큰 교환 중에 발생하는 에러일 수 있음)
  if (res.status === 401) {
    // 토큰 교환 API가 아닌 경우에만 인증 상태 클리어
    if (!path.includes("/auth/token")) {
      clearAuth();
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let errorMessage = `HTTP ${res.status}: ${text}`;
    
    // JSON 응답인 경우 파싱 시도
    try {
      const json = JSON.parse(text);
      if (json.message) {
        errorMessage = `HTTP ${res.status}: ${json.message}`;
      } else if (json.error) {
        errorMessage = `HTTP ${res.status}: ${json.error}`;
      }
    } catch {
      // JSON이 아니면 그대로 사용
    }
    
    console.error("HTTP Error:", {
      status: res.status,
      statusText: res.statusText,
      url: res.url,
      body: text
    });
    
    throw new Error(errorMessage);
  }

  // 응답 본문이 없는 경우 (204 No Content, 205 Reset Content) 빈 객체 반환
  if (res.status === 204 || res.status === 205) {
    return {} as T;
  }

  // 응답 본문 읽기
  const text = await res.text().catch(() => "");
  
  // 본문이 비어있으면 빈 객체 반환
  if (!text || text.trim() === "") {
    return {} as T;
  }
  
  // JSON 파싱 시도
  try {
    return JSON.parse(text) as T;
  } catch (err) {
    console.error("JSON parsing error:", err);
    console.error("Response status:", res.status);
    console.error("Response headers:", Object.fromEntries(res.headers.entries()));
    console.error("Response text:", text);
    throw new Error(`Failed to parse JSON response: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}
