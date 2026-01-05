import { env } from "@/shared/config/env";
import { clearAuth } from "@/app/auth/auth.store";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function http<T>(
  path: string,
  opts?: { method?: HttpMethod; body?: unknown; token?: string | null; credentials?: RequestCredentials }
): Promise<T> {
  const res = await fetch(`${env.API_BASE_URL}${path}`, {
    method: opts?.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(opts?.token ? { Authorization: `Bearer ${opts.token}` } : {})
    },
    body: opts?.body ? JSON.stringify(opts.body) : undefined,
    credentials: opts?.credentials
  });

  if (res.status === 401) {
    clearAuth();
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${text}`);
  }

  return (await res.json()) as T;
}
