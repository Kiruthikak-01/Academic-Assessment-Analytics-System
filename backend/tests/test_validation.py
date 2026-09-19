"""
test_validation.py — 20 test cases for the Assessment Import Hub validation service
Member 2: Excel Ingestion Module

Run: cd backend && pytest tests/test_validation.py -v
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

import pytest
import pandas as pd

from services.validation_service import (
    run_all_validations, check_register_numbers, check_duplicates,
    check_student_matching, check_marks, check_feedback, check_structure,
    ValidationReport
)

# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────

CLASS_STUDENTS = [
    '71762108001', '71762108002', '71762108003',
    '71762108004', '71762108005'
]

M1_MAPPING = {
    'Register No': 'register_no',
    'CO1 Obtained': 'co1_obtained',
    'CO1 Max': 'co1_allocated',
    'CO2 Obtained': 'co2_obtained',
    'CO2 Max': 'co2_allocated',
}

FEEDBACK_MAPPING = {
    'Register No': 'register_no',
    'CO1': 'co1_response',
    'CO2': 'co2_response',
    'CO3': 'co3_response',
}


def make_valid_m1_df():
    return pd.DataFrame({
        'Register No': ['71762108001', '71762108002', '71762108003', '71762108004', '71762108005'],
        'CO1 Obtained': ['12', '15', '10', '18', '8'],
        'CO1 Max': ['18', '18', '18', '18', '18'],
        'CO2 Obtained': ['10', '12', '9', '15', '7'],
        'CO2 Max': ['15', '15', '15', '15', '15'],
    })


def make_valid_feedback_df():
    return pd.DataFrame({
        'Register No': ['71762108001', '71762108002', '71762108003', '71762108004', '71762108005'],
        'CO1': ['Strong', 'Medium', 'Weak', 'Strong', 'Medium'],
        'CO2': ['2', '3', '1', '2', '3'],
        'CO3': ['Medium', 'Strong', 'Strong', 'Weak', 'Medium'],
    })


# ─────────────────────────────────────────────────────────────────────────────
# Test 1: Valid M1 Excel
# ─────────────────────────────────────────────────────────────────────────────
def test_01_valid_m1():
    df = make_valid_m1_df()
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert report.is_valid, f"Expected valid, got errors: {[i.message for i in report.issues if i.issue_type=='ERROR']}"
    assert report.error_count == 0
    assert report.total_rows == 5


# ─────────────────────────────────────────────────────────────────────────────
# Test 2: Valid M2 Excel
# ─────────────────────────────────────────────────────────────────────────────
def test_02_valid_m2():
    df = make_valid_m1_df()
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M2')
    assert report.is_valid
    assert report.error_count == 0


# ─────────────────────────────────────────────────────────────────────────────
# Test 3: Valid Assignment Excel
# ─────────────────────────────────────────────────────────────────────────────
def test_03_valid_assignment():
    df = make_valid_m1_df()
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'Assignment')
    assert report.is_valid
    assert report.error_count == 0


# ─────────────────────────────────────────────────────────────────────────────
# Test 4: Valid End-Sem Excel
# ─────────────────────────────────────────────────────────────────────────────
def test_04_valid_endsem():
    df = make_valid_m1_df()
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'EndSem')
    assert report.is_valid
    assert report.error_count == 0


# ─────────────────────────────────────────────────────────────────────────────
# Test 5: Valid Feedback Excel (Weak/Medium/Strong)
# ─────────────────────────────────────────────────────────────────────────────
def test_05_valid_feedback():
    df = make_valid_feedback_df()
    report = run_all_validations(df, FEEDBACK_MAPPING, CLASS_STUDENTS, 'Feedback')
    assert report.is_valid, f"Expected valid feedback, errors: {[i.message for i in report.issues if i.issue_type=='ERROR']}"
    assert report.error_count == 0


# ─────────────────────────────────────────────────────────────────────────────
# Test 6: Missing register number (blank)
# ─────────────────────────────────────────────────────────────────────────────
def test_06_missing_register_no():
    df = make_valid_m1_df()
    df.loc[2, 'Register No'] = ''   # blank on row 3
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'INVALID_REGISTER_NO' in error_codes


# ─────────────────────────────────────────────────────────────────────────────
# Test 7: Duplicate register numbers
# ─────────────────────────────────────────────────────────────────────────────
def test_07_duplicate_register_no():
    df = make_valid_m1_df()
    df.loc[3, 'Register No'] = '71762108002'  # duplicate of row 1
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'DUPLICATE_REGISTER_NO' in error_codes
    dup_issue = next(i for i in report.issues if i.code == 'DUPLICATE_REGISTER_NO')
    assert '71762108002' in dup_issue.message


# ─────────────────────────────────────────────────────────────────────────────
# Test 8: Missing student (in class list but not in file)
# ─────────────────────────────────────────────────────────────────────────────
def test_08_missing_student():
    df = make_valid_m1_df()
    df = df[df['Register No'] != '71762108003']  # remove one student
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    warn_codes = [i.code for i in report.issues if i.issue_type == 'WARNING']
    assert 'STUDENT_MISSING_FROM_FILE' in warn_codes
    missing_issue = next(i for i in report.issues if i.code == 'STUDENT_MISSING_FROM_FILE')
    assert '71762108003' in missing_issue.message


# ─────────────────────────────────────────────────────────────────────────────
# Test 9: Unknown register number (in file but not in class)
# ─────────────────────────────────────────────────────────────────────────────
def test_09_unknown_register_no():
    df = make_valid_m1_df()
    df.loc[0, 'Register No'] = '99999999999'  # not in class list
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'UNKNOWN_REGISTER_NO' in error_codes


# ─────────────────────────────────────────────────────────────────────────────
# Test 10: Missing mark (blank CO mark)
# ─────────────────────────────────────────────────────────────────────────────
def test_10_missing_mark():
    df = make_valid_m1_df()
    df.loc[1, 'CO2 Obtained'] = ''  # blank mark for row 2, CO2
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'MISSING_MARK' in error_codes
    miss_issue = next(i for i in report.issues if i.code == 'MISSING_MARK')
    assert 'CO2' in miss_issue.co
    assert '71762108002' in miss_issue.message


# ─────────────────────────────────────────────────────────────────────────────
# Test 11: Negative mark
# ─────────────────────────────────────────────────────────────────────────────
def test_11_negative_mark():
    df = make_valid_m1_df()
    df.loc[2, 'CO1 Obtained'] = '-5'
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'NEGATIVE_MARK' in error_codes
    neg_issue = next(i for i in report.issues if i.code == 'NEGATIVE_MARK')
    assert '-5' in neg_issue.message


# ─────────────────────────────────────────────────────────────────────────────
# Test 12: Non-numeric mark (text in mark column)
# ─────────────────────────────────────────────────────────────────────────────
def test_12_non_numeric_mark():
    df = make_valid_m1_df()
    df.loc[0, 'CO1 Obtained'] = 'N/A'
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'NON_NUMERIC_MARK' in error_codes


# ─────────────────────────────────────────────────────────────────────────────
# Test 13: Mark greater than allocated maximum
# ─────────────────────────────────────────────────────────────────────────────
def test_13_mark_exceeds_max():
    df = make_valid_m1_df()
    df.loc[0, 'CO1 Obtained'] = '21'  # CO1 max is 18
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'MARK_EXCEEDS_MAX' in error_codes
    exc_issue = next(i for i in report.issues if i.code == 'MARK_EXCEEDS_MAX')
    assert '21' in exc_issue.message
    assert '18' in exc_issue.message


# ─────────────────────────────────────────────────────────────────────────────
# Test 14: Missing required column (no register no column mapped)
# ─────────────────────────────────────────────────────────────────────────────
def test_14_missing_required_column():
    df = make_valid_m1_df()
    bad_mapping = {k: v for k, v in M1_MAPPING.items() if v != 'register_no'}  # remove reg no mapping
    report = run_all_validations(df, bad_mapping, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'MISSING_COLUMN_REGISTER_NO' in error_codes


# ─────────────────────────────────────────────────────────────────────────────
# Test 15: Empty DataFrame
# ─────────────────────────────────────────────────────────────────────────────
def test_15_empty_dataframe():
    df = pd.DataFrame(columns=['Register No', 'CO1 Obtained', 'CO1 Max'])
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    # Empty DF — 0 rows, but still gets structure check
    assert report.total_rows == 0
    assert report.valid_rows == 0


# ─────────────────────────────────────────────────────────────────────────────
# Test 16: Invalid file (tested via parse_excel — simulated with bad DF)
# ─────────────────────────────────────────────────────────────────────────────
def test_16_invalid_structure_no_co_columns():
    df = pd.DataFrame({'Register No': ['71762108001'], 'Name': ['Alice']})
    bad_mapping = {'Register No': 'register_no'}  # no CO columns mapped
    report = run_all_validations(df, bad_mapping, CLASS_STUDENTS, 'M1')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'MISSING_COLUMN_CO_OBTAINED' in error_codes


# ─────────────────────────────────────────────────────────────────────────────
# Test 17: Re-upload detection (handled at API layer — test mapping persistence)
# ─────────────────────────────────────────────────────────────────────────────
def test_17_valid_report_has_valid_register_nos():
    df = make_valid_m1_df()
    report = run_all_validations(df, M1_MAPPING, CLASS_STUDENTS, 'M1')
    assert set(report.valid_register_nos) == set(CLASS_STUDENTS)


# ─────────────────────────────────────────────────────────────────────────────
# Test 18: Feedback with Weak/Medium/Strong text
# ─────────────────────────────────────────────────────────────────────────────
def test_18_feedback_text_values():
    df = pd.DataFrame({
        'Register No': ['71762108001', '71762108002'],
        'CO1': ['Weak', 'Strong'],
        'CO2': ['Medium', 'Weak'],
        'CO3': ['Strong', 'Medium'],
    })
    mapping = {
        'Register No': 'register_no',
        'CO1': 'co1_response',
        'CO2': 'co2_response',
        'CO3': 'co3_response',
    }
    report = run_all_validations(df, mapping, ['71762108001', '71762108002'], 'Feedback')
    assert report.error_count == 0, f"Unexpected errors: {[i.message for i in report.issues if i.issue_type=='ERROR']}"


# ─────────────────────────────────────────────────────────────────────────────
# Test 19: Feedback with invalid value
# ─────────────────────────────────────────────────────────────────────────────
def test_19_feedback_invalid_value():
    df = pd.DataFrame({
        'Register No': ['71762108001'],
        'CO1': ['Excellent'],  # invalid
        'CO2': ['5'],          # invalid (out of range)
        'CO3': ['Strong'],
    })
    mapping = {
        'Register No': 'register_no',
        'CO1': 'co1_response',
        'CO2': 'co2_response',
        'CO3': 'co3_response',
    }
    report = run_all_validations(df, mapping, ['71762108001'], 'Feedback')
    assert not report.is_valid
    error_codes = [i.code for i in report.issues if i.issue_type == 'ERROR']
    assert 'INVALID_FEEDBACK_VALUE' in error_codes


# ─────────────────────────────────────────────────────────────────────────────
# Test 20: Leading-zero register numbers preserved
# ─────────────────────────────────────────────────────────────────────────────
def test_20_leading_zero_register_numbers():
    class_list = ['071762108001', '071762108002']
    df = pd.DataFrame({
        'Register No': ['071762108001', '071762108002'],
        'CO1 Obtained': ['12', '15'],
        'CO1 Max': ['18', '18'],
        'CO2 Obtained': ['10', '12'],
        'CO2 Max': ['15', '15'],
    })
    report = run_all_validations(df, M1_MAPPING, class_list, 'M1')
    assert report.is_valid, f"Leading zeros failed: {[i.message for i in report.issues]}"
    assert '071762108001' in report.valid_register_nos
    assert '071762108002' in report.valid_register_nos
