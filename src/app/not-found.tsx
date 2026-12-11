import Link from "next/link";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-bg px-6 text-center">
      <div className="space-y-3">
        <p className="font-80 font-bold text-brand leading-none">404</p>
        <h1 className="text-2xl font-bold text-ink">Page not found</h1>
        <p className="text-sm text-muted">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-xl",
            "bg-brand text-white hover:opacity-90",
            "h-11 px-6 text-base font-medium",
            "transition-all duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          )}
        >
          Back to home
        </Link>
        <Link
          href="/shop-tests"
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-xl",
            "border border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]",
            "h-11 px-6 text-base font-medium",
            "transition-all duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          )}
        >
          Browse tests
        </Link>
      </div>
    </div>
  );
}
