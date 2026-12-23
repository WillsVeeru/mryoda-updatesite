"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useRegion } from "@/context/region.context";
import { Wrap } from "./Shared";
import styles from "./HomeCareEntry.module.css";

type SearchKind = "doctors" | "medicines";

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>;
}

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
}

function DoctorIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3v7a6 6 0 0 0 12 0V3M4 3h4m8 0h4M12 16v1a4 4 0 0 0 8 0v-2" /><circle cx="20" cy="13" r="2" /></svg>;
}

function MedicineIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4.6 19.4a5.5 5.5 0 0 1 0-7.8l7-7a5.5 5.5 0 0 1 7.8 7.8l-7 7a5.5 5.5 0 0 1-7.8 0Z" /><path d="m8 8 8 8" /></svg>;
}

export function HomeCareSearch() {
  const { country } = useRegion();
  const router = useRouter();
  const [kind, setKind] = useState<SearchKind>("doctors");
  const [query, setQuery] = useState("");
  if (country !== "India") return null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const destination = kind === "doctors" ? "/find-doctors/" : "/epharmacy/";
    const term = query.trim();
    router.push(term ? `${destination}?q=${encodeURIComponent(term)}` : destination);
  }

  return <section aria-labelledby="home-care-search-title" className={styles.section}>
    <Wrap>
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Care when you need it</p>
          <h2 id="home-care-search-title" className={styles.heading}>What can we help you find?</h2>
          <p className={styles.description}>Search for the right doctor or find the medicines you need.</p>
        </div>
        <form onSubmit={submit} role="search" aria-label="Find doctors or medicines" className={styles.card}>
          <div className={styles.cardTop}>
            <div className={styles.tabs} role="group" aria-label="Search category">
              {(["doctors", "medicines"] as const).map(option => <button key={option} type="button" aria-pressed={kind === option} onClick={() => setKind(option)} className={`${styles.tab} ${kind === option ? styles.tabActive : ""}`}><span className={styles.tabIcon}>{option === "doctors" ? <DoctorIcon /> : <MedicineIcon />}</span>{option === "doctors" ? "Consult a doctor" : "Medicines"}</button>)}
            </div>
          </div>
          <div className={styles.searchRow}>
            <label className={styles.inputWrap}>
              <span className={styles.searchIcon}><SearchIcon /></span>
              <span className="sr-only">{kind === "doctors" ? "Search symptoms, conditions or doctors" : "Search medicines"}</span>
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={kind === "doctors" ? "Symptom, condition or doctor" : "Medicine name or ingredient"} className={styles.input} />
            </label>
            <button type="submit" className={styles.searchButton}>Search <span className={styles.arrow}><ArrowIcon /></span></button>
          </div>
        </form>
      </div>
    </Wrap>
  </section>;
}

export function HomeCareSection() {
  const { country } = useRegion();
  if (country !== "India") return null;
  return <section id="home-care" aria-labelledby="home-care-title" className="bg-white py-14 sm:py-20">
    <Wrap>
      <div className="mb-7 flex flex-col justify-between gap-3 sm:mb-9 sm:flex-row sm:items-end">
        <div><p className="mb-2 text-[13px] font-semibold uppercase leading-[1.2] tracking-[.16em] text-[#2b8947]">More ways to care</p><h2 id="home-care-title" className="text-[clamp(28px,3.2vw,44px)] font-semibold leading-tight tracking-[-.04em] text-[#173d2c]">Care that fits your day.</h2></div>
        <p className="max-w-[36ch] text-sm leading-6 text-[#617368]">Get help from a doctor and find the medicines you need, all in one place.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <a href="/find-doctors/" className="group flex min-h-[210px] flex-col justify-between rounded-[26px] border border-[#d7e7dc] bg-[#f1f8f2] p-6 transition-all hover:border-[#8fc99e] hover:shadow-[0_16px_35px_#173d2c12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2baa52] sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#248f45] shadow-sm"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v16M4 12h16" /><rect x="2" y="2" width="20" height="20" rx="6" /></svg></span>
          <span className="flex items-end justify-between gap-4"><span><strong className="block text-2xl font-semibold tracking-[-.03em] text-[#173d2c]">Consult a doctor</strong><span className="mt-1 block text-sm leading-6 text-[#617368]">Find the right specialist and book a consultation.</span></span><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dcefe1] text-[#1e7740] transition-transform group-hover:translate-x-1"><span className="h-4 w-4"><ArrowIcon /></span></span></span>
        </a>
        <a href="/epharmacy/" className="group flex min-h-[210px] flex-col justify-between rounded-[26px] border border-[#eadfcb] bg-[#fbf7ef] p-6 transition-all hover:border-[#d8bd8a] hover:shadow-[0_16px_35px_#173d2c12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2baa52] sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#8d6e3a] shadow-sm"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4.6 19.4a5.5 5.5 0 0 1 0-7.8l7-7a5.5 5.5 0 0 1 7.8 7.8l-7 7a5.5 5.5 0 0 1-7.8 0Z" /><path d="m8 8 8 8" /></svg></span>
          <span className="flex items-end justify-between gap-4"><span><strong className="block text-2xl font-semibold tracking-[-.03em] text-[#173d2c]">Medicines</strong><span className="mt-1 block text-sm leading-6 text-[#617368]">Browse medicines and manage prescriptions.</span></span><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#efe4d0] text-[#7b6337] transition-transform group-hover:translate-x-1"><span className="h-4 w-4"><ArrowIcon /></span></span></span>
        </a>
      </div>
    </Wrap>
  </section>;
}
