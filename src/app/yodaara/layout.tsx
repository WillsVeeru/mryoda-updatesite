import type { ReactNode } from "react";
import { CallbackDialog } from "@/components/yodaara/CallbackRequest";
import RegionShell from "@/components/yodaara/RegionShell";
import "./india-design.css";
import "./india-editorial.css";
import "./india-redesign.css";

/* Yodaara (ported from the yodaara-us project). The root layout supplies the
   site header and footer; this layout adds the scoped wrapper that carries
   Yodaara's palette and page styles. It pulls up under the floating header so
   the hero photo reaches the top of the page, like the site's other heroes. */
export default function YodaaraLayout({ children }: { children: ReactNode }) {
  return (
    <RegionShell>
      {children}
      {/* the one "Request a callback" dialog every Yodaara page opens (India brief, 2026-10-12) */}
      <CallbackDialog />
    </RegionShell>
  );
}
