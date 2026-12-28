# backend/main.py
import asyncio
import io
import json
import re
import os
import uuid

import httpx
from fastapi import BackgroundTasks, Depends, FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import fitz                        #PyMuPDF
from pydantic import BaseModel
from auth import get_current_user, router as auth_router
from database import (
    create_paper,
    delete_user_paper,
    get_user_paper,
    init_db,
    list_user_papers,
    update_paper_failed,
    update_paper_ready,
)
from nlp_utils import (
    split_into_sections,
    extract_keywords_tfidf,
    generate_structured_summary,
    compute_stats,
)
from rag_utils import (
    build_vector_index,
    delete_vector_index,
    generate_answer,
    get_collection_info,
    query_index,
    stream_answer_sse,
)


app = FastAPI(
    title="Research Buddy API",
    version="1.0.0",
    description="An AI-powered API for assisting with academic research, literature analysis, and research paper workflows.",
)

init_db()
app.include_router(auth_router)

# Add CORS middleware 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  
    allow_credentials=True,
    allow_methods=["*"],    
    allow_headers=["*"],    
)
    

# SHARED HELPER FUNCTIONS
MAX_PDF_PAGES = 500


def extract_pdf_title(doc: fitz.Document, fallback_text: str) -> str:
    """Prefer PDF metadata title or Page 1's largest-font text so authors aren't appended."""
    meta_title = (doc.metadata or {}).get("title", "").strip()
    if meta_title and not meta_title.lower().endswith(".pdf") and len(meta_title) > 3:
        return meta_title

    # Inspect Page 1 spans by font size; titles use the largest font on the first page
    if len(doc) > 0:
        spans = []
        for block in doc[0].get_text("dict").get("blocks", []):
            for line in block.get("lines", []):
                for span in line.get("spans", []):
                    text = span.get("text", "").strip()
                    if text:
                        spans.append((span.get("size", 0), text))
        if spans:
            max_size = max(size for size, _ in spans)
            title_parts = [text for size, text in spans if size >= max_size - 0.5]
            joined = " ".join(title_parts).strip()
            if len(joined) > 3:
                return joined

    return guess_title(fallback_text)


def extract_arxiv_id(raw_input: str) -> str | None:
    """Extract an arXiv ID from a bare ID or arxiv.org URL."""
    text = raw_input.strip()
    # Matches modern IDs (e.g. 1706.03762 or 1706.03762v2) and legacy IDs (hep-th/9901001)
    match = re.search(
        r"(?:arxiv\.org/(?:abs|pdf)/)?(\d{4}\.\d{4,5}(?:v\d+)?|[a-z-]+/\d{7}(?:v\d+)?)(?:\.pdf)?",
        text,
        re.IGNORECASE,
    )
    return match.group(1) if match else None


def _process_pdf_sync(paper_id: str, user_id: int, file_bytes: bytes) -> None:
    """Run CPU-heavy PDF extraction, NLP analysis, and vector indexing in a worker thread."""
    doc = fitz.open(stream=io.BytesIO(file_bytes), filetype="pdf")
    try:
        page_count = len(doc)
        if page_count > MAX_PDF_PAGES:
            raise ValueError(f"PDF has {page_count} pages. Maximum allowed is {MAX_PDF_PAGES} pages.")

        pages = [
            (i + 1, clean_text(doc[i].get_text()))
            for i in range(page_count)
        ]
        full_text_preview = "\n\n".join(text for _, text in pages if text)
        title_guess = extract_pdf_title(doc, full_text_preview)
    finally:
        doc.close()

    full_text = full_text_preview
    if not full_text.strip():
        raise ValueError("No text could be extracted. The PDF may be scanned/image-only.")

    word_count = len(full_text.split())

    sections = split_into_sections(full_text)
    keywords = extract_keywords_tfidf(sections, top_n=8)
    summary = generate_structured_summary(full_text, sections)
    stats = compute_stats(full_text, sections)

    build_vector_index(paper_id, user_id, pages)

    analysis_payload = json.dumps({
        "stats": stats,
        "sections": sections,
        "keywords": keywords,
        "summary": summary,
    })
    update_paper_ready(
        paper_id=paper_id,
        title_guess=title_guess,
        page_count=page_count,
        word_count=word_count,
        raw_text=full_text[:5000],
        analysis_json=analysis_payload,
    )


