# backend/tests/test_app.py
import os
import sys
import tempfile
import time
import types
from pathlib import Path

import fitz
import pytest

# Set test environment before importing app modules so DB/Chroma/JWT use isolated test values
os.environ["DATABASE_PATH"] = tempfile.mktemp(suffix=".db")
os.environ["CHROMA_PATH"] = tempfile.mkdtemp()
os.environ.setdefault("JWT_SECRET", "pytest-secret-key-for-ci")

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from main import app, extract_arxiv_id  # noqa: E402
import rag_utils  # noqa: E402

client = TestClient(app)


def _make_pdf(pages_text: list[str]) -> bytes:
    doc = fitz.open()
    for text in pages_text:
        page = doc.new_page()
        page.insert_textbox(fitz.Rect(50, 50, 550, 750), text)
    data = doc.tobytes()
    doc.close()
    return data


def _register_and_headers(email: str) -> tuple[int, dict]:
    res = client.post("/auth/register", json={"email": email, "password": "password123"})
    assert res.status_code == 200
    body = res.json()
    return body["user"]["id"], {"Authorization": f"Bearer {body['access_token']}"}


def test_health_check():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_register_and_login():
    res = client.post("/auth/register", json={"email": "login_test@uni.edu", "password": "password123"})
    assert res.status_code == 200
    login_res = client.post("/auth/login", json={"email": "login_test@uni.edu", "password": "password123"})
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    me_res = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "login_test@uni.edu"


def test_unauthenticated_rejected():
    res = client.get("/papers")
    assert res.status_code in (401, 403)


def test_user_isolation():
    user_a_id, hdr_a = _register_and_headers("user_a@uni.edu")
    user_b_id, hdr_b = _register_and_headers("user_b@uni.edu")

    pdf_bytes = _make_pdf(["Neural networks learn representations from data. " * 10])
    up = client.post("/upload", headers=hdr_a, files={"file": ("a.pdf", pdf_bytes, "application/pdf")})
    assert up.status_code == 200
    paper_id = up.json()["paper_id"]

    # User B cannot see or query User A's paper via API or ChromaDB
    assert client.get("/papers", headers=hdr_b).json()["papers"] == []
    assert client.get(f"/papers/{paper_id}", headers=hdr_b).status_code == 404
    assert client.post("/ask", headers=hdr_b, json={"paper_id": paper_id, "question": "What?"}).status_code == 404
    assert len(rag_utils.query_index(paper_id, user_b_id, "neural networks")) == 0
    assert len(rag_utils.query_index(paper_id, user_a_id, "neural networks")) >= 1


def test_upload_non_pdf_rejected():
    _, hdr = _register_and_headers("nonpdf@uni.edu")
    res = client.post("/upload", headers=hdr, files={"file": ("notes.txt", b"hello", "text/plain")})
    assert res.status_code == 400


def test_arxiv_parser_and_invalid_id():
    assert extract_arxiv_id("1706.03762") == "1706.03762"
    assert extract_arxiv_id("https://arxiv.org/abs/1706.03762") == "1706.03762"
    assert extract_arxiv_id("https://arxiv.org/pdf/2301.00001v2.pdf") == "2301.00001v2"

    _, hdr = _register_and_headers("arxiv@uni.edu")
    res = client.post("/papers/arxiv", headers=hdr, json={"arxiv_input": "invalid-id"})
    assert res.status_code == 400


def test_page_level_chunking_and_retrieval_speed():
    user_id, hdr = _register_and_headers("speed@uni.edu")
    pages = [
        ("Reinforcement learning reward shaping improves convergence. " * 8)
        if i == 7
        else (f"Page {i} general background on supervised classification. " * 8)
        for i in range(1, 11)
    ]
    pdf_bytes = _make_pdf(pages)
    paper_id = client.post("/upload", headers=hdr, files={"file": ("ten.pdf", pdf_bytes, "application/pdf")}).json()["paper_id"]
    paper = client.get(f"/papers/{paper_id}", headers=hdr).json()
    assert paper["status"] == "ready"
    assert paper["page_count"] == 10

    t0 = time.perf_counter()
    hits = rag_utils.query_index(paper_id, user_id, "reward shaping reinforcement learning", top_k=2)
    elapsed = time.perf_counter() - t0
    assert elapsed < 2.0
    assert hits[0]["page_number"] == 7


def test_ask_sse_streaming(monkeypatch):
    _, hdr = _register_and_headers("sse@uni.edu")
    pdf_bytes = _make_pdf([
        "Introductory background text. " * 8,
        "Transformers rely on self-attention mechanisms. " * 8,
    ])
    paper_id = client.post("/upload", headers=hdr, files={"file": ("sse.pdf", pdf_bytes, "application/pdf")}).json()["paper_id"]

    def fake_stream(model, contents):
        yield types.SimpleNamespace(text="Transformers use self-attention (Page 2).")

    monkeypatch.setattr(rag_utils._gemini_client.models, "generate_content_stream", fake_stream)
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")

    with client.stream("POST", "/ask", headers=hdr, json={"paper_id": paper_id, "question": "What do transformers use?"}) as r:
        assert r.status_code == 200
        assert "text/event-stream" in r.headers["content-type"]
        body = "".join(r.iter_text())

    assert "event: sources" in body
    assert '"page_number": 2' in body
    assert "event: token" in body
    assert "event: done" in body
