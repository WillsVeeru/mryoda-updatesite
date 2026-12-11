"use client";

import { useRef, useState } from "react";
import type { UsaPanelCategory } from "@/lib/usa-membership-panel";
import { Chevron } from "../ui";
import styles from "./WhatWeTest.module.css";

const TABS = [
  ["Overview", "whatItMeasures"],
  ["Why test it", "whyYouMightNeedIt"],
  ["Results", "resultMeaningAndLimits"],
] as const;

export function BiomarkerRow({ test, group }: { test: UsaPanelCategory["tests"][number]; group: string }) {
  return (
    <details name={group} data-biomarker={test.sourceNumber} className={styles.test}>
      <summary>
        <span>{test.name}</span>
        <Chevron className={styles.chevron} />
      </summary>
      <BiomarkerDetail test={test} className={styles.testBody} />
    </details>
  );
}

/* the test's explanation (type, three tabs, small print); used inside a row and in the What we test sheet */
export function BiomarkerDetail({ test, className = "" }: { test: UsaPanelCategory["tests"][number]; className?: string }) {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const id = `biomarker-${test.sourceNumber}`;
  const conditions = "possibleConditions" in test ? test.possibleConditions as string[] | undefined : undefined;
  return (
      <div className={className}>
      <p className={styles.testType}>{test.measurementType === "Calculated" ? "Calculated from other results" : test.measurementType === "Measured" ? "Measured directly from your sample" : "Part of a lab profile"}</p>
      <div ref={tabs} role="tablist" aria-label={`${test.name} explanation`} className={styles.tabs}>
        {TABS.map(([label], i) => (
          <button key={label} type="button" role="tab" id={`${id}-tab-${i}`} aria-selected={selected === i} aria-controls={`${id}-panel-${i}`} tabIndex={selected === i ? 0 : -1}
            onClick={() => setSelected(i)}
            onKeyDown={(event) => {
              const next = event.key === "ArrowRight" ? (i + 1) % TABS.length : event.key === "ArrowLeft" ? (i + TABS.length - 1) % TABS.length : event.key === "Home" ? 0 : event.key === "End" ? TABS.length - 1 : null;
              if (next === null) return;
              event.preventDefault();
              setSelected(next);
              tabs.current?.querySelectorAll<HTMLButtonElement>("button")[next].focus();
            }}
          >{label}</button>
        ))}
      </div>
      {TABS.map(([, key], i) => (
        <div key={key} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={selected !== i} tabIndex={0} className={styles.explanation}>
          <p>{test[key]}</p>
          {i === 1 && conditions?.length ? <p className={styles.conditions}><span>Related conditions</span>{conditions.join(" · ")}</p> : null}
        </div>
      ))}
      {selected !== 2 && <p className={styles.resultNote}>A result is one part of the picture. Review it with your clinician.</p>}
    </div>
  );
}
