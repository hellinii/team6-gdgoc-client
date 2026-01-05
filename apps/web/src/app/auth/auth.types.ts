export type Role = "PENDING" | "MEMBER" | "CORE" | "PRESIDENT";

export type AuthState = {
  accessToken: string | null;
  role: Role | null;
};
