"use client";
import { useRef, useState } from "react";
import { collectionWindowLabel, validCollectionWindow, validUsaZip, usaCollectionProvider, type CollectionAvailability, type CollectionWindow, type RecipientAddress, type UsaCollectionProvider } from "@/lib/usa-collection";
const field = "mt-1.5 w-full rounded-[14px] border border-hair-strong bg-white px-4 py-3 font-15 text-ink outline-none focus:border-brand";
export function UsaCollection({ recipient = "", phone = "", provider = usaCollectionProvider, onSelection }: { recipient?: string; phone?: string; provider?: UsaCollectionProvider; onSelection?: (window: CollectionWindow | null) => void }) {
  const [mode, setMode] = useState<"home" | "lab">("home");
  const [address, setAddress] = useState<RecipientAddress>({ name: recipient, phone, line1: "", city: "", state: "", zip: "" });
  const [result, setResult] = useState<CollectionAvailability | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<CollectionWindow | null>(null);
  const request = useRef(0);
  function reset() { request.current++; setResult(null); setSelected(null); setBusy(false); setError(""); onSelection?.(null); }
  async function check() {
    if (!address.name.trim() || address.phone.replace(/\D/g, "").length < 10 || !validUsaZip(address.zip) || (mode === "home" && (!address.line1.trim() || !address.city.trim() || !address.state.trim()))) {
      setError("Enter the recipient’s name, contact phone and valid ZIP. Home collection also needs their street, city and state."); return;
    }
    const id = ++request.current;
    setBusy(true); setError(""); setSelected(null); onSelection?.(null);
    try {
      const response = await provider.availability(address, mode);
      if (id !== request.current) return;
      if (response.status === "available") {
        const windows = response.windows.filter(window => validCollectionWindow(window));
        setResult(windows.length ? { status: "available", windows } : { status: "no-slots" });
      } else setResult(response);
    } catch { if (id === request.current) setResult({ status: "error" }); }
    finally { if (id === request.current) setBusy(false); }
  }
  async function choose(window: CollectionWindow) {
    const id = ++request.current;
    setBusy(true); setError(""); setSelected(null); onSelection?.(null);
    try {
      const valid = validCollectionWindow(window) && await provider.revalidate(window, address);
      if (id !== request.current) return;
      if (!valid) { setResult(null); setError("That arrival window is no longer available. Check availability again."); }
      else { setSelected(window); onSelection?.(window); }
    } catch { if (id === request.current) setError("We couldn’t recheck that window. Try again before continuing."); }
    finally { if (id === request.current) setBusy(false); }
  }
  const messages = {
    unavailable: "Collection booking is not connected in this review preview. We cannot confirm coverage, locations or arrival windows yet.",
    uncovered: "Home collection is not supported for this recipient’s address. Check in-person collection or change the address.",
    "no-slots": "No arrival windows are available. Try again or change the collection address or mode.",
    error: "We couldn’t check availability. Your address is still here; please try again.",
  };
  return <div>
    <p className="t-secondary">Use the address of the person being tested. You can book for someone in another city when their address is served.</p>
    <div className="mt-5 grid grid-cols-2 gap-3">
      {(["home", "lab"] as const).map(value => <button key={value} type="button" aria-pressed={mode === value} onClick={() => { reset(); setMode(value); }} className={`rounded-[16px] border p-4 text-left font-15 ${mode === value ? "border-accentink bg-[#EDF3EF]" : "border-hair-strong"}`}>{value === "home" ? "Home collection" : "In-person collection"}</button>)}
    </div>
    {mode === "lab" && <p className="mt-3 t-caption">Confirmed centres, addresses and hours will appear when location data is available.</p>}
    <div className="mt-5 grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
      {([ ["name", "Recipient’s full name", "name"], ["phone", "Recipient’s contact phone", "tel"], ...(mode === "home" ? [["line1", "Collection street address", "street-address"], ["city", "City", "address-level2"], ["state", "State", "address-level1"]] : []), ["zip", "Recipient’s ZIP code", "postal-code"] ] as const).map(([key, label, autoComplete]) => <label key={key} className="font-14 font-medium">{label}<input className={field} autoComplete={autoComplete} type={key === "phone" ? "tel" : "text"} value={address[key as keyof RecipientAddress]} onChange={event => { reset(); setAddress({ ...address, [key]: event.target.value }); }} /></label>)}
    </div>
    <button type="button" disabled={busy} onClick={check} className="btn-secondary mt-5 px-6 py-3 disabled:opacity-50">{busy ? "Checking availability…" : result ? "Check again" : "Check availability"}</button>
    <div aria-live="polite" className="mt-4">
      {error && <p className="font-14 text-attention">{error}</p>}
      {result && result.status !== "available" && <p className="rounded-[14px] bg-card-2 p-4 font-14">{messages[result.status]}</p>}
      {result?.status === "available" && <div className="grid gap-2"><p className="t-caption">Two-hour arrival windows. All times are local to the collection location.</p>{result.windows.map(window => <button key={window.id} disabled={busy} type="button" onClick={() => choose(window)} aria-pressed={selected?.id === window.id} className={`rounded-[14px] border p-4 text-left font-14 ${selected?.id === window.id ? "border-accentink bg-[#EDF3EF]" : "border-hair-strong"}`}>{collectionWindowLabel(window)}</button>)}</div>}
      {selected && <p className="mt-3 t-caption">Window selected. This is not a confirmed booking; availability must be checked again when booking is submitted.</p>}
    </div>
  </div>;
}
