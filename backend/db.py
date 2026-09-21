"""
db.py — SQLite connection helper for Assessment Import Hub
"""
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'import_hub.db')
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), 'schema.sql')


def get_db() -> sqlite3.Connection:
    """Open and return a SQLite connection with row_factory."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Create all tables if they don't exist (idempotent)."""
    conn = get_db()
    with open(SCHEMA_PATH, 'r') as f:
        conn.executescript(f.read())
    conn.commit()
    conn.close()
    print(f"[DB] Initialized database at: {DB_PATH}")
