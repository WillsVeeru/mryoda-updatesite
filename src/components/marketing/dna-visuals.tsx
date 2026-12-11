import type { ReactNode } from "react";

/* Slug-keyed visuals for the DNA products (JSX kept out of the data lib).
   ICON: the pastel tile used on popular cards and detail-page badges.
   PANEL_ART: the full gradient art header used only by the feature-panel cards. */

export interface DnaIcon {
  bg: string; // pastel tile background
  tone: string; // stroke color
  icon: ReactNode; // 24x24 stroke paths
}
export interface DnaArt {
  img: string; // photo shown in the card header
  imgPos: string; // object-position utility for the header crop
  art: string; // header gradient (kept as a reference / fallback tint)
  tone: string; // motif stroke color
  chipInk?: string; // chip text color on light art (dark panel handles its own)
  motif: ReactNode; // oversized 24x24 line motif bleeding off the corner
}

export const DNA_ICONS: Record<string, DnaIcon> = {
  "dna-decoder-complete": {
    bg: "#D7E8DC", tone: "#2f7d51",
    icon: (<><path d="M8 3c0 4.5 8 4.5 8 9s-8 4.5-8 9M16 3c0 4.5-8 4.5-8 9s8 4.5 8 9" /><path d="M9 5h6M8.2 12h7.6M9 19h6" /></>),
  },
  dermacare: {
    bg: "#F6E7D8", tone: "#C98D5E",
    icon: (<><circle cx="12" cy="12" r="4.4" /><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7" /></>),
  },
  tricocare: {
    bg: "#E9E3F7", tone: "#7C6BB0",
    icon: (<><path d="M8 2c5 4-2 7.5 2.5 11.5 3.4 3 5.5 4.5 5.5 8.5" /><path d="M13 2c5 4-2 7.5 2.5 11.5" /><path d="M4 5.5c3.5 1.5 3.8 5 6.5 7.8" /></>),
  },
  nutrigenomics: {
    bg: "#DCEBE1", tone: "#3E8F63",
    icon: (<><path d="M20 4C10 5 4.5 10.5 4.5 19.5c9 0 14.5-5.5 15.5-15.5Z" /><path d="M4.5 19.5C9 14 13.5 10.5 18.5 7" /></>),
  },
  "rheumatology-dna": {
    bg: "#E4DEF4", tone: "#7C6BB0",
    icon: (<><path d="M8.8 15.2 15.2 8.8" /><circle cx="6.2" cy="14.8" r="2.3" /><circle cx="9.2" cy="17.8" r="2.3" /><circle cx="14.8" cy="6.2" r="2.3" /><circle cx="17.8" cy="9.2" r="2.3" /></>),
  },
  "cardiovascular-dna": {
    bg: "#D5E6F2", tone: "#5A93C0",
    icon: (<><path d="M12 21S3 14.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 14.5 12 21 12 21Z" /><path d="M7.5 11.5h2.2l1.3-2.4 1.7 3.8 1.1-2H16" /></>),
  },
  "nephrology-dna": {
    bg: "#EFE6D2", tone: "#B89A5B",
    icon: (<><path d="M10.2 4.5C7 4.5 4.8 7.3 4.8 10.6c0 3 1.9 5.9 4.1 5.9 1.5 0 2-1.3 2-3V7.6c0-1.8-.2-3.1-.7-3.1Z" /><path d="M13.8 19.5c3.2 0 5.4-2.8 5.4-6.1 0-3-1.9-5.9-4.1-5.9-1.5 0-2 1.3-2 3v5.9c0 1.8.2 3.1.7 3.1Z" /></>),
  },
  "diabetes-dna": {
    bg: "#F3E1D2", tone: "#CE8F5F",
    icon: (<><path d="M12 3s6 6.5 6 10.5a6 6 0 1 1-12 0C6 9.5 12 3 12 3Z" /><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" /></>),
  },
  "cancer-genetics-dna": {
    bg: "#D7E8DC", tone: "#3E8F63",
    icon: (<><path d="M12 2.8c2.1 2.6 2.8 4.9 2.8 6.9 0 1.7-.6 3.2-1.5 4.7l3.9 6.8" /><path d="M12 2.8c-2.1 2.6-2.8 4.9-2.8 6.9 0 1.7.6 3.2 1.5 4.7l-3.9 6.8" /></>),
  },
};

export const PANEL_ART: Record<string, DnaArt> = {
  "dna-decoder-complete": {
    img: "/imagesbazaar/dna-complete-sm1120577.jpg",
    imgPos: "object-center",
    art: "linear-gradient(160deg,#16412F 0%,#0A1F16 100%)",
    tone: "#57C46E",
    motif: (<><path d="M8 3c0 4.5 8 4.5 8 9s-8 4.5-8 9M16 3c0 4.5-8 4.5-8 9s8 4.5 8 9" /><path d="M9 5h6M8.2 12h7.6M9 19h6" /></>),
  },
  dermacare: {
    img: "/imagesbazaar/dna-dermacare-sm914915.jpg",
    imgPos: "object-center",
    art: "linear-gradient(160deg,#F6E7D8 0%,#EFD2BA 100%)",
    tone: "#C98D5E",
    chipInk: "#432E1E",
    motif: (<><circle cx="12" cy="12" r="4.4" /><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7" /></>),
  },
  tricocare: {
    img: "/imagesbazaar/dna-tricocare-sm910097.jpg",
    imgPos: "object-center",
    art: "linear-gradient(160deg,#E9E3F7 0%,#D7CCF0 100%)",
    tone: "#7C6BB0",
    chipInk: "#2E2748",
    motif: (<><path d="M8 2c5 4-2 7.5 2.5 11.5 3.4 3 5.5 4.5 5.5 8.5" /><path d="M13 2c5 4-2 7.5 2.5 11.5" /><path d="M4 5.5c3.5 1.5 3.8 5 6.5 7.8" /></>),
  },
  nutrigenomics: {
    img: "/imagesbazaar/dna-nutrigenomics-sm678645.jpg",
    imgPos: "object-center",
    art: "linear-gradient(160deg,#DCEBE1 0%,#C4E0D0 100%)",
    tone: "#3E8F63",
    chipInk: "#123527",
    motif: (<><path d="M20 4C10 5 4.5 10.5 4.5 19.5c9 0 14.5-5.5 15.5-15.5Z" /><path d="M4.5 19.5C9 14 13.5 10.5 18.5 7" /></>),
  },
  "cardiovascular-dna": {
    img: "/imagesbazaar/dna-cardiovascular-sm1020557.jpg",
    imgPos: "object-center",
    art: "linear-gradient(160deg,#D5E6F2 0%,#12324A 100%)",
    tone: "#5A93C0",
    motif: (<><path d="M12 20S4 14.5 4 9.5A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8 3.5C20 14.5 12 20 12 20Z" /><path d="M6 12h3l1.5-3 2 6 1.5-3H18" /></>),
  },
  "cancer-genetics-dna": {
    img: "/imagesbazaar/dna-cancer-genetics-sm1123680.jpg",
    imgPos: "object-center",
    art: "linear-gradient(160deg,#E7BFD8 0%,#7a2f5c 100%)",
    tone: "#C87BA5",
    motif: (<><path d="M12 21s-7-4.5-7-10a4.5 4.5 0 0 1 8.5-2A4.5 4.5 0 0 1 19 11c0 5.5-7 10-7 10Z" /></>),
  },
};
