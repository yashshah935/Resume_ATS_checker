"""Database initialization and user management."""
import sqlite3
import json
from datetime import datetime
from pathlib import Path
from typing import Optional, List, Dict
import uuid

# Database path
DB_PATH = Path(__file__).parent.parent / "ats_checker.db"


def init_db():
    """Initialize database with required tables."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE,
            plan TEXT DEFAULT 'free',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)

    # Analyses table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS analyses (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            resume_text TEXT NOT NULL,
            jd_text TEXT NOT NULL,
            ats_score REAL,
            matched_keywords TEXT,
            missing_keywords TEXT,
            coaching_summary TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    # Premium usage tracking
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS premium_usage (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            api_calls INTEGER DEFAULT 0,
            last_call_at TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    conn.commit()
    conn.close()


def get_or_create_user(user_id: Optional[str] = None, email: Optional[str] = None) -> Dict:
    """Get existing user or create new one."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    # Generate ID if not provided
    if not user_id:
        user_id = str(uuid.uuid4())

    # Check if user exists
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()

    if user:
        conn.close()
        return dict(user)

    # Create new user
    now = datetime.utcnow().isoformat()
    cursor.execute(
        """
        INSERT INTO users (id, email, plan, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (user_id, email, "free", now, now),
    )
    conn.commit()

    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    new_user = dict(cursor.fetchone())
    conn.close()
    return new_user


def get_user_plan(user_id: str) -> str:
    """Get user's subscription plan."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("SELECT plan FROM users WHERE id = ?", (user_id,))
    result = cursor.fetchone()
    conn.close()

    return result[0] if result else "free"


def upgrade_to_premium(user_id: str) -> bool:
    """Upgrade user to premium plan."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    now = datetime.utcnow().isoformat()
    cursor.execute(
        "UPDATE users SET plan = ?, updated_at = ? WHERE id = ?",
        ("premium", now, user_id),
    )
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success


def save_analysis(
    user_id: str,
    resume_text: str,
    jd_text: str,
    ats_score: float,
    matched_keywords: List[str],
    missing_keywords: List[str],
    coaching_summary: Optional[Dict] = None,
) -> Dict:
    """Save analysis result to database."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    analysis_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()

    cursor.execute(
        """
        INSERT INTO analyses 
        (id, user_id, resume_text, jd_text, ats_score, matched_keywords, 
         missing_keywords, coaching_summary, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            analysis_id,
            user_id,
            resume_text,
            jd_text,
            ats_score,
            json.dumps(matched_keywords),
            json.dumps(missing_keywords),
            json.dumps(coaching_summary) if coaching_summary else None,
            now,
        ),
    )
    conn.commit()
    conn.close()

    return {
        "id": analysis_id,
        "user_id": user_id,
        "ats_score": ats_score,
        "created_at": now,
    }


def get_user_analyses(user_id: str, limit: int = 10) -> List[Dict]:
    """Get user's analysis history."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT id, ats_score, created_at 
        FROM analyses 
        WHERE user_id = ? 
        ORDER BY created_at DESC 
        LIMIT ?
        """,
        (user_id, limit),
    )
    results = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return results


def track_premium_api_call(user_id: str):
    """Track premium API usage for rate limiting."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    now = datetime.utcnow().isoformat()

    # Check if tracking record exists
    cursor.execute("SELECT id FROM premium_usage WHERE user_id = ?", (user_id,))
    exists = cursor.fetchone()

    if exists:
        cursor.execute(
            """
            UPDATE premium_usage 
            SET api_calls = api_calls + 1, last_call_at = ? 
            WHERE user_id = ?
            """,
            (now, user_id),
        )
    else:
        usage_id = str(uuid.uuid4())
        cursor.execute(
            """
            INSERT INTO premium_usage (id, user_id, api_calls, last_call_at, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (usage_id, user_id, 1, now, now),
        )

    conn.commit()
    conn.close()


def get_premium_usage(user_id: str) -> Dict:
    """Get premium API usage stats."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT api_calls, last_call_at FROM premium_usage WHERE user_id = ?", (user_id,))
    result = cursor.fetchone()
    conn.close()

    if result:
        return dict(result)
    return {"api_calls": 0, "last_call_at": None}
