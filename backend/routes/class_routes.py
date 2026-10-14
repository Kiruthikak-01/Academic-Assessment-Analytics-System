"""
class_routes.py — API endpoints for class session management
Simulates Member 1's confirmed class/student list output.
"""
import json
from flask import Blueprint, request, jsonify
from db import get_db

class_bp = Blueprint('class', __name__, url_prefix='/api/class')


@class_bp.route('/sessions', methods=['GET'])
def list_sessions():
    """List all available class sessions."""
    db = get_db()
    rows = db.execute(
        "SELECT * FROM class_sessions ORDER BY created_at DESC"
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@class_bp.route('/sessions', methods=['POST'])
def create_session():
    """
    Create a new class session (simulates Member 1 confirmation).
    Body: { subject_code, subject_name, academic_year, student_year,
            section, department, faculty_name, students: [{register_no, student_name}] }
    """
    data = request.get_json(force=True)
    required = ['subject_code', 'subject_name', 'academic_year', 'student_year', 'section']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f"'{field}' is required."}), 400

    students = data.get('students', [])

    db = get_db()
    try:
        cursor = db.execute(
            """INSERT INTO class_sessions
               (subject_code, subject_name, academic_year, student_year, section, department, faculty_name)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(subject_code, academic_year, student_year, section)
               DO UPDATE SET
                 subject_name=excluded.subject_name,
                 department=excluded.department,
                 faculty_name=excluded.faculty_name
            """,
            (
                data['subject_code'], data['subject_name'],
                data['academic_year'], int(data['student_year']),
                data['section'],
                data.get('department', ''), data.get('faculty_name', '')
            )
        )
        # Get session id (either new or existing after upsert)
        session_id = cursor.lastrowid
        if not session_id:
            row = db.execute(
                "SELECT id FROM class_sessions WHERE subject_code=? AND academic_year=? AND student_year=? AND section=?",
                (data['subject_code'], data['academic_year'], int(data['student_year']), data['section'])
            ).fetchone()
            session_id = row['id']

        # Insert students (ignore duplicates)
        for s in students:
            if s.get('register_no'):
                db.execute(
                    "INSERT OR IGNORE INTO class_students (session_id, register_no, student_name) VALUES (?,?,?)",
                    (session_id, str(s['register_no']).strip(), s.get('student_name', ''))
                )

        # Ensure import_status rows exist for all 5 assessment types
        for atype in ('M1', 'M2', 'Assignment', 'EndSem', 'Feedback'):
            db.execute(
                "INSERT OR IGNORE INTO import_status (session_id, assessment_type, status) VALUES (?,?,?)",
                (session_id, atype, 'not_uploaded')
            )

        db.commit()

        session_row = db.execute(
            "SELECT * FROM class_sessions WHERE id=?", (session_id,)
        ).fetchone()
        db.close()
        return jsonify(dict(session_row)), 201

    except Exception as e:
        db.rollback()
        db.close()
        return jsonify({'error': str(e)}), 500


@class_bp.route('/sessions/<int:session_id>', methods=['GET'])
def get_session(session_id: int):
    """Get a single class session by ID."""
    db = get_db()
    row = db.execute("SELECT * FROM class_sessions WHERE id=?", (session_id,)).fetchone()
    db.close()
    if not row:
        return jsonify({'error': 'Session not found'}), 404
    return jsonify(dict(row))


@class_bp.route('/sessions/<int:session_id>/students', methods=['GET'])
def get_students(session_id: int):
    """Get the official student list for a class session."""
    db = get_db()
    rows = db.execute(
        "SELECT register_no, student_name FROM class_students WHERE session_id=? ORDER BY register_no",
        (session_id,)
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@class_bp.route('/sessions/<int:session_id>/students', methods=['POST'])
def add_students(session_id: int):
    """Add students to a class session."""
    data = request.get_json(force=True)
    students = data.get('students', [])
    if not students:
        return jsonify({'error': 'No students provided'}), 400

    db = get_db()
    session = db.execute("SELECT id FROM class_sessions WHERE id=?", (session_id,)).fetchone()
    if not session:
        db.close()
        return jsonify({'error': 'Session not found'}), 404

    for s in students:
        if s.get('register_no'):
            db.execute(
                "INSERT OR IGNORE INTO class_students (session_id, register_no, student_name) VALUES (?,?,?)",
                (session_id, str(s['register_no']).strip(), s.get('student_name', ''))
            )
    db.commit()
    db.close()
    return jsonify({'message': f'Added {len(students)} students to session {session_id}'}), 201


@class_bp.route('/sessions/<int:session_id>', methods=['DELETE'])
def delete_session(session_id: int):
    """Delete a class session and its associated data (cascades via foreign keys)."""
    db = get_db()
    session = db.execute("SELECT id FROM class_sessions WHERE id=?", (session_id,)).fetchone()
    if not session:
        db.close()
        return jsonify({'error': 'Session not found'}), 404
    db.execute("DELETE FROM class_sessions WHERE id=?", (session_id,))
    db.commit()
    db.close()
    return jsonify({'message': f'Session {session_id} deleted successfully.'}), 200

