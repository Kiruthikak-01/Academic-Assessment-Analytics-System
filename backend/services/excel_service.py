"""
excel_service.py — Excel parsing and normalization utilities
Member 2: Assessment Import Hub
"""
import os
import io
import json
from typing import Any

import pandas as pd


ALLOWED_EXTENSIONS = {'.xlsx', '.xls', '.xlsm'}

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


def parse_excel(file_path: str) -> tuple[pd.DataFrame | None, str | None]:
    """
    Parse an Excel file into a DataFrame.
    Returns (df, error_message). If error, df is None.
    """
    _, ext = os.path.splitext(file_path.lower())
    if ext not in ALLOWED_EXTENSIONS:
        return None, f"File must be .xlsx, .xls, or .xlsm, got '{ext}'"

    try:
        engine = 'openpyxl' if ext in {'.xlsx', '.xlsm'} else 'xlrd'
        df = pd.read_excel(file_path, dtype=str, engine=engine)
    except Exception as e:
        return None, f"Could not open file: {str(e)}"

    if df.empty:
        return None, "The uploaded file is empty or has no data rows."

    if len(df.columns) < 2:
        return None, "The file has fewer than 2 columns. Please check the file structure."

    # Strip column names
    df.columns = [str(c).strip() for c in df.columns]

    return df, None


def get_column_preview(df: pd.DataFrame, max_rows: int = 8) -> list[dict]:
    """Return the first max_rows rows as a list of dicts for preview."""
    preview_df = df.head(max_rows).copy()
    return preview_df.fillna('').to_dict(orient='records')


def auto_detect_mapping(columns: list[str]) -> dict[str, str]:
    """
    Attempt to auto-detect which Excel column maps to which system field.
    Returns a dict: { excel_col: system_field }.
    System fields: register_no, co1_obtained, co1_allocated, ... co5_obtained, co5_allocated
    For feedback: register_no, co1_response, ... co5_response
    """
    mapping: dict[str, str] = {}
    col_lower = {c: c.lower().replace(' ', '').replace('_', '').replace('-', '') for c in columns}

    register_keywords = ['registerno', 'regno', 'registernum', 'registernum', 'rollno', 'rollnum', 'rollnumber', 'studentid']
    for col, lc in col_lower.items():
        for kw in register_keywords:
            if kw in lc:
                mapping[col] = 'register_no'
                break

    for co_num in range(1, 6):
        for col, lc in col_lower.items():
            co_tag = f'co{co_num}'
            if co_tag in lc:
                if 'obtained' in lc or 'marks' in lc and 'max' not in lc and 'alloc' not in lc:
                    mapping[col] = f'co{co_num}_obtained'
                elif 'max' in lc or 'alloc' in lc or 'allocated' in lc:
                    mapping[col] = f'co{co_num}_allocated'
                elif 'response' in lc or 'feedback' in lc or 'rating' in lc:
                    mapping[col] = f'co{co_num}_response'
                elif co_tag == lc:
                    # bare "CO1" — treat as obtained for marks, response for feedback
                    mapping[col] = f'co{co_num}_obtained'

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
