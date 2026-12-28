# backend/database.py
import os
import sqlite3
from datetime import datetime, timezone

DB_PATH = os.getenv("DATABASE_PATH", "research_buddy.db")


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    # Return rows as dict-like objects so callers can access columns by name
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_db()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS papers (
                id TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                filename TEXT NOT NULL,
                title_guess TEXT,
                page_count INTEGER,
                word_count INTEGER,
                status TEXT NOT NULL DEFAULT 'processing',
                error_message TEXT,
                raw_text TEXT,
                analysis_json TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );
            """
        )
        # Add new columns if upgrading an existing Phase 1 database file
        existing_cols = {
            row["name"] for row in conn.execute("PRAGMA table_info(papers)").fetchall()
        }
        for col, col_type in [
            ("error_message", "TEXT"),
            ("raw_text", "TEXT"),
            ("analysis_json", "TEXT"),
        ]:
            if col not in existing_cols:
                conn.execute(f"ALTER TABLE papers ADD COLUMN {col} {col_type}")
        conn.commit()
    finally:
        conn.close()


def create_user(email: str, password_hash: str) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    conn = get_db()
    try:
        cursor = conn.execute(
            "INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, ?)",
            (email.lower().strip(), password_hash, now),
        )
        conn.commit()
        return {"id": cursor.lastrowid, "email": email.lower().strip()}
    finally:
        conn.close()


def get_user_by_email(email: str) -> dict | None:
    conn = get_db()
    try:
        row = conn.execute(
            "SELECT id, email, password_hash FROM users WHERE email = ?",
            (email.lower().strip(),),
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def get_user_by_id(user_id: int) -> dict | None:
    conn = get_db()
    try:
        row = conn.execute(
            "SELECT id, email FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def create_paper(
    paper_id: str,
    user_id: int,
    filename: str,
    title_guess: str,
    page_count: int,
    word_count: int,
    status: str = "ready",
) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    conn = get_db()
    try:
        conn.execute(
            """
            INSERT INTO papers (id, user_id, filename, title_guess, page_count, word_count, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (paper_id, user_id, filename, title_guess, page_count, word_count, status, now),
        )
        conn.commit()
        return {
            "id": paper_id,
            "user_id": user_id,
            "filename": filename,
            "title_guess": title_guess,
            "page_count": page_count,
            "word_count": word_count,
            "status": status,
            "created_at": now,
        }
    finally:
        conn.close()


def list_user_papers(user_id: int) -> list[dict]:
    conn = get_db()
    try:
        rows = conn.execute(
            """
            SELECT id, filename, title_guess, page_count, word_count, status, error_message, created_at
            FROM papers
            WHERE user_id = ?
            ORDER BY created_at DESC
            """,
            (user_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_user_paper(paper_id: str, user_id: int) -> dict | None:
    # Always filter by both paper_id and user_id so one user cannot read another's paper
    conn = get_db()
    try:
        row = conn.execute(
            """
            SELECT id, user_id, filename, title_guess, page_count, word_count,
                   status, error_message, raw_text, analysis_json, created_at
            FROM papers
            WHERE id = ? AND user_id = ?
            """,
            (paper_id, user_id),
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def update_paper_ready(
    paper_id: str,
    title_guess: str,
    page_count: int,
    word_count: int,
    raw_text: str,
    analysis_json: str,
) -> None:
    conn = get_db()
    try:
        conn.execute(
            """
            UPDATE papers
            SET title_guess = ?, page_count = ?, word_count = ?,
                raw_text = ?, analysis_json = ?, status = 'ready', error_message = NULL
            WHERE id = ?
            """,
            (title_guess, page_count, word_count, raw_text, analysis_json, paper_id),
        )
        conn.commit()
    finally:
        conn.close()


def update_paper_failed(paper_id: str, error_message: str) -> None:
    conn = get_db()
    try:
        conn.execute(
            "UPDATE papers SET status = 'failed', error_message = ? WHERE id = ?",
            (error_message, paper_id),
        )
        conn.commit()
    finally:
        conn.close()


def delete_user_paper(paper_id: str, user_id: int) -> bool:
    # Filter by both id and user_id so a user can only delete their own paper
    conn = get_db()
    try:
        cursor = conn.execute(
            "DELETE FROM papers WHERE id = ? AND user_id = ?",
            (paper_id, user_id),
        )
        conn.commit()
        return cursor.rowcount > 0
    finally:
        conn.close()
