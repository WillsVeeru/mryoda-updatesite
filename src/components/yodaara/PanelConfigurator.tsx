"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BookLink, { useAddAndGo } from "./BookLink";
import { YD_PANEL_WAS_US, ydPanelPriceUS } from "@/lib/yodaara/pricing";
import CustomPanelRequest from "./CustomPanelRequest";
import IndiaDisclosure from "./IndiaDisclosure";
import MaterialIcon from "./MaterialIcon";
import { useRegion } from "@/context/region.context";
import { panelBuildIndia, panelCategories } from "@/lib/yodaara/content";

type Selection = Record<string, Set<string>>;

// USA pricing (11 Nov 2026): the full panel is $3,099 and a custom panel pays each test's share of it
// (lib/yodaara/pricing.ts, the same function the cart bills with).

// Below this the panel loses clinical usefulness — a gentle note, never a block.
const MIN_CATEGORIES = 4;
const TOTAL_TESTS = panelCategories.reduce((n, c) => n + c.count, 0);

// Tests that need physician authorization before the sample can be run.
const NEEDS_AUTH = new Set(["FRAT IgG"]);

function allSelected(): Selection {
  const sel: Selection = {};
  panelCategories.forEach((cat) => {
    sel[cat.name] = new Set(cat.tests.map((t) => t.name));
  });
  return sel;
}

function noneSelected(): Selection {
  const sel: Selection = {};
  panelCategories.forEach((cat) => {
    sel[cat.name] = new Set<string>();
  });
  return sel;
}

/** Eases a number toward its target so the total never snaps. */
function useCountUp(value: number) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const rafRef = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || fromRef.current === value) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    const duration = 420;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (value - from) * eased);
      fromRef.current = next;
      setDisplay(next);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value]);

  return display;
}

