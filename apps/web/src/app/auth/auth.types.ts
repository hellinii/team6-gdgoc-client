export type Role = "PENDING" | "MEMBER" | "CORE" | "PRESIDENT";

export type AuthState = {
  accessToken: string | null;
  role: Role | null;
};

export type TokenResponse = {
  code: string;
  message: string;
  data: {
    email: string;
    id: number;
    token: string;
  };
};