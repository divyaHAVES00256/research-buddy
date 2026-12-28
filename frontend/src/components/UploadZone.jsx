// frontend/src/components/UploadZone.jsx
// Drag-and-drop PDF upload and arXiv import component.

import { useState, useRef } from "react";

export default function UploadZone({ onFileSelected, onArxivSubmit, uploadState, onReset }) {
  const [isDragging, setIsDragging] = useState(false);
  const [arxivInput, setArxivInput] = useState("");
  const fileInputRef = useRef(null);

  function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndUpload(file);
  }

  function handleInputChange(e) {
    const file = e.target.files?.[0];
    if (file) validateAndUpload(file);
    e.target.value = "";
  }

  function validateAndUpload(file) {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      alert("Please upload a PDF file. Other file types are not supported.");
      return;
    }

    onFileSelected(file);
  }

  function handleArxivFormSubmit(e) {
    e.preventDefault();
    if (arxivInput.trim() && onArxivSubmit) {
      onArxivSubmit(arxivInput.trim());
    }
  }

  if (uploadState === "uploading" || uploadState === "processing") {
    return (
      <div
        className="rounded-xl border-2 border-dashed p-7 flex flex-col items-center gap-3"
        style={{ borderColor: "var(--color-accent-border)", backgroundColor: "var(--color-accent-soft)" }}
      >
        <div
          className="w-8 h-8 rounded-full border-2 border-transparent animate-spin"
          style={{
            borderTopColor: "var(--color-accent)",
            borderRightColor: "var(--color-accent-border)",
          }}
        />
        <p className="text-sm font-medium text-center" style={{ color: "var(--color-text-primary)" }}>
          {uploadState === "uploading"
            ? "Uploading PDF…"
            : "Processing PDF in background (extracting, summarizing, indexing)…"}
        </p>
        <p className="text-xs text-center" style={{ color: "var(--color-text-secondary)" }}>
          You can continue navigating while your paper is prepared
        </p>
      </div>
    );
  }

  if (uploadState === "success") {
    return (
      <div
        className="rounded-xl border px-5 py-3.5 flex items-center justify-between gap-3"
        style={{ backgroundColor: "var(--color-success-soft)", borderColor: "var(--color-success-border)" }}
      >
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2.2" className="w-5 h-5 flex-shrink-0">
            <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div>
            <p className="text-sm font-medium" style={{ color: "var(--color-success)" }}>
              Paper ready
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-text-secondary)" }}>
              Summary, keywords, and Q&amp;A are loaded below
            </p>
          </div>
        </div>
        <button
          onClick={onReset}
          className="text-sm px-4 py-2 rounded-lg font-medium border cursor-pointer transition-colors hover:bg-white/5"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
            color: "var(--color-text-primary)",
          }}
        >
          Upload Another
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        className="rounded-xl border-2 border-dashed p-7 flex flex-col items-center gap-3 cursor-pointer transition-colors duration-200"
        style={{
          borderColor: isDragging ? "var(--color-accent)" : "var(--color-border)",
          backgroundColor: isDragging ? "var(--color-accent-soft)" : "transparent",
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: "var(--color-accent-soft)",
            color: "var(--color-accent)",
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="17 8 12 3 7 8" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="12" y1="3" x2="12" y2="15" strokeLinecap="round" />
          </svg>
        </div>

        <div className="text-center">
          <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
            {isDragging ? "Drop your PDF here" : "Drag & drop a PDF paper"}
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--color-text-secondary)" }}>
            or{" "}
            <span className="underline underline-offset-2" style={{ color: "var(--color-accent)" }}>
              click to browse
            </span>{" "}
            your files · PDF up to 500 pages
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleInputChange}
          className="hidden"
          aria-label="Upload PDF file"
        />
      </div>

      {/* Import by arXiv ID or URL */}
      <form
        onSubmit={handleArxivFormSubmit}
        className="rounded-xl border p-3.5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
        style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
      >
        <span className="text-xs font-medium px-1 flex-shrink-0" style={{ color: "var(--color-text-secondary)" }}>
          Import from arXiv
        </span>
        <input
          type="text"
          value={arxivInput}
          onChange={(e) => setArxivInput(e.target.value)}
          placeholder="Paste arXiv ID or URL (e.g. 1706.03762)"
          className="input-surface flex-1 rounded-lg px-3.5 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={!arxivInput.trim()}
          className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
        >
          Import Paper
        </button>
      </form>
    </div>
  );
}
