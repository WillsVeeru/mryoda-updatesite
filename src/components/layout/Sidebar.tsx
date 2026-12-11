"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth.context";
import { ROUTES } from "@/constants/routes";

// ── Inline SVG icon helper ──────────────────────────────────
function NavIcon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={1.5}
      stroke="currentColor"
      width={18}
      height={18}
      aria-hidden="true"
      className="shrink-0"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

// ── Navigation definition ───────────────────────────────────
const NAV_SECTIONS = [
  {
    label: "CLINICIAN",
    items: [
      {
        label: "Dashboard",
        href: ROUTES.APP.DASHBOARD,
        icon: "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z",
      },
      {
        label: "Schedule",
        href: ROUTES.APP.SCHEDULE,
        icon: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5",
      },
      {
        label: "My Patients",
        href: ROUTES.APP.PATIENTS,
        icon: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
      },
      {
        label: "Autism Review",
        href: ROUTES.APP.AUTISM_REVIEW,
        icon: "M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z",
      },
      {
        label: "Consultations",
        href: ROUTES.APP.CONSULTATIONS,
        icon: "M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z",
      },
    ],
  },
  {
    label: "DIAGNOSTICS",
    items: [
      {
        label: "CARS-2 Assessment",
        href: ROUTES.APP.CARS2_ASSESSMENT,
        icon: "M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z",
      },
      {
        label: "ADOS-2 Evaluation",
        href: ROUTES.APP.ADOS2_EVALUATION,
        icon: "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z",
      },
      {
        label: "DSM-5 Criteria",
        href: ROUTES.APP.DSM5_CRITERIA,
        icon: "M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25",
      },
      {
        label: "TABC Screening",
        href: ROUTES.APP.TABC_SCREENING,
        icon: "M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-.577 3.762 3.745 3.745 0 01-3.762.577A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.762-.577 3.745 3.745 0 01-.577-3.762A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 01.577-3.762 3.745 3.745 0 013.762-.577A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.762.577 3.746 3.746 0 01.577 3.762A3.746 3.746 0 0121 12z",
      },
    ],
  },
  {
    label: "KNOWLEDGE BASE",
    items: [
      {
        label: "CORTEX KB",
        href: ROUTES.APP.CORTEX_KB,
        icon: "M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125",
      },
    ],
  },
] as const;

// ── Component ───────────────────────────────────────────────
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  const handleLogout = () => {
    logout();
    router.push(ROUTES.AUTH.LOGIN);
  };

  return (
    <aside className="w-(--sidebar-width) shrink-0 flex flex-col h-screen sticky top-0 bg-[linear-gradient(180deg,var(--forest-top)_0%,var(--forest-bot)_100%)] border-r border-r-[rgba(255,255,255,0.06)] overflow-y-auto overflow-x-hidden">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 pt-5 pb-4 border-b border-b-[rgba(255,255,255,0.08)] shrink-0">
        <div className="w-8 h-8 rounded-sm bg-[rgba(87,196,110,0.15)] border border-[rgba(87,196,110,0.25)] flex items-center justify-center shrink-0">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--brand-bright)"
            strokeWidth={1.5}
            width={18}
            height={18}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z"
            />
          </svg>
        </div>
        <div>
          <p className="text-white font-bold font-15 leading-tight">Mr. Yoda</p>
          <p className="text-forest-text-dim font-12 leading-none">AI Clinician</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2.5 overflow-y-auto" aria-label="Main navigation">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-1.5">
            <span className="block text-forest-text-dim font-12 font-semibold tracking-[0.07em] uppercase px-2.5 pt-2.5 pb-1">
              {section.label}
            </span>
            {section.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-sm font-14 border-l-2 no-underline mb-0.5 transition-colors ${
                  isActive(item.href)
                    ? "text-white font-medium bg-[rgba(255,255,255,0.1)] border-l-brand-bright"
                    : "text-forest-text border-l-transparent hover:text-white hover:bg-[rgba(255,255,255,0.08)]"
                }`}
              >
                <NavIcon path={item.icon} />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>

      {/* User section */}
      <div className="border-t border-t-[rgba(255,255,255,0.08)] px-4 py-3.5 bg-[rgba(0,0,0,0.15)] shrink-0">
        <div className="flex items-center gap-2.5 mb-2.5">
          <div
            className="w-8.5 h-8.5 rounded-full bg-[rgba(87,196,110,0.2)] border border-[rgba(87,196,110,0.3)] flex items-center justify-center font-13 font-semibold text-brand-bright shrink-0"
            aria-hidden="true"
          >
            CY
          </div>
          <div className="overflow-hidden flex-1 min-w-0">
            <p className="text-white font-13 font-medium truncate">chaitanya yalavarthi</p>
            <p className="text-forest-text-dim font-12 truncate">chaitanya@devlabwerks.com</p>
          </div>
        </div>
        <div className="mb-2.5">
          <span className="inline-block px-2.5 py-0.5 rounded-full font-12 font-semibold bg-[rgba(87,196,110,0.15)] text-brand-bright border border-[rgba(87,196,110,0.25)]">
            Clinician
          </span>
        </div>
        <button
          className="flex items-center gap-2 text-forest-text font-14 bg-transparent border-none cursor-pointer px-1 py-1.5 rounded-sm w-full transition-colors hover:text-white"
          onClick={handleLogout}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth={1.5}
            stroke="currentColor"
            width={17}
            height={17}
            className="shrink-0"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
            />
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
