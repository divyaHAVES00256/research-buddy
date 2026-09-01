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
![ChromaDB](https://img.shields.io/badge/ChromaDB-0.5-FF6B35?style=for-the-badge)
![Gemini](https://img.shields.io/badge/Gemini_1.5_Flash-Free_Tier-4285F4?style=for-the-badge&logo=google&logoColor=white)

<br/>

![Status](https://img.shields.io/badge/Status-Phase%203%20Complete-6c63ff?style=for-the-badge)
![Phase](https://img.shields.io/badge/Phases-3%20of%204-10b981?style=for-the-badge)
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
- [Phase 1 — PDF Upload & Extraction](#-phase-1--pdf-upload--extraction)
- [Phase 2 — ML Analysis](#-phase-2--ml-analysis)
- [Phase 3 — RAG Q&A](#-phase-3--rag-qa)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [File Structure](#-file-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Built By](#-built-by)

---

## 🔬 What is Research Buddy?

Research Buddy is a **full-stack AI assistant** for university students that makes dense academic papers accessible. Upload a paper — get back a plain-English summary, top keywords per section, reading statistics, and a chat interface to ask specific questions — all grounded in the actual paper text.

```
   Without Research Buddy                  With Research Buddy
────────────────────────────          ────────────────────────────
  📄 46-page PDF paper       ──►       📊 Auto-summary in seconds
  😵 3 hours reading                   🏷️ TF-IDF keywords per section
  🤔 Still confused                    📈 Word count, reading time
  📝 Patchy notes                      💬 Ask questions, get grounded answers
```

---

| Phase | Feature | Status | Tech Added |
|-------|---------|--------|------------|
| **1** | PDF upload, text extraction, dark dashboard | ✅ Complete | FastAPI, pdfplumber, React, Tailwind |
| **2** | TF-IDF keyword extraction, structured summary, stats | ✅ Complete | scikit-learn, NLTK |
| **3** | RAG Q&A — ask natural language questions about the paper | ✅ Complete | ChromaDB, sentence-transformers, Gemini 1.5 Flash |
| **4** | Paper history, user auth, streaming, deployment | 🔜 Next | PostgreSQL, JWT, Vercel, Railway |

---

## ✅ Phase 1 — PDF Upload & Extraction

The foundation layer. Handles everything from the moment a user drops a file to the moment the server confirms it is readable.

| Feature | Description |
|---------|-------------|
| **PDF Upload** | Drag-and-drop or click to select; validated client-side (type check) and server-side (text extractability) |
| **Text Extraction** | pdfplumber reads every page and returns full Unicode text |
| **Metadata** | Filename, word count, character count returned immediately |
| **Dark Dashboard** | Sidebar, upload zone, paper card — idle / uploading / success / error states all handled |

The upload flow is intentionally split into two sequential API calls (`/upload` then `/analyze`) so Phase 1 panels appear immediately while the heavier ML pipeline loads in the background — the user is never staring at a blank screen.

---

## ✅ Phase 2 — ML Analysis

The intelligence layer. Everything runs locally using classical ML — no LLM, no API cost, no rate limits.

| Feature | Description |
|---------|-------------|
| **Section Splitting** | Regex detects Abstract, Introduction, Methodology, Results, Conclusion headers. Falls back to 5 equal chunks if no headers found. |
| **TF-IDF Keywords** | Top 8 keywords per section using `TfidfVectorizer` with bigram support. Sentences used as mini-corpus so IDF stays meaningful within a single document. |
| **Structured Summary** | 5-field heuristic summary: Problem Statement, Methodology, Key Results, Limitations, Future Work — extracted by keyword-scanning sentences in each section. |
| **Stats Bar** | Word count, sections found, reading time (÷ 200 wpm), total keywords — displayed as 4 stat cards. |

---

## ✅ Phase 3 — RAG Q&A

The most technically impressive part. After a paper is analyzed, a chat panel appears where users can ask natural language questions and receive answers grounded in the paper's actual content.

### The RAG pipeline

```
PDF uploaded
    │
    ▼
POST /index
    ├── pdfplumber extracts full text
    ├── chunk_text() → ~300-word overlapping windows (50-word overlap)
    ├── all-MiniLM-L6-v2 embeds each chunk → 384-d float vectors
    └── ChromaDB stores chunks + embeddings in a named collection

User asks a question
    │
    ▼
POST /ask
    ├── Embed question with the same model → 384-d vector
    ├── ChromaDB cosine similarity search → top 4 most relevant chunks
    ├── RAG prompt: "Answer ONLY from the context below..."
    └── Gemini 1.5 Flash → grounded answer → chat bubble + collapsible sources
```

### Why RAG prevents hallucination

Without RAG, if you ask an LLM "What F1 score did the model achieve?", it guesses from training data and may invent a number. With RAG, the model reads the actual number from the actual paper. If the answer isn't in the retrieved chunks, it says so rather than fabricating one — because the prompt explicitly constrains it to the provided context.

| Feature | Description |
|---------|-------------|
| **Semantic search** | Question embedded with the same model used for indexing; top-4 chunks retrieved by cosine similarity |
| **Grounded answers** | Gemini 2.5 Flash answers using only retrieved context — hallucination-resistant by design |
| **Collapsible sources** | Each answer shows the exact chunks Gemini read, with similarity score, as expandable cards |

---

## 🏗️ Architecture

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
│                 │  ── Phase 1 + 2 results ──────────────────   │    │
│                 │  PaperCard · StatsBar · Keywords · Summary   │    │
│                 │                                              │    │
│                 │  ── RAG · Phase 3 ─────────────────────────  │    │
│                 │  ChatPanel ──► POST /api/index (on mount)    │    │
│                 │            └──► POST /api/ask  (per question)│    │
│                 └──────────────────────────────────────────────┘    │
└──────────────────────────────│──────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────┐
│                     FASTAPI SERVER (Port 8000)                      │
│                                                                     │
│  main.py                                                            │
│  ├── GET  /           health check                                  │
│  ├── POST /upload     pdfplumber → Phase 1 metadata                 │
│  ├── POST /analyze    pdfplumber → nlp_utils pipeline → Phase 2     │
│  ├── POST /index      pdfplumber → rag_utils.build_vector_index()   │
│  └── POST /ask        rag_utils.query_index() + generate_answer()   │
│                                                                     │
│       ┌────────────────────────┐    ┌──────────────────────────┐    │
│       │      rag_utils.py      │    │       nlp_utils.py       │    │
│       │  chunk_text()          │    │  split_into_sections()   │    │
│       │  build_vector_index()  │    │  extract_keywords_tfidf()│    │
│       │  query_index()         │    │  generate_summary()      │    │
│       │  generate_answer()     │    │  compute_stats()         │    │
│       │  [sentence-transformers│    └──────────────────────────┘    │
│       │   ChromaDB · Gemini]   │                                    │
│       └────────────────────────┘                                    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology | Version | Why This Choice |
|-------|-----------|---------|-----------------|
| 🐍 Language | Python | 3.11+ | Rich AI/ML ecosystem, async support |
| ⚡ API Framework | FastAPI | 0.111 | Async-native, Pydantic validation, auto-docs at `/docs` |
| 🚀 ASGI Server | Uvicorn | 0.29 | Production-grade async server, `--reload` for dev |
| 📄 PDF Parser | pdfplumber | 0.11 | Reliable text extraction across multi-column layouts |
| 🧠 ML / NLP | scikit-learn | 1.5 | `TfidfVectorizer` — keyword extraction, no LLM cost |
| 🗂️ Vector DB | ChromaDB | 0.5 | Embedded, zero-config, no server to run |
| 🔡 Embeddings | sentence-transformers | 3.0 | Local `all-MiniLM-L6-v2` — free, fast, 384-d vectors |
| ✨ LLM | Gemini 1.5 Flash | — | Free tier (15 RPM), grounded answer generation |
| 🔑 Config | python-dotenv | 1.0 | Keeps API keys out of source code and git |
| ⚛️ UI Framework | React | 18 | Component model, hooks, industry standard |
| ⚡ Build Tool | Vite | 5 | Sub-second HMR, dev proxy to backend |
| 🎨 CSS Framework | TailwindCSS | 3 | Utility-first, zero runtime overhead |

---

## 📁 File Structure

```
research-buddy/
│
├── 📄 .gitignore
├── 📄 README.md
│
├── 🐍 backend/
│   ├── main.py           ← GET /, POST /upload, /analyze, /index, /ask
│   ├── nlp_utils.py      ← TF-IDF, section splitting, summary generation, stats
│   ├── rag_utils.py      ← [Phase 3] chunking, embeddings, ChromaDB, Gemini
│   ├── .env              ← [Phase 3] GEMINI_API_KEY — never committed
│   └── requirements.txt
│
└── ⚛️  frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    │
    └── src/
        ├── App.jsx
        ├── index.css
        │
        ├── pages/
        │   └── Dashboard.jsx          ← orchestrates all phases, state management
        │
        └── components/
            ├── Sidebar.jsx            ← navigation
            ├── UploadZone.jsx         ← drag-and-drop file input
            ├── PaperCard.jsx          ← Phase 1 metadata display
            ├── StatsBar.jsx           ← Phase 2 stats (words, sections, reading time)
            ├── KeywordsPanel.jsx      ← Phase 2 TF-IDF keyword chips by section
            ├── SummaryPanel.jsx       ← Phase 2 5-field expandable summary
            └── ChatPanel.jsx          ← [Phase 3] full RAG chat interface
```

---

## 🚀 Getting Started

### Prerequisites

```bash
python --version   # 3.11+ required
node --version     # 18+ required
```

### 1 — Clone

```bash
git clone https://github.com/your-username/research-buddy.git
cd research-buddy
```

### 2 — Gemini API Key (free, Phase 3)

1. Go to **https://aistudio.google.com/app/apikey** → create a key (no credit card needed)
2. Create `backend/.env`:
```
GEMINI_API_KEY=your_key_here
```

### 3 — Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
# ⚠️ First run downloads all-MiniLM-L6-v2 (~90MB) — cached after that
uvicorn main:app --reload --port 8000
```

✅ Confirm: `http://localhost:8000/docs` shows 5 endpoints.

### 4 — Frontend

```bash
cd frontend
npm install
npm run dev
```

🌐 Open **http://localhost:5173** — upload any academic PDF.

> **Phase 3 tip:** After uploading, wait for the chat panel badge to turn green ("Ready") before typing a question — ChromaDB is building the vector index in the background.

---

## 📡 API Reference

### `GET /`
Health check — confirms the server is running.

### `POST /upload`
Extracts text and metadata from a PDF. Phase 1.

**Request:** `multipart/form-data`, field `file`

```json
{
  "filename": "paper.pdf",
  "char_count": 58302,
  "word_count": 9241,
  "status": "uploaded"
}
```

### `POST /analyze`
Full ML pipeline — section splitting, TF-IDF keywords, structured summary, stats. Phase 2.

**Request:** `multipart/form-data`, field `file`

```json
{
  "filename": "paper.pdf",
  "stats": { "word_count": 9241, "section_count": 5, "reading_time_minutes": 46 },
  "keywords": { "abstract": ["attention mechanism", "sequence transduction"] },
  "summary": {
    "problem_statement": "...",
    "methodology": "...",
    "key_results": "...",
    "limitations": "...",
    "future_work": "..."
  },
  "status": "analyzed"
}
```

### `POST /index` ⭐ Phase 3
Chunks the paper, embeds each chunk with `all-MiniLM-L6-v2`, stores in ChromaDB.

**Request:** `multipart/form-data`, fields `paper_id` (string) + `file`

```json
{
  "paper_id": "attention_is_all_you_need",
  "chunks_indexed": 87,
  "collection_exists": true,
  "status": "indexed"
}
```

### `POST /ask` ⭐ Phase 3
Embeds the question, retrieves the top-4 similar chunks, calls Gemini to generate a grounded answer.

**Request:** `application/json`
```json
{ "paper_id": "attention_is_all_you_need", "question": "What dataset was used?" }
```

**Response:**
```json
{
  "question": "What dataset was used?",
  "answer": "The authors trained on the WMT 2014 English-German dataset...",
  "sources": [
    { "text": "We trained on the standard WMT 2014...", "chunk_index": 34, "distance": 0.18 }
  ],
  "status": "success"
}
```

---

## 📋 .gitignore Reference

| Pattern | Reason |
|---------|--------|
| `venv/` | Python virtual environment — rebuilt per developer |
| `__pycache__/` | Auto-generated bytecode |
| `.env` | API keys — never commit |
| `node_modules/` | npm packages — restored via `npm install` |
| `frontend/dist/` | Vite build output |
| `*.pdf` | User-uploaded files — never commit user data |
| `chroma_db/` | Vector database files |

---

<div align="center">

---

### 💜 Built By

```
                                                   ██████╗ ██╗██╗   ██╗██╗   ██╗ █████╗ 
                                                   ██╔══██╗██║██║   ██║╚██╗ ██╔╝██╔══██╗
                                                   ██║  ██║██║██║   ██║ ╚████╔╝ ███████║
                                                   ██║  ██║██║╚██╗ ██╔╝  ╚██╔╝  ██╔══██║
                                                   ██████╔╝██║ ╚████╔╝    ██║   ██║  ██║
                                                   ╚═════╝ ╚═╝  ╚═══╝     ╚═╝   ╚═╝  ╚═╝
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