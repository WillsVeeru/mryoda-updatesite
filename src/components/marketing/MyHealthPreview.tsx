"use client";

import { Wrap, Label } from "./Shared";
import { MyHealthShowcase } from "./MyHealthShowcase";

/* ---------- My Health: a guided body-model preview ----------
   The membership block that followed the showcase (the 3D card clip with its GSAP reveal, the
   three perk cards and the Join button) was removed on 2026-09-15 ("remove that card animation
   video section in home", "keep that 3d model my health section"); membership is sold by the
   Memberships & panels section above. */
export function MyHealthPreview({ region = "IN" }: { region?: "IN" | "US" }) {
  const usa = region === "US";

  return (
    <section id="my-health" className="bg-white py-[88px] max-[900px]:py-16 max-[600px]:py-12">
      <Wrap>
        {/* header in the home sections' voice: eyebrow, one semibold ink headline, muted intro */}
        <div data-mh-reveal className="mb-10 flex items-end justify-between gap-12 max-[900px]:block max-[600px]:mb-7">
          <div>
            <Label>My Health</Label>
            <h2 className="mt-7 max-w-[900px] font-48 font-semibold leading-[1.02] tracking-[-.035em] text-ink [text-wrap:balance] max-[600px]:font-32">
              One body.
              <br />
              {usa ? "Everything it’s telling you." : "Every report, finally making sense."}
            </h2>
          </div>
          <p className="max-w-[400px] pb-1 font-18 leading-[1.6] tracking-[-.01em] text-muted max-[900px]:mt-6 max-[900px]:max-w-[560px]">
            {usa
              ? "Every test you take lives here, mapped onto your own body, tracked over time, turned into a plan you can actually follow."
              : "Every test you take lives here, mapped onto your own body, tracked over time, turned into something you can actually act on."}
          </p>
        </div>
        <MyHealthShowcase region={region} />
      </Wrap>
    </section>
  );
}
