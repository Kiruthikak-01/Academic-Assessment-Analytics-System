"""
import_routes.py — Assessment Import Hub API endpoints
Member 2: Excel Ingestion Module

Endpoints:
  POST /api/import/upload          — parse Excel, return preview + columns
  POST /api/import/validate        — run all validations, return report
  POST /api/import/confirm         — save validated data to DB
  GET  /api/import/status          — upload status for all 5 assessment types
  GET  /api/import/validated-data  — Member 3 clean data API
  GET  /api/import/preview/<id>    — retrieve stored preview for an upload
"""
import os
import json
import tempfile
from datetime import datetime

from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename

from db import get_db
from services.excel_service import (
    is_allowed_file, parse_excel, get_column_preview,
    auto_detect_mapping, apply_mapping, normalize_register_numbers,
    normalize_feedback_values, df_to_json_safe
)
from services.validation_service import run_all_validations

import_bp = Blueprint('import', __name__, url_prefix='/api/import')

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

VALID_ASSESSMENT_TYPES = {'M1', 'M2', 'Assignment', 'EndSem', 'Feedback'}


# ---------------------------------------------------------------------------
# Helper: get class students list
# ---------------------------------------------------------------------------
def _get_class_students(session_id: int, db) -> list[str]:
    rows = db.execute(
        "SELECT register_no FROM class_students WHERE session_id=?", (session_id,)
    ).fetchall()
    return [r['register_no'] for r in rows]


# ---------------------------------------------------------------------------
# POST /api/import/upload
# ---------------------------------------------------------------------------
@import_bp.route('/upload', methods=['POST'])
def upload_file():
    """
    Step 1: Receive Excel file, parse it, return preview and column list.
    Form data: file, session_id, assessment_type
    """
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in request. Use multipart/form-data with key "file".'}), 400

    file = request.files['file']
    if not file or file.filename == '':
        return jsonify({'error': 'No file selected.'}), 400

    session_id = request.form.get('session_id')
    assessment_type = request.form.get('assessment_type')

    if not session_id:
        return jsonify({'error': 'session_id is required.'}), 400
    if not assessment_type or assessment_type not in VALID_ASSESSMENT_TYPES:
        return jsonify({'error': f'assessment_type must be one of: {", ".join(VALID_ASSESSMENT_TYPES)}'}), 400

    filename = secure_filename(file.filename)
    if not is_allowed_file(filename):
        return jsonify({'error': 'Invalid file type. Please upload an .xlsx, .xls, or .csv file.'}), 400

    # Save to temp location
    tmp_path = os.path.join(UPLOAD_FOLDER, f"tmp_{datetime.now().strftime('%Y%m%d%H%M%S%f')}_{filename}")
    file.save(tmp_path)

    # Parse
    df, parse_error = parse_excel(tmp_path)
    if parse_error:
        os.remove(tmp_path)
        return jsonify({'error': parse_error}), 422

    columns = list(df.columns)
    preview = get_column_preview(df, max_rows=10)
    suggested_mapping = auto_detect_mapping(columns, assessment_type=assessment_type)

    # Store upload record
    db = get_db()
    try:
        sess_id_int = int(session_id)
        session_row = db.execute("SELECT * FROM class_sessions WHERE id=?", (sess_id_int,)).fetchone()
        if not session_row:
            # Auto-create class session record so upload never fails on custom/mock session IDs
            db.execute(
                """INSERT OR IGNORE INTO class_sessions
                   (id, subject_code, subject_name, academic_year, student_year, section, department)
                   VALUES (?, 'COURSE', 'Academic Course', '2025-2026', 3, 'A', 'Department of Computer Science & Engineering')""",
                (sess_id_int,)
            )
            for atype in ('M1', 'M2', 'Assignment', 'EndSem', 'Feedback'):
                db.execute(
                    "INSERT OR IGNORE INTO import_status (session_id, assessment_type, status) VALUES (?,?,?)",
                    (sess_id_int, atype, 'not_uploaded')
                )
            db.commit()

        # Seed students if this session currently has 0 roster students
        stud_count_row = db.execute("SELECT count(*) as cnt FROM class_students WHERE session_id=?", (sess_id_int,)).fetchone()
        if stud_count_row and stud_count_row['cnt'] == 0:
            sample_studs = db.execute("SELECT register_no, student_name FROM class_students WHERE session_id=1").fetchall()
            if sample_studs:
                for s in sample_studs:
                    db.execute(
                        "INSERT OR IGNORE INTO class_students (session_id, register_no, student_name) VALUES (?, ?, ?)",
                        (sess_id_int, s['register_no'], s['student_name'])
                    )
                db.commit()

        cursor = db.execute(
            """INSERT INTO assessment_uploads
               (session_id, assessment_type, original_filename, temp_path, total_rows, status, preview_data)
               VALUES (?,?,?,?,?,?,?)""",
            (
                sess_id_int, assessment_type, filename, tmp_path,
                len(df), 'uploaded', json.dumps(preview)
            )
        )
        upload_id = cursor.lastrowid
        db.commit()
        db.close()
    except Exception as e:
        db.close()
        return jsonify({'error': f'Database error: {str(e)}'}), 500

    return jsonify({
        'upload_id': upload_id,
        'filename': filename,
        'total_rows': len(df),
        'columns': columns,
        'suggested_mapping': suggested_mapping,
        'preview': preview,
        'assessment_type': assessment_type,
        'session_id': int(session_id),
    })


