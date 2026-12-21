"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import s from "./landing.module.css";
import { ExploreBanner } from "@/components/marketing/ExploreBanner";
import careSearch, { type CareSearchResult } from "../../../../public/care-flows/care-search";
import careSearchIndex from "../../../../public/care-flows/care-search-index.json";
import { CareEmergencyNotice, useCareEmergency } from "@/components/marketing/CareEmergencyNotice";

const featured = [
  ["General Physician", "Everyday health", "A good place to start.", "cross"],
  ["Cardiology", "Heart health", "Care for your strongest muscle.", "heart"],
  ["Dermatology", "Skin & hair", "Feel more like yourself.", "sun"],
  ["Paediatrics", "Little ones", "Care for every growing stage.", "smile"],
  ["Gynaecology", "Women’s health", "Support through life’s changes.", "flower"],
  ["Orthopaedics", "Bones & joints", "Move through life more freely.", "move"],
  ["Neurology", "Brain & nerves", "Make sense of how you feel.", "brain"],
  ["Psychiatry", "Mental wellbeing", "Space to talk. Support to grow.", "leaf"],
];
const concerns = [
  { label: "Fever & cold", query: "fever", icon: "cross", description: "Start with common symptoms." },
  { label: "Headache", query: "headache", icon: "brain", description: "Talk through what you feel." },
  { label: "Joint pain", query: "joint pain", icon: "move", description: "Find a place to begin." },
  { label: "Skin concerns", query: "skin concerns", icon: "sun", description: "Bring your questions to care." },
  { label: "Diabetes", query: "diabetes", icon: "flask", description: "Review ongoing concerns." },
  { label: "Digestive concerns", query: "digestive concerns", icon: "leaf", description: "Describe what has changed." },
];
const resultKindLabels: Record<string, string> = { doctor: "Doctor", specialty: "Specialty", test: "Test", medicine: "Medicine", concern: "Symptom or concern" };
function Icon({ name, className = "" }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z" />,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
    smile: <><circle cx="12" cy="12" r="9" /><path d="M8 14s1 3 4 3 4-3 4-3M8 9h.01M16 9h.01" /></>,
    flower: <><path d="M12 12c-8-9 8-12 0 0Zm0 0c9-8 12 8 0 0Zm0 0c8 9-8 12 0 0Zm0 0c-9 8-12-8 0 0Z" /><circle cx="12" cy="12" r="2" /></>,
    move: <><circle cx="15" cy="4" r="2" /><path d="m9 8 4-1 3 5 5 1M3 11l6-3 2 6-4 7m4-7 5 2 1 5" /></>,
    brain: <><path d="M12 20V4c-4-4-7 1-6 3-5 1-4 7-1 8-1 4 4 7 7 5Zm0 0c3 2 8-1 7-5 3-1 4-7-1-8 1-2-2-7-6-3" /><path d="M6 7l2 2m-3 6 3-2m10-6-2 2m3 6-3-2" /></>,
    leaf: <><path d="M20 3S5 2 4 12c-1 10 14 12 16-9Z" /><path d="M3 22 15 10" /></>,
    video: <><rect x="2" y="5" width="14" height="14" rx="3" /><path d="m16 10 6-4v12l-6-4" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    flask: <><path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M8 14h8" /><path d="M10 17h.01M14 18h.01" /></>,
    capsule: <><path d="m9 5-4 4a6 6 0 0 0 8.5 8.5l4-4A6 6 0 0 0 9 5Z" /><path d="m8 8 8 8" /></>,
  };
  return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.cross}</svg>;
}
function listing(specialty: string, city = "Hyderabad", consultation = "") {
  return `/find-doctors/flow/?step=${encodeURIComponent(`doctor-listing.html?specialty=${encodeURIComponent(specialty)}&city=${encodeURIComponent(city)}&screen=1${consultation ? `&consultation=${encodeURIComponent(consultation)}` : ""}`)}`;
}

function SearchSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const id = useId();
  useEffect(() => {
    const close = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node) && ref.current) ref.current.open = false; };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  function keyDown(event: KeyboardEvent<HTMLDetailsElement>) {
    const root = ref.current;
    if (!root) return;
    if (event.key === "Escape") { event.preventDefault(); root.open = false; root.querySelector("summary")?.focus(); return; }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    root.open = true;
    const buttons = [...root.querySelectorAll<HTMLButtonElement>("[role=option]")];
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const selected = options.indexOf(value);
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : current < 0 ? selected : (current + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next]?.focus();
  }
  return <div className={s.selectControl}>
    <select className={s.nativeSelect} value={value} onChange={event => onChange(event.target.value)} aria-label={label} tabIndex={-1} aria-hidden="true">{options.map(option => <option key={option}>{option}</option>)}</select>
    <details ref={ref} className={s.selectMenu} onKeyDown={keyDown}>
      <summary aria-label={`${label}: ${value}`} aria-haspopup="listbox" aria-controls={id}><span>{value}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
      <div id={id} className={s.selectOptions} role="listbox" aria-label={label}>{options.map(option => <button key={option} type="button" role="option" aria-selected={option === value} tabIndex={option === value ? 0 : -1} onClick={() => { onChange(option); if (ref.current) { ref.current.open = false; ref.current.querySelector("summary")?.focus(); } }}><span>{option}</span>{option === value && <Icon name="check" />}</button>)}</div>
    </details>
  </div>;
}

