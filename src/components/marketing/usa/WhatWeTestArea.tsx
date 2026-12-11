"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import MaterialIcon from "../../yodaara/MaterialIcon";
import { Wrap } from "../Shared";
import { BiomarkerDetail } from "./BiomarkerRow";
import { BottomSheet } from "./BottomSheet";
import { CATEGORIES, CATEGORY_LOOK, JoinFloat, POPPINS, PlanSection, WWT_FAQS, bannerOf, summaryOf, typeOf, type Hit } from "./WhatWeTestPage";
import { HomeFaq } from "../HomeFaq";
import styles from "./WhatWeTest.module.css";
import s from "./WhatWeTestArea.module.css";

/* ============================================================
   One health area on its own page, /what-we-test/<slug>/ (user, 11 Nov 2026). Split layout (Charan, 13 Nov 2026:
   "more premium, more breathable, more clean"; concept B of three): the area's photo, name and intro held still
   on the left, the tests on the right as a quiet list on hairlines, grouped Measured / Calculated when the area
   has more than one kind and more than four tests. A row opens the test's explanation in a sheet;
   ?biomarker=<n> opens that test's sheet (links from the site search).
   ============================================================ */
const GROUPS = [["Measured", "Measured"], ["Calculated", "Calculated"], ["Profile result", "Profile results"]] as const;

export function WhatWeTestArea({ slug }: { slug: string }) {
  const index = CATEGORIES.findIndex((c) => c.slug === slug);
  const area = CATEGORIES[index];
  // client-only page (the gate loads it with ssr: false), so the URL can be read on the first render
  const [sheetTest, setSheetTest] = useState<Hit | null>(() => {
    const number = new URLSearchParams(window.location.search).get("biomarker");
    return (number && (area?.tests as Hit[] | undefined)?.find((t) => String(t.sourceNumber) === number)) || null;
  });
  const close = useCallback(() => setSheetTest(null), []);

  if (!area) return null; // unknown slugs never build (dynamicParams = false)
  const look = CATEGORY_LOOK[area.name];
  const prev = index > 0 ? CATEGORIES[index - 1] : null;
  const next = index < CATEGORIES.length - 1 ? CATEGORIES[index + 1] : null;
  const tests = area.tests as Hit[];
  const groups = GROUPS.map(([type, label]) => ({ label, list: tests.filter((t) => typeOf(t) === type) })).filter((g) => g.list.length);
  // headings only help when there is something to tell apart (Prostate's 3 tests or a one-kind area read as one list)
  const grouped = groups.length > 1 && tests.length > 4;

  return (
    <div className={POPPINS} data-wwt-page>
      <section className={s.page} aria-labelledby="wwt-area-h">
        <Wrap>
          <div className={s.top}>
            <Link href="/what-we-test/#biomarkers" className={s.back}>
              <MaterialIcon name="arrow_back" className="h-5 w-5" /> All health areas
            </Link>
            <nav aria-label="Previous and next health area" className={s.arrows}>
              {prev ? <Link href={`/what-we-test/${prev.slug}/`} aria-label={`Previous: ${prev.name}`} title={prev.name}><MaterialIcon name="arrow_back" className="h-5 w-5" /></Link> : <span aria-hidden><MaterialIcon name="arrow_back" className="h-5 w-5" /></span>}
              {next ? <Link href={`/what-we-test/${next.slug}/`} aria-label={`Next: ${next.name}`} title={next.name}><MaterialIcon name="arrow_forward" className="h-5 w-5" /></Link> : <span aria-hidden><MaterialIcon name="arrow_forward" className="h-5 w-5" /></span>}
            </nav>
          </div>
          <div className={s.split}>
            <aside className={s.side}>
              <div id="wwt-area-banner" className={s.photo}>
                <img src={bannerOf(area.name)} alt="" width="1344" height="768" fetchPriority="high" decoding="async" />
              </div>
              <h1 id="wwt-area-h" className={s.title}>{area.name}</h1>
              {look && <p className={s.intro}>{look.intro}</p>}
              <p className={s.count}>{area.sourceCount} {area.sourceCount === 1 ? "biomarker" : "biomarkers"} · tested at both visits</p>
            </aside>
            <div className={s.main}>
              {grouped
                ? groups.map((g) => (
                    <div key={g.label} className={s.group}>
                      <h2>{g.label}<span>{g.list.length}</span></h2>
                      <TestRows tests={g.list} onOpen={setSheetTest} />
                    </div>
                  ))
                : <TestRows tests={tests} onOpen={setSheetTest} />}
            </div>
          </div>
          <nav aria-label="Other health areas" className={s.pager}>
            {prev ? <Link href={`/what-we-test/${prev.slug}/`}><span>Previous</span>{prev.name}</Link> : <span />}
            {next && <Link href={`/what-we-test/${next.slug}/`} className={s.pagerNext}><span>Next</span>{next.name}</Link>}
          </nav>
        </Wrap>
      </section>
      {/* the same close as the main page, so every page ends the site's way: the plan, then the FAQs */}
      <PlanSection />
      <HomeFaq items={WWT_FAQS} moreHref="/faqs" compact />
      <BottomSheet open={!!sheetTest} onClose={close} title={sheetTest?.name ?? "Test"} wide>
        {sheetTest && <BiomarkerDetail key={sheetTest.sourceNumber} test={sheetTest} className={styles.sheetDetail} />}
      </BottomSheet>
      <JoinFloat anchorId="wwt-area-banner" />
    </div>
  );
}

function TestRows({ tests, onOpen }: { tests: Hit[]; onOpen: (t: Hit) => void }) {
  return (
    <ul className={s.rows}>
      {tests.map((t) => (
        <li key={t.sourceNumber}>
          <button type="button" className={s.row} onClick={() => onOpen(t)} data-biomarker={t.sourceNumber}>
            <span className={s.rowText}>
              <span className={s.rowName}>{t.name}</span>
              <span className={s.rowSummary}>{summaryOf(t)}</span>
            </span>
            <span className={s.rowArrow} aria-hidden><MaterialIcon name="arrow_forward" className="h-5 w-5" /></span>
          </button>
        </li>
      ))}
    </ul>
  );
}
