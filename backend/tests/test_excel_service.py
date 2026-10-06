import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from services.excel_service import is_allowed_file


def test_excel_extensions_are_case_insensitive_and_include_xlsm():
    assert is_allowed_file('Report.XLSX')
    assert is_allowed_file('Report.XLS')
    assert is_allowed_file('Report.XLSM')


def test_non_excel_files_are_rejected():
    assert not is_allowed_file('Report.pdf')
    assert not is_allowed_file('Report.txt')
