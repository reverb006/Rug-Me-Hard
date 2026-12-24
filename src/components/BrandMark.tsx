interface BrandMarkProps {
  className?: string;
}

/**
 * Minimal geometric Ethereum diamond cleanly sliced by a burnished champagne-gold exploit slash.
 */
export function BrandMark({ className = 'h-5 w-5' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rmh-eth-slash" x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#b8893e" />
          <stop offset="55%" stopColor="#e2b96f" />
          <stop offset="100%" stopColor="#f5e4be" />
        </linearGradient>
      </defs>

      {/* Upper-left ETH facet */}
      <path d="M14.8 3.2L6.6 15.8L14.8 12.2V3.2Z" fill="currentColor" opacity="0.95" />

      {/* Upper-right ETH facet */}
      <path d="M16.9 4.4L24.9 16.5L16.9 13.1V4.4Z" fill="currentColor" opacity="0.58" />

      {/* Lower-left ETH chevron */}
      <path d="M14.8 21.1L7.1 17.7L14.8 28.4V21.1Z" fill="currentColor" opacity="0.7" />

      {/* Lower-right ETH chevron */}
      <path d="M16.9 21.8L24.6 18.4L16.9 29.1V21.8Z" fill="currentColor" opacity="0.42" />

      {/* Diagonal burnished gold exploit slash */}
      <path
        d="M5.2 23.2L26.8 8.8"
        stroke="url(#rmh-eth-slash)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
