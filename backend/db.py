"""
db.py — SQLite connection helper for Assessment Import Hub & Staff Directory
"""
import json
import sqlite3
import os
from werkzeug.security import generate_password_hash

DB_PATH = os.path.join(os.path.dirname(__file__), 'import_hub.db')
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), 'schema.sql')


def get_db() -> sqlite3.Connection:
    """Open and return a SQLite connection with row_factory."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


DEFAULT_KNOWN_STAFF = [
    {
        "name": "Dr. S. Meenakshi",
        "username": "s.meenakshi",
        "staff_id": "CIT-FAC-1082",
        "college_id_number": "CIT-1956-FAC-1082",
        "department": "Department of Artificial Intelligence & Data Science",
        "email": "s.meenakshi@cit.edu.in",
        "password": "cit1234",
        "qualification": "Ph.D. in Artificial Intelligence & Data Science (M.E., B.E.)",
        "experience": "17+ Years of Academic & Research Experience",
        "position": "Professor & Head of Department (HOD)",
        "avatar_url": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256",
        "handled_subjects": [
            {"code": "AD501", "name": "Deep Learning & Neural Networks", "yearSec": "3rd Year, Sec A", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 64},
            {"code": "AD502", "name": "Big Data Analytics & Systems", "yearSec": "3rd Year, Sec B", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 62},
            {"code": "AD701", "name": "Computer Vision & Generative AI", "yearSec": "4th Year, Sec A", "academicYear": "2025-2026", "semester": "7th Semester", "credits": "3 Credits", "studentCount": 58}
        ]
    },
    {
        "name": "Dr. R. Rajendran",
        "username": "r.rajendran",
        "staff_id": "CIT-FAC-1094",
        "college_id_number": "CIT-1956-FAC-1094",
        "department": "Department of Artificial Intelligence & Data Science",
        "email": "r.rajendran@cit.edu.in",
        "password": "cit1234",
        "qualification": "Ph.D. in Machine Learning & Data Engineering",
        "experience": "14 Years in AI Research & Industry Collaboration",
        "position": "Associate Professor",
        "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256",
        "handled_subjects": [
            {"code": "AD601", "name": "Natural Language Processing", "yearSec": "3rd Year, Sec A", "academicYear": "2025-2026", "semester": "6th Semester", "credits": "4 Credits", "studentCount": 60},
            {"code": "AD602", "name": "Machine Learning Operations (MLOps)", "yearSec": "3rd Year, Sec B", "academicYear": "2025-2026", "semester": "6th Semester", "credits": "3 Credits", "studentCount": 59}
        ]
    },
    {
        "name": "Prof. K. Vignesh",
        "username": "k.vignesh",
        "staff_id": "CIT-FAC-1108",
        "college_id_number": "CIT-1956-FAC-1108",
        "department": "Department of Artificial Intelligence & Data Science",
        "email": "k.vignesh@cit.edu.in",
        "password": "cit1234",
        "qualification": "M.E. in Artificial Intelligence (Ph.D. Pursuing)",
        "experience": "9 Years in Teaching & AI System Architecture",
        "position": "Assistant Professor (Senior Grade)",
        "avatar_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256",
        "handled_subjects": [
            {"code": "AD401", "name": "Foundations of Artificial Intelligence", "yearSec": "2nd Year, Sec A", "academicYear": "2025-2026", "semester": "4th Semester", "credits": "4 Credits", "studentCount": 65},
            {"code": "AD402", "name": "Data Science & Predictive Modeling", "yearSec": "2nd Year, Sec B", "academicYear": "2025-2026", "semester": "4th Semester", "credits": "3 Credits", "studentCount": 63}
        ]
    },
    {
        "name": "Dr. P. Ramesh",
        "username": "p.ramesh",
        "staff_id": "CIT-FAC-1045",
        "college_id_number": "CIT-1956-FAC-1045",
        "department": "Department of Computer Science & Engineering",
        "email": "p.ramesh@cit.edu.in",
        "password": "cit1234",
        "qualification": "Ph.D. in Computer Science & Engineering",
        "experience": "16 Years in Distributed Systems & Cloud Computing",
        "position": "Professor (CSE)",
        "avatar_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256",
        "handled_subjects": [
            {"code": "CS501", "name": "Database Management Systems", "yearSec": "3rd Year, Sec A", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 66},
            {"code": "CS502", "name": "Operating Systems & Virtualization", "yearSec": "3rd Year, Sec B", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 64}
        ]
    },
    {
        "name": "Dr. M. Anitha",
        "username": "m.anitha",
        "staff_id": "CIT-FAC-1062",
        "college_id_number": "CIT-1956-FAC-1062",
        "department": "Department of Electronics & Communication Engineering",
        "email": "m.anitha@cit.edu.in",
        "password": "cit1234",
        "qualification": "Ph.D. in VLSI & Embedded Systems",
        "experience": "12 Years in Signal Processing & Communication Systems",
        "position": "Associate Professor (ECE)",
        "avatar_url": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=256",
        "handled_subjects": [
            {"code": "EC501", "name": "Digital Signal Processing", "yearSec": "3rd Year, Sec A", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 62},
            {"code": "EC502", "name": "VLSI Design & Architecture", "yearSec": "3rd Year, Sec B", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 60}
        ]
    },
    {
        "name": "Dr. V. Suresh",
        "username": "v.suresh",
        "staff_id": "CIT-FAC-1077",
        "college_id_number": "CIT-1956-FAC-1077",
        "department": "Department of Electrical & Electronics Engineering",
        "email": "v.suresh@cit.edu.in",
        "password": "cit1234",
        "qualification": "Ph.D. in Power Electronics & Renewable Energy",
        "experience": "15 Years in Smart Grids & Power Systems",
        "position": "Professor (EEE)",
        "avatar_url": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=256",
        "handled_subjects": [
            {"code": "EE501", "name": "Power System Analysis", "yearSec": "3rd Year, Sec A", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 58},
            {"code": "EE502", "name": "Control Systems Engineering", "yearSec": "3rd Year, Sec B", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 56}
        ]
    },
    {
        "name": "Dr. K. Saravanan",
        "username": "k.saravanan",
        "staff_id": "CIT-FAC-1033",
        "college_id_number": "CIT-1956-FAC-1033",
        "department": "Department of Civil Engineering",
        "email": "k.saravanan@cit.edu.in",
        "password": "cit1234",
        "qualification": "Ph.D. in Structural & Earthquake Engineering",
        "experience": "18 Years in Structural Analysis & Infrastructure Design",
        "position": "Professor & Head of Department (Civil)",
        "avatar_url": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=256",
        "handled_subjects": [
            {"code": "CE501", "name": "Structural Analysis & Design", "yearSec": "3rd Year, Sec A", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 55},
            {"code": "CE502", "name": "Soil Mechanics & Foundation Engineering", "yearSec": "3rd Year, Sec B", "academicYear": "2025-2026", "semester": "5th Semester", "credits": "4 Credits", "studentCount": 54}
        ]
    }
]


def seed_default_staff(conn: sqlite3.Connection):
    """Seed default known faculty into staff_users table and populate department sessions."""
    for s in DEFAULT_KNOWN_STAFF:
        existing = conn.execute(
            "SELECT id FROM staff_users WHERE LOWER(email) = LOWER(?) OR LOWER(staff_id) = LOWER(?)",
            (s["email"], s["staff_id"])
        ).fetchone()

        if not existing:
            hashed = generate_password_hash(s["password"])
            conn.execute(
                """
                INSERT INTO staff_users (
                    name, username, staff_id, college_id_number, department,
                    email, password_hash, qualification, experience, position,
                    avatar_url, handled_subjects
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    s["name"],
                    s["username"],
                    s["staff_id"],
                    s["college_id_number"],
                    s["department"],
                    s["email"],
                    hashed,
                    s["qualification"],
                    s["experience"],
                    s["position"],
                    s["avatar_url"],
                    json.dumps(s["handled_subjects"])
                )
            )
        else:
            conn.execute(
                """
                UPDATE staff_users
                SET department = ?, qualification = ?, handled_subjects = ?
                WHERE id = ?
                """,
                (s["department"], s["qualification"], json.dumps(s["handled_subjects"]), existing["id"])
            )


def init_db():
    """Create all tables if they don't exist and seed known staff."""
    conn = get_db()
    with open(SCHEMA_PATH, 'r') as f:
        conn.executescript(f.read())
    seed_default_staff(conn)
    conn.commit()
    conn.close()
    print(f"[DB] Initialized database and seeded known staff at: {DB_PATH}")

