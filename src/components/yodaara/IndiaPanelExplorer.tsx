"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MaterialIcon from "./MaterialIcon";

type Category = { name: string; description: string; count: number; tests: { name: string; detail: string }[] };

export default function IndiaPanelExplorer({ categories }: { categories: Category[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const followHash = () => {
      const match = window.location.hash.match(/^#cat-(\d+)$/);
      if (!match) return;
      const index = Number(match[1]);
      if (index >= categories.length) return;
      setActive(index);
      requestAnimationFrame(() => document.getElementById(`cat-${index}`)?.scrollIntoView({ block: "start" }));
    };
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [categories.length]);

  useEffect(() => { ScrollTrigger.refresh(); }, [active]);

  return (
    <div className="yd-test-explorer">
      {categories.map((cat, index) => {
        const open = active === index;
        return (
          <div className="yd-explorer-item" key={cat.name}>
            <h3 className="yd-explorer-heading" style={{ gridRow: index + 1 }}>
              <button id={`cat-${index}`} type="button" className="yd-explorer-trigger" aria-expanded={open} aria-controls={`cat-detail-${index}`} onClick={() => setActive(open ? -1 : index)}>
                <span className="yd-number">{String(index + 1).padStart(2, "0")}</span>
                <span>{cat.name}<small>{cat.count} {cat.count === 1 ? "test" : "tests"}</small></span>
                <MaterialIcon name="expand_more" className="h-5 w-5" />
              </button>
            </h3>
            <div id={`cat-detail-${index}`} role="region" aria-labelledby={`cat-${index}`} className="yd-explorer-detail" hidden={!open}>
              <p className="yd-explorer-description">{cat.description}</p>
              <ul>
                {cat.tests.map(test => (
                  <li key={test.name}>
                    <h4>{test.name}</h4>
                    <p>{test.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}
