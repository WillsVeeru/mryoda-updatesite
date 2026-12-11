"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { USA_PANEL, type UsaPanelCategory } from "@/lib/usa-membership-panel";
import { Wrap } from "../Shared";
import { ArrowRight, Chevron, Close, Search } from "../ui";

/* ============================================================
   What we test, three-pane explorer (user, 9 Nov 2026: "another style", picked the explorer over the
   sticky index, which stays at ?style=index). Categories on the left, the category's tests in the middle,
   the chosen test's details on the right, no dropdowns. One frame with hairline columns, each pane
   scrolling on its own. Phones tap through: categories, then tests, then the test, with a back row.
   Search narrows all three panes to tests whose name, category or possible conditions match.
   ?biomarker=<n> opens that test.
   ============================================================ */

type Test = UsaPanelCategory["tests"][number];
type Cat = { name: string; slug: string; sourceCount: number; tests: readonly Test[] };

const slugOf = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const CATEGORIES: Cat[] = USA_PANEL.categories.map((c) => ({ name: c.name, slug: slugOf(c.name), sourceCount: c.sourceCount, tests: c.tests as readonly Test[] }));
const conditionsOf = (t: Test) => ("possibleConditions" in t ? ((t.possibleConditions as string[] | undefined) ?? []) : []);
const typeOf = (t: Test) => (t.measurementType === "Calculated" ? "Calculated" : t.measurementType === "Measured" ? "Measured" : "Profile result");
const SECTIONS = [
  ["What it measures", "whatItMeasures"],
  ["Why test it", "whyYouMightNeedIt"],
  ["What a result can and can’t tell you", "resultMeaningAndLimits"],
] as const;

type Step = "cats" | "tests" | "detail";

