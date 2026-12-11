// ─── User & Role ────────────────────────────────────────────────────────────

export type UserRole = "patient" | "clinician" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
}

// ─── Auth Tokens ─────────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// ─── Auth Response ───────────────────────────────────────────────────────────

export interface AuthResponse {
  user: AuthUser;
  tokens: AuthTokens;
  requiresOtp?: boolean;
}

// ─── Request Payloads ────────────────────────────────────────────────────────

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

export type OtpPurpose = "email-verification" | "password-reset" | "2fa";

export interface OtpVerifyData {
  otp: string;
  email: string;
  purpose: OtpPurpose;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  password: string;
  token: string;
}