# ---------------------------------------------------------------------------
# POST /api/import/validate
# ---------------------------------------------------------------------------
@import_bp.route('/validate', methods=['POST'])
def validate_data():
    """
    Step 2: Run all validations on the uploaded file with user's column mapping.
    Body: { upload_id, column_mapping: { excel_col: system_field } }
    """
    data = request.get_json(force=True)
    upload_id = data.get('upload_id')
    column_mapping = data.get('column_mapping', {})

    if not upload_id:
        return jsonify({'error': 'upload_id is required.'}), 400
    if not column_mapping:
        return jsonify({'error': 'column_mapping is required.'}), 400

    db = get_db()
    upload_row = db.execute(
        "SELECT * FROM assessment_uploads WHERE id=?", (upload_id,)
    ).fetchone()
    if not upload_row:
        db.close()
        return jsonify({'error': 'Upload not found.'}), 404

    tmp_path = upload_row['temp_path']
    if not tmp_path or not os.path.exists(tmp_path):
        db.close()
        return jsonify({'error': 'Uploaded file not found on server. Please re-upload.'}), 404

    df, parse_error = parse_excel(tmp_path)
    if parse_error:
        db.close()
        return jsonify({'error': parse_error}), 422

    class_register_nos = _get_class_students(upload_row['session_id'], db)
    assessment_type = upload_row['assessment_type']

    report = run_all_validations(df, column_mapping, class_register_nos, assessment_type)

    # Update upload record
    new_status = 'validated' if report.is_valid else 'failed'
    db.execute(
        """UPDATE assessment_uploads SET
           status=?, column_mapping=?, valid_rows=?, error_count=?, warning_count=?, raw_issues=?
           WHERE id=?""",
        (
            new_status,
            json.dumps(column_mapping),
            report.valid_rows,
            report.error_count,
            report.warning_count,
            json.dumps(report.to_dict()['issues']),
            upload_id
        )
    )
    db.commit()
    db.close()

    return jsonify(report.to_dict())


