# backend/rag_utils.py
# all RAG logic: chunking, embedding, ChromaDB, Gemini

import json
import os
from pathlib import Path
import chromadb
from google import genai
from google.genai import types
from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer
import time
import re

load_dotenv(Path(__file__).resolve().parent / ".env")  # Always load backend/.env

# Initialize the embedding model (loaded once at the start of the application)
_embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

# ChromaDB client initialization — persistent on disk so indexes survive restarts
_chroma_path = os.getenv("CHROMA_PATH", "./chroma_db")
_chroma_client = chromadb.PersistentClient(path=_chroma_path)

# Gemini client initialization 
_gemini_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


# 1. Overlapping Chunking (page-aware so every chunk keeps its page_number)
def chunk_pages(
    pages: list[tuple[int, str]], chunk_size: int = 300, overlap: int = 50
) -> list[dict]:
    chunks = []
    for page_number, page_text in pages:
        words = page_text.split()
        if not words:
            continue
        if len(words) < 20:
            if len(words) >= 5:
                chunks.append({"text": " ".join(words), "page_number": page_number})
            continue

        start = 0
        while start < len(words):
            end = start + chunk_size
            chunk_words = words[start:end]
            if len(chunk_words) >= 20:
                chunks.append({"text": " ".join(chunk_words), "page_number": page_number})
            if end >= len(words):
                break
            start += chunk_size - overlap
    return chunks


def chunk_text(text: str, chunk_size: int = 300, overlap: int = 50) -> list[str]:
    return [c["text"] for c in chunk_pages([(1, text)], chunk_size, overlap)]


# 2. Build Vector Index: embedding and storing chunks in ChromaDB
def build_vector_index(paper_id: str, user_id: int, pages: list[tuple[int, str]] | str) -> int:
    # Accept either page-by-page tuples or a single text string
    if isinstance(pages, str):
        pages = [(1, pages)]

    # a. chunking with page numbers preserved
    chunk_items = chunk_pages(pages)
    if not chunk_items:
        raise ValueError("No indexable text chunks could be created from this PDF.")
    chunks = [c["text"] for c in chunk_items]

    # b. delete existing upload
    existing_collections = [c.name for c in _chroma_client.list_collections()]
    if paper_id in existing_collections:
        _chroma_client.delete_collection(paper_id)

    # c. create a new collection for this paper's chunks
    collection = _chroma_client.create_collection(
        name=paper_id,
        # cosine similarity is common for text embeddings, but ChromaDB also supports dot_product and euclidean
        metadata={"hnsw:space": "cosine"}
    )

    # d. embed all chunks in one batch call (returns (num_chunks, 384))
    embeddings = _embedding_model.encode(chunks, show_progress_bar=False)

    # ChromaDB requires IDs as strings — we use "chunk_0", "chunk_1", etc.
    ids = [f"chunk_{i}" for i in range(len(chunks))]

    # metadata for each chunk (chunk index, paper id, user id, and page number for citations)
    metadatas = [
        {
            "chunk_index": i,
            "paper_id": paper_id,
            "user_id": user_id,
            "page_number": chunk_items[i]["page_number"],
        }
        for i in range(len(chunks))
    ]

    # e. store chunks in ChromaDB: the text (documents), embeddings, metadata, and IDs
    collection.add(
        documents=chunks,
        embeddings=embeddings.tolist(),  # ChromaDB expects plain Python lists
        metadatas=metadatas,
        ids=ids
    )

    return len(chunks)


# 3. Build Query Index
# Embeds the user's question and retrieves the top_k most similar chunks
# from ChromaDB using cosine similarity
def query_index(paper_id: str, user_id: int, question: str, top_k: int = 4) -> list[dict]:
    
    # verify the collection exists 
    existing_collections = [c.name for c in _chroma_client.list_collections()]
    if paper_id not in existing_collections:
        raise ValueError(
            "Paper not indexed yet. Please upload the paper first."
        )

    collection = _chroma_client.get_collection(paper_id)

    # embed the question using the SAME model used during indexing 
    question_embedding = _embedding_model.encode([question], show_progress_bar=False)

    # query ChromaDB: filter by user_id and paper_id so users can never query another user's chunks
    results = collection.query(
        query_embeddings=question_embedding.tolist(),
        n_results=min(top_k, collection.count()),  # can't request more than stored
        where={"$and": [{"user_id": user_id}, {"paper_id": paper_id}]},
        include=["documents", "metadatas", "distances"]
    )

    # reformat the results into a more convenient structure for the frontend
    chunks = []
    seen_indices = set()
    for i in range(len(results["documents"][0])):
        meta = results["metadatas"][0][i]
        idx = meta["chunk_index"]
        seen_indices.add(idx)
        chunks.append({
            "text": results["documents"][0][i],
            "chunk_index": idx,
            "page_number": meta.get("page_number", 1),
            "distance": round(results["distances"][0][i], 4)
        })

    # Include the opening chunk (Title/Abstract on Page 1) if not already retrieved,
    # so high-level questions like "What problem does this paper solve?" have context.
    if 0 not in seen_indices and collection.count() > 0:
        first = collection.get(
            ids=["chunk_0"],
            where={"$and": [{"user_id": user_id}, {"paper_id": paper_id}]},
            include=["documents", "metadatas"],
        )
        if first and first.get("documents"):
            meta0 = first["metadatas"][0]
            chunks.append({
                "text": first["documents"][0],
                "chunk_index": meta0["chunk_index"],
                "page_number": meta0.get("page_number", 1),
                "distance": 1.0,
            })

    return chunks


