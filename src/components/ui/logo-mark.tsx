interface LogoMarkProps {
  className?: string;
}

/**
 * Our Ledger shield mark.
 *
 * Rendered inline as a single `evenodd` path so the bolt is a true cutout:
 * the mark stays crisp at any size, needs no raster asset, and tints from
 * `currentColor` so it reads correctly in both light and dark themes.
 */
export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg
      aria-hidden
      className={className}
      fill="currentColor"
      focusable="false"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M32 3.5 55.5 12v18.6c0 14.4-9.6 24.6-23.5 30.9C18.1 55.2 8.5 45 8.5 30.6V12L32 3.5Zm4.4 12.9L20.6 36.2h9.2l-2.2 15.4 15.8-19.8h-9.2l2.2-15.4Z"
        fillRule="evenodd"
      />
    </svg>
  );
}
