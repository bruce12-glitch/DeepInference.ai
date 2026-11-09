export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand${compact ? " brand--compact" : ""}`} translate="no">
      {/* 28 x 28 square outline (1.5px stroke) with a solid triangle filling its lower-left half */}
      <svg
        className="brand__mark"
        viewBox="0 0 28 28"
        aria-hidden="true"
        fill="none"
      >
        <rect
          x="1.25"
          y="1.25"
          width="25.5"
          height="25.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <polygon points="1.25,26.75 1.25,1.25 26.75,26.75" fill="currentColor" />
      </svg>
      {!compact && (
        <span className="brand__wordmark" aria-label="DeepInference">
          deepinference
        </span>
      )}
    </span>
  );
}
