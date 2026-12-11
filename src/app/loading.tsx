import { LottieLoader } from "@/components/ui/LottieLoader";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg">
      <LottieLoader />
    </div>
  );
}
