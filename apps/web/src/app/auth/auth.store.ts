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

export function useAuth() {
  const state = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    () => (typeof window === "undefined" ? { accessToken: null, role: null } : read())
  );

  return useMemo(
    () => ({
      accessToken: state.accessToken,
      role: state.role,
      isAuthenticated: Boolean(state.accessToken)
    }),
    [state]
  );
}
