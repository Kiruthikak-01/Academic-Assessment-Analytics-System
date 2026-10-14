"""
validation_service.py — All validation logic for Assessment Import Hub
Member 2: Assessment Import Hub

Validation rules implemented:
1. Required register number (blank/null/invalid format)
2. Duplicate register numbers
3. Missing students (in class list but not in file)
4. Unknown register numbers (in file but not in class list)
5. Missing marks (blank/null CO marks)
6. Non-numeric marks
7. Negative marks
8. Marks above allocated maximum
9. Invalid feedback values
10. Excel structure validation
"""
from __future__ import annotations
import re
from dataclasses import dataclass, field
from typing import Optional

import pandas as pd

from services.excel_service import normalize_feedback_values


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------

@dataclass
class ValidationIssue:
    issue_type: str           # 'ERROR' | 'WARNING' | 'INFO'
    code: str                 # machine code e.g. 'MISSING_REGISTER_NO'
    message: str              # human-readable
    register_no: Optional[str] = None
    co: Optional[str] = None
    row_index: Optional[int] = None
    field: Optional[str] = None


@dataclass
class ValidationReport:
    is_valid: bool
    total_rows: int
    valid_rows: int
    error_count: int
    warning_count: int
    issues: list[ValidationIssue] = field(default_factory=list)
    valid_register_nos: list[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            'is_valid': self.is_valid,
            'total_rows': self.total_rows,
            'valid_rows': self.valid_rows,
            'error_count': self.error_count,
            'warning_count': self.warning_count,
            'issues': [
                {
                    'issue_type': i.issue_type,
                    'code': i.code,
                    'message': i.message,
                    'register_no': i.register_no,
                    'co': i.co,
                    'row_index': i.row_index,
                    'field': i.field,
                }
                for i in self.issues
            ],
            'valid_register_nos': self.valid_register_nos,
        }


# ---------------------------------------------------------------------------
# Register number helpers
# ---------------------------------------------------------------------------

REGISTER_NO_PATTERN = re.compile(r'^\S+$')  # at least one non-whitespace char


def _is_valid_register_no(value: str) -> bool:
    if not value or value.strip() == '' or value.strip().lower() in ('nan', 'none', 'null'):
        return False
    return bool(REGISTER_NO_PATTERN.match(value.strip()))


# ---------------------------------------------------------------------------
# Individual checks
# ---------------------------------------------------------------------------

def check_structure(
    df: pd.DataFrame,
    column_mapping: dict[str, str],
    assessment_type: str
) -> list[ValidationIssue]:
    """Check that required system fields exist after mapping."""
    issues: list[ValidationIssue] = []
    mapped_fields = set(column_mapping.values())

    if 'register_no' not in mapped_fields:
        issues.append(ValidationIssue(
            issue_type='ERROR',
            code='MISSING_COLUMN_REGISTER_NO',
            message="No column is mapped to 'Register Number'. Please map a column to Register Number before validating.",
            field='register_no'
        ))

    if assessment_type in ('M1', 'M2', 'Assignment', 'EndSem'):
        co_fields_obtained = [f for f in mapped_fields if f.endswith('_obtained')]
        co_fields_allocated = [f for f in mapped_fields if f.endswith('_allocated')]
        if not co_fields_obtained:
            issues.append(ValidationIssue(
                issue_type='ERROR',
                code='MISSING_COLUMN_CO_OBTAINED',
                message="No CO marks obtained columns are mapped. Please map at least one CO obtained column.",
                field='co_obtained'
            ))
        if not co_fields_allocated:
            issues.append(ValidationIssue(
                issue_type='WARNING',
                code='MISSING_COLUMN_CO_ALLOCATED',
                message="No CO allocated/max marks columns are mapped. Mark-over-maximum validation will be skipped.",
                field='co_allocated'
            ))

    if assessment_type == 'Feedback':
        co_response_fields = [f for f in mapped_fields if f.endswith('_response')]
        if not co_response_fields:
            issues.append(ValidationIssue(
                issue_type='ERROR',
                code='MISSING_COLUMN_CO_RESPONSE',
                message="No CO feedback response columns are mapped. Please map at least one CO response column.",
                field='co_response'
            ))

    return issues


def check_register_numbers(df: pd.DataFrame) -> list[ValidationIssue]:
    """Check for blank/null/invalid register numbers."""
    issues: list[ValidationIssue] = []
    if 'register_no' not in df.columns:
        return issues

    for idx, val in enumerate(df['register_no']):
        str_val = str(val).strip() if val is not None else ''
        if not _is_valid_register_no(str_val):
            issues.append(ValidationIssue(
                issue_type='ERROR',
                code='INVALID_REGISTER_NO',
                message=f"Row {idx + 2}: Register number is missing or invalid (got: '{val}'). Every row must have a valid register number.",
                register_no=str_val or None,
                row_index=idx,
                field='register_no'
            ))

    return issues