export function WhatWeTestExplorer() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      CATEGORIES.map((c) => ({ ...c, hits: q ? c.tests.filter((t) => [t.name, c.name, ...conditionsOf(t)].some((s) => s.toLowerCase().includes(q))) : c.tests })).filter(
        (c) => c.hits.length > 0,
      ),
    [q],
  );
  const hitCount = shown.reduce((n, c) => n + c.hits.length, 0);

  const [catSlug, setCatSlug] = useState(CATEGORIES[0].slug);
  const [testNo, setTestNo] = useState<number>(CATEGORIES[0].tests[0].sourceNumber);
  const [step, setStep] = useState<Step>("cats");
  const frame = useRef<HTMLDivElement>(null);
  const detailPane = useRef<HTMLDivElement>(null);
  const testsPane = useRef<HTMLDivElement>(null);

  /* keep the selection inside what the search shows */
  const cat = shown.find((c) => c.slug === catSlug) ?? shown[0];
  const test = cat?.hits.find((t) => t.sourceNumber === testNo) ?? cat?.hits[0];
  const index = cat && test ? cat.hits.indexOf(test) : -1;

  const pickCat = (c: (typeof shown)[number]) => {
    setCatSlug(c.slug);
    setTestNo(c.hits[0].sourceNumber);
    setStep("tests");
    testsPane.current?.scrollTo({ top: 0 });
  };
  const pickTest = (t: Test) => {
    setTestNo(t.sourceNumber);
    setStep("detail");
    detailPane.current?.scrollTo({ top: 0 });
  };

  /* phones: each step starts at the top of the frame */
  useEffect(() => {
    const el = frame.current;
    if (!el || window.innerWidth > 900) return;
    const top = el.getBoundingClientRect().top;
    if (top < 80 || top > window.innerHeight) window.scrollTo({ top: top + window.scrollY - 150, behavior: "smooth" });
  }, [step, catSlug, testNo]);

  /* ?biomarker=<n> (search results, old drawer links) */
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("biomarker"));
    if (!n) return;
    const c = CATEGORIES.find((x) => x.tests.some((t) => t.sourceNumber === n));
    if (!c) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time selection from the URL after mount
    setCatSlug(c.slug);
    setTestNo(n);
    setStep("detail");
    /* lands clear of the floating header; Lenis, when present, does the scroll so it is not undone */
    const t = window.setTimeout(() => {
      window.history.replaceState(window.history.state, "", window.location.pathname);
      const el = frame.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
      const lenis = (window as unknown as { lenis?: { scrollTo: (y: number, o?: object) => void } }).lenis;
      if (lenis) lenis.scrollTo(top, { immediate: true });
      else window.scrollTo({ top });
      const row = document.querySelector<HTMLElement>(`[data-test-row="${n}"]`);
      if (row && testsPane.current) testsPane.current.scrollTop = row.offsetTop - 120;
    }, 600);
    return () => window.clearTimeout(t);
  }, []);

  const back = (to: Step, label: string) => (
    <button type="button" onClick={() => setStep(to)} className="hidden w-full items-center gap-2 border-b border-hair px-5 py-4 text-left t-label text-[#15692F] max-[900px]:flex">
      <Chevron className="h-4 w-4 rotate-90" />
      {label}
    </button>
  );

  return (
    <section id="biomarkers" className="scroll-mt-[96px] bg-white py-[clamp(56px,7vw,104px)]">
      <Wrap>
        <div className="flex items-end justify-between gap-10 max-[900px]:flex-col max-[900px]:items-start max-[900px]:gap-6">
          <h2 className="t-h2">Browse the full panel.</h2>
          <label className="flex h-14 w-full max-w-[440px] items-center gap-3 rounded-full border border-hair-strong bg-white px-5 transition-colors focus-within:border-brand max-[900px]:max-w-none">
            <Search className="h-5 w-5 shrink-0 text-ink-2" />
            <span className="sr-only">Search biomarkers</span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setStep(e.target.value.trim() ? "tests" : "cats");
              }}
              placeholder="Search a test or condition"
              className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" onClick={() => { setQuery(""); setStep("cats"); }} aria-label="Clear search" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-[#ecf7ee]">
                <Close className="h-4 w-4" />
              </button>
            )}
          </label>
        </div>
        <p className="mt-4 min-h-[22px] t-secondary" aria-live="polite">
          {q ? (hitCount === 0 ? `No test matches “${query.trim()}”.` : `${hitCount} ${hitCount === 1 ? "test" : "tests"} in ${shown.length} ${shown.length === 1 ? "category" : "categories"}`) : "Choose a category, then a test."}
        </p>

        {cat && test ? (
          <div
            ref={frame}
            data-step={step}
            className="group/x mt-6 grid h-[min(760px,calc(100svh-140px))] grid-cols-[minmax(220px,260px)_minmax(240px,320px)_1fr] overflow-hidden rounded-[28px] border border-hair-strong max-[900px]:h-auto max-[900px]:grid-cols-1"
          >
            {/* 1 · categories */}
            <nav aria-label="Categories" data-lenis-prevent className="overflow-y-auto overscroll-contain bg-[#f2f6ef] py-3 max-[900px]:group-data-[step=detail]/x:hidden max-[900px]:group-data-[step=tests]/x:hidden">
              <ul>
                {shown.map((c) => {
                  const on = c.slug === cat.slug;
                  return (
                    <li key={c.slug}>
                      <button
                        type="button"
                        onClick={() => pickCat(c)}
                        aria-current={on ? "true" : undefined}
                        className={`flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-[15px] transition-colors max-[900px]:py-4 ${on ? "text-ink min-[901px]:bg-white min-[901px]:font-semibold min-[901px]:shadow-[inset_3px_0_0_var(--brand)]" : "text-ink-2 hover:text-ink"}`}
                      >
                        <span>{c.name}</span>
                        <span className="flex items-center gap-2">
                          <span className="tabular-nums text-ink-3">{q ? c.hits.length : c.sourceCount}</span>
                          <Chevron className="hidden h-4 w-4 -rotate-90 text-ink-3 max-[900px]:block" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* 2 · the category's tests */}
            <div ref={testsPane} data-lenis-prevent className="overflow-y-auto overscroll-contain border-l border-hair-strong max-[900px]:border-l-0 max-[900px]:group-data-[step=cats]/x:hidden max-[900px]:group-data-[step=detail]/x:hidden">
              {back("cats", "All categories")}
              <div className="sticky top-0 z-[1] border-b border-hair bg-white/95 px-5 pb-4 pt-5 backdrop-blur-md">
                <p className="t-title">{cat.name}</p>
                <p className="mt-1 t-caption">{cat.sourceCount} {cat.sourceCount === 1 ? "biomarker" : "biomarkers"} · 2X a year</p>
              </div>
              <ul className="py-2">
                {cat.hits.map((t) => {
                  const on = t.sourceNumber === test.sourceNumber;
                  return (
                    <li key={t.sourceNumber}>
                      <button
                        type="button"
                        data-test-row={t.sourceNumber}
                        onClick={() => pickTest(t)}
                        aria-current={on ? "true" : undefined}
                        className={`flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors max-[900px]:py-4 ${on ? "min-[901px]:bg-[#f2f6ef]" : "hover:bg-[#f7f9f6]"}`}
                      >
                        <span className={`text-[15px] ${on ? "font-semibold text-ink min-[901px]:text-[#15692F]" : "text-ink"}`}>{t.name}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          {t.measurementType === "Calculated" && <span className="t-caption">Calc.</span>}
                          <Chevron className={`h-4 w-4 -rotate-90 ${on ? "text-[#15692F]" : "text-ink-3"}`} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* 3 · the test */}
            <article ref={detailPane} data-lenis-prevent aria-live="polite" className="overflow-y-auto overscroll-contain border-l border-hair-strong max-[900px]:border-l-0 max-[900px]:group-data-[step=cats]/x:hidden max-[900px]:group-data-[step=tests]/x:hidden">
              {back("tests", cat.name)}
              <div className="px-[clamp(20px,3vw,48px)] py-[clamp(24px,3vw,44px)]">
                <p className="t-caption">{cat.name} · {index + 1} of {cat.hits.length}</p>
                <h3 className="mt-3 t-h3 text-[clamp(26px,2.4vw,36px)]">{test.name}</h3>
                <ul className="mt-5 flex flex-wrap gap-2">
                  <li className="rounded-full bg-brand/12 px-3 py-1.5 t-chip text-accentink">Included in membership · 2X a year</li>
                  <li className="rounded-full bg-[#f2f6ef] px-3 py-1.5 t-chip">{typeOf(test)}</li>
                </ul>
                <div className="mt-9 grid gap-7">
                  {SECTIONS.map(([heading, key]) => (
                    <section key={key}>
                      <h4 className="t-title-sm">{heading}</h4>
                      <p className="mt-2 max-w-[640px] t-secondary">{test[key]}</p>
                    </section>
                  ))}
                  {conditionsOf(test).length > 0 && (
                    <section>
                      <h4 className="t-title-sm">Possible conditions</h4>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {conditionsOf(test).map((c) => (
                          <li key={c} className="rounded-full border border-hair-strong px-3 py-1.5 t-caption text-ink">{c}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
                {/* step through the category without going back to the list */}
                <div className="mt-10 flex items-center justify-between gap-4 border-t border-hair pt-6">
                  <button type="button" disabled={index <= 0} onClick={() => pickTest(cat.hits[index - 1])} className="inline-flex items-center gap-2 t-label text-ink-2 transition-colors hover:text-ink disabled:opacity-0">
                    <ArrowRight className="h-4 w-4 rotate-180" /> Previous
                  </button>
                  <button type="button" disabled={index >= cat.hits.length - 1} onClick={() => pickTest(cat.hits[index + 1])} className="inline-flex items-center gap-2 t-label text-[#15692F] transition-colors hover:text-[#0D382B] disabled:opacity-0">
                    Next test <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          </div>
        ) : (
          <div className="mt-6 rounded-[28px] border border-hair-strong px-6 py-16 text-center t-secondary">Try another name, or a condition such as “thyroid” or “anemia”.</div>
        )}
      </Wrap>
    </section>
  );
}
