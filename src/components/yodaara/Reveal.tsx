"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Effect = "up" | "fade" | "left" | "right" | "scale" | "clip";

export default function Reveal({
  children,
  effect = "up",
  delay = 0,
  as: Tag = "div",
  className = "",
  once = true,
}: {
  children: ReactNode;
  effect?: Effect;
  delay?: number;
  as?: React.ElementType;
  className?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            if (once) io.unobserve(entry.target);
          } else if (!once) {
            setShown(false);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);

  return (
    <Tag
      ref={ref}
      data-effect={effect}
      className={`reveal ${shown ? "in-view" : ""} ${className}`}
      style={{ ["--reveal-delay" as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