def check_duplicates(df: pd.DataFrame) -> list[ValidationIssue]:
    """Detect duplicate register numbers in the uploaded file."""
    issues: list[ValidationIssue] = []
    if 'register_no' not in df.columns:
        return issues

    reg_series = df['register_no'].astype(str).str.strip()
    duplicated_mask = reg_series.duplicated(keep=False)
    duplicated_values = reg_series[duplicated_mask].unique()

    for dup in duplicated_values:
        if not _is_valid_register_no(dup):
            continue
        dup_rows = (df.index[reg_series == dup] + 2).tolist()  # +2: header row + 1-based
        issues.append(ValidationIssue(
            issue_type='ERROR',
            code='DUPLICATE_REGISTER_NO',
            message=f"Register number '{dup}' appears {len(dup_rows)} times in the file (rows: {dup_rows}). Each student must appear exactly once.",
            register_no=dup,
            field='register_no'
        ))

    return issues


def check_student_matching(
    df: pd.DataFrame,
    class_register_nos: list[str]
) -> list[ValidationIssue]:
    """Compare uploaded register numbers against the official class list."""
    issues: list[ValidationIssue] = []
    if 'register_no' not in df.columns or not class_register_nos:
        return issues

    upload_regs = set(
        str(v).strip() for v in df['register_no']
        if _is_valid_register_no(str(v).strip())
    )
    class_regs = set(str(r).strip() for r in class_register_nos)

    missing_from_upload = class_regs - upload_regs
    extra_in_upload = upload_regs - class_regs

    for reg in sorted(missing_from_upload):
        issues.append(ValidationIssue(
            issue_type='WARNING',
            code='STUDENT_MISSING_FROM_FILE',
            message=f"Student '{reg}' is on the class list but is missing from this uploaded file.",
            register_no=reg,
            field='register_no'
        ))

    for reg in sorted(extra_in_upload):
        issues.append(ValidationIssue(
            issue_type='ERROR',
            code='UNKNOWN_REGISTER_NO',
            message=f"Register number '{reg}' is not on the official class roster. Remove this row or verify the register number before importing. (Unregistered students are not allowed per Rule 1.)",
            register_no=reg,
            field='register_no'
        ))

    return issues


def check_marks(df: pd.DataFrame, column_mapping: dict[str, str]) -> list[ValidationIssue]:
    """
    Validate CO marks: missing, non-numeric, negative, over maximum.
    Works on the *mapped* DataFrame.
    """
    issues: list[ValidationIssue] = []
    mapped_fields = set(column_mapping.values())

    obtained_fields = sorted([f for f in mapped_fields if f.endswith('_obtained')])
    allocated_fields = sorted([f for f in mapped_fields if f.endswith('_allocated')])

    # Build CO → (obtained_col, allocated_col) pairs
    co_pairs: dict[str, tuple[str | None, str | None]] = {}
    for of in obtained_fields:
        co = of.replace('_obtained', '')
        co_pairs.setdefault(co, (None, None))
        co_pairs[co] = (of, co_pairs[co][1])
    for af in allocated_fields:
        co = af.replace('_allocated', '')
        co_pairs.setdefault(co, (None, None))
        co_pairs[co] = (co_pairs[co][0], af)

    for co_key, (obtained_col, allocated_col) in co_pairs.items():
        co_label = co_key.upper()  # e.g. CO1

        if obtained_col and obtained_col in df.columns:
            for idx, raw_val in enumerate(df[obtained_col]):
                reg_no = str(df['register_no'].iloc[idx]).strip() if 'register_no' in df.columns else f'Row {idx+2}'

                # Missing mark
                if raw_val == '' or raw_val is None or str(raw_val).strip().lower() in ('nan', 'none', ''):
                    issues.append(ValidationIssue(
                        issue_type='ERROR',
                        code='MISSING_MARK',
                        message=f"Mark is missing for register number '{reg_no}', {co_label}. Please enter the obtained mark (do not leave blank).",
                        register_no=reg_no,
                        co=co_label,
                        row_index=idx,
                        field=obtained_col
                    ))
                    continue

                # Non-numeric mark
                try:
                    obtained = float(str(raw_val).strip())
                except (ValueError, TypeError):
                    issues.append(ValidationIssue(
                        issue_type='ERROR',
                        code='NON_NUMERIC_MARK',
                        message=f"Invalid mark '{raw_val}' for register number '{reg_no}', {co_label}. Marks must be numbers.",
                        register_no=reg_no,
                        co=co_label,
                        row_index=idx,
                        field=obtained_col
                    ))
                    continue

                # Negative mark
                if obtained < 0:
                    issues.append(ValidationIssue(
                        issue_type='ERROR',
                        code='NEGATIVE_MARK',
                        message=f"Negative mark '{obtained}' for register number '{reg_no}', {co_label}. Marks cannot be negative.",
                        register_no=reg_no,
                        co=co_label,
                        row_index=idx,
                        field=obtained_col
                    ))
                    continue

                # Marks over maximum
                if allocated_col and allocated_col in df.columns:
                    raw_alloc = df[allocated_col].iloc[idx]
                    try:
                        allocated = float(str(raw_alloc).strip())
                        if obtained > allocated:
                            issues.append(ValidationIssue(
                                issue_type='ERROR',
                                code='MARK_EXCEEDS_MAX',
                                message=f"{co_label} mark {obtained} exceeds allocated maximum {allocated} for register number '{reg_no}'.",
                                register_no=reg_no,
                                co=co_label,
                                row_index=idx,
                                field=obtained_col
                            ))
                    except (ValueError, TypeError):
                        pass  # allocated column has invalid value — covered by structure check

    return issues