async def process_pdf_background(paper_id: str, user_id: int, file_bytes: bytes) -> None:
    """Offload CPU-bound ingestion to a thread so the async event loop stays responsive."""
    try:
        await asyncio.to_thread(_process_pdf_sync, paper_id, user_id, file_bytes)
    except Exception as exc:
        update_paper_failed(paper_id, str(exc))


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Open a PDF from raw bytes using PyMuPDF and concatenate text from all pages into a single string.
    """
    # fitz.open needs to know the stream type via the 'filetype' hint
    pdf_document = fitz.open(stream=file_bytes, filetype="pdf")
    full_text = ""
    for page in pdf_document:
        full_text += page.get_text()  # extracts plain Unicode text from the page
    pdf_document.close()
    return full_text

def clean_text(raw: str) -> str:
    """
    Clean up text extracted from a PDF.
    """
    text = raw.replace("\u00ad", "")
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"(?<!\n)\n(?!\n)", " ", text)
    text = re.sub(r" {2,}", " ", text)
    return text.strip()


def make_paper_id(filename: str) -> str:
    """
    Create a safe paper_id from the uploaded filename.
    """
    base = filename.rsplit(".", 1)[0]
    safe = re.sub(r"[^a-zA-Z0-9._-]+", "-", base)
    safe = safe.strip("._-")[:50] or "paper"
    unique = uuid.uuid4().hex
    return f"{safe}-{unique}"


def guess_title(text: str) -> str:
    """
    Attempt to guess the paper title from the first non-empty line of text.
    """
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    if lines:
        return lines[0][:120]
    return "Unknown Title"


# health check endpoint
@app.get("/")
def health_check():
    return {"status": "ok", "message": "Research Buddy API is running"}


@app.get("/papers")
def list_papers(current_user: dict = Depends(get_current_user)):
    return {"papers": list_user_papers(current_user["id"])}


@app.get("/papers/{paper_id}")
def get_paper(paper_id: str, current_user: dict = Depends(get_current_user)):
    paper = get_user_paper(paper_id, current_user["id"])
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found.")
    raw_analysis = paper.pop("analysis_json", None)
    paper["analysis"] = json.loads(raw_analysis) if raw_analysis else None
    return paper


@app.delete("/papers/{paper_id}")
def delete_paper(paper_id: str, current_user: dict = Depends(get_current_user)):
    deleted = delete_user_paper(paper_id, current_user["id"])
    if not deleted:
        raise HTTPException(status_code=404, detail="Paper not found.")
    delete_vector_index(paper_id)
    return {"status": "deleted", "paper_id": paper_id}


# PHASE 1 & 2 - /upload AND /papers/arxiv ENDPOINTS

# PDF upload endpoint
# Validates PDF & 500-page limit, then processes text + analysis + indexing in the background
@app.post("/upload")
async def upload_pdf(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    if (
        file.content_type != "application/pdf"
        and not file.filename.lower().endswith(".pdf")
    ):
        raise HTTPException(
            status_code=400,
            detail=f"Only PDF files are accepted. Got: {file.content_type}"
        )

    file_bytes = await file.read()

    try:
        doc = fitz.open(stream=io.BytesIO(file_bytes), filetype="pdf")
        page_count = len(doc)
        doc.close()
    except Exception as e:
        raise HTTPException(
            status_code=422,
            detail=f"Could not parse PDF. The file may be corrupted. Error: {str(e)}"
        )

    if page_count > MAX_PDF_PAGES:
        raise HTTPException(
            status_code=400,
            detail=f"PDF has {page_count} pages. Maximum allowed is {MAX_PDF_PAGES} pages."
        )

    paper_id = make_paper_id(file.filename)
    create_paper(
        paper_id=paper_id,
        user_id=current_user["id"],
        filename=file.filename,
        title_guess=file.filename,
        page_count=page_count,
        word_count=0,
        status="processing",
    )
    background_tasks.add_task(process_pdf_background, paper_id, current_user["id"], file_bytes)

    return {
        "status": "processing",
        "paper_id": paper_id,
        "filename": file.filename,
        "page_count": page_count,
    }


class ArxivRequest(BaseModel):
    arxiv_input: str


@app.post("/papers/arxiv")
async def import_arxiv_paper(
    request: ArxivRequest,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user),
):
    arxiv_id = extract_arxiv_id(request.arxiv_input)
    if not arxiv_id:
        raise HTTPException(status_code=400, detail="Invalid arXiv ID or URL.")

    pdf_url = f"https://arxiv.org/pdf/{arxiv_id}.pdf"
    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=30.0) as client:
            resp = await client.get(pdf_url, headers={"User-Agent": "ResearchBuddy/1.0"})
            if resp.status_code != 200 or not resp.content:
                raise HTTPException(
                    status_code=404,
                    detail=f"Could not download arXiv paper '{arxiv_id}' (HTTP {resp.status_code}).",
                )
            file_bytes = resp.content
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"arXiv request failed: {str(e)}")

    try:
        doc = fitz.open(stream=io.BytesIO(file_bytes), filetype="pdf")
        page_count = len(doc)
        doc.close()
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Downloaded arXiv file is not a valid PDF: {str(e)}")

    if page_count > MAX_PDF_PAGES:
        raise HTTPException(
            status_code=400,
            detail=f"PDF has {page_count} pages. Maximum allowed is {MAX_PDF_PAGES} pages.",
        )

    filename = f"arxiv_{arxiv_id.replace('/', '_')}.pdf"
    paper_id = make_paper_id(filename)
    create_paper(
        paper_id=paper_id,
        user_id=current_user["id"],
        filename=filename,
        title_guess=f"arXiv:{arxiv_id}",
        page_count=page_count,
        word_count=0,
        status="processing",
    )
    background_tasks.add_task(process_pdf_background, paper_id, current_user["id"], file_bytes)

    return {
        "status": "processing",
        "paper_id": paper_id,
        "filename": filename,
        "page_count": page_count,
    }


# PHASE 2 — /analyze ENDPOINT

# Full ML pipeline: extract text → split sections → TF-IDF keywords →
# structured summary → stats. Returns everything in one JSON payload.
@app.post("/analyze")
async def analyze_paper(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")
 
    try:
        # 1: read raw bytes from the uploaded file
        file_bytes = await file.read()
 
        # 2: extract all text from the PDF using PyMuPDF
        text = extract_text_from_pdf(file_bytes)
 
        if not text.strip():
            raise ValueError("No text could be extracted. The PDF may be scanned/image-only.")
 
        # 3: split text into named academic sections via regex
        sections = split_into_sections(text)
 
        # 4: run TF-IDF keyword extraction independently on each section
        keywords = extract_keywords_tfidf(sections, top_n=8)
 
        # 5: generate the 5-field heuristic structured summary
        summary = generate_structured_summary(text, sections)
 
        # 6: compute basic reading statistics
        stats = compute_stats(text, sections)
 
        return {
            "filename": file.filename,
            "stats":    stats,
            "sections": sections,
            "keywords": keywords,
            "summary":  summary,
            "status":   "success",
        }
 
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(exc)}")
    

# PHASE 3 — /index ENDPOINT

# Chunks the paper text, embeds each chunk using
# sentence-transformers, and stores everything in ChromaDB
# The paper_id is used as the Chroma collection name, 
# so it should be unique for each paper (e.g. a UUID or a sanitized version of the title)
@app.post("/index")
async def index_paper(
    paper_id: str = Form(...),
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    paper = get_user_paper(paper_id, current_user["id"])
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found.")

    file_bytes = await file.read()

    try:
        doc = fitz.open(stream=io.BytesIO(file_bytes), filetype="pdf")
        pages = [(i + 1, clean_text(doc[i].get_text())) for i in range(len(doc))]
        doc.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read PDF: {str(e)}")

    if not any(text.strip() for _, text in pages):
        raise HTTPException(status_code=422, detail="No extractable text in this PDF.")

    try:
        chunks_indexed = build_vector_index(paper_id, current_user["id"], pages)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Indexing failed: {str(e)}")

    info = get_collection_info(paper_id)

    return {
        "paper_id": paper_id,
        "chunks_indexed": chunks_indexed,
        "collection_exists": info["exists"],
        "status": "indexed",
    }


# Pydantic model for the /ask request body
class AskRequest(BaseModel):
    paper_id: str
    question: str


# PHASE 4 — /ask SSE STREAMING ENDPOINT

# Embeds the user's question, retrieves the top-4 most relevant chunks from ChromaDB,
# then streams Gemini's grounded answer + page citations over Server-Sent Events (SSE).
@app.post("/ask")
async def ask_question(
    request: AskRequest,
    current_user: dict = Depends(get_current_user),
):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    paper = get_user_paper(request.paper_id, current_user["id"])
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found.")

    try:
        context_chunks = query_index(request.paper_id, current_user["id"], request.question, top_k=5)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Retrieval failed: {str(e)}")

    return StreamingResponse(
        stream_answer_sse(request.question, context_chunks),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
 