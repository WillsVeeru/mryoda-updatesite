import type { UsaPanelCategory } from "@/lib/usa-membership-panel";
import { Chevron } from "./ui";

/* One dropdown per test (call of 6 Nov 2026, Charan: "just a dropdown, they can read it if they want").
   Opening a test shows, in Charan's order (WhatsApp, 6 Nov 10:49): included in the membership 2X a year,
   what it measures, why test it, what a result can and can't tell you, and possible conditions. No second
   level of dropdowns. `flat` drops the white box when the list already sits inside one (no cards in cards). */
const SECTIONS = [
  ["What it measures", "whatItMeasures"],
  ["Why test it", "whyYouMightNeedIt"],
  ["What a result can and can’t tell you", "resultMeaningAndLimits"],
] as const;

/* `tests`: a filtered subset (the What we test page's search); defaults to the whole category */
/* `summary`: the first sentence of "What it measures" under each closed test, so the list can be scanned
   without opening every row (What we test page, 9 Nov 2026) */
const firstSentence = (text: string) => text.split(/(?<=\.)\s+/)[0];

export function UsaBiomarkerDetails({ category, flat = false, tests, summary = false }: { category: UsaPanelCategory; flat?: boolean; tests?: readonly UsaPanelCategory["tests"][number][]; summary?: boolean }) {
  return (
    <div className={flat ? "" : "rounded-[20px] border border-hair bg-white px-5"}>
      {(tests ?? (category.tests as readonly UsaPanelCategory["tests"][number][])).map((test) => {
        const conditions = "possibleConditions" in test ? (test.possibleConditions as string[] | undefined) : undefined;
        return (
          <details key={test.sourceNumber} data-biomarker={test.sourceNumber} className="group scroll-mt-24 border-b border-hair last:border-b-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="t-label text-[16px]">{test.name}</span>
                  {test.measurementType === "Calculated" && <span className="rounded-full bg-[#f2f6ef] px-2 py-0.5 t-caption text-ink-2">Calculated</span>}
                </span>
                {summary && <span className="mt-1 block t-secondary text-[14px] line-clamp-1 group-open:hidden max-[600px]:line-clamp-2">{firstSentence(test.whatItMeasures)}</span>}
              </span>
              <Chevron className="h-4 w-4 shrink-0 text-ink-2 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="grid gap-4 pb-5">
              <p className="w-fit rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">Included in membership · 2X a year</p>
              {SECTIONS.map(([heading, key]) => (
                <div key={key}>
                  <p className="t-label">{heading}</p>
                  <p className="mt-1.5 t-secondary">{test[key]}</p>
                </div>
              ))}
              {conditions && conditions.length > 0 && (
                <div>
                  <p className="t-label">Possible conditions</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {conditions.map((c) => <li key={c} className="rounded-full border border-hair-strong px-3 py-1 t-caption text-ink">{c}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}
