// frontend/src/components/KeywordsPanel.jsx
// Displays TF-IDF-extracted keywords per section using the single accent colour.

function formatSectionName(key) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function KeywordsPanel({ keywords }) {
  const activeSections = Object.entries(keywords).filter(
    ([, terms]) => terms.length > 0
  );

  if (activeSections.length === 0) {
    return null;
  }

  return (
    <div
      className="rounded-xl border p-6"
      style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
    >
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-base font-semibold" style={{ color: "var(--color-text-primary)" }}>
          Extracted Keywords
        </h2>
        <span
          className="px-2 py-0.5 rounded-full text-[11px] font-medium tracking-wide border"
          style={{
            backgroundColor: "var(--color-accent-soft)",
            color: "var(--color-accent)",
            borderColor: "var(--color-accent-border)",
          }}
        >
          TF-IDF
        </span>
      </div>

      <div className="space-y-5">
        {activeSections.map(([sectionKey, terms], sectionIndex) => (
          <div key={sectionKey}>
            <p
              className="text-[11px] font-semibold uppercase tracking-widest mb-3"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {formatSectionName(sectionKey)}
            </p>

            <div className="flex flex-wrap gap-2">
              {terms.map((term) => (
                <span
                  key={term}
                  className="px-3 py-1 rounded-full text-xs font-medium cursor-default border transition-colors duration-150"
                  style={{
                    color: "var(--color-accent)",
                    borderColor: "var(--color-accent-border)",
                    backgroundColor: "var(--color-accent-soft)",
                  }}
                >
                  {term}
                </span>
              ))}
            </div>

            {sectionIndex < activeSections.length - 1 && (
              <div className="mt-5 border-t" style={{ borderColor: "var(--color-border)" }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
