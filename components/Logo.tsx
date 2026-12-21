/** An abaya in outline, with a gold band where the hizam runs around the Kaaba's covering. */
export function Mark({ size = 40, tone = "dark" }: { size?: number; tone?: "dark" | "light" }) {
  return (
    <svg width={size * 0.86} height={size} viewBox="0 0 48 56" aria-hidden="true">
      <path fill={tone === "dark" ? "var(--aub)" : "var(--marble)"} d="M18.5 3.5C21 8 27 8 29.5 3.5L35 6.2C41.5 14 45.4 28 47 40.2L38.4 42.4L34.9 28C35.6 37 38 46 41.5 52.6C30 56.2 18 56.2 6.5 52.6C10 46 12.4 37 13.1 28L9.6 42.4L1 40.2C2.6 28 6.5 14 13 6.2Z" />
      <path fill="var(--gold)" d="M13.3 23.2C20 25 28 25 34.7 23.2L35 27.2C28 29 20 29 13 27.2Z" />
    </svg>
  );
}
export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <span className="logo">
      <Mark tone={tone} />
      <span className="logo-word">UK Abaya</span>
    </span>
  );
}
