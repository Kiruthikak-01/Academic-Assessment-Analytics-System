-- ============================================================
-- Assessment Import Hub — SQLite Schema
-- Member 2: Excel Ingestion Module
-- ============================================================

-- class_sessions: represents a subject+year+section combination
-- (simulates confirmed output from Member 1)
CREATE TABLE IF NOT EXISTS class_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_code TEXT NOT NULL,
    subject_name TEXT NOT NULL,
    academic_year TEXT NOT NULL,      -- e.g. "2026-27"
    student_year INTEGER NOT NULL,    -- 1, 2, 3, 4
    section TEXT NOT NULL,            -- A, B, C ...
    department TEXT NOT NULL DEFAULT '',
    faculty_name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(subject_code, academic_year, student_year, section)
);

-- class_students: official register numbers for each session (from Member 1)
CREATE TABLE IF NOT EXISTS class_students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
    register_no TEXT NOT NULL,
    student_name TEXT NOT NULL DEFAULT '',
    UNIQUE(session_id, register_no)
);

-- assessment_uploads: one row per upload attempt (audit log)
CREATE TABLE IF NOT EXISTS assessment_uploads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
    assessment_type TEXT NOT NULL,    -- M1, M2, Assignment, EndSem, Feedback
    original_filename TEXT NOT NULL,
    temp_path TEXT,
    total_rows INTEGER DEFAULT 0,
    valid_rows INTEGER DEFAULT 0,
    error_count INTEGER DEFAULT 0,
    warning_count INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'uploaded', -- uploaded | validated | confirmed | failed
    column_mapping TEXT,              -- JSON string of user's column mapping
    preview_data TEXT,               -- JSON string of first 10 rows
    raw_issues TEXT,                  -- JSON string of ValidationIssue[]
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
    confirmed_at TEXT
);

-- import_status: one row per (session, assessment_type) — current confirmed state
CREATE TABLE IF NOT EXISTS import_status (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
    assessment_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'not_uploaded',  -- not_uploaded | uploaded | validation_failed | validated | replaced
    current_upload_id INTEGER REFERENCES assessment_uploads(id),
    last_updated TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(session_id, assessment_type)
);

-- assessment_records: clean validated CO-wise marks (M1/M2/Assignment/EndSem)
CREATE TABLE IF NOT EXISTS assessment_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
    upload_id INTEGER NOT NULL REFERENCES assessment_uploads(id) ON DELETE CASCADE,
    subject_code TEXT NOT NULL,
    academic_year TEXT NOT NULL,
    student_year INTEGER NOT NULL,
    section TEXT NOT NULL,
    assessment_type TEXT NOT NULL,    -- M1, M2, Assignment, EndSem
    register_no TEXT NOT NULL,
    co TEXT NOT NULL,                 -- CO1, CO2, CO3, CO4, CO5
    marks_obtained REAL NOT NULL,
    marks_allocated REAL NOT NULL,
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- feedback_responses: clean validated CO-wise feedback (Feedback type)
CREATE TABLE IF NOT EXISTS feedback_responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
    upload_id INTEGER NOT NULL REFERENCES assessment_uploads(id) ON DELETE CASCADE,
    subject_code TEXT NOT NULL,
    academic_year TEXT NOT NULL,
    student_year INTEGER NOT NULL,
    section TEXT NOT NULL,
    register_no TEXT NOT NULL,
    co TEXT NOT NULL,                 -- CO1..CO5
    response INTEGER NOT NULL,        -- 1=Weak, 2=Medium, 3=Strong
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes for fast Member 3 queries
CREATE INDEX IF NOT EXISTS idx_ar_session ON assessment_records(session_id, assessment_type);
CREATE INDEX IF NOT EXISTS idx_fr_session ON feedback_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_cs_session ON class_students(session_id);

-- ============================================================
-- staff_users: official registered faculty members and teachers
-- Followed-up database for storing known & registered staff details
-- ============================================================
CREATE TABLE IF NOT EXISTS staff_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    staff_id TEXT UNIQUE NOT NULL,       -- e.g. "CIT-FAC-1082"
    college_id_number TEXT,              -- e.g. "CIT-1956-FAC-1082"
    department TEXT NOT NULL DEFAULT 'Department of Artificial Intelligence & Data Science',
    email TEXT UNIQUE NOT NULL,          -- e.g. "s.meenakshi@cit.edu.in"
    password_hash TEXT NOT NULL,
    qualification TEXT DEFAULT '',
    experience TEXT DEFAULT '',
    position TEXT DEFAULT 'Assistant Professor',
    avatar_url TEXT DEFAULT '',
    handled_subjects TEXT DEFAULT '[]',  -- JSON string of HandledSubject[]
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_staff_email ON staff_users(email);
CREATE INDEX IF NOT EXISTS idx_staff_staff_id ON staff_users(staff_id);
CREATE INDEX IF NOT EXISTS idx_staff_username ON staff_users(username);
