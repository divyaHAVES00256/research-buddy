<div align="center">

<br/>

 ```
                         ██████╗ ███████╗███████╗███████╗ █████╗ ██████╗  ██████╗██╗  ██╗
                         ██╔══██╗██╔════╝██╔════╝██╔════╝██╔══██╗██╔══██╗██╔════╝██║  ██║
                         ██████╔╝█████╗  ███████╗█████╗  ███████║██████╔╝██║     ███████║
                         ██╔══██╗██╔══╝  ╚════██║██╔══╝  ██╔══██║██╔══██╗██║     ██╔══██║
                         ██║  ██║███████╗███████║███████╗██║  ██║██║  ██║╚██████╗██║  ██║
                         ╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝
                                                                                     
                              ██████╗ ██╗   ██╗██████╗ ██████╗ ██╗   ██╗
                              ██╔══██╗██║   ██║██╔══██╗██╔══██╗╚██╗ ██╔╝
                              ██████╔╝██║   ██║██║  ██║██║  ██║ ╚████╔╝ 
                              ██╔══██╗██║   ██║██║  ██║██║  ██║  ╚██╔╝  
                              ██████╔╝╚██████╔╝██████╔╝██████╔╝   ██║   
                              ╚═════╝  ╚═════╝ ╚═════╝ ╚═════╝    ╚═╝   
```

### 🤖 AI-Powered Academic Paper Summarizer & Q&A Assistant

<br/>

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.5-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)

<br/>

