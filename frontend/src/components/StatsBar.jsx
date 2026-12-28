// frontend/src/components/StatsBar.jsx
// Horizontal row of 4 stat cards summarising key paper metrics.

export default function StatsBar({ stats, keywords }) {
  const totalKeywords = Object.values(keywords).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  const statCards = [
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="16" y1="13" x2="8" y2="13" strokeLinecap="round" />
          <line x1="16" y1="17" x2="8" y2="17" strokeLinecap="round" />
          <polyline points="10 9 9 9 8 9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      value: stats.word_count.toLocaleString(),
      label: "Word Count",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
          <polygon points="12 2 2 7 12 12 22 7 12 2" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="2 17 12 22 22 17" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="2 12 12 17 22 12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      value: stats.section_count,
      label: "Sections Found",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
          <circle cx="12" cy="12" r="10" strokeLinecap="round" />
          <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      value: `${stats.reading_time_minutes} min`,
      label: "Reading Time",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="7" y1="7" x2="7.01" y2="7" strokeLinecap="round" />
        </svg>
      ),
      value: totalKeywords,
      label: "Keywords Extracted",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statCards.map((card, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 p-5 rounded-xl border transition-colors duration-200"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <span style={{ color: "var(--color-accent)" }}>{card.icon}</span>
          <span
            className="text-[28px] font-bold leading-none tracking-tight"
            style={{ color: "var(--color-text-primary)" }}
          >
            {card.value}
          </span>
          <span className="text-[12px] uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>
            {card.label}
          </span>
        </div>
      ))}
    </div>
  );
}
