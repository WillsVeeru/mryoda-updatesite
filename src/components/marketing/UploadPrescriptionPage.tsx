"use client";

import { useRef, useState } from "react";
import Reveal from "./Reveal";
import { Wrap, Section, Label } from "./Shared";
import { ArrowRight, Check, Close } from "./ui";

/* ============================================================
   Upload Prescription (/upload-prescription): a small number of
   regulated tests need a doctor's note before we can process
   them. Photo or PDF, up to 10MB; verified by our team, usually
   within an hour. Static export: the upload is validated locally
   and acknowledged — wiring to the backend comes with the API.
   ============================================================ */

const MAX_BYTES = 10 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "application/pdf"];

export function UploadPrescriptionPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const pick = (f: File | undefined | null) => {
    setError("");
    setSent(false);
    if (!f) return;
    if (!OK_TYPES.includes(f.type)) {
      setError("That file type isn't supported. Please upload a JPG, PNG, or PDF.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("That file is over 10MB. Please upload a smaller photo or PDF.");
      return;
    }
    setFile(f);
  };

  return (
    <>
      <Section className="!pb-0">
        <Wrap>
          <Reveal className="mx-auto max-w-[680px] text-center">
            <Label>Upload prescription</Label>
            <h1 className="mt-[18px] font-56 leading-[1.05] tracking-[-.03em] max-[600px]:font-40">
              Some tests need a doctor&rsquo;s note. Here&rsquo;s how to add yours.
            </h1>
            <p className="mx-auto mt-5 max-w-[560px] font-18 leading-[1.6] tracking-[-.01em] text-muted">
              A small number of tests are regulated and require a prescription before we can process them. Upload a
              photo or PDF, and our team verifies it, usually within an hour.
            </p>
          </Reveal>
        </Wrap>
      </Section>
      <Section className="!pt-12">
        <Wrap>
          <div className="mx-auto max-w-[640px]">
            {/* drop zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                pick(e.dataTransfer.files?.[0]);
              }}
              className={`grid place-items-center rounded-[28px] border-2 border-dashed px-8 py-14 text-center transition-colors ${
                dragOver ? "border-brand bg-brand/5" : "border-hair-strong bg-white"
              }`}
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-brand/10 text-accentink">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden>
                  <path d="M12 16V4m0 0-4 4m4-4 4 4" />
                  <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                </svg>
              </span>
              <p className="mt-5 font-17 font-semibold text-ink">Drag your prescription here</p>
              <p className="mt-1.5 font-14 text-muted">or</p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2.5 rounded-full bg-brand px-7 py-3.5 font-15 font-semibold text-white transition-colors hover:bg-[#2a9d40]"
              >
                Upload prescription
              </button>
              <p className="mt-3 font-13 text-muted-2">JPG, PNG, or PDF, up to 10MB</p>
              <input
                ref={inputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                onChange={(e) => pick(e.target.files?.[0])}
                className="hidden"
                aria-label="Upload prescription (JPG, PNG, or PDF, up to 10MB)"
              />
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-2xl border border-[#e6c1b3] bg-[#fdf1ec] px-5 py-3.5 font-14 font-medium text-[#8a3b22]">
                {error}
              </p>
            )}

            {file && !sent && (
              <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-hair-strong bg-white px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-card-2 font-12 font-bold uppercase text-ink-2">
                    {file.type === "application/pdf" ? "PDF" : "IMG"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-14 font-semibold text-ink">{file.name}</p>
                    <p className="font-12 text-muted">{(file.size / (1024 * 1024)).toFixed(1)} MB</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    aria-label="Remove file"
                    className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee]"
                  >
                    <Close className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSent(true)}
                    className="btn-primary gap-2 px-5 py-2.5 font-14"
                  >
                    Submit for verification <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {sent && (
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-brand/30 bg-brand/5 px-5 py-4">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <p className="font-14 leading-[1.6] text-ink">
                  <b className="font-semibold">Prescription received.</b> Our team verifies uploads usually within an
                  hour, 7 AM to 9 PM. We&rsquo;ll confirm on your account and WhatsApp once it&rsquo;s approved.
                </p>
              </div>
            )}

            {/* which tests need one */}
            <div className="mt-10 rounded-[24px] border border-hair-strong bg-card-2/50 p-7">
              <h2 className="font-18 font-semibold tracking-[-.01em]">When do I need a prescription?</h2>
              <p className="mt-2.5 font-15 leading-[1.65] text-muted">
                Most tests on Mr Yoda need no prescription at all. A small number are regulated by law — the test page
                tells you clearly when one is required, and you can also upload it during checkout.
              </p>
              <a href="/faqs" className="group mt-4 inline-flex items-center gap-1.5 font-14 font-semibold text-accentink">
                Read the FAQs
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
              </a>
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