![Status](https://img.shields.io/badge/Status-Phase%202%20Complete-6c63ff?style=for-the-badge)
![Phase](https://img.shields.io/badge/Phases-2%20of%204-10b981?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)
![Platform](https://img.shields.io/badge/Platform-Web-e2e8f0?style=for-the-badge)

<br/>

> *Upload a research paper. Get summaries, keywords, and AI-powered Q&A — built for university students.*

<br/>

</div>

---

## 📑 Table of Contents

- [What is Research Buddy?](#-what-is-research-buddy)
- [Roadmap — 4 Phases](#-roadmap--4-phases)
- [Phase 1 — What's Built](#-phase-1--whats-built)
- [Phase 2 — What's Built](#-phase-2--whats-built)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [File Structure](#-file-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Built By](#-built-by)

---

## 🔬 What is Research Buddy?

Research Buddy is a **full-stack AI assistant** for university students that makes dense academic papers accessible. Upload a paper — get back a plain-English summary, top keywords per section, reading statistics, and (in Phase 3) a chat interface to ask specific questions — all grounded in the actual paper text.

```
   Without Research Buddy                  With Research Buddy
────────────────────────────          ────────────────────────────
  📄 46-page PDF paper       ──►       📊 Auto-summary in seconds
  😵 3 hours reading                   🏷️ TF-IDF keywords per section
  🤔 Still confused                    📈 Word count, reading time
  📝 Patchy notes                      💬 (Phase 3) Ask questions, get answers
```

---

## 🗺️ Roadmap — 4 Phases

```
┌─────────────────────────────────────────────────────────────────────┐
│                     RESEARCH BUDDY ROADMAP                          │
├──────────────┬──────────────┬──────────────┬────────────────────────┤
│   PHASE 1    │   PHASE 2    │   PHASE 3    │       PHASE 4          │
│  ✅ DONE     │  ✅ DONE     │  🔜 NEXT     │      🔜 FUTURE         │
├──────────────┼──────────────┼──────────────┼────────────────────────┤
│              │              │              │                        │
│  PDF Upload  │  TF-IDF      │  RAG         │  Paper History         │
│  Text Extract│  Keywords    │  Gemini API  │  Multi-paper search    │
│  Metadata    │  Structured  │  Vector DB   │  Citation graph        │
│  Dark UI     │  Summary     │  Chat UI     │  Export to notes       │
│              │  Stats Bar   │              │                        │
│              │  Keyword UI  │              │                        │
├──────────────┴──────────────┴──────────────┴────────────────────────┤
│  Progress: ████████░░░░░░░░░░░░░░░░░░░░░░░  50%                     │
└─────────────────────────────────────────────────────────────────────┘
```

| Phase | Feature | Status | Tech Added |
|-------|---------|--------|------------|
| **1** | PDF upload, text extraction, dark dashboard | ✅ Complete | FastAPI, PyMuPDF, React, Tailwind |
| **2** | TF-IDF keyword extraction, AI summarisation | ✅ Complete | scikit-learn, Claude API |
| **3** | RAG Q&A — ask questions about the paper | ✅ Complete | ChromaDB, sentence-transformers |
| **4** | Paper history, multi-doc search, export | 🔜 Future | SQLite, FAISS |

---

## ✅ Phase 1 — What's Built

- **PDF Upload** — drag-and-drop or click to select; validated client-side and server-side
- **Text Extraction** — PyMuPDF reads every page and returns full Unicode text
- **Metadata** — filename, page count, word count, title guess (first line of text)
- **Text Preview** — first 5,000 characters shown in a monospace panel
- **Dark Dashboard** — sidebar, upload zone, paper card, all states (idle / uploading / success / error)

---

## ✅ Phase 2 — What's Built

Phase 2 adds the **ML intelligence layer** — the app now understands what a paper is *about*, not just its raw text. No LLM is used; everything runs locally using classical ML techniques.

### New features at a glance

| Feature | Description |
|---------|-------------|
| **Section Splitting** | Regex detects Abstract, Introduction, Methodology, Results, Conclusion headers automatically. Falls back to 5 equal chunks if no headers found. |
| **TF-IDF Keywords** | Top 8 keywords extracted per section using `TfidfVectorizer` with bigram support. Sentences used as mini-corpus so IDF stays meaningful within a single section. |
| **Structured Summary** | 5-field heuristic summary: Problem Statement, Methodology, Key Results, Limitations, Future Work — extracted from section text and keyword-scanned sentences. |
| **Stats Bar** | Word count, sections found, reading time (÷200 wpm), total keywords — displayed as 4 stat cards. |


### Two sequential API calls

`/upload` (Phase 1) and `/analyze` (Phase 2) are called back-to-back, not merged. This means Phase 1 panels appear immediately while the ML pipeline loads in the background — the user is never staring at a blank screen.

```
User drops PDF
     │
     ├──► POST /api/upload  ──► Phase 1 panels appear instantly 
     │
     └──► POST /api/analyze ──► "Running TF-IDF…" spinner
                                Phase 2 panels fade + slide in when ready ✨
```

---

## 🏗️ Architecture

### System Architecture — Phase 2

```
┌─────────────────────────────────────────────────────────────────────┐
│                        BROWSER (Port 5173)                          │
│                                                                     │
│  ┌───────────┐  ┌──────────────────────────────────────────────┐    │
│  │  Sidebar  │  │              Dashboard Page                  │    │
│  │           │  │                                              │    │
│  │ Nav links │  │  UploadZone ──► POST /api/upload             │    │
│  │ Phase bar │  │             └──► POST /api/analyze           │    │
│  └───────────┘  │                                              │    │
│                 │  ── Phase 1 results ──────────────────────   │    │
│                 │  PaperCard · Text Preview · Stats row        │    │
│                 │                                              │    │
│                 │  ── ML Analysis · Phase 2 ────────────────   │    │
│                 │  StatsBar · KeywordsPanel · SummaryPanel     │    │
│                 └──────────────────────────────────────────────┘    │
└──────────────────────────────│──────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────┐
│                     FASTAPI SERVER (Port 8000)                      │
│                                                                     │
│  main.py                                                            │
│  ├── GET  /           health check                                  │
│  ├── POST /upload     PyMuPDF → Phase 1                             │
│  └── POST /analyze    PyMuPDF → nlp_utils pipeline → Phase 2        │
│                                    │                                │
│              ┌─────────────────────▼──────────────────┐             │
│              │            nlp_utils.py                │             │
│              │  split_into_sections()                 │             │
│              │  extract_keywords_tfidf()  ← sklearn   │             │
│              │  generate_structured_summary()         │             │
│              │  compute_stats()                       │             │
│              └────────────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
```

### Full Phase 2 Data Flow

```
PDF bytes
    │
    ▼
extract_text_from_pdf()     ← PyMuPDF
    │
    ▼
split_into_sections()       ← 5 equal chunks
    │                          
    │
    ├──► extract_keywords_tfidf()
    │         section text → split into sentences
    │         sentences → TfidfVectorizer(stop_words, ngram_range=(1,2))
    │         fit_transform → score matrix → np.sum → argsort → top 8
    │
    ├──► generate_structured_summary()
    │         problem_statement  
    │         methodology                       
    │         key_results                           
    │         limitations        
    │         future_work        
    │
    └──► compute_stats()
              word_count, section_count, reading_time (÷200 wpm), char_count
                  │
                  ▼
             /analyze returns JSON
                  │
        ┌─────────┼──────────┐
        ▼         ▼          ▼
    StatsBar  KeywordsPanel  SummaryPanel
```

---

## 🛠️ Tech Stack

| Layer | Technology | Version | Why This Choice |
|-------|-----------|---------|-----------------|
| 🐍 Language | Python | 3.11+ | Fastest CPython, best error messages, rich AI ecosystem |
| ⚡ API Framework | FastAPI | 0.111 | Async-native, auto-validation, auto-docs at `/docs` |
| 🚀 ASGI Server | Uvicorn | 0.29 | Production-grade async server, `--reload` for dev |
| 📄 PDF Parser | PyMuPDF (fitz) | 1.24 | Fastest + most accurate — used in production PDF viewers |
| 🧠 ML / NLP | scikit-learn | 1.5 | `TfidfVectorizer` — battle-tested keyword extraction, no LLM cost |
| 🔢 Numerics | numpy | 1.26 | Score aggregation from sparse TF-IDF matrix (`np.asarray`, `argsort`) |
| 📦 File Parsing | python-multipart | 0.0.9 | Required by FastAPI to parse multipart/form-data uploads |
| ⚛️ UI Framework | React | 18 | Component model, massive ecosystem, industry standard |
| ⚡ Build Tool | Vite | 5 | Sub-second HMR, proxy config, replaces deprecated CRA |
| 🎨 CSS Framework | TailwindCSS | 3 | Utility-first, co-located styles, zero runtime overhead |
| 🌐 HTTP Client | Axios | 1.7 | Clean API, `FormData` support, better errors than `fetch` |
| 🗺️ Router | React Router DOM | 6 | Industry-standard client routing, hooks-based API |

---

## 📁 File Structure

```
research-buddy/
│
├── 📄 .gitignore
├── 📄 README.md
│
├── 🐍 backend/
│   ├── main.py           ← FastAPI: GET /, POST /upload, POST /analyze
│   ├── nlp_utils.py      ← [NEW Phase 2] All NLP/ML logic
│   └── requirements.txt  ← [UPDATED Phase 2] Added scikit-learn + numpy
│
└── ⚛️  frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── package.json
    │
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        │
        ├── pages/
        │   └── Dashboard.jsx      ← [MODIFIED Phase 2] Calls /analyze, renders new panels
        │
        └── components/
            ├── Sidebar.jsx        ← unchanged
            ├── UploadZone.jsx     ← unchanged
            ├── PaperCard.jsx      ← unchanged
            ├── StatsBar.jsx       ← [NEW Phase 2] 4-stat card row
            ├── KeywordsPanel.jsx  ← [NEW Phase 2] TF-IDF keyword chips by section
            └── SummaryPanel.jsx   ← [NEW Phase 2] 5-field expandable accordion
```

---

## 🚀 Getting Started

### Prerequisites

```bash
python --version   # 3.11+ required
node --version     # 18+ required
npm --version
```

### 1 — Clone

```bash
git clone https://github.com/your-username/research-buddy.git
cd research-buddy
```

### 2 — Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

✅ Confirm: `http://localhost:8000/docs` should show 3 endpoints (GET /, POST /upload, POST /analyze).

### 3 — Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4 — Use the App

🌐 Open **http://localhost:5173** and upload any academic PDF.

- Phase 1 results appear immediately
- Phase 2 ML analysis loads in the background and fades in below the divider

---

## 📡 API Reference

### `GET /`
Health check.

```json
{ "message": "Research Buddy API is running", "version": "2.0" }
```

---

### `POST /upload`
Extract raw text and metadata from a PDF. Phase 1 — unchanged.

**Request:** `multipart/form-data`, field name `file`.

```json
{
  "status": "success",
  "filename": "paper.pdf",
  "title_guess": "Attention Is All You Need",
  "page_count": 15,
  "word_count": 9241,
  "raw_text": "first 5000 chars...",
  "full_text": "complete text..."
}
```

| Code | Reason |
|------|--------|
| `400` | Not a PDF |
| `422` | Corrupt or unparseable file |

---

### `POST /analyze` ⭐ New in Phase 2
Full ML pipeline — sections, keywords, summary, stats.

**Request:** `multipart/form-data`, field name `file`.

```json
{
  "filename": "paper.pdf",
  "status": "success",
  "stats": {
    "word_count": 9241,
    "section_count": 5,
    "reading_time_minutes": 46,
    "char_count": 58302
  },
  "sections": {
    "abstract":     "The dominant sequence transduction models...",
    "introduction": "Recurrent neural networks, long short-term memory...",
    "methodology":  "Most competitive neural sequence transduction models...",
    "results":      "We trained on the standard WMT 2014 dataset...",
    "conclusion":   "In this work, we presented the Transformer..."
  },
  "keywords": {
    "abstract":     ["attention mechanism", "sequence transduction", "encoder decoder"],
    "introduction": ["recurrent neural", "sequential computation", "long-term dependency"],
    "methodology":  ["multi-head attention", "positional encoding", "query key value"],
    "results":      ["bleu score", "english german", "training cost"],
    "conclusion":   ["attention based", "future work", "machine translation"]
  },
  "summary": {
    "problem_statement": "The dominant sequence transduction models are based on complex recurrent...",
    "methodology":       "The Transformer follows an encoder-decoder structure using stacked self-attention...",
    "key_results":       "On WMT 2014 English-to-German, the big transformer outperforms all previous models...",
    "limitations":       "Not explicitly stated in this paper.",
    "future_work":       "We plan to apply the Transformer to other tasks beyond machine translation..."
  }
}
```

| Code | Reason |
|------|--------|
| `400` | Not a PDF |
| `500` | Analysis failed — paper may be scanned/image-only, too short, or corrupt |

---

## 📋 .gitignore Reference

```
research-buddy/
├── .gitignore     ← place at root — covers both backend & frontend
```

| Pattern | Reason |
|---------|--------|
| `venv/` | Python virtual environment — rebuilt per developer |
| `__pycache__/` | Auto-generated bytecode |
| `.env` | Secrets and API keys |
| `node_modules/` | npm packages — restored via `npm install` |
| `frontend/dist/` | Vite build output |
| `*.pdf` | User-uploaded files — never commit user data |
| `.DS_Store` | macOS metadata |
| `chroma_db/` | Phase 3 vector database — large binary files |

---

## 🔮 What's Coming in Phase 3

```
Phase 3 will add:

  💬  RAG Q&A Chat Interface
      └─ Ask questions directly about the uploaded paper
      └─ Answers grounded in actual paper text (no hallucination)
      └─ New endpoint: POST /chat

  🗂️  ChromaDB Vector Store
      └─ Paper text chunked into overlapping segments
      └─ Each chunk embedded using sentence-transformers
      └─ Stored locally in ChromaDB for semantic search

  🔍  Retrieval-Augmented Generation
      └─ Question → embedding → top-k relevant chunks retrieved
      └─ Chunks + question → Claude API → grounded answer
      └─ Citations show which section the answer came from
```

---

<div align="center">

---

### 💜 Built By

```
<<<<<<< HEAD
                                                   ██████╗ ██╗██╗   ██╗██╗   ██╗ █████╗ 
                                                   ██╔══██╗██║██║   ██║╚██╗ ██╔╝██╔══██╗
                                                   ██║  ██║██║██║   ██║ ╚████╔╝ ███████║
                                                   ██║  ██║██║╚██╗ ██╔╝  ╚██╔╝  ██╔══██║
                                                   ██████╔╝██║ ╚████╔╝    ██║   ██║  ██║
                                                   ╚═════╝ ╚═╝  ╚═══╝     ╚═╝   ╚═╝  ╚═╝
=======
                                                                 ██████╗ ██╗██╗   ██╗██╗   ██╗ █████╗ 
                                                                 ██╔══██╗██║██║   ██║╚██╗ ██╔╝██╔══██╗
                                                                 ██║  ██║██║██║   ██║ ╚████╔╝ ███████║
                                                                 ██║  ██║██║╚██╗ ██╔╝  ╚██╔╝  ██╔══██║
                                                                 ██████╔╝██║ ╚████╔╝    ██║   ██║  ██║
                                                                 ╚═════╝ ╚═╝  ╚═══╝     ╚═╝   ╚═╝  ╚═╝
>>>>>>> 4843d86 (update readme for phase 2)
```
BTech CSE · Netaji Subhas University Of Technology, Delhi

<br/>

![NSUT](https://img.shields.io/badge/NSUT-Delhi-6c63ff?style=for-the-badge)
![BTech](https://img.shields.io/badge/BTech-CSE-10b981?style=for-the-badge)
![Made with](https://img.shields.io/badge/Made%20with-💜-e2e8f0?style=for-the-badge)

<br/>

*Project · Building something that matters for students*

---

</div>
