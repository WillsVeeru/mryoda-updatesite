import type {
  LoginCredentials,
  RegisterData,
  OtpVerifyData,
  ForgotPasswordData,
  ResetPasswordData,
  AuthResponse,
  AuthUser,
} from "@/types/auth.types";
import type { ApiResponse, ApiError } from "@/types/api.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

class AuthService {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const data: unknown = await response.json();

    if (!response.ok) {
      throw data as ApiError;
    }

    return data as ApiResponse<T>;
  }

  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    return this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  }

  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    return this.request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async verifyOtp(data: OtpVerifyData): Promise<ApiResponse<AuthUser>> {
    return this.request<AuthUser>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async forgotPassword(
    data: ForgotPasswordData
  ): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async resetPassword(
    data: ResetPasswordData
  ): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async resendOtp(
    email: string,
    purpose: string
  ): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>("/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify({ email, purpose }),
    });
  }
}

export const authService = new AuthService(API_BASE_URL);
