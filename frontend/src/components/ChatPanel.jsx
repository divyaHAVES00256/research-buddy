// frontend/src/components/ChatPanel.jsx
// Full Q&A chat interface with SSE streaming and page-level citations.

import { useEffect, useRef, useState } from "react";

const SUGGESTED_QUESTIONS = [
  "What problem does this paper solve?",
  "What methodology was used?",
  "What are the key findings?",
];

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full inline-block"
          style={{
            backgroundColor: "var(--color-accent)",
            animation: `typingBounce 1.2s ${i * 0.2}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}

function SourcesBlock({ sources }) {
  const [open, setOpen] = useState(false);

  if (!sources || sources.length === 0) return null;

  const citedPages = [...new Set(sources.map((s) => s.page_number ?? 1))].sort((a, b) => a - b);

  return (
    <div className="mt-1.5 ml-1">
      <div className="flex flex-wrap items-center gap-1.5 mb-1">
        {citedPages.map((pg) => (
          <span
            key={pg}
            className="text-[11px] font-medium px-2 py-0.5 rounded-md"
            style={{ backgroundColor: "var(--color-accent-soft)", color: "var(--color-accent)" }}
          >
            Page {pg}
          </span>
        ))}
        <button
          onClick={() => setOpen((v) => !v)}
          className="text-[11px] px-1 py-0.5 flex items-center gap-1 cursor-pointer hover:underline"
          style={{ color: "var(--color-text-secondary)" }}
        >
          <span style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)", display: "inline-block", transition: "transform 0.2s" }}>▶</span>
          {open ? "Hide excerpts" : `View excerpts (${sources.length})`}
        </button>
      </div>

      {open && (
        <div className="mt-2 flex flex-col gap-2">
          {sources.map((src, i) => (
            <div
              key={i}
              className="rounded-lg border p-3"
              style={{ backgroundColor: "var(--color-background)", borderColor: "var(--color-border)" }}
            >
              <div className="text-[11px] font-semibold mb-1" style={{ color: "var(--color-accent)" }}>
                Page {src.page_number ?? 1} · Chunk #{src.chunk_index} · similarity {(1 - src.distance).toFixed(3)}
              </div>
              <div
                className="text-xs leading-relaxed"
                style={{
                  color: "var(--color-text-secondary)",
                  display: "-webkit-box",
                  WebkitLineClamp: 6,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {src.text}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ChatPanel({ paperId, pdfFile, token, alreadyIndexed = false, fullHeight = false }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [indexStatus, setIndexStatus] = useState(alreadyIndexed ? "ready" : "indexing");
  const [indexError, setIndexError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (alreadyIndexed || !paperId || !pdfFile) return;

    const buildIndex = async () => {
      setIndexStatus("indexing");
      try {
        const formData = new FormData();
        formData.append("paper_id", paperId);
        formData.append("file", pdfFile);

        const res = await fetch("/api/index", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.detail || "Indexing failed");
        }
        setIndexStatus("ready");
      } catch (err) {
        setIndexError(err.message || "Failed to build knowledge index.");
        setIndexStatus("error");
      }
    };

    buildIndex();
  }, [paperId, pdfFile, token, alreadyIndexed]);

  const handleSend = async (questionOverride) => {
    const question = questionOverride || inputValue.trim();
    if (!question || isLoading || indexStatus !== "ready") return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      text: question,
      sources: null,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    const assistantId = Date.now() + 1;

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paper_id: paperId, question }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Failed to get an answer.");
      }

      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", text: "", sources: [] },
      ]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const rawEvent of events) {
          let eventType = "message";
          let dataStr = "";
          for (const line of rawEvent.split("\n")) {
            if (line.startsWith("event: ")) eventType = line.slice(7).trim();
            if (line.startsWith("data: ")) dataStr += line.slice(6);
          }
          if (!dataStr) continue;

          const payload = JSON.parse(dataStr);
          if (eventType === "sources") {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, sources: payload } : m))
            );
          } else if (eventType === "token") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: m.text + payload.text } : m
              )
            );
          }
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== assistantId),
        {
          id: assistantId,
          role: "assistant",
          text: "Sorry, something went wrong. Please try again.",
          sources: null,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const StatusBadge = () => {
    if (indexStatus === "indexing") {
      return (
        <span
          className="text-[11px] font-semibold px-2.5 py-1 rounded-full border flex items-center gap-1.5"
          style={{
            backgroundColor: "var(--color-warning-soft)",
            borderColor: "var(--color-warning-border)",
            color: "var(--color-warning)",
          }}
        >
          <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</span>
          Indexing…
        </span>
      );
    }
    if (indexStatus === "error") {
      return (
        <span
          className="text-[11px] font-semibold px-2.5 py-1 rounded-full border"
          style={{
            backgroundColor: "var(--color-error-soft)",
            borderColor: "var(--color-error-border)",
            color: "var(--color-error)",
          }}
        >
          Index error
        </span>
      );
    }
    return (
      <span
        className="text-[11px] font-semibold px-2.5 py-1 rounded-full border"
        style={{
          backgroundColor: "var(--color-success-soft)",
          borderColor: "var(--color-success-border)",
          color: "var(--color-success)",
        }}
      >
        Ready
      </span>
    );
  };

  return (
    <>
      <style>{`
        @keyframes typingBounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div
        className={fullHeight ? "flex-1 min-h-0 flex flex-col rounded-2xl border overflow-hidden" : "flex flex-col rounded-2xl border overflow-hidden"}
        style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
      >
        {/* Panel header */}
        <div
          className="px-5 py-3.5 border-b flex items-center justify-between"
          style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-sidebar)" }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "var(--color-accent-soft)", color: "var(--color-accent)" }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
                Ask the Paper
              </div>
              <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                Answers are grounded in your paper with page citations
              </div>
            </div>
          </div>
          <StatusBadge />
        </div>

        {/* Messages area */}
        <div
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-3"
          style={{ minHeight: fullHeight ? "0px" : "220px", maxHeight: fullHeight ? "none" : "440px" }}
        >
          {indexStatus === "error" && (
            <div className="text-center py-8 px-4 text-sm" style={{ color: "var(--color-error)" }}>
              <div className="font-semibold mb-1.5">Unable to load paper index</div>
              <div className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{indexError}</div>
            </div>
          )}

          {indexStatus === "indexing" && (
            <div className="text-center py-10 px-4 text-sm" style={{ color: "var(--color-text-secondary)" }}>
              <div
                className="w-10 h-10 mx-auto mb-3.5 rounded-full border-3"
                style={{
                  borderColor: "var(--color-border)",
                  borderTopColor: "var(--color-accent)",
                  animation: "spin 1s linear infinite",
                }}
              />
              <div className="font-semibold mb-1" style={{ color: "var(--color-text-primary)" }}>
                Preparing paper…
              </div>
              <div className="text-xs">Indexing pages for search.</div>
            </div>
          )}

          {indexStatus === "ready" && messages.length === 0 && (
            <div className="text-center py-6 px-4">
              <div className="font-semibold mb-1.5" style={{ color: "var(--color-text-primary)" }}>
                Ask anything about this paper
              </div>
              <div className="text-xs mb-4" style={{ color: "var(--color-text-secondary)" }}>
                Try one of these starter questions:
              </div>
              <div className="flex flex-col gap-2 items-center">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    className="rounded-full border px-4 py-2 text-xs sm:text-sm cursor-pointer transition-colors hover:bg-white/5 max-w-sm text-left"
                    style={{
                      backgroundColor: "var(--color-background)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-accent)",
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className="flex flex-col"
              style={{ alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}
            >
              <div
                className="text-sm leading-relaxed break-words px-4 py-3"
                style={{
                  maxWidth: msg.role === "user" ? "75%" : "85%",
                  borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  backgroundColor: msg.role === "user" ? "var(--color-button)" : "var(--color-background)",
                  border: msg.role === "user" ? "none" : "1px solid var(--color-border)",
                  color: msg.role === "user" ? "var(--color-button-text)" : "var(--color-text-primary)",
                }}
              >
                {msg.text}
              </div>
              {msg.role === "assistant" && <SourcesBlock sources={msg.sources} />}
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div
                className="border"
                style={{
                  backgroundColor: "var(--color-background)",
                  borderColor: "var(--color-border)",
                  borderRadius: "18px 18px 18px 4px",
                }}
              >
                <TypingIndicator />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input bar fixed at bottom */}
        <div
          className="px-4 py-3.5 border-t flex gap-2.5 items-center"
          style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-sidebar)" }}
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              indexStatus === "indexing"
                ? "Building index, please wait…"
                : indexStatus === "error"
                ? "Index failed — unable to ask questions"
                : "Ask anything about this paper…"
            }
            disabled={isLoading || indexStatus !== "ready"}
            className="input-surface flex-1 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || indexStatus !== "ready" || !inputValue.trim()}
            className="btn-primary w-10 h-10 rounded-lg text-base flex items-center justify-center flex-shrink-0 cursor-pointer"
            title="Send question"
          >
            ↑
          </button>
        </div>
      </div>
    </>
  );
}
