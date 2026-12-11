"use client";

import { type ReactNode } from "react";
import { AuthProvider } from "@/context/auth.context";
import { SmoothScroll } from "./SmoothScroll";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      <SmoothScroll>{children}</SmoothScroll>
    </AuthProvider>
  );
}
