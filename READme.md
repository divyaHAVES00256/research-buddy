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

### 🤖 Multi-User AI Academic Paper Summarizer & Streaming RAG Assistant

<br/>

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111.0-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.6-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-Persistent-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![ChromaDB](https://img.shields.io/badge/ChromaDB-0.5.0-FF6B35?style=for-the-badge)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-SSE_Streaming-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Render-2496ED?style=for-the-badge&logo=docker&logoColor=white)

<br/>

![Status](https://img.shields.io/badge/Status-All%205%20Phases%20Complete-10b981?style=for-the-badge)
![CI](https://img.shields.io/badge/GitHub_Actions-8_pytest_tests-6c63ff?style=for-the-badge&logo=githubactions&logoColor=white)

<br/>

> *Upload a PDF or import from arXiv. Get TF-IDF keywords, structured summaries, and streaming RAG Q&A with page-level citations.*

<br/>

</div>

---

## 🔬 What is Research Buddy?

Research Buddy is a **multi-user full-stack AI assistant** for students and researchers. Create an account, upload any PDF or import a paper directly by **arXiv ID/URL**, and get reading statistics, per-section TF-IDF keywords, a 5-part structured summary, and a **live-streaming RAG chat** grounded in the paper with **page-level citations**.

| Phase | Feature | Status | Tech Added |
|-------|---------|--------|------------|
| **1** | Multi-user register/login, JWT auth, per-user isolation | ✅ Complete | `bcrypt`, `python-jose`, SQLite |
| **2** | PDF upload, arXiv ID/URL import, non-blocking background jobs | ✅ Complete | `httpx`, `asyncio.to_thread`, `BackgroundTasks` |
| **3** | Page-by-page chunking (`page_number` + `user_id`), TF-IDF, persistent ChromaDB | ✅ Complete | PyMuPDF, `scikit-learn`, `PersistentClient`, `all-MiniLM-L6-v2` |
| **4** | Streaming Q&A over SSE with page-level citations via `fetch` | ✅ Complete | `StreamingResponse`, Gemini 2.5 Flash, `ReadableStream` |
| **5** | Automated tests, CI pipeline, Docker & Render deployment | ✅ Complete | `pytest`, GitHub Actions, `Dockerfile`, `render.yaml` |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         BROWSER (Port 5173)                             │
│                                                                         │
│  AuthForm (JWT in localStorage) ──► POST /api/auth/register | /login    │
│                                                                         │
│  ┌─────────────┐  ┌──────────────────────────────────────────────────┐  │
│  │   Sidebar   │  │               Dashboard / Tabs                   │  │
│  │ • Dashboard │  │  /         UploadZone (PDF + arXiv) + Analysis   │  │
│  │ • History   │  │  /history  Saved papers list + Open / Delete     │  │
│  │ • Q&A Chat  │  │  /chat     Paper selector + SSE ChatPanel        │  │
│  │ • Settings  │  │  /settings Account, live backend health, logout  │  │
│  └─────────────┘  └──────────────────────────────────────────────────┘  │
└──────────────────────────────────│──────────────────────────────────────┘
                                   │ Authorization: Bearer <JWT>
┌──────────────────────────────────▼──────────────────────────────────────┐
│                       FASTAPI SERVER (Port 8000)                        │
│                                                                         │
│  auth.py       ──► /auth/register, /auth/login, /auth/me (bcrypt + JWT) │
│  database.py   ──► SQLite (users, papers) with user_id isolation        │
│  main.py       ──► /upload, /papers/arxiv, /papers, /papers/{id}, /ask  │
│                    └── BackgroundTasks + asyncio.to_thread()            │
│  nlp_utils.py  ──► Section splitter, TF-IDF keywords, heuristic summary │
│  rag_utils.py  ──► Page-aware chunking → all-MiniLM-L6-v2 → ChromaDB    │
│                    └── PersistentClient + user_id filter + Gemini SSE   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 File Structure

```
research_buddy/
├── .github/workflows/ci.yml   ← GitHub Actions CI (runs 8 pytest tests on push)
├── Dockerfile                 ← Container image for FastAPI backend
├── .dockerignore
├── render.yaml                ← Render Docker service blueprint
├── READme.md
│
├── backend/
│   ├── main.py                ← FastAPI endpoints, background ingestion, SSE /ask
│   ├── auth.py                ← bcrypt password hashing, JWT creation & get_current_user
│   ├── database.py            ← SQLite schema & user-scoped CRUD helpers
│   ├── nlp_utils.py           ← Section splitting, TF-IDF keywords, summary, stats
│   ├── rag_utils.py           ← Page-aware chunking, PersistentClient, Gemini SSE
│   ├── requirements.txt
│   ├── .env                   ← GEMINI_API_KEY & JWT_SECRET (never committed)
│   └── tests/
│       └── test_app.py        ← 8 pytest tests (auth, isolation, arXiv, speed, SSE)
│
└── frontend/
    ├── vite.config.js         ← Proxies /api/* → http://localhost:8000
    └── src/
        ├── App.jsx            ← Routes: /, /history, /chat, /settings
        ├── pages/
        │   └── Dashboard.jsx  ← Orchestrates auth, upload/arXiv, polling, tabs
        └── components/
            ├── AuthForm.jsx   ← Login & Register UI
            ├── Sidebar.jsx    ← Navigation across Dashboard, History, Chat, Settings
            ├── UploadZone.jsx ← Drag-and-drop PDF upload + arXiv ID/URL import
            ├── PaperCard.jsx  ← Paper metadata card
            ├── StatsBar.jsx   ← Word count, sections, reading time, keyword count
            ├── KeywordsPanel.jsx ← Per-section TF-IDF keyword chips
            ├── SummaryPanel.jsx  ← 5-field collapsible heuristic summary
            └── ChatPanel.jsx  ← Fetch SSE streaming chat + expandable page citations
```

---

## 🚀 Getting Started

### Prerequisites
* Python 3.10+
* Node.js 18+
* A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 1 — Environment Variables
Create `backend/.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_long_random_jwt_secret_here
```

### 2 — Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Open `http://localhost:8000/docs` to inspect all API endpoints.

### 3 — Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`, register an account, and upload a PDF or paste an arXiv ID (e.g., `1706.03762`).

---

## 🧪 Running Tests & Docker

```powershell
# Run the 8 pytest tests
backend\venv\Scripts\python.exe -m pytest backend\tests\test_app.py -v

# Build & run with Docker
docker build -t research-buddy .
docker run -p 8000:8000 --env-file backend/.env research-buddy
```

> **Render Deployment Note:** Free-tier container filesystems reset on sleep/redeploy. Mount a Render Persistent Disk and set `DATABASE_PATH=/data/research_buddy.db` and `CHROMA_PATH=/data/chroma_db` to preserve SQLite and ChromaDB data across deploys.

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/` | No | Health check |
| `POST` | `/auth/register` | No | Register user & return JWT |
| `POST` | `/auth/login` | No | Verify credentials & return JWT |
| `GET` | `/auth/me` | JWT | Return current user profile |
| `POST` | `/upload` | JWT | Upload PDF; runs extraction, TF-IDF & indexing in background |
| `POST` | `/papers/arxiv` | JWT | Import PDF by arXiv ID or URL; processes in background |
| `GET` | `/papers` | JWT | List current user's papers |
| `GET` | `/papers/{paper_id}` | JWT | Get paper status (`processing` / `ready` / `failed`), metadata & analysis |
| `DELETE` | `/papers/{paper_id}` | JWT | Delete paper from SQLite and ChromaDB |
| `POST` | `/ask` | JWT | Stream grounded RAG answer + page citations over SSE (`text/event-stream`) |
