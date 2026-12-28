// frontend/src/components/LandingPage.jsx
// Calm, responsive landing page shown to logged-out visitors.

export default function LandingPage({ onGetStarted, onSignIn }) {
  const features = [
    {
      title: "Structured Summaries",
      desc: "Turn dense academic PDFs into clear problem statements, methods, results, and limitations.",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="16" y1="13" x2="8" y2="13" strokeLinecap="round" />
          <line x1="16" y1="17" x2="8" y2="17" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      title: "Direct arXiv Import",
      desc: "Paste any arXiv ID or link to fetch, extract, and index papers up to 500 pages automatically.",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="7 10 12 15 17 10" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="12" y1="15" x2="12" y2="3" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      title: "Cited Q&A Chat",
      desc: "Ask natural questions and get streamed answers grounded in your paper with page citations.",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  const steps = [
    { num: "01", title: "Upload or import", desc: "Drop a PDF file or paste an arXiv ID or link." },
    { num: "02", title: "Review key insights", desc: "Skim reading time, section keywords, and a 5-part summary." },
    { num: "03", title: "Ask with citations", desc: "Chat with the paper and verify every answer by page number." },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--color-background)", color: "var(--color-text-primary)" }}
    >
      {/* Top navigation */}
      <header
        className="border-b px-6 py-4"
        style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-sidebar)" }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "var(--color-accent-soft)", color: "var(--color-accent)" }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="font-semibold text-sm tracking-tight">Research Buddy</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onSignIn}
              className="text-sm px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors hover:bg-white/5"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Sign in
            </button>
            <button
              onClick={onGetStarted}
              className="btn-primary text-sm font-medium px-4 py-1.5 rounded-lg cursor-pointer"
            >
              Get started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6">
        {/* Hero */}
        <section className="max-w-3xl mx-auto text-center pt-16 pb-12">
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight"
            style={{ color: "var(--color-text-primary)" }}
          >
            Read academic papers calmly, with answers you can verify.
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
            Upload a research PDF or import from arXiv to get section keywords, structured summaries, and page-cited Q&amp;A in one quiet workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onGetStarted}
              className="btn-primary px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Get started
            </button>
            <button
              onClick={onSignIn}
              className="px-6 py-2.5 rounded-lg text-sm font-medium border cursor-pointer transition-colors hover:bg-white/5"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface)",
                color: "var(--color-text-primary)",
              }}
            >
              I already have an account
            </button>
          </div>
        </section>

        {/* Compact app preview */}
        <section className="max-w-4xl mx-auto pb-16">
          <div
            className="rounded-2xl border overflow-hidden"
            style={{ backgroundColor: "var(--color-sidebar)", borderColor: "var(--color-border)" }}
          >
            <div className="px-4 py-2.5 border-b flex items-center gap-2" style={{ borderColor: "var(--color-border)" }}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--color-border)" }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--color-border)" }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--color-border)" }} />
              <span className="ml-2 text-xs" style={{ color: "var(--color-text-secondary)" }}>Paper Workspace</span>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div
                className="rounded-xl border p-4 space-y-2"
                style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
              >
                <p className="text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>Paper Summary</p>
                <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>Attention Is All You Need</p>
                <p className="text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                  Proposes the Transformer architecture relying entirely on self-attention without recurrence.
                </p>
              </div>
              <div
                className="md:col-span-2 rounded-xl border p-4 space-y-3"
                style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
              >
                <div className="flex justify-end">
                  <span
                    className="text-xs px-3 py-1.5 rounded-xl"
                    style={{ backgroundColor: "var(--color-button)", color: "var(--color-button-text)" }}
                  >
                    How does the model replace recurrence?
                  </span>
                </div>
                <div
                  className="rounded-xl border p-3 text-xs leading-relaxed space-y-2"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-primary)",
                  }}
                >
                  <p>It uses multi-head self-attention and positional encodings to model sequence dependencies in parallel (Page 2).</p>
                  <span
                    className="inline-block px-2 py-0.5 rounded text-[11px]"
                    style={{ backgroundColor: "var(--color-accent-soft)", color: "var(--color-accent)" }}
                  >
                    Page 2 · Cited source
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Feature cards */}
        <section className="max-w-5xl mx-auto pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border p-6 space-y-3"
                style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "var(--color-accent-soft)", color: "var(--color-accent)" }}
                >
                  {f.icon}
                </div>
                <h2 className="text-base font-semibold" style={{ color: "var(--color-text-primary)" }}>{f.title}</h2>
                <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-4xl mx-auto pb-20">
          <h2 className="text-lg font-semibold text-center mb-8" style={{ color: "var(--color-text-primary)" }}>
            How it works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {steps.map((s) => (
              <div
                key={s.num}
                className="rounded-xl border p-5 space-y-2"
                style={{ backgroundColor: "var(--color-sidebar)", borderColor: "var(--color-border)" }}
              >
                <span className="text-xs font-semibold" style={{ color: "var(--color-accent)" }}>{s.num}</span>
                <h3 className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>{s.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="border-t px-6 py-6 text-center text-xs"
        style={{ borderColor: "var(--color-border)", color: "var(--color-text-secondary)" }}
      >
        Research Buddy · Built for focused academic reading
      </footer>
    </div>
  );
}
