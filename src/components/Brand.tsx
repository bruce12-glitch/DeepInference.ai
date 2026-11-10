import { useId } from "react";

export function Brand({ compact = false }: { compact?: boolean }) {
  const rawId = useId();
  const clipId = `brand-mark-clip-${rawId.replace(/:/g, "")}`;

  return (
    <span className={`brand${compact ? " brand--compact" : ""}`} translate="no">
      {/* Circular frequency-modulated vertical stripe mark matching company logo */}
      <svg
        className="brand__mark"
        viewBox="0 0 28 28"
        aria-hidden="true"
        fill="none"
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx="14" cy="14" r="13" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`} fill="currentColor">
          <rect x="0.8" y="0" width="3.9" height="28" />
          <rect x="6.55" y="0" width="2.65" height="28" />
          <rect x="10.75" y="0" width="2.65" height="28" />
          <rect x="14.75" y="0" width="2.95" height="28" />
          <rect x="18.65" y="0" width="9.0" height="28" />
        </g>
      </svg>
      {!compact && (
        <span className="brand__wordmark" aria-label="DeepInference">
          deepinference
        </span>
      )}
    </span>
  );
}
