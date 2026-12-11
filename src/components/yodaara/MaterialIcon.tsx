import symbols from "@/lib/generated/yodaara-material-symbols.json";

/** Google's Material Symbols Rounded, vendored SVGs; no icon-font download. */
export default function MaterialIcon({ name, className = "h-5 w-5", gradientId }: { name: keyof typeof symbols; className?: string; gradientId?: string }) {
  if (gradientId) return (
    <svg viewBox="0 -960 960 960" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="10%" x2="100%" y2="90%">
          <stop offset="0%" stopColor="#e4493b" /><stop offset="17%" stopColor="#ef8a3e" />
          <stop offset="33%" stopColor="#f2c04d" /><stop offset="50%" stopColor="#b9d96a" />
          <stop offset="67%" stopColor="#4fb7a0" /><stop offset="100%" stopColor="#3f8fcf" />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradientId})`} dangerouslySetInnerHTML={{ __html: symbols[name] }} />
    </svg>
  );
  return <svg viewBox="0 -960 960 960" fill="currentColor" className={className} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: symbols[name] }} />;
}

export function ArrowRight({ className = "h-4 w-4" }: { className?: string }) {
  return <MaterialIcon name="arrow_forward" className={className} />;
}