export default function PanelConfigurator() {
  const { country } = useRegion();
  const india = country === "India";
  const [selection, setSelection] = useState<Selection>(allSelected);
  /* India: a report uploaded for each switched-off test (file names; the dev team wires the upload) */
  const [reports, setReports] = useState<Record<string, string>>({});
  const [requestOpen, setRequestOpen] = useState(false);
  const closeRequest = useCallback(() => setRequestOpen(false), []);

  const toggleCategory = (catName: string, tests: { name: string }[]) => {
    setSelection((prev) => ({
      ...prev,
      [catName]:
        prev[catName].size > 0
          ? new Set<string>()
          : new Set(tests.map((t) => t.name)),
    }));
  };

  const toggleTest = (catName: string, testName: string) => {
    setSelection((prev) => {
      const set = new Set(prev[catName]);
      if (set.has(testName)) set.delete(testName);
      else set.add(testName);
      return { ...prev, [catName]: set };
    });
  };

  const stats = useMemo(() => {
    let tests = 0;
    let categories = 0;
    const names: string[] = [];
    panelCategories.forEach((cat) => {
      const set = selection[cat.name];
      if (set.size > 0) categories += 1;
      cat.tests.forEach((t) => {
        if (set.has(t.name)) {
          tests += 1;
          names.push(t.name);
        }
      });
    });
    return { tests, categories, names, price: ydPanelPriceUS(names) };
  }, [selection]);

  const animatedPrice = useCountUp(stats.price);
  const animatedTests = useCountUp(stats.tests);

  const fratOn = selection["Folate Transport and Brain Development"]?.has(
    "FRAT IgG"
  );
  const isFull =
    stats.tests === TOTAL_TESTS && stats.categories === panelCategories.length;
  const belowMinimum =
    stats.categories > 0 && stats.categories < MIN_CATEGORIES;
  const isEmpty = stats.tests === 0;
  /* USA (11 Nov 2026): Book Now puts the panel (or the custom choice) in the main cart, like India */
  const addAndGo = useAddAndGo();
  const bookUs = () => { if (!isEmpty) addAndGo("panel", false, isFull ? null : stats.names); };

  return (
    <div className="yd-configurator grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
      {/* ---------------- composer ---------------- */}
      <div>
        {/* toolbar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-paper/70 px-5 py-3.5 backdrop-blur-sm">
          <p className="t-secondary">
            <span className="t-label font-semibold tabular-nums">
              {stats.categories}
            </span>{" "}
            of {panelCategories.length} categories ·{" "}
            <span className="t-label font-semibold tabular-nums">
              {stats.tests}
            </span>{" "}
            of {TOTAL_TESTS} tests
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSelection(allSelected())}
              disabled={isFull}
              className="rounded-full px-3.5 py-1.5 t-eyebrow text-ink-3 transition-colors duration-300 hover:bg-cream-deep hover:text-ink disabled:pointer-events-none disabled:opacity-35"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => setSelection(noneSelected())}
              disabled={isEmpty}
              className="rounded-full px-3.5 py-1.5 t-eyebrow text-ink-3 transition-colors duration-300 hover:bg-cream-deep hover:text-ink disabled:pointer-events-none disabled:opacity-35"
            >
              Clear
            </button>
          </div>
        </div>

        {/* category cards */}
        {india ? (
          <div className="yd-selection-list">
            {panelCategories.map((cat, i) => {
              const selected = selection[cat.name];
              const on = selected.size > 0;
              return (
                <div className="yd-selection-category" key={cat.name}>
                  <IndiaDisclosure title={cat.name} number={String(i+1).padStart(2,"0")} meta={`${selected.size}/${cat.count}`} defaultOpen={i===0}>
                    <p className="yd-selection-description">{cat.description}</p>
                    <ul className="yd-selection-tests">
                      {cat.tests.map(test => {
                        const picked = selected.has(test.name);
                        return <li key={test.name}><button type="button" aria-pressed={picked} onClick={() => toggleTest(cat.name,test.name)}><span className="yd-selection-check"><MaterialIcon name="check" className="h-4 w-4" /></span><span>{test.name}</span>{NEEDS_AUTH.has(test.name) && <span className="yd-rx" title="Needs physician authorization">Rx</span>}</button>{!picked && <ReportUpload test={test.name} file={reports[test.name]} onChange={(file) => setReports((prev) => { const next = { ...prev }; if (file) next[test.name] = file; else delete next[test.name]; return next; })} />}</li>;
                      })}
                    </ul>
                  </IndiaDisclosure>
                  <button type="button" role="switch" aria-checked={on} aria-label={`${on ? "Remove" : "Include"} ${cat.name}`} onClick={() => toggleCategory(cat.name,cat.tests)} className="yd-category-check"><MaterialIcon name="check" className="h-4 w-4" /></button>
                </div>
              );
            })}
          </div>
        ) : (
        <div className="flex flex-col gap-3.5">
          {panelCategories.map((cat, i) => {
            const set = selection[cat.name];
            const on = set.size > 0;

            return (
              <article
                key={cat.name}
                data-on={on}
                className={`overflow-hidden rounded-[1.5rem] border transition-all duration-500 sm:rounded-[1.75rem] ${
                  on
                    ? "border-ink/12 bg-paper shadow-[0_20px_50px_-40px_rgba(43,33,24,0.5)]"
                    : "border-line bg-paper/50"
                }`}
              >
                <div className="flex items-start gap-4 p-5 sm:p-6">
                  <span
                    className={`mt-0.5 text-[13px] font-semibold transition-colors duration-500 ${
                      on ? "text-accentink" : "text-ink-3"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <h3
                        className={`t-title transition-colors duration-500 ${
                          on ? "text-ink" : "text-ink-3"
                        }`}
                      >
                        {cat.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold tabular-nums transition-colors duration-500 ${
                          on
                            ? "bg-cream-deep text-ink-soft"
                            : "bg-cream-deep/50 text-ink-3"
                        }`}
                      >
                        {set.size}/{cat.count}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 t-secondary transition-colors duration-500 ${
                        on ? "text-ink-2" : "text-ink-3"
                      }`}
                    >
                      {cat.description}
                    </p>
                  </div>

                  {/* category switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={`${on ? "Remove" : "Include"} ${cat.name}`}
                    onClick={() => toggleCategory(cat.name, cat.tests)}
                    className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                      on ? "bg-ink" : "bg-ink/15"
                    }`}
                  >
                    <span
                      // left-0 anchors the knob: without it the browser uses the
                      // static position, which the button's centred text-align
                      // pushes to the middle of the track.
                      className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-paper shadow transition-transform duration-300 motion-reduce:transition-none ${
                        on ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* test chips */}
                <div className="flex flex-wrap gap-2 border-t border-line/70 px-5 py-4 sm:px-6">
                  {cat.tests.map((t) => {
                    const picked = set.has(t.name);
                    return (
                      <button
                        type="button"
                        key={t.name}
                        aria-pressed={picked}
                        onClick={() => toggleTest(cat.name, t.name)}
                        className={`group inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-left text-[14px] font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                          picked
                            ? "border-ink/12 bg-cream-deep/70 text-ink"
                            : "border-line bg-cream/30 text-ink-3 hover:border-ink/25 hover:text-ink"
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`grid h-4 w-4 shrink-0 place-items-center rounded-full transition-all duration-300 ${
                            picked
                              ? "bg-ink text-paper"
                              : "border border-ink/25 text-transparent"
                          }`}
                        >
                          <svg width="9" height="9" viewBox="0 0 14 14" fill="none">
                            <path
                              d="M2.5 7.5l3 3 6-7"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        {t.name}
                        {NEEDS_AUTH.has(t.name) && (
                          <span
                            title="Needs physician authorization"
                            className={`rounded-full px-1.5 py-0.5 text-[12px] font-bold uppercase tracking-[0.08em] transition-colors duration-300 ${
                              picked
                                ? "bg-orange/12 text-accentink"
                                : "bg-ink/5 text-ink-3"
                            }`}
                          >
                            Rx
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
        )}
      </div>

      {/* ---------------- live spec card ---------------- */}
      <aside className="lg:sticky lg:top-24">
        <div className="yd-panel-summary overflow-hidden rounded-[1.75rem] bg-ink text-cream shadow-lift">
          <div className="p-7">
            <p className="t-eyebrow text-cream/80">
              {india ? (isFull ? panelBuildIndia.full.label : panelBuildIndia.custom.label) : isFull ? "Autism Decoder Panel" : "Autism Decoder Panel, Custom"}
            </p>
            {india && (
              <p className="mt-2 t-secondary text-cream/85">
                {stats.tests} of {TOTAL_TESTS} tests across {stats.categories} {stats.categories === 1 ? "category" : "categories"}
              </p>
            )}

            <div aria-live="polite" className="mt-3">
              <span className={`t-price text-cream ${india && !isFull ? "text-[1.5rem] leading-snug" : "text-[2.75rem]"}`}>
                {india ? (isFull ? panelBuildIndia.full.price : panelBuildIndia.custom.price) : `$${animatedPrice.toLocaleString()}`}
              </span>
              {!india && isFull && <s className="ml-3 align-middle t-secondary text-cream/60"><span className="sr-only">Was </span>${YD_PANEL_WAS_US.toLocaleString()}</s>}
              <span className="sr-only">
                {stats.tests} tests across {stats.categories} categories
              </span>
            </div>
            <p className="mt-2 t-caption text-cream/80">
              {india ? (isFull ? panelBuildIndia.full.note : panelBuildIndia.custom.note) : isFull ? "The full panel, with 12 months of My Health included. Paid once at checkout." : "Each test you keep adds its share of the full panel's price. 12 months of My Health comes with the full panel only."}
            </p>

            {/* progress rail */}
            <div className="mt-6">
              <div className="flex items-baseline justify-between t-caption text-cream/80">
                <span>Tests included</span>
                <span className="text-[14px] font-semibold text-cream tabular-nums">
                  {india ? stats.tests : animatedTests}
                  <span className="text-cream/70"> / {TOTAL_TESTS}</span>
                </span>
              </div>
              <div className="yd-tests-progress mt-2 h-1 overflow-hidden rounded-full bg-cream/12" role="progressbar" aria-label="Tests included" aria-valuemin={0} aria-valuemax={TOTAL_TESTS} aria-valuenow={stats.tests}>
                <div
                  className="h-full rounded-full bg-orange transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{ width: `${(stats.tests / TOTAL_TESTS) * 100}%` }}
                />
              </div>
            </div>

            {/* live composition — mirrors the graphic in the hero */}
            <div
              aria-hidden
              className={`mt-6 flex flex-col gap-1.5 border-t border-cream/12 pt-6 ${india ? "hidden" : ""}`}
            >
              {panelCategories.map((cat) => (
                <span key={cat.name} className="flex gap-1.5">
                  {cat.tests.map((t) => (
                    <span
                      key={t.name}
                      className={`h-2.5 flex-1 rounded-[0.2rem] transition-all duration-500 ${
                        selection[cat.name].has(t.name)
                          ? "bg-orange"
                          : "bg-cream/12"
                      }`}
                    />
                  ))}
                  {Array.from({ length: 5 - cat.count }).map((_, j) => (
                    <span key={`e${j}`} className="h-2.5 flex-1" />
                  ))}
                </span>
              ))}
            </div>

            {belowMinimum && (
              <p className="mt-6 rounded-2xl border border-orange/40 bg-orange/15 p-4 t-secondary text-peach">
                {india ? panelBuildIndia.softNote : <>Most families get the clearest picture with at least{" "}
                {MIN_CATEGORIES} categories included.</>}
              </p>
            )}

            {fratOn && (
              <p className="mt-6 rounded-2xl border border-cream/15 bg-cream/5 p-4 t-caption font-normal text-cream/85">
                <span className="font-semibold text-peach">Rx</span>{" "}
                {india ? panelBuildIndia.fratNote : "FRAT needs physician authorization — a quick clinical intake or screening call comes first. It never blocks your booking."}
              </p>
            )}

            {/* India (user, 2026-10-14): the full panel goes into the main cart; a custom panel is priced by
                the team, so it opens its request form (item 20, 2026-10-19) */}
            {india && !isEmpty ? (
              isFull ? (
                <BookLink item="panel" className="ybtn ybtn-primary mt-7 w-full">
                  {panelBuildIndia.full.cta}
                </BookLink>
              ) : (
                <button type="button" onClick={() => setRequestOpen(true)} className="ybtn ybtn-primary mt-7 w-full">
                  {panelBuildIndia.custom.cta}
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={bookUs}
                disabled={isEmpty}
                className={`ybtn mt-7 w-full ${
                  isEmpty
                    ? "pointer-events-none border border-cream/25 text-cream/60"
                    : "ybtn-primary"
                }`}
              >
                {isEmpty ? "Select a category to book" : "Book Now"}
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-px border-t border-cream/12 bg-cream/10 text-center">
            {(india ? ["NABL / CAP", "Doctor reviewed", "Private"] : ["CLIA", "HIPAA", "MD-Reviewed"]).map((badge) => (
              <span
                key={badge}
                className="bg-ink px-2 py-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-cream/80"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
        {india && !isFull && !isEmpty && <p className="mt-4 px-2 t-secondary">{panelBuildIndia.underCard}</p>}
      </aside>
      {india && (
        <CustomPanelRequest
          open={requestOpen}
          onClose={closeRequest}
          selected={panelCategories
            .map((cat) => ({ category: cat.name, tests: cat.tests.map((t) => t.name).filter((n) => selection[cat.name].has(n)) }))
            .filter((g) => g.tests.length > 0)}
          counts={{ tests: stats.tests, total: TOTAL_TESTS, categories: stats.categories }}
          reports={Object.entries(reports).map(([test, file]) => ({ test, file }))}
        />
      )}
    </div>
  );
}

/* India: under a switched-off test, the brief's upload line and a file picker (PDF or photo). The
   file name is carried into the request form; the dev team wires the upload itself. */
function ReportUpload({ test, file, onChange }: { test: string; file?: string; onChange: (file: string | null) => void }) {
  return (
    <div className="yd-upload">
      <p>{panelBuildIndia.upload}</p>
      {file ? (
        <span className="yd-upload-file">
          <MaterialIcon name="description" className="h-4 w-4 shrink-0" />
          <span className="min-w-0 truncate">{file}</span>
          <button type="button" onClick={() => onChange(null)} aria-label={`Remove the report for ${test}`}>
            Remove
          </button>
        </span>
      ) : (
        <label className="yd-upload-pick">
          <input type="file" accept="application/pdf,image/*" className="sr-only" onChange={(e) => onChange(e.target.files?.[0]?.name ?? null)} />
          <MaterialIcon name="add" className="h-4 w-4" />
          Upload report
        </label>
      )}
    </div>
  );
}
