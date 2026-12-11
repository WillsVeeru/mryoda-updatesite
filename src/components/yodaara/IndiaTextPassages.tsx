"use client";

/** Paragraph breaks only: every character of the original sentence is retained. */
/* both regions since 11 Nov 2026 (the story pages share India's design) */
export default function IndiaTextPassages({ text }: { text: string }) {
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  const split = Math.ceil(sentences.length / 2);
  if (sentences.length < 3) return text;
  return <>{[sentences.slice(0, split).join(" "), sentences.slice(split).join(" ")].map((part, index) => <span key={part} className="yd-text-passage">{index > 0 && " "}{part}</span>)}</>;
}