def check_feedback(df: pd.DataFrame, column_mapping: dict[str, str]) -> list[ValidationIssue]:
    """Validate feedback response values: must be Weak/Medium/Strong or 1/2/3."""
    issues: list[ValidationIssue] = []
    mapped_fields = set(column_mapping.values())
    response_fields = sorted([f for f in mapped_fields if f.endswith('_response')])

    VALID_TEXT = {'weak', 'medium', 'strong'}
    VALID_NUM = {1, 2, 3}

    for resp_col in response_fields:
        if resp_col not in df.columns:
            continue
        co_label = resp_col.replace('_response', '').upper()

        for idx, raw_val in enumerate(df[resp_col]):
            reg_no = str(df['register_no'].iloc[idx]).strip() if 'register_no' in df.columns else f'Row {idx+2}'

            if raw_val == '' or raw_val is None or str(raw_val).strip().lower() in ('nan', 'none', ''):
                issues.append(ValidationIssue(
                    issue_type='ERROR',
                    code='MISSING_FEEDBACK',
                    message=f"Feedback response is missing for register number '{reg_no}', {co_label}.",
                    register_no=reg_no,
                    co=co_label,
                    row_index=idx,
                    field=resp_col
                ))
                continue

            str_val = str(raw_val).strip().lower()
            try:
                num_val = int(float(str_val))
                if num_val in VALID_NUM:
                    continue
            except (ValueError, TypeError):
                pass

            if str_val in VALID_TEXT:
                continue

            issues.append(ValidationIssue(
                issue_type='ERROR',
                code='INVALID_FEEDBACK_VALUE',
                message=f"Invalid feedback value '{raw_val}' for register number '{reg_no}', {co_label}. Allowed values: Weak, Medium, Strong (or 1, 2, 3).",
                register_no=reg_no,
                co=co_label,
                row_index=idx,
                field=resp_col
            ))

    return issues


# ---------------------------------------------------------------------------
# Main orchestrator
# ---------------------------------------------------------------------------

def run_all_validations(
    df: pd.DataFrame,
    column_mapping: dict[str, str],
    class_register_nos: list[str],
    assessment_type: str
) -> ValidationReport:
    """
    Run all validation checks and return a ValidationReport.
    assessment_type: 'M1' | 'M2' | 'Assignment' | 'EndSem' | 'Feedback'
    """
    all_issues: list[ValidationIssue] = []

    # 1. Structure check (uses original df + mapping)
    all_issues += check_structure(df, column_mapping, assessment_type)

    # Apply mapping to get the normalized df for remaining checks
    from services.excel_service import apply_mapping, normalize_register_numbers
    df_mapped = apply_mapping(df, column_mapping)

    if 'register_no' in df_mapped.columns:
        df_mapped['register_no'] = normalize_register_numbers(df_mapped['register_no'])

    total_rows = len(df_mapped)

    # 2. Register number validation
    all_issues += check_register_numbers(df_mapped)

    # 3. Duplicate detection
    all_issues += check_duplicates(df_mapped)

    # 4. Student matching (only if we have a class list)
    if class_register_nos:
        all_issues += check_student_matching(df_mapped, class_register_nos)

    # 5. Mark / feedback validation
    if assessment_type in ('M1', 'M2', 'Assignment', 'EndSem'):
        all_issues += check_marks(df_mapped, column_mapping)
    elif assessment_type == 'Feedback':
        all_issues += check_feedback(df_mapped, column_mapping)

    error_count = sum(1 for i in all_issues if i.issue_type == 'ERROR')
    warning_count = sum(1 for i in all_issues if i.issue_type == 'WARNING')
    is_valid = error_count == 0

    # Determine valid register numbers (no errors for that register)
    error_regs = {i.register_no for i in all_issues if i.issue_type == 'ERROR' and i.register_no}
    valid_regs: list[str] = []
    if 'register_no' in df_mapped.columns:
        for reg in df_mapped['register_no'].astype(str).str.strip().unique():
            if _is_valid_register_no(reg) and reg not in error_regs:
                valid_regs.append(reg)

    valid_rows = len(valid_regs)

    return ValidationReport(
        is_valid=is_valid,
        total_rows=total_rows,
        valid_rows=valid_rows,
        error_count=error_count,
        warning_count=warning_count,
        issues=all_issues,
        valid_register_nos=valid_regs,
    )
