export const AUTH_CONSTANTS = {
  OTP_LENGTH: 6,
  OTP_RESEND_TIMEOUT_SECONDS: 60,
  PASSWORD_MIN_LENGTH: 8,
  ACCESS_TOKEN_KEY: "access_token",
  REFRESH_TOKEN_KEY: "refresh_token",
} as const;

export const OTP_PURPOSE = {
  EMAIL_VERIFICATION: "email-verification",
  PASSWORD_RESET: "password-reset",
  TWO_FA: "2fa",
} as const;

export type OtpPurposeValue = (typeof OTP_PURPOSE)[keyof typeof OTP_PURPOSE];

export const AUTH_PAGE_META = {
  LOGIN: {
    title: "Sign In",
    heading: "Welcome back",
    subheading: "Sign in to continue to your health dashboard",
  },
  REGISTER: {
    title: "Create Account",
    heading: "Get started today",
    subheading: "Create your account to access personalized health insights",
  },
  FORGOT_PASSWORD: {
    title: "Forgot Password",
    heading: "Forgot your password?",
    subheading:
      "Enter your email address and we'll send you a reset link",
  },
  RESET_PASSWORD: {
    title: "Reset Password",
    heading: "Set new password",
    subheading: "Your new password must be at least 8 characters",
  },
  VERIFY_OTP: {
    title: "Verify OTP",
    heading: "Check your email",
    subheading: "We sent a 6-digit verification code to",
  },
} as const;
