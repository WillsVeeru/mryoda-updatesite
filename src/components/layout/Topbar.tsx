"use client";

export function Topbar() {
  return (
    <header className="h-(--topbar-height) flex items-center justify-between px-7 bg-card border-b border-hair-strong sticky top-0 z-(--z-header) shrink-0">
      <span className="font-16 font-medium text-ink">chaitanya yalavarthi</span>

      <div className="flex items-center gap-2">
        <button className="relative bg-transparent border-none cursor-pointer text-ink-2 flex items-center justify-center p-1.5 rounded-sm transition-colors hover:bg-[#ecf7ee]" aria-label="Notifications">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth={1.5}
            stroke="currentColor"
            width={22}
            height={22}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
            />
          </svg>
          <span className="absolute top-0 right-0 bg-attention text-white text-[10px] font-bold leading-none px-1 py-0.5 rounded-full min-w-4.5 text-center" aria-label="99 or more notifications">
            99+
          </span>
        </button>
      </div>
    </header>
  );
}
