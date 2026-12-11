"use client";

import Link from "next/link";
import MaterialIcon from "./MaterialIcon";

/* both regions since 11 Nov 2026 (the story pages share India's design) */
export default function RegionBackLink() {
  return <Link href="/yodaara" className="yd-back-link"><MaterialIcon name="arrow_back" className="h-4 w-4" />Back to Yodaara</Link>;
}
