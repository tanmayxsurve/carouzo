export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <rect width="32" height="32" rx="9" fill="#0E1014" />
      <rect x="15" y="6" width="11" height="20" rx="3" fill="#2C3340" />
      <rect x="9.5" y="6" width="11" height="20" rx="3" fill="#6B7686" />
      <rect x="4" y="6" width="11" height="20" rx="3" fill="#D7FF3F" />
    </svg>
  );
}

export function Logo({
  dark,
  size = 32,
}: {
  dark?: boolean;
  size?: number;
}) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <LogoMark size={size} />
      <span
        style={{
          fontFamily: "var(--font-jakarta), sans-serif",
          fontWeight: 800,
          fontSize: Math.round(size * 0.62),
          letterSpacing: "-0.03em",
          color: dark ? "#F7F5EF" : "#14161A",
        }}
      >
        Carousel
      </span>
    </span>
  );
}
