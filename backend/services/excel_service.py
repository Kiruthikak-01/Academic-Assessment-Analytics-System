"""
excel_service.py — Excel parsing and normalization utilities
Member 2: Assessment Import Hub
"""
import os
import io
import json
from typing import Any

import pandas as pd


ALLOWED_EXTENSIONS = {'.xlsx', '.xls', '.xlsm', '.csv'}

FEEDBACK_MAP = {
    'weak': 1,
    'medium': 2,
    'strong': 3,
    '1': 1,
    '2': 2,
    '3': 3,
    1: 1,
    2: 2,
    3: 3,
}


def is_allowed_file(filename: str) -> bool:
    _, ext = os.path.splitext(filename.lower())
    return ext in ALLOWED_EXTENSIONS


def _find_header_row(file_path: str, ext: str) -> int:
    """
    Look through the first 8 rows to identify the actual header row.
    Commonly academic sheets have college/department title banners in rows 0-2.
    """
    try:
        if ext == '.csv':
            for enc in ('utf-8', 'cp1252', 'latin-1'):
                try:
                    df_peek = pd.read_csv(file_path, header=None, nrows=10, dtype=str, encoding=enc)
                    break
                except Exception:
                    continue
        else:
            engine = 'openpyxl' if ext in {'.xlsx', '.xlsm'} else 'xlrd'
            df_peek = pd.read_excel(file_path, header=None, nrows=10, dtype=str, engine=engine)

        header_keywords = {'reg', 'regno', 'register', 'roll', 'co1', 'co2', 'marks', 'student'}
        for row_idx in range(min(len(df_peek), 8)):
            row_vals = [
                str(v).lower().strip().replace(' ', '').replace('_', '').replace('.', '')
                for v in df_peek.iloc[row_idx].dropna().tolist()
            ]
            # If any cell contains register or co keywords
            matches = sum(1 for v in row_vals if any(kw in v for kw in header_keywords))
            if matches >= 1 and len(row_vals) >= 2:
                return row_idx
    except Exception:
        pass
    return 0


def parse_excel(file_path: str) -> tuple[pd.DataFrame | None, str | None]:
    """
    Parse an Excel or CSV file into a DataFrame.
    Returns (df, error_message). If error, df is None.
    """
    _, ext = os.path.splitext(file_path.lower())
    if ext not in ALLOWED_EXTENSIONS:
        return None, f"File must be .xlsx, .xls, .xlsm, or .csv, got '{ext}'"

    header_row = _find_header_row(file_path, ext)

    try:
        if ext == '.csv':
            last_err = None
            df = None
            for enc in ('utf-8', 'utf-8-sig', 'cp1252', 'latin-1'):
                try:
                    df = pd.read_csv(file_path, dtype=str, header=header_row, encoding=enc)
                    break
                except Exception as e:
                    last_err = e
            if df is None:
                return None, f"Could not read CSV file: {str(last_err)}"
        else:
            engine = 'openpyxl' if ext in {'.xlsx', '.xlsm'} else 'xlrd'
            try:
                # With openpyxl, data_only=True evaluates Excel formulas into actual values
                kwargs = {'data_only': True} if engine == 'openpyxl' else {}
                df = pd.read_excel(file_path, dtype=str, header=header_row, engine=engine, engine_kwargs=kwargs if kwargs else None)
            except Exception:
                df = pd.read_excel(file_path, dtype=str, header=header_row, engine=engine)
    except Exception as e:
        return None, f"Could not open file: {str(e)}"

    if df is None or df.empty:
        return None, "The uploaded file is empty or has no data rows."

    # Drop entirely empty rows and columns
    df.dropna(how='all', inplace=True)
    df.dropna(how='all', axis=1, inplace=True)

    # Clean and deduplicate column names
    clean_cols = []
    seen: dict[str, int] = {}
    for idx, c in enumerate(df.columns):
        col_str = str(c).strip() if pd.notna(c) else f"Column_{idx+1}"
        if not col_str or col_str.lower() in ('unnamed:', 'nan', 'none', ''):
            col_str = f"Column_{idx+1}"
        if col_str in seen:
            seen[col_str] += 1
            col_str = f"{col_str}_{seen[col_str]}"
        else:
            seen[col_str] = 0
        clean_cols.append(col_str)
    df.columns = clean_cols

    # Verify at least one data row exists
    if len(df) == 0:
        return None, "The file contains headers but no student mark rows."

    return df, None


def get_column_preview(df: pd.DataFrame, max_rows: int = 8) -> list[dict]:
    """Return the first max_rows rows as a list of dicts for preview."""
    preview_df = df.head(max_rows).copy()
    return preview_df.fillna('').to_dict(orient='records')