# 4. Generate & Stream Grounded Answers with Gemini 2.5 Flash
def _build_rag_prompt(question: str, context_chunks: list[dict]) -> str:
    context_block = "\n\n".join(
        f"[Page {chunk.get('page_number', 1)} | Chunk #{chunk['chunk_index']}]:\n{chunk['text']}"
        for chunk in context_chunks
    )
    return f"""You are a research assistant helping a university student understand an academic paper.

Answer the question using ONLY the context provided below. Do not use any external knowledge or make up information.
You may summarize or synthesize from the provided excerpts to answer high-level questions (such as what the paper is about, what problem it addresses, or its methodology).
Cite the page numbers from the context in your answer (for example, "(Page 3)").
Only if the provided context genuinely does not contain relevant information to answer the question, respond with: "I could not find this information in the paper."

Be concise and direct. If the context contains a specific number, statistic, or quote relevant to the question, include it in your answer.

---
{context_block}
---

Question: {question}

Answer:"""


def generate_answer(question: str, context_chunks: list[dict]) -> str:
    """
    Calls Gemini 2.5 Flash via the google.genai SDK to generate a grounded answer.
    """
    if not os.getenv("GEMINI_API_KEY"):
        return "Gemini API key not configured. Please add GEMINI_API_KEY to backend/.env"

    prompt = _build_rag_prompt(question, context_chunks)

    max_retries = 3
    for attempt in range(max_retries):
        try:
            response = _gemini_client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
            )
            return response.text.strip()

        except Exception as e:
            error_str = str(e)
            is_rate_limit = "429" in error_str or "quota" in error_str.lower()

            if is_rate_limit and attempt < max_retries - 1:
                wait_seconds = 20 * (2 ** attempt)
                match = re.search(r"retry in (\d+)", error_str, re.IGNORECASE)
                if match:
                    wait_seconds = int(match.group(1)) + 2
                print(f"[rag_utils] Rate limited. Waiting {wait_seconds}s (retry {attempt + 2}/{max_retries})...")
                time.sleep(wait_seconds)
                continue

            print(f"[rag_utils] Gemini API error: {e}")
            return "The AI service is temporarily unavailable. Please try again in a moment."


def stream_answer_sse(question: str, context_chunks: list[dict]):
    """Yield SSE-formatted events: retrieved sources first, then live answer tokens."""
    yield f"event: sources\ndata: {json.dumps(context_chunks)}\n\n"

    if not os.getenv("GEMINI_API_KEY"):
        msg = "Gemini API key not configured. Please add GEMINI_API_KEY to backend/.env"
        yield f"event: token\ndata: {json.dumps({'text': msg})}\n\n"
        yield "event: done\ndata: {}\n\n"
        return

    prompt = _build_rag_prompt(question, context_chunks)
    try:
        for chunk in _gemini_client.models.generate_content_stream(
            model="gemini-2.5-flash",
            contents=prompt,
        ):
            if chunk.text:
                yield f"event: token\ndata: {json.dumps({'text': chunk.text})}\n\n"
    except Exception as e:
        print(f"[rag_utils] Gemini stream error: {e}")
        yield f"event: token\ndata: {json.dumps({'text': 'The AI service is temporarily unavailable. Please try again in a moment.'})}\n\n"

    yield "event: done\ndata: {}\n\n"

# 5. Utility to check or delete a paper's collection
def get_collection_info(paper_id: str) -> dict:
    existing_collections = [c.name for c in _chroma_client.list_collections()]
    if paper_id not in existing_collections:
        return {"exists": False, "chunk_count": 0}

    collection = _chroma_client.get_collection(paper_id)
    return {"exists": True, "chunk_count": collection.count()}


def delete_vector_index(paper_id: str) -> None:
    existing_collections = [c.name for c in _chroma_client.list_collections()]
    if paper_id in existing_collections:
        _chroma_client.delete_collection(paper_id)