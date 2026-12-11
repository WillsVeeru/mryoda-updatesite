import { Logo } from "@/components/ui/Logo";

const features = [
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
        />
      </svg>
    ),
    title: "Secure & Private",
    description:
      "Your health data is end-to-end encrypted and protected with enterprise-grade security.",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z"
        />
      </svg>
    ),
    title: "AI-Powered Insights",
    description:
      "Get personalized health recommendations powered by advanced clinical AI models.",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
        />
      </svg>
    ),
    title: "Expert Clinicians",
    description:
      "Connect with certified healthcare professionals available around the clock.",
  },
] as const;

export function AuthSidebar() {
  return (
    <div className="relative flex h-full min-h-screen flex-col justify-between overflow-hidden bg-bg px-10 py-10 text-ink lg:px-14 lg:py-14">
      {/* Decorative background blobs */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-yo-accent/20 blur-3xl" />
        <div className="absolute right-10 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-brand/10 blur-2xl" />
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-5 [background-image:linear-gradient(rgba(255,255,255,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.3)_1px,transparent_1px)] [background-size:40px_40px]"
        />
      </div>

      {/* Logo */}
      <div className="relative z-10">
        <Logo variant="light" size="lg" />
      </div>

      {/* Hero copy + feature list */}
      <div className="relative z-10 space-y-10">
        <div className="space-y-4">
          <h2 className="font-40 font-bold leading-tight text-ink">
            Your Health,
            <br />
            <span className="text-brand">Reimagined.</span>
          </h2>
          <p className="font-16 leading-relaxed text-forest-text max-w-sm">
            Access world-class AI-powered clinician support, personalized
            health insights, and secure consultations, all in one platform.
          </p>
        </div>

        <ul className="space-y-5" role="list">
          {features.map((f) => (
            <li key={f.title} className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink/10 text-ink backdrop-blur-sm">
                {f.icon}
              </span>
              <div>
                <h3 className="font-medium text-ink">{f.title}</h3>
                <p className="font-14 mt-0.5 leading-relaxed text-forest-text">
                  {f.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer */}
      <div className="relative z-10 font-13 text-forest-text-dim">
        © {new Date().getFullYear()} AI Health Clinician. All rights reserved.
      </div>
    </div>
  );
}
