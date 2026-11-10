export const BRAND_CIRCLE_STRIPES_PATH_28 =
  "M3.65 6.13L3.65 21.87A13 13 0 0 1 3.65 6.13Z M5.45 4.21A13 13 0 0 1 7.75 2.6L7.75 25.4A13 13 0 0 1 5.45 23.79Z M9.35 1.86A13 13 0 0 1 11.85 1.18L11.85 26.82A13 13 0 0 1 9.35 26.14Z M13.25 1.02A13 13 0 0 1 16.05 1.16L16.05 26.84A13 13 0 0 1 13.25 26.98Z M17.2 1.4A13 13 0 0 1 17.2 26.6L17.2 1.4Z";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand${compact ? " brand--compact" : ""}`} translate="no">
      {/* Pure geometric circular frequency-modulated vertical stripe mark (no clipPath IDs needed) */}
      <svg
        className="brand__mark"
        viewBox="0 0 28 28"
        aria-hidden="true"
        fill="none"
      >
        <path d={BRAND_CIRCLE_STRIPES_PATH_28} fill="currentColor" />
      </svg>
      {!compact && (
        <span className="brand__wordmark" aria-label="DeepInference">
          deepinference
        </span>
      )}
    </span>
  );
}
