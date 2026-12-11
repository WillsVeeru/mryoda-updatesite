/* ---------- the member price strip ----------
   From the Mr Yoda app handoff (Figma 9EvWNEnYdryD0JbDqfVTMf, `Popular / Test card` 7272:17612 ›
   `Container` 7272:17599): a pale gold band rounded on the left and fading out to the right, a glowing
   gold coin, and the label in a gold-brown gradient. User, 2026-10-14: "club members pay replace it with
   members pay same design like as in app handoff design strip". Assets from that node, unchanged:
   /member-strip/dot.svg (the blurred #FCDB92 glow) and /member-strip/coin.png (the coin, cropped by CSS
   exactly as in the design). The app's SF Compact Rounded is the site's own sans here. */
export function MemberPriceStrip({ price, className = "" }: { price: string; className?: string }) {
  return (
    <p className={`relative flex h-7 w-full max-w-[270px] items-center gap-2 rounded-l-[32px] bg-gradient-to-r from-[#f2e9d8] from-[30.241%] to-white/0 pl-[7px] backdrop-blur-[8px] ${className}`}>
      <span aria-hidden className="relative h-[17px] w-4 shrink-0">
        {/* the glow: a 24 px dot whose blur spills 16 px each way */}
        <span className="absolute -left-1 -top-1 size-6">
          <span className="absolute inset-[-66.67%]">
            {/* eslint-disable-next-line @next/next/no-img-element -- fixed decorative asset from the design */}
            <img alt="" src="/member-strip/dot.svg" className="block size-full max-w-none" />
          </span>
        </span>
        {/* the coin, turned on its side and cropped from its source image as in the design */}
        <span className="absolute left-1/2 top-1/2 flex h-[13px] w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
          <span className="flex-none rotate-90">
            <span className="relative block h-5 w-[13px]">
              <span className="pointer-events-none absolute inset-0 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- fixed decorative asset from the design */}
                <img alt="" src="/member-strip/coin.png" loading="lazy" decoding="async" className="absolute left-[-31.48%] top-[-24.78%] h-[155.89%] w-[494.15%] max-w-none" />
              </span>
            </span>
          </span>
        </span>
      </span>
      {/* a step bolder than the app (user, 14 Oct: "little bold, currently not visible"); the price a step more (600: the site maps font-semibold to 500) */}
      <span className="inline-block whitespace-nowrap bg-gradient-to-r from-[#301906] to-[#964e13] bg-clip-text text-[14px] font-medium leading-normal text-transparent">
        Members pay <span className="font-[600] tabular-nums">{price}</span>
      </span>
    </p>
  );
}
