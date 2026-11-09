export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand${compact ? " brand--compact" : ""}`} translate="no">
      <svg
        className="brand__mark"
        viewBox="0 0 32 36"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="M3 3h10a15 15 0 0 1 0 30H3V3Z" />
        <path d="M9 9h4a9 9 0 0 1 0 18H9V9Z" />
        <path d="M15 15a3 3 0 0 1 0 6" />
      </svg>
      {!compact && (
        <span className="brand__wordmark" aria-label="DeepInference">
          deepinference
        </span>
      )}
    </span>
  );
}
