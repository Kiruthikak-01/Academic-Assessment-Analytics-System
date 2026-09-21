# Member 2 — Module 3: Assessment Import Hub Documentation

## Overview

The **Assessment Import Hub** is the official Excel ingestion and validation engine for the **CO–PO–PSO Attainment Automation System**. It converts raw Excel workbooks into clean, validated, structured data for downstream consumption by **Member 3 (Smart Evaluation Engine)**.

> **Scope Restriction**: Member 2 is exclusively responsible for data ingestion, format detection, dynamic header mapping, comprehensive validation, error reporting, and SQLite storage. **No calculation formulas or attainment algorithms are performed in this module.**

---

## Supported Assessment Files

Member 2 handles and validates five core assessment categories:

1. **Midsem 1 (M1)**: Internal Mid-Semester 1 question-wise marks breakdown.
2. **Midsem 2 (M2)**: Internal Mid-Semester 2 question-wise marks breakdown.
3. **Assignment**: Assignment scores per student.
4. **End Semester (EndSem)**: Final semester examination marks.
5. **Course Exit Feedback**: Student indirect attainment survey ratings (1–5 scale per Course Outcome).

---

## Key Architecture & Data Flow

```
+--------------------------+
|  User Uploads Excel File |
+--------------------------+
             |
             v
+--------------------------+
| POST /api/import/upload  |  --> openpyxl sheet parsing & column header extraction
+--------------------------+
             |
             v
+--------------------------+
| Column Header Auto-Map   |  --> Fuzzy header matching (e.g. "Reg No" -> "register_no")
+--------------------------+
             |
             v
+--------------------------+
| POST /api/import/validate|  --> 7-Rule Comprehensive Validation Suite
+--------------------------+
             |
             v
+--------------------------+
| POST /api/import/save    |  --> SQLite Ingestion DB & Clean Data JSON Store
+--------------------------+
             |
             v
+--------------------------+
| GET /api/import/member3  |  --> Clean validated payload endpoint for Member 3
+--------------------------+
```

---

## 7-Rule Validation Engine Specifications

| Rule # | Validation Rule | Severity | Description |
|---|---|---|---|
| **Rule 1** | **Roster Cross-Check** | `ERROR` / `WARNING` | Verifies register numbers against Member 1 confirmed student list. Unregistered students trigger `ERROR`; missing students trigger `WARNING`. |
| **Rule 2** | **Duplicate Student Detection** | `ERROR` | Rejects duplicate register numbers within the same assessment sheet. |
| **Rule 3** | **Data Type & Range Check** | `ERROR` | Ensures numerical marks. Rejects negative numbers or values exceeding question/test maximums. |
| **Rule 4** | **Missing / Null Entry Handling** | `WARNING` | Detects empty cells. Flags unentered marks with row/column context. |
| **Rule 5** | **Header Mapping Validation** | `ERROR` | Ensures required fields (`register_no`, `student_name`) are mapped without column collisions. |
| **Rule 6** | **Feedback Scale Verification** | `ERROR` | For Course Exit Feedback, enforces strict rating scale of `1` to `5`. |
| **Rule 7** | **Zero/Empty Sheet Check** | `ERROR` | Rejects empty Excel workbooks or header-only sheets. |

---

## Backend API Specification (Flask Port 5000)

### 1. `POST /api/import/upload`
Accepts `file` (multipart/form-data) and optional `sheet_name`.
Returns available sheets, columns list, first 10 preview rows, and auto-detected column mappings.

### 2. `POST /api/import/validate`
Runs full validation checks against class roster.
Returns `ValidationReport` with status (`valid`, `warnings`, `errors`), error summary cards, and detailed line-by-line issue items.

### 3. `POST /api/import/save`
Stores clean validated rows into SQLite database table `assessment_imports`.

### 4. `GET /api/import/status?session_id=<ID>`
Returns status summary of all 5 assessment types for the session.

### 5. `GET /api/import/member3-data?session_id=<ID>`
**Integration Endpoint for Member 3**: Returns all clean, structured assessment datasets ready for CO-PO calculation.

---

## Member 3 Integration Interface

Member 3 can consume data using the Python service or REST API:

```python
# REST API Call
import requests

response = requests.get('http://localhost:5000/api/import/member3-data?session_id=session-demo')
data = response.json()

# Access clean marks datasets
m1_data = data['assessments']['M1']
m2_data = data['assessments']['M2']
feedback_data = data['assessments']['Feedback']
```

---

## Unit Testing & Verification

Member 2 includes a 20-case test suite (`backend/tests/test_validation.py`) covering all edge cases.

To run tests:
```bash
cd backend
pytest tests/test_validation.py -v
```

To generate sample test Excel workbooks:
```bash
cd backend
python create_samples.py
```
This generates:
- `backend/sample_excel/M1_Valid_Sample.xlsx`
- `backend/sample_excel/M1_Invalid_Sample.xlsx`
- `backend/sample_excel/Feedback_Valid_Sample.xlsx`
