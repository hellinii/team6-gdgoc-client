import { useMemo, useSyncExternalStore } from "react";
import type { AuthState, Role } from "./auth.types";

const KEY = "club.auth";

function read(): AuthState {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null") ?? { accessToken: null, role: null };
  } catch {
    return { accessToken: null, role: null };
  }
}

function write(next: AuthState) {
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("storage"));
}

export function setAuth(accessToken: string, role: Role) {
  write({ accessToken, role });
}

export function clearAuth() {
  write({ accessToken: null, role: null });
}

// 이전 상태를 캐싱하여 무한 루프 방지
let cachedState: AuthState | null = null;
let cachedStateString: string | null = null;

export function useAuth() {
  const state = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    () => {
      if (typeof window === "undefined") {
        return { accessToken: null, role: null };
      }
      const currentState = read();
      const currentStateString = JSON.stringify(currentState);
      
      // 상태가 실제로 변경되었는지 확인
      if (cachedStateString === currentStateString && cachedState) {
        return cachedState;
      }
      
      cachedState = currentState;
      cachedStateString = currentStateString;
      return currentState;
    }
  );

  return useMemo(
    () => ({
      accessToken: state.accessToken,
      role: state.role,
      isAuthenticated: Boolean(state.accessToken)
    }),
    [state.accessToken, state.role]
  );
}
