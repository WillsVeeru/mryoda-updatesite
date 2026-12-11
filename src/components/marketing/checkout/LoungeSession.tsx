"use client";

/* The Yoda Lounge session picker for the checkout (20 Nov 2026; the user's pick: the normal cart and
   four-step checkout, with the "day board" on step 3). The Lounge takes five people a session, six
   sessions a day, so the day is drawn as a board of places: taken, free and the ones this booking
   takes, one for each person. Day tabs follow the collection DayTabs; the rows are a radiogroup. */

import { LOUNGE_PLACES, LOUNGE_SESSIONS, loungeDays, loungeTaken } from "@/lib/lounge";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export type LoungePick = { date: string; start: string };

const DOT = "clamp(26px, 7.2vw, 34px)";
const TAKEN = "#C9D2CC";
const FREE_EDGE = "#7C8A82";

/* `compact` (the Lounge pages' booking card): shorter rows with the places note beside the time, so the whole
   card fits a laptop screen */
export function LoungeSessionBoard({ value, onChange, places, dayCount = 7, compact = false }: { value: LoungePick; onChange: (v: LoungePick) => void; places: number; dayCount?: number; compact?: boolean }) {
  const dot = compact ? "clamp(18px, 5.6vw, 24px)" : DOT;
  const days = loungeDays(dayCount);
  const day = value.date || days[0];

  return (
    <div>
      <div role="radiogroup" aria-label="Day of your visit" data-lenis-prevent-horizontal className="flex overflow-x-auto border-b border-hair [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[600px]:[mask-image:linear-gradient(90deg,#000_88%,transparent)]">
        {days.map((iso) => {
          const on = day === iso;
          const d = new Date(`${iso}T12:00:00`);
          return (
            <button
              key={iso}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange({ date: iso, start: "" })}
              className={`relative ${dayCount > 5 ? "min-w-[84px] px-2" : "min-w-[50px] px-1"} shrink-0 flex-1 pb-3 pt-1.5 text-center transition-colors ${on ? "text-accentink" : "text-ink-2 hover:text-ink"}`}
            >
              <span className="block text-[13px] font-semibold leading-none">{WEEKDAYS[d.getDay()]}</span>
              <span className="mt-1.5 block font-22 font-semibold leading-none tabular-nums">{d.getDate()}</span>
              <span className={`mt-1 block text-[13px] leading-none ${on ? "text-accentink" : "text-ink-2"}`}>{MONTHS[d.getMonth()]}</span>
              {on && <span aria-hidden className="absolute inset-x-1 -bottom-px h-[3px] rounded-full bg-accentink" />}
            </button>
          );
        })}
      </div>

      <div role="radiogroup" aria-label="Yoda Longevity session" className={`grid ${compact ? "mt-4 gap-1.5" : "mt-5 gap-2"}`}>
        {LOUNGE_SESSIONS.map((s) => {
          const taken = loungeTaken(day, s.start);
          const free = LOUNGE_PLACES - taken;
          const on = value.start === s.start && value.date === day;
          const full = free === 0;
          const short = free < places;
          const note = on ? (places > 1 ? `Your ${places} places` : "Your place") : full ? "Full" : short ? `Only ${free} left, you need ${places}` : `${free} ${free === 1 ? "place" : "places"} left`;
          return (
            <button
              key={s.start}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={short}
              data-lounge-session={s.start}
              onClick={() => onChange({ date: day, start: s.start })}
              className={`flex w-full items-center gap-4 rounded-[16px] border text-left transition-colors max-[600px]:gap-3 max-[600px]:px-3.5 ${compact ? "min-h-11 px-4 py-2.5" : "px-5 py-3.5"} ${
                on ? "border-accentink bg-[#EDF3EF] ring-1 ring-accentink" : short ? "cursor-not-allowed border-hair bg-card-2/70" : "border-hair-strong bg-white hover:bg-[#ecf7ee]"
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className={`${compact ? "text-[16px]" : "font-18"} font-semibold tabular-nums ${short ? "text-ink-3" : "text-ink"}`}>{s.start}</span>
                  {compact ? <span className={`whitespace-nowrap text-[13px] font-medium ${on ? "text-accentink" : "text-ink-3"}`}>{note}</span> : <span className="t-caption max-[600px]:hidden">to {s.end}</span>}
                </span>
                {!compact && <span className={`mt-0.5 block text-[13px] font-medium ${on ? "text-accentink" : "text-ink-3"}`}>{note}</span>}
              </span>
              <span aria-hidden className={`flex shrink-0 max-[600px]:gap-1.5 ${compact ? "gap-1.5" : "gap-2"}`}>
                {Array.from({ length: LOUNGE_PLACES }, (_, i) => {
                  const isTaken = i < taken;
                  const mine = on && i >= taken && i < taken + places;
                  return (
                    <span
                      key={i}
                      className="grid place-items-center rounded-full text-[13px] font-semibold tabular-nums text-white"
                      style={{
                        width: dot,
                        height: dot,
                        boxSizing: "border-box",
                        background: mine ? "var(--accentink)" : isTaken ? TAKEN : "#fff",
                        border: `1.5px solid ${mine ? "var(--accentink)" : isTaken ? TAKEN : short ? TAKEN : FREE_EDGE}`,
                      }}
                    >
                      {mine ? i - taken + 1 : ""}
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>

      <div className={`mt-4 flex flex-wrap gap-x-6 gap-y-2 t-caption ${compact ? "[@media(max-height:800px)_and_(min-width:1001px)]:hidden" : ""}`}>
        <span className="inline-flex items-center gap-2"><span aria-hidden className="h-3.5 w-3.5 rounded-full bg-accentink" />Your {places > 1 ? "places" : "place"}</span>
        <span className="inline-flex items-center gap-2"><span aria-hidden className="h-3.5 w-3.5 rounded-full" style={{ background: TAKEN }} />Taken</span>
        <span className="inline-flex items-center gap-2"><span aria-hidden className="h-3.5 w-3.5 rounded-full bg-white" style={{ border: `1.5px solid ${FREE_EDGE}` }} />Free</span>
      </div>
    </div>
  );
}
