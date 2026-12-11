import { MEMBERSHIP_PLAN } from "@/lib/membership";

interface MembershipCardProps {
  className?: string;
  plan?: { priceLabel: string; cadence: string };
  showTags?: boolean;
  tone?: "light" | "dark";
  /* the two-line note beside the price; defaults to the club's family line */
  footnote?: [string, string];
}

export function MembershipCard({ className = "", plan = MEMBERSHIP_PLAN, showTags = true, tone = "dark", footnote = ["One membership", "covers your family"] }: MembershipCardProps) {
  const light = tone === "light";
  const ink = light ? "text-emerald" : "text-white";
  const secondary = light ? "text-[#425b49]" : "text-[#c7d3cb]";
  const tag = light
    ? "border-brand/25 bg-[#f3faed] text-accentink shadow-[0_14px_36px_-22px_rgba(32,75,38,.3)]"
    : "border-white/20 bg-[#08a834] text-white shadow-[0_18px_44px_-18px_rgba(0,0,0,.9)]";
  return (
    <div className={`relative mx-auto w-full max-w-[600px] ${className}`}>
      <div
        role="img"
        aria-label={`Mr Yoda Club membership card, ${plan.priceLabel} per ${plan.cadence}`}
        className={`group relative aspect-[1.6] overflow-hidden rounded-[30px] p-9 ring-1 max-[600px]:rounded-[24px] max-[600px]:p-6 max-[420px]:p-5 ${light ? "bg-[#edf4e7] text-emerald shadow-[0_36px_90px_-46px_rgba(35,77,40,.35)] ring-[#cadbc3]" : "bg-[#123d28] text-white shadow-[0_70px_150px_-56px_rgba(0,0,0,.95)] ring-white/[.18]"}`}
        style={{
          backgroundImage: light
            ? "radial-gradient(ellipse at 85% 15%,rgba(53,179,74,.1),transparent 50%),linear-gradient(135deg,#e4eedc,#fcfdf8 55%,#e1edd7)"
            : "linear-gradient(135deg,rgba(2,9,5,.08),rgba(2,9,5,.52)),url('/membership-card-bg.jpg')",
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-[-18deg] animate-[hd-card-sheen_7s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/[.1] to-transparent motion-reduce:animate-none"
        />
        {!light && <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(1,6,3,.06),rgba(1,6,3,.2))]" />}

        <div aria-hidden className="relative z-[1] flex h-full flex-col">
          <div className="flex items-start justify-between gap-4">
            <p className={`text-[clamp(20px,2vw,28px)] font-semibold tracking-[-.025em] ${ink}`}>Mr Yoda</p>
            <p className={`text-[clamp(14px,1.2vw,16px)] font-semibold uppercase tracking-[.26em] ${light ? "text-accentink" : "text-[#f2f7f3]"}`}>My Health</p>
          </div>

          <div className="mt-[clamp(18px,8%,42px)] flex items-center gap-5 max-[420px]:mt-3 max-[420px]:gap-3">
            <span className="grid h-12 w-16 shrink-0 place-items-center rounded-[11px] bg-[linear-gradient(135deg,#e8d9a8,#b6903b)] shadow-[inset_0_1px_0_rgba(255,255,255,.45)] max-[600px]:h-10 max-[600px]:w-14 max-[420px]:h-8 max-[420px]:w-11">
              <span className="h-6 w-10 rounded-[5px] border-2 border-black/25 max-[600px]:h-5 max-[600px]:w-9 max-[420px]:h-4 max-[420px]:w-7" />
            </span>
            <span className={`text-[clamp(13px,1vw,14px)] font-semibold uppercase tracking-[.3em] ${light ? "text-[#425b49]" : "text-[#e6eee8]"}`}>Member</span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-5 pt-5 max-[420px]:gap-3 max-[420px]:pt-3">
            <p className={`shrink-0 text-[clamp(28px,4vw,46px)] font-semibold leading-none tracking-[-.04em] ${ink}`}>
              {plan.priceLabel}
              <span className={`ml-1.5 text-[clamp(13px,1.25vw,16px)] font-medium tracking-normal ${light ? "text-[#425b49]" : "text-[#c6d2ca]"}`}>/{plan.cadence}</span>
            </p>
            <p className={`max-w-[170px] text-right text-[clamp(13px,1vw,14px)] font-medium leading-[1.4] max-[420px]:max-w-[124px] ${secondary}`}>
              {footnote[0]}
              <span className={`block font-semibold ${ink}`}>{footnote[1]}</span>
            </p>
          </div>
        </div>
      </div>

      {showTags && (
        <>
          <span className={`absolute -right-4 -top-5 rotate-[2deg] rounded-full border px-5 py-2.5 font-15 font-semibold max-[600px]:right-0 max-[600px]:px-4 max-[600px]:font-14 ${tag}`}>
            10% off · up to ₹1,000
          </span>
          <span className={`absolute -bottom-5 left-8 rotate-[-2deg] rounded-full border px-5 py-2.5 font-15 font-semibold max-[600px]:left-4 max-[600px]:px-4 max-[600px]:font-14 ${tag}`}>
            Free home collection
          </span>
        </>
      )}
    </div>
  );
}