# ---------------------------------------------------------------------------
# POST /api/import/confirm
# ---------------------------------------------------------------------------
@import_bp.route('/confirm', methods=['POST'])
def confirm_import():
    """
    Step 3: Save validated data to DB. Replaces existing records if any.
    Body: { upload_id, column_mapping, force_replace: bool }
    """
    data = request.get_json(force=True)
    upload_id = data.get('upload_id')
    column_mapping = data.get('column_mapping', {})
    force_replace = data.get('force_replace', False)

    if not upload_id:
        return jsonify({'error': 'upload_id is required.'}), 400

    db = get_db()
    upload_row = db.execute(
        "SELECT * FROM assessment_uploads WHERE id=?", (upload_id,)
    ).fetchone()
    if not upload_row:
        db.close()
        return jsonify({'error': 'Upload not found.'}), 404

    if upload_row['status'] not in ('validated', 'failed', 'uploaded'):
        db.close()
        return jsonify({'error': f"Upload status is '{upload_row['status']}'. Cannot confirm."}), 400

    session_id = upload_row['session_id']
    assessment_type = upload_row['assessment_type']

    # Check existing confirmed upload for this session+type
    existing_status = db.execute(
        "SELECT * FROM import_status WHERE session_id=? AND assessment_type=?",
        (session_id, assessment_type)
    ).fetchone()

    if existing_status and existing_status['status'] in ('validated', 'replaced') and not force_replace:
        db.close()
        return jsonify({
            'needs_confirmation': True,
            'message': f"A {assessment_type} file already exists for this class. Do you want to replace it?",
            'existing_upload_id': existing_status['current_upload_id']
        }), 409

    # Parse file again
    tmp_path = upload_row['temp_path']
    if not tmp_path or not os.path.exists(tmp_path):
        db.close()
        return jsonify({'error': 'Uploaded file not found. Please re-upload.'}), 404

    df, parse_error = parse_excel(tmp_path)
    if parse_error:
        db.close()
        return jsonify({'error': parse_error}), 422

    # Resolve mapping
    if not column_mapping:
        stored = upload_row['column_mapping']
        column_mapping = json.loads(stored) if stored else {}

    # Re-run validation
    class_register_nos = _get_class_students(session_id, db)
    report = run_all_validations(df, column_mapping, class_register_nos, assessment_type)
    if not report.is_valid:
        db.close()
        return jsonify({
            'error': f"Validation failed with {report.error_count} error(s). Fix errors before importing.",
            'validation_report': report.to_dict()
        }), 422

    # Apply mapping
    df_mapped = apply_mapping(df, column_mapping)
    if 'register_no' in df_mapped.columns:
        df_mapped['register_no'] = normalize_register_numbers(df_mapped['register_no'])

    session_row = db.execute("SELECT * FROM class_sessions WHERE id=?", (session_id,)).fetchone()

    try:
        # Auto-enroll any students in the uploaded data into class_students if not already present
        if 'register_no' in df_mapped.columns:
            for raw_reg in df_mapped['register_no'].dropna().unique():
                reg_str = str(raw_reg).strip()
                if reg_str and reg_str.lower() not in ('nan', 'none', ''):
                    db.execute(
                        """INSERT OR IGNORE INTO class_students (session_id, register_no, student_name)
                           VALUES (?, ?, ?)""",
                        (session_id, reg_str, f"Student {reg_str}")
                    )

        # Delete old records for this session+type
        db.execute(
            "DELETE FROM assessment_records WHERE session_id=? AND assessment_type=?",
            (session_id, assessment_type)
        )
        db.execute(
            "DELETE FROM feedback_responses WHERE session_id=?",
            (session_id,) if assessment_type == 'Feedback' else (session_id,)
        ) if assessment_type == 'Feedback' else None

        record_count = 0

        if assessment_type in ('M1', 'M2', 'Assignment', 'EndSem'):
            obtained_cols = sorted([c for c in df_mapped.columns if c.endswith('_obtained')])
            allocated_cols = {c.replace('_obtained', '_allocated'): c.replace('_obtained', '_allocated')
                              for c in obtained_cols}

            for _, row in df_mapped.iterrows():
                reg_no = str(row.get('register_no', '')).strip()
                if not reg_no or reg_no.lower() in ('nan', 'none', ''):
                    continue

                for ob_col in obtained_cols:
                    co_key = ob_col.replace('_obtained', '').upper()  # e.g. CO1
                    al_col = ob_col.replace('_obtained', '_allocated')
                    try:
                        marks_obtained = float(str(row.get(ob_col, 0) or 0))
                        marks_allocated = float(str(row.get(al_col, 0) or 0)) if al_col in df_mapped.columns else 0.0
                    except (ValueError, TypeError):
                        continue

                    db.execute(
                        """INSERT INTO assessment_records
                           (session_id, upload_id, subject_code, academic_year, student_year, section,
                            assessment_type, register_no, co, marks_obtained, marks_allocated)
                           VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
                        (
                            session_id, upload_id,
                            session_row['subject_code'], session_row['academic_year'],
                            session_row['student_year'], session_row['section'],
                            assessment_type, reg_no, co_key,
                            marks_obtained, marks_allocated
                        )
                    )
                    record_count += 1

        elif assessment_type == 'Feedback':
            response_cols = sorted([c for c in df_mapped.columns if c.endswith('_response')])
            for _, row in df_mapped.iterrows():
                reg_no = str(row.get('register_no', '')).strip()
                if not reg_no or reg_no.lower() in ('nan', 'none', ''):
                    continue

                for resp_col in response_cols:
                    co_key = resp_col.replace('_response', '').upper()
                    raw_val = row.get(resp_col)
                    # Normalize
                    FEEDBACK_MAP = {'weak': 1, 'medium': 2, 'strong': 3}
                    try:
                        str_v = str(raw_val).strip().lower()
                        response = FEEDBACK_MAP.get(str_v, int(float(str_v)))
                        if response not in (1, 2, 3):
                            continue
                    except (ValueError, TypeError):
                        continue

                    db.execute(
                        """INSERT INTO feedback_responses
                           (session_id, upload_id, subject_code, academic_year, student_year, section,
                            register_no, co, response)
                           VALUES (?,?,?,?,?,?,?,?,?)""",
                        (
                            session_id, upload_id,
                            session_row['subject_code'], session_row['academic_year'],
                            session_row['student_year'], session_row['section'],
                            reg_no, co_key, response
                        )
                    )
                    record_count += 1

        # Update upload record
        db.execute(
            "UPDATE assessment_uploads SET status='confirmed', confirmed_at=? WHERE id=?",
            (datetime.now().isoformat(), upload_id)
        )

        # Update import_status
        was_replaced = existing_status and existing_status['status'] in ('validated', 'replaced')
        new_status = 'replaced' if was_replaced else 'validated'
        db.execute(
            """INSERT INTO import_status (session_id, assessment_type, status, current_upload_id, last_updated)
               VALUES (?,?,?,?,?)
               ON CONFLICT(session_id, assessment_type)
               DO UPDATE SET status=?, current_upload_id=?, last_updated=?""",
            (
                session_id, assessment_type, new_status, upload_id, datetime.now().isoformat(),
                new_status, upload_id, datetime.now().isoformat()
            )
        )

        db.commit()
        db.close()

        return jsonify({
            'success': True,
            'message': f"Successfully imported {record_count} records for {assessment_type}.",
            'record_count': record_count,
            'upload_id': upload_id,
            'status': new_status,
        })

    except Exception as e:
        db.rollback()
        db.close()
        return jsonify({'error': f'Import failed: {str(e)}'}), 500


# ---------------------------------------------------------------------------
# GET /api/import/status
# ---------------------------------------------------------------------------
@import_bp.route('/status', methods=['GET'])
def get_status():
    """
    Get upload status for all 5 assessment types for a class session.
    Query param: session_id
    """
    session_id = request.args.get('session_id')
    if not session_id:
        return jsonify({'error': 'session_id query parameter is required.'}), 400

    db = get_db()
    rows = db.execute(
        """SELECT status_rows.assessment_type, status_rows.status,
                  status_rows.current_upload_id, status_rows.last_updated,
                  au.original_filename, au.total_rows, au.valid_rows,
                  au.error_count, au.warning_count, au.uploaded_at
           FROM import_status AS status_rows
           LEFT JOIN assessment_uploads au ON au.id = status_rows.current_upload_id
           WHERE status_rows.session_id=?""",
        (int(session_id),)
    ).fetchall()
    db.close()

    result = {r['assessment_type']: dict(r) for r in rows}
    # Ensure all 5 types present
    for atype in ('M1', 'M2', 'Assignment', 'EndSem', 'Feedback'):
        if atype not in result:
            result[atype] = {'assessment_type': atype, 'status': 'not_uploaded'}

    return jsonify(result)


# ---------------------------------------------------------------------------
# GET /api/import/validated-data  — Member 3 API (also available as /api/import/member3-data)
# ---------------------------------------------------------------------------
@import_bp.route('/validated-data', methods=['GET'])
@import_bp.route('/member3-data', methods=['GET'])
def get_validated_data():
    """
    Member 3 API: returns clean validated CO-wise data.
    Query params: session_id (required), assessment_type (optional)
    Response includes assessment_records and feedback_responses.
    """
    session_id = request.args.get('session_id')
    assessment_type = request.args.get('assessment_type')

    if not session_id:
        return jsonify({'error': 'session_id is required.'}), 400

    db = get_db()
    session_row = db.execute("SELECT * FROM class_sessions WHERE id=?", (int(session_id),)).fetchone()
    if not session_row:
        db.close()
        return jsonify({'error': 'Class session not found.'}), 404

    session_dict = dict(session_row)

    # Fetch assessment records
    if assessment_type and assessment_type != 'Feedback':
        ar_rows = db.execute(
            """SELECT register_no, co, marks_obtained, marks_allocated, assessment_type
               FROM assessment_records
               WHERE session_id=? AND assessment_type=?
               ORDER BY assessment_type, register_no, co""",
            (int(session_id), assessment_type)
        ).fetchall()
    else:
        ar_rows = db.execute(
            """SELECT register_no, co, marks_obtained, marks_allocated, assessment_type
               FROM assessment_records
               WHERE session_id=?
               ORDER BY assessment_type, register_no, co""",
            (int(session_id),)
        ).fetchall()

    # Fetch feedback
    if not assessment_type or assessment_type == 'Feedback':
        fb_rows = db.execute(
            """SELECT register_no, co, response
               FROM feedback_responses
               WHERE session_id=?
               ORDER BY register_no, co""",
            (int(session_id),)
        ).fetchall()
    else:
        fb_rows = []

    db.close()

    # Group records by assessment type
    records_by_type: dict = {}
    for r in ar_rows:
        atype = r['assessment_type']
        if atype not in records_by_type:
            records_by_type[atype] = []
        records_by_type[atype].append({
            'register_no': r['register_no'],
            'co': r['co'],
            'marks_obtained': r['marks_obtained'],
            'marks_allocated': r['marks_allocated'],
        })

    feedback_records = [
        {'register_no': r['register_no'], 'co': r['co'], 'response': r['response']}
        for r in fb_rows
    ]

    return jsonify({
        'subject_code': session_dict['subject_code'],
        'subject_name': session_dict['subject_name'],
        'academic_year': session_dict['academic_year'],
        'student_year': session_dict['student_year'],
        'section': session_dict['section'],
        'session_id': int(session_id),
        'assessment_records': records_by_type,
        'feedback_records': feedback_records,
        'data_ready_for_member3': True,
    })


# ---------------------------------------------------------------------------
# GET /api/import/preview/<upload_id>
# ---------------------------------------------------------------------------
@import_bp.route('/preview/<int:upload_id>', methods=['GET'])
def get_preview(upload_id: int):
    """Retrieve stored preview rows for a given upload."""
    db = get_db()
    row = db.execute("SELECT preview_data, original_filename, total_rows, assessment_type FROM assessment_uploads WHERE id=?", (upload_id,)).fetchone()
    db.close()
    if not row:
        return jsonify({'error': 'Upload not found'}), 404
    preview = json.loads(row['preview_data']) if row['preview_data'] else []
    return jsonify({
        'upload_id': upload_id,
        'filename': row['original_filename'],
        'total_rows': row['total_rows'],
        'assessment_type': row['assessment_type'],
        'preview': preview,
    })


# ---------------------------------------------------------------------------
# GET /api/import/upload-history
# ---------------------------------------------------------------------------
@import_bp.route('/upload-history', methods=['GET'])
def upload_history():
    """Get all upload attempts for a session."""
    session_id = request.args.get('session_id')
    if not session_id:
        return jsonify({'error': 'session_id required'}), 400

    db = get_db()
    rows = db.execute(
        """SELECT id, assessment_type, original_filename, total_rows, valid_rows,
                  error_count, warning_count, status, uploaded_at, confirmed_at
           FROM assessment_uploads
           WHERE session_id=?
           ORDER BY uploaded_at DESC""",
        (int(session_id),)
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


# ---------------------------------------------------------------------------
# GET /api/import/records  — View stored records
# ---------------------------------------------------------------------------
@import_bp.route('/records', methods=['GET'])
def get_stored_records():
    """
    Retrieve stored records for an assessment in pivoted format.
    Query params: session_id, assessment_type
    """
    session_id = request.args.get('session_id')
    assessment_type = request.args.get('assessment_type')

    if not session_id or not assessment_type:
        return jsonify({'error': 'session_id and assessment_type parameters are required.'}), 400

    db = get_db()
    session_row = db.execute("SELECT * FROM class_sessions WHERE id=?", (int(session_id),)).fetchone()
    if not session_row:
        db.close()
        return jsonify({'error': 'Class session not found.'}), 404

    session_dict = dict(session_row)

    if assessment_type == 'Feedback':
        rows = db.execute(
            """SELECT register_no, co, response, uploaded_at
               FROM feedback_responses
               WHERE session_id=?
               ORDER BY register_no, co""",
            (int(session_id),)
        ).fetchall()

        # Map integer responses back to text labels for UI display
        VALUE_MAP = {1: 'Weak', 2: 'Medium', 3: 'Strong'}
        pivoted: dict = {}
        for r in rows:
            reg = r['register_no']
            if reg not in pivoted:
                pivoted[reg] = {'register_no': reg}
            co_key = r['co'].lower()
            pivoted[reg][f"{co_key}_response"] = VALUE_MAP.get(r['response'], str(r['response']))

        db.close()
        return jsonify({
            'session': session_dict,
            'assessment_type': assessment_type,
            'records': list(pivoted.values()),
            'total_students': len(pivoted)
        })

    else: # M1, M2, Assignment, EndSem
        rows = db.execute(
            """SELECT register_no, co, marks_obtained, marks_allocated, uploaded_at
               FROM assessment_records
               WHERE session_id=? AND assessment_type=?
               ORDER BY register_no, co""",
            (int(session_id), assessment_type)
        ).fetchall()

        pivoted = {}
        for r in rows:
            reg = r['register_no']
            if reg not in pivoted:
                pivoted[reg] = {'register_no': reg}
            co_key = r['co'].lower()
            pivoted[reg][f"{co_key}_obtained"] = r['marks_obtained']
            pivoted[reg][f"{co_key}_allocated"] = r['marks_allocated']

        db.close()
        return jsonify({
            'session': session_dict,
            'assessment_type': assessment_type,
            'records': list(pivoted.values()),
            'total_students': len(pivoted)
        })


# ---------------------------------------------------------------------------
# PUT /api/import/records  — Edit & update stored records
# ---------------------------------------------------------------------------
@import_bp.route('/records', methods=['PUT'])
def update_stored_records():
    """
    Validate and update stored records for an assessment.
    Body: { session_id, assessment_type, records: [ { register_no, co1_obtained, ... } ] }
    """
    data = request.get_json(force=True)
    session_id = data.get('session_id')
    assessment_type = data.get('assessment_type')
    records = data.get('records', [])

    if not session_id or not assessment_type:
        return jsonify({'error': 'session_id and assessment_type are required.'}), 400
    if not isinstance(records, list) or len(records) == 0:
        return jsonify({'error': 'records array is required and cannot be empty.'}), 400

    db = get_db()
    session_row = db.execute("SELECT * FROM class_sessions WHERE id=?", (int(session_id),)).fetchone()
    if not session_row:
        db.close()
        return jsonify({'error': 'Class session not found.'}), 404

    # Validation pass
    errors = []
    if assessment_type == 'Feedback':
        FEEDBACK_VALS = {'weak': 1, 'medium': 2, 'strong': 3, '1': 1, '2': 2, '3': 3}
        for idx, row in enumerate(records):
            reg = str(row.get('register_no', '')).strip()
            if not reg:
                errors.append({'register_no': reg, 'field': 'register_no', 'problem': f'Row {idx+1}: Missing register number.'})
                continue

            for co_num in range(1, 6):
                field = f"co{co_num}_response"
                val = str(row.get(field, '')).strip().lower()
                if val and val not in FEEDBACK_VALS:
                    errors.append({
                        'register_no': reg,
                        'field': f"CO{co_num}",
                        'problem': f"Invalid feedback value '{val}'. Allowed values: Weak, Medium, Strong"
                    })

    else:
        for idx, row in enumerate(records):
            reg = str(row.get('register_no', '')).strip()
            if not reg:
                errors.append({'register_no': reg, 'field': 'register_no', 'problem': f'Row {idx+1}: Missing register number.'})
                continue

            for co_num in range(1, 6):
                ob_field = f"co{co_num}_obtained"
                al_field = f"co{co_num}_allocated"
                ob_val = row.get(ob_field)
                al_val = row.get(al_field)

                if ob_val is not None and ob_val != '':
                    try:
                        ob = float(ob_val)
                        if ob < 0:
                            errors.append({'register_no': reg, 'field': f"CO{co_num}", 'problem': 'Mark cannot be negative.'})
                    except (ValueError, TypeError):
                        errors.append({'register_no': reg, 'field': f"CO{co_num}", 'problem': 'Non-numeric mark value.'})

                if al_val is not None and al_val != '':
                    try:
                        al = float(al_val)
                        if al < 0:
                            errors.append({'register_no': reg, 'field': f"CO{co_num} Max", 'problem': 'Allocated max cannot be negative.'})
                    except (ValueError, TypeError):
                        errors.append({'register_no': reg, 'field': f"CO{co_num} Max", 'problem': 'Non-numeric max value.'})

                if ob_val is not None and al_val is not None and ob_val != '' and al_val != '':
                    try:
                        if float(ob_val) > float(al_val):
                            errors.append({
                                'register_no': reg,
                                'field': f"CO{co_num}",
                                'problem': f"Mark obtained ({ob_val}) exceeds max ({al_val})."
                            })
                    except (ValueError, TypeError):
                        pass

    if errors:
        db.close()
        return jsonify({'error': 'Validation failed on edits.', 'issues': errors}), 422

    # Save edits to database
    try:
        updated_count = 0

        if assessment_type == 'Feedback':
            FEEDBACK_VALS = {'weak': 1, 'medium': 2, 'strong': 3, '1': 1, '2': 2, '3': 3}
            for row in records:
                reg = str(row.get('register_no', '')).strip()
                for co_num in range(1, 6):
                    co_key = f"CO{co_num}"
                    field = f"co{co_num}_response"
                    val = str(row.get(field, '')).strip().lower()
                    if not val:
                        continue
                    int_resp = FEEDBACK_VALS.get(val, 2)

                    # Update or insert
                    db.execute(
                        """UPDATE feedback_responses
                           SET response=?
                           WHERE session_id=? AND register_no=? AND co=?""",
                        (int_resp, session_id, reg, co_key)
                    )
                    updated_count += 1

        else:
            for row in records:
                reg = str(row.get('register_no', '')).strip()
                for co_num in range(1, 6):
                    co_key = f"CO{co_num}"
                    ob_val = row.get(f"co{co_num}_obtained")
                    al_val = row.get(f"co{co_num}_allocated")

                    if ob_val is not None and ob_val != '':
                        ob = float(ob_val)
                        al = float(al_val) if al_val is not None and al_val != '' else 0.0

                        db.execute(
                            """UPDATE assessment_records
                               SET marks_obtained=?, marks_allocated=?
                               WHERE session_id=? AND assessment_type=? AND register_no=? AND co=?""",
                            (ob, al, session_id, assessment_type, reg, co_key)
                        )
                        updated_count += 1

        # Update import_status timestamp
        db.execute(
            """UPDATE import_status SET last_updated=? WHERE session_id=? AND assessment_type=?""",
            (datetime.now().isoformat(), session_id, assessment_type)
        )

        db.commit()
        db.close()

        return jsonify({
            'success': True,
            'message': 'Changes saved successfully.',
            'updated_count': updated_count
        })

    except Exception as e:
        db.rollback()
        db.close()
        return jsonify({'error': f'Failed to update records: {str(e)}'}), 500

