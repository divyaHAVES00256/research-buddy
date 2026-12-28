// frontend/src/components/PaperCard.jsx
// Displays uploaded paper metadata cleanly using theme CSS variables.

export default function PaperCard({ filename, titleGuess, pageCount, wordCount }) {
  const formattedWords = wordCount?.toLocaleString() ?? "—";

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
    >
      <div
        className="px-5 py-4 border-b flex items-start justify-between gap-4"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{ backgroundColor: "var(--color-accent-soft)", color: "var(--color-accent)" }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="min-w-0">
            <p
              className="font-semibold text-sm leading-snug"
              style={{ color: "var(--color-text-primary)" }}
              title={titleGuess}
            >
              {titleGuess || "Untitled Paper"}
            </p>
            <p className="text-xs mt-1 truncate" style={{ color: "var(--color-text-secondary)" }}>
              {filename}
            </p>
          </div>
        </div>

        <span
          className="flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full"
          style={{ backgroundColor: "var(--color-success-soft)", color: "var(--color-success)" }}
        >
          Ready
        </span>
      </div>

      <div className="grid grid-cols-3 divide-x" style={{ borderColor: "var(--color-border)" }}>
        {[
          { label: "Pages", value: pageCount ?? "—" },
          { label: "Words", value: formattedWords },
          { label: "Format", value: "PDF" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col items-center justify-center gap-1 py-4"
            style={{ borderColor: "var(--color-border)" }}
          >
            <p className="text-lg font-bold tabular-nums" style={{ color: "var(--color-text-primary)" }}>
              {stat.value}
            </p>
            <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