def auto_detect_mapping(columns: list[str], assessment_type: str = '') -> dict[str, str]:
    """
    Attempt to auto-detect which Excel column maps to which system field.
    Returns a dict: { excel_col: system_field }.
    System fields: register_no, co1_obtained, co1_allocated, ... co5_obtained, co5_allocated
    For feedback: register_no, co1_response, ... co5_response
    """
    import re
    mapping: dict[str, str] = {}
    col_cleaned = {}
    for c in columns:
        clean = re.sub(r'[^a-zA-Z0-9]', '', str(c).lower())
        col_cleaned[c] = clean

    # 1. Detect register number column
    register_keywords = [
        'registerno', 'regno', 'registernum', 'registernumber',
        'rollno', 'rollnum', 'rollnumber', 'studentid', 'studentno',
        'htno', 'hallticketno', 'reg', 'usn', 'roll'
    ]
    for col, lc in col_cleaned.items():
        for kw in register_keywords:
            if kw == lc or lc.startswith(kw) or (kw in lc and 'name' not in lc):
                mapping[col] = 'register_no'
                break
        if col in mapping:
            break

    # 2. If Feedback assessment
    if assessment_type == 'Feedback':
        for co_num in range(1, 6):
            co_tag = f'co{co_num}'
            for col, lc in col_cleaned.items():
                if col in mapping:
                    continue
                if co_tag in lc or lc == f'q{co_num}' or lc == f'question{co_num}':
                    mapping[col] = f'co{co_num}_response'
                    break
        return mapping

    # 3. For Marks Assessments (M1, M2, Assignment, EndSem)
    # First priority: check for explicit co1, co2...
    for co_num in range(1, 6):
        co_tag = f'co{co_num}'
        for col, lc in col_cleaned.items():
            if col in mapping:
                continue
            if co_tag in lc:
                if any(w in lc for w in ['max', 'alloc', 'allocated', 'total']):
                    mapping[col] = f'co{co_num}_allocated'
                elif any(w in lc for w in ['obtained', 'marks', 'sec', 'score', 'mark', 'obt']):
                    mapping[col] = f'co{co_num}_obtained'
                else:
                    mapping[col] = f'co{co_num}_obtained'

    # Second priority: question numbers Q1, Q2... or Assignment 1, 2...
    unmapped_obtained = [co_num for co_num in range(1, 6) if f'co{co_num}_obtained' not in mapping.values()]
    if unmapped_obtained:
        for co_num in unmapped_obtained:
            patterns = [
                f'q{co_num}', f'question{co_num}', f'partaq{co_num}', f'partbq{co_num}',
                f'assignment{co_num}', f'a{co_num}', f'tutorial{co_num}'
            ]
            for col, lc in col_cleaned.items():
                if col in mapping:
                    continue
                if any(p in lc for p in patterns):
                    mapping[col] = f'co{co_num}_obtained'
                    break

    # Third priority: if still no obtained columns mapped, map single generic score column
    if not any(v.endswith('_obtained') for v in mapping.values()):
        score_kws = ['endsem', 'semester', 'final', 'totalmarks', 'marks', 'mark', 'score', 'gradepoint']
        for col, lc in col_cleaned.items():
            if col in mapping:
                continue
            if any(kw in lc for kw in score_kws):
                mapping[col] = 'co1_obtained'
                break

    return mapping


def apply_mapping(df: pd.DataFrame, column_mapping: dict[str, str]) -> pd.DataFrame:
    """
    Rename columns from Excel names to system field names using the user's mapping.
    Only keeps columns that have a mapping.
    """
    inverse = {excel_col: sys_field for excel_col, sys_field in column_mapping.items() if sys_field}
    df_mapped = df[[c for c in df.columns if c in inverse]].copy()
    df_mapped.rename(columns=inverse, inplace=True)
    return df_mapped


def normalize_register_numbers(series: pd.Series) -> pd.Series:
    """
    Normalize register numbers: strip whitespace, keep as strings,
    preserve leading zeros.
    """
    return series.astype(str).str.strip()


def normalize_feedback_values(series: pd.Series) -> pd.Series:
    """
    Normalize feedback values: map Weak→1, Medium→2, Strong→3.
    Returns a numeric series; invalid values become NaN.
    """
    def _map(val: Any) -> Any:
        if pd.isna(val):
            return None
        key = str(val).strip().lower()
        return FEEDBACK_MAP.get(key, FEEDBACK_MAP.get(val, None))

    return series.apply(_map)


def df_to_json_safe(df: pd.DataFrame) -> list[dict]:
    """Convert DataFrame to JSON-serializable list of dicts."""
    return json.loads(df.fillna('').to_json(orient='records'))
