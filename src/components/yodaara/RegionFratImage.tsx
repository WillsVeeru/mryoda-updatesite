"use client";

import Image, { type ImageProps } from "next/image";
import { useRegion } from "@/context/region.context";

/** The FRAT family photo: India's, or the same scene with an American family for the USA. */
export default function RegionFratImage(props: Omit<ImageProps, "src" | "alt">) {
  const { country } = useRegion();
  return (
    <Image
      {...props}
      /* the USA shows the same photo with an American family (11 Nov 2026) */
      src={country === "India" ? "/yodaara/images/india-frat-family.webp" : "/yodaara/images/us-frat-family.webp"}
      alt="A mother and child sharing a reassuring moment in a sunlit consultation room"
    />
  );
}
