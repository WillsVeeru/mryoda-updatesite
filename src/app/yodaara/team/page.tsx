import type { Metadata } from "next";
import Reveal from "@/components/yodaara/Reveal";
import TeamHorizontal from "@/components/yodaara/TeamHorizontal";
import { team } from "@/lib/yodaara/content";

export const metadata: Metadata = {
  title: "Our Team · Yodaara",
  description:
    "Specialists who care beyond diagnosis. Medical expertise, behavioral science, and family-centered care.",
};

export default function TeamPage() {
  return (
    <>
      {/* ---------------- CENTERED HERO ---------------- */}
      <section className="relative overflow-hidden bg-cream pb-16 pt-32 sm:pt-36 lg:pb-20">
        <div className="site-container flex flex-col items-center text-center">
          <Reveal effect="fade">
            <span className="inline-flex items-center t-eyebrow">
              Our Team
            </span>
          </Reveal>
          <Reveal effect="up" delay={80}>
            <h1 className="mt-6 max-w-[760px] t-h1 font-56 max-[600px]:font-40">
              {team.headline}
            </h1>
          </Reveal>
          <Reveal effect="up" delay={160}>
            <p className="mt-7 max-w-2xl t-lead">
              {team.body}
            </p>
          </Reveal>
        </div>
      </section>

      <TeamHorizontal members={team.members} />
    </>
  );
}