export function FindDoctorsHero({ onCityChange, initialQuery = "", initialCity = "Hyderabad" }: { onCityChange?: (city: string) => void; initialQuery?: string; initialCity?: string }) {
  const [city, setCity] = useState(initialCity);
  const [symptoms, setSymptoms] = useState(initialQuery);
  const [result, setResult] = useState<CareSearchResult | null>(() => initialQuery ? careSearch.searchCare(initialQuery, careSearchIndex) : null);
  const emergency = useCareEmergency();
  useEffect(() => {
    const query = symptoms.trim();
    if (!query) {
      setResult(null);
      careSearch.setEmergencyActive(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = careSearch.searchCare(query, careSearchIndex);
      careSearch.setEmergencyActive(next.kind === "emergency");
      setResult(next);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [symptoms]);
  function search(event: FormEvent) {
    event.preventDefault();
    const next = careSearch.searchCare(symptoms, careSearchIndex);
    if (next.kind !== "empty") careSearch.setEmergencyActive(next.kind === "emergency");
    setResult(next);
  }
  return (
    <><ExploreBanner headline="Doctor on Call." accent="Care that fits your day." backgroundImage="/care-flows/assets/find-doctors-woman-hero-v1.webp" careCards={emergency ? [] : featured.map(([specialty, , description]) => ({ title: specialty, description, href: listing(specialty, city) }))}>
      <form id="doctor-search" className={s.searchForm} onSubmit={search}>
        <div className={s.searchField}><Icon name="search" /><div className="min-w-0 flex-1"><input type="search" value={symptoms} onChange={event => { setSymptoms(event.target.value); setResult(null); }} aria-label="Search symptoms, conditions, doctors, tests or medicines" placeholder="Symptom, condition, doctor, test or medicine" /></div></div>
        <div className={s.searchField}><Icon name="pin" /><div><SearchSelect label="City" value={city} options={["Hyderabad", "Bengaluru", "Chennai", "Mumbai", "Delhi"]} onChange={value => { setCity(value); onCityChange?.(value); }} /></div></div>
        <button className={s.primary} type="submit">Find care</button>
      </form>
      {result && !emergency && <div role="status" aria-label="Care search results" className={s.resultPanel}>
        <div className={s.resultHeading}><div><span className={s.resultEyebrow}>YOUR NEXT STEP</span><p>{result.message}</p></div>{result.matches.length > 0 && <span className={s.resultCount}>{result.matches.length} {result.matches.length === 1 ? "match" : "matches"}</span>}</div>
        {result.kind === "emergency" ? <a href="tel:108" className="font-semibold underline">Call 108</a> : <div className={s.resultGrid}>
          {result.matches.map((entry, index) => <a key={`${entry.kind}-${index}`} href={entry.doctorId ? `/find-doctors/flow/?step=${encodeURIComponent(`doctor-profile.html?id=${entry.doctorId}&screen=1`)}` : listing(entry.specialty || "General Physician", city)} className={s.resultCard}>
            <span className={s.resultIcon}><Icon name={entry.kind === "test" ? "flask" : entry.kind === "medicine" ? "capsule" : entry.kind === "doctor" ? "video" : "cross"} /></span>
            <span className={s.resultCopy}><span className={s.resultKind}>{resultKindLabels[entry.kind] || "Care"}</span><span className={s.resultTitle}>{entry.kind === "concern" ? entry.label.charAt(0).toUpperCase() + entry.label.slice(1) : entry.label}</span><span className={s.resultDescription}>{entry.kind === "doctor" || entry.kind === "specialty" ? entry.specialty : "Discuss with a General Physician"}</span></span>
            <span className={s.resultArrow}><Icon name="arrow" /></span>
          </a>)}
          {result.kind === "fallback" && <a href={listing("General Physician", city)} className={s.resultCard}><span className={s.resultIcon}><Icon name="cross" /></span><span className={s.resultCopy}><span className={s.resultTitle}>Find a General Physician</span><span className={s.resultDescription}>A good place to start your care.</span></span><span className={s.resultArrow}><Icon name="arrow" /></span></a>}
        </div>}
      </div>}
    </ExploreBanner><CareEmergencyNotice active={emergency} canSearch /></>
  );
}

export function FindDoctorsLanding() {
  const emergency = useCareEmergency();
  const pageRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const page = pageRef.current;
    if (!page || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    let observer: IntersectionObserver | undefined;
    const stop = () => {
      observer?.disconnect();
      animations.forEach(animation => animation.cancel());
      animations.clear();
    };
    const start = () => {
      stop();
      if (preference.matches) return;
      const selectors = [s.sectionHead, s.specialtyCard, s.dayCard, s.promisePhoto,
        s.steps, s.faq, s.closing].map(name => `.${name}`);
      selectors.push(`.${s.promiseCopy}>*`, `.${s.searchSection}`);
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          observer?.unobserve(entry.target);
          const element = entry.target as HTMLElement;
          if (element.contains(document.activeElement) || element.dataset.revealed) return;
          element.dataset.revealed = "true";
          const isCard = element.classList.contains(s.specialtyCard) || element.classList.contains(s.dayCard);
          const index = isCard && element.parentElement ? Array.from(element.parentElement.children).indexOf(element) : 0;
          const animation = element.animate(
            [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }],
            { duration: 600, delay: (index % 4) * 65, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" },
          );
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        });
      }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });
      page.querySelectorAll<HTMLElement>(selectors.join(",")).forEach(element => {
        if (!element.closest("[hidden]")) observer?.observe(element);
      });
    };
    start();
    preference.addEventListener("change", start);
    return () => { stop(); preference.removeEventListener("change", start); };
  }, []);
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const pill = header.querySelector(".site-header-pill");
    const sync = () => {
      pageRef.current?.style.setProperty("--fd-header-height", `${header.offsetHeight}px`);
      if (pill) pageRef.current?.style.setProperty("--fd-content-width", `${pill.getBoundingClientRect().width}px`);
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(header);
    if (pill) observer.observe(pill);
    return () => observer.disconnect();
  }, []);
  const [city, setCity] = useState("Hyderabad");
  const [concernChoice, setConcernChoice] = useState({ query: "", id: 0 });
  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get("q")?.trim();
    if (!query) return;
    careSearch.setEmergencyActive(careSearch.hasEmergencySymptoms(query));
    const timer = window.setTimeout(() => setConcernChoice(current => ({ query, id: current.id + 1 })), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const all = "/find-doctors/flow/?step=all-specialties.html";
  return <main ref={pageRef} className={s.page} data-canvas="white">
    <FindDoctorsHero key={concernChoice.id} onCityChange={setCity} initialQuery={concernChoice.query} initialCity={city} />
    <div hidden={emergency} inert={emergency}>

    <div className={s.wrap}>
      <section className={s.specialties} aria-labelledby="specialties-heading">
        <div className={s.sectionHead}><div><span className={s.kicker}>CARE, IN EVERY DIRECTION</span><h2 id="specialties-heading">A specialist for<br />your kind of care.</h2></div><div><p>Start with what’s on your mind.<br />We’ll help you find the expertise.</p><a className={s.textLink} href={all}>Explore all specialties <Icon name="arrow" /></a></div></div>
        <div className={s.specialtyGrid}>{featured.map(([type, label, copy, icon]) => <a href={listing(type, city)} key={type} className={s.specialtyCard}><span className={s.cardTop}><Icon name={icon} /></span><h3>{label}</h3><p>{copy}</p><span className={s.cardBottom}>{type}<Icon name="arrow" /></span></a>)}</div>
      </section>
    </div>

    <section className={s.feelingSection} aria-labelledby="feeling-heading"><div className={s.wrap}>
      <div className={s.sectionHead}><div><span className={s.kicker}>START WITH YOUR CONCERN</span><h2 id="feeling-heading">Start with how you feel.</h2></div><p>Choose what is on your mind.<br />We will help you find a place to begin.</p></div>
      <div className={s.feelingGrid}>{concerns.map(concern => <button type="button" key={concern.label} className={s.feelingCard} onClick={() => {
        setConcernChoice(current => ({ query: concern.query, id: current.id + 1 }));
        requestAnimationFrame(() => document.getElementById("doctor-search")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
      }}><span className={s.feelingIcon}><Icon name={concern.icon} /></span><span className={s.feelingCopy}><strong>{concern.label}</strong><small>{concern.description}</small></span><Icon name="arrow" /></button>)}</div>
    </div></section>

    {/* Retained for reference; the image-led section below is the visible version. */}
    <section className={s.ways} aria-labelledby="ways-heading" hidden><div className={s.wrap}>
      <div className={s.sectionHead}><div><span className={s.kicker}>YOUR DAY. YOUR WAY.</span><h2 id="ways-heading">Care that meets<br />you where you are.</h2></div><p>A clinic visit or a conversation from home.<br />Choose the consultation that fits your life.</p></div>
      <div className={s.waysGrid}>{[
        ["pin", "01 / IN-CLINIC", "In the room.\nIn good hands.", "Meet your doctor in person, with clinic information and directions together in one place.", "Explore in-clinic care"],
        ["video", "02 / STANDARD", "A conversation.\nFrom your comfort zone.", "Choose a scheduled video or audio consultation, with the fee shown before you book.", "Explore online care"],
        ["clock", "03 / PRIORITY", "A little sooner.\nA little more reassurance.", "Request a priority video or audio consultation. Expect a doctor call within four hours.", "Explore priority care"],
      ].map(([icon, label, heading, copy, cta], index) => <article key={label} className={s.wayCard}><div className={s.wayLabel}><span className={s.consultationPill}>{["In-clinic", "Standard", "Priority"][index]}</span><Icon name={icon} /></div><h3>{heading}</h3><p>{copy}</p><a className={s.textLink} href={listing("General Physician", city, ["Clinic", "Online-Video,Online-Audio", "Priority-Video,Priority-Audio"][index])}>{cta}<Icon name="arrow" /></a></article>)}</div>
    </div></section>

    <section className={s.daySection} aria-labelledby="your-day-heading">
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <div><span className={s.kicker}>CARE THAT FITS YOUR LIFE</span><h2 id="your-day-heading">Your day. Your way.</h2></div>
          <p>Make room for your health.<br />Choose where the conversation begins.</p>
        </div>
        <div className={s.dayGrid}>{[
          { image: "clinic", label: "In-clinic", heading: "A familiar face. A fresh perspective.", description: "Take a seat, share what’s on your mind, and connect with your doctor in person.", link: "Find in-clinic care", consultation: "Clinic", alt: "Doctor checking a patient?s blood pressure during an in-clinic visit" },
          { image: "online", label: "Standard", heading: "Your space. Their expertise.", description: "Settle into your favourite spot and make time for a scheduled video or audio consultation.", link: "Find online care", consultation: "Online-Video,Online-Audio", alt: "Woman speaking with a doctor on a laptop from her living room" },
          { image: "priority", label: "Priority", heading: "A little sooner. A little more ease.", description: "When you’d like to speak sooner, request a priority consultation with a doctor call within four hours.", link: "Find priority care", consultation: "Priority-Video,Priority-Audio", alt: "Man seated comfortably by a window during a phone consultation" },
        ].map(option => <article className={s.dayCard} key={option.image}>
          <div className={s.dayPhoto}><Image src={option.image === "clinic" ? "/care-flows/assets/doctor-checkup-hero-mobile-v1.webp" : `/care-flows/assets/your-day-${option.image}-v1.webp`} alt={option.alt} fill sizes="(max-width: 760px) 100vw, 33vw" /><span className={s.dayBadge}>{option.label}</span></div>
          <div className={s.dayCopy}><h3>{option.heading}</h3><p>{option.description}</p><a className={s.textLink} href={listing("General Physician", city, option.consultation)}>{option.link}<Icon name="arrow" /></a></div>
        </article>)}</div>
      </div>
    </section>

    <section className={`${s.wrap} ${s.insightsSection}`} aria-labelledby="insights-heading">
      <div className={s.insightsCopy}>
        <span className={s.kicker}>YOUR HEALTH, TOGETHER</span>
        <h2 id="insights-heading">Your health insights.<br />Your doctor’s expertise.<br /><span>Connected.</span></h2>
        <p>Bring relevant reports and genetic insights into your consultation when they are available in your account. You choose what to share with your doctor, with your consent.</p>
        <a className={s.insightsLink} href="#specialties-heading">Find a specialist <Icon name="arrow" /></a>
      </div>
      <div className={s.insightsVisual} aria-hidden="true">
        <div className={s.insightSources}>
          <div className={s.insightTile}><span className={s.insightIcon}><Icon name="flask" /></span><strong>Health reports</strong><small>Results in context</small></div>
          <div className={s.insightTile}><span className={s.insightIcon}><Icon name="brain" /></span><strong>Genetic insights</strong><small>When available</small></div>
        </div>
        <div className={s.insightBridge}><span>Shared with your consent</span></div>
        <div className={s.insightConsult}><span className={s.insightIcon}><Icon name="video" /></span><span><strong>Your consultation</strong><small>A more informed conversation</small></span><Icon name="arrow" /></div>
      </div>
    </section>

    <section className={`${s.wrap} ${s.promise}`}>
      <div className={s.promisePhoto}><Image src="/care-flows/assets/care-clarity-v1.webp" alt="Doctor explaining a care plan on a tablet to a patient seated beside her" fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
      <div className={s.promiseCopy}><span className={s.kicker}>LESS GUESSWORK. MORE CLARITY.</span><h2>You deserve<br />to feel heard.</h2><p>Finding care should feel reassuring, from the first search to the next step.</p><ul>{[["Know who you’re meeting", "Explore the doctor’s specialty, experience, languages, and clinic."], ["Know what you’re paying", "See the price for your selected consultation before continuing."], ["Keep your care together", "Find your appointment details and receipts in your account."]].map(([title, copy]) => <li key={title}><span><Icon name="check" /></span><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ul><a className={s.textLink} href="#doctor-search">Find care that feels right <Icon name="arrow" /></a></div>
    </section>

    <section className={`${s.wrap} ${s.steps}`}><span className={s.kicker}>A CLEAR PATH TO CARE</span><h2>From “I should”<br />to “it’s booked.”</h2><div className={s.stepsGrid}>{[["01", "Find your specialist", "Choose a specialty and city. Explore the doctors who fit your needs."], ["02", "Make it your own", "Pick your doctor, consultation type, and available appointment."], ["03", "You’re ready", "Confirm your details and payment. Find everything in your account."]].map(([number, title, copy]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></section>

    <section className={`${s.wrap} ${s.faq}`}><div><span className={s.kicker}>A FEW THINGS, ANSWERED</span><h2>A little clarity<br />before you book.</h2></div><div>{[["Which specialist should I choose?", "If you’re unsure where to begin, start with a general physician. You can also browse specialties for the area of care you need."], ["Can I choose between a clinic visit and an online call?", "Yes. Each doctor’s profile shows their available consultation types. Depending on the doctor, you can choose in-clinic, Standard video or audio, or Priority video or audio."], ["Where can I see the consultation fee?", "The doctor’s profile shows prices for the available consultation types. Choose one option to see its fee before continuing to booking."], ["Where will I find my appointment details?", "Open Appointments in your account to view your booking, clinic directions for an in-clinic visit, payment information, and available appointment actions."]].map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>

    <section className={s.closing}><span className={s.kicker}>LET’S TAKE THE NEXT STEP.</span><h2>A healthier tomorrow<br />starts with a conversation.</h2><a href="#doctor-search" className={s.primary}>Find your doctor</a></section>
    </div>
  </main>;
}
