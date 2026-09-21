"""
create_samples.py — Generate sample Excel files for testing
Run: cd backend && python create_samples.py
"""
import os
import openpyxl
from openpyxl import Workbook

SAMPLES_DIR = os.path.join(os.path.dirname(__file__), 'sample_excel')
os.makedirs(SAMPLES_DIR, exist_ok=True)

REGISTER_NOS = [
    '71762108001', '71762108002', '71762108003',
    '71762108004', '71762108005', '71762108006',
]


def save(wb: Workbook, name: str):
    path = os.path.join(SAMPLES_DIR, name)
    wb.save(path)
    print(f"  Created: {name}")


# ── Valid M1 ──────────────────────────────────────────────────────────────────
def create_valid_m1():
    wb = Workbook()
    ws = wb.active
    ws.title = "M1 Marks"
    headers = ['Register No', 'CO1 Obtained', 'CO1 Max', 'CO2 Obtained', 'CO2 Max',
               'CO3 Obtained', 'CO3 Max', 'CO4 Obtained', 'CO4 Max', 'CO5 Obtained', 'CO5 Max']
    ws.append(headers)
    data = [
        ['71762108001', 12, 18, 10, 15, 8, 12, 14, 20, 9, 10],
        ['71762108002', 15, 18, 12, 15, 10, 12, 18, 20, 8, 10],
        ['71762108003', 10, 18,  9, 15,  7, 12, 12, 20, 7, 10],
        ['71762108004', 18, 18, 15, 15, 11, 12, 19, 20, 10, 10],
        ['71762108005',  8, 18,  7, 15,  5, 12, 10, 20, 6, 10],
        ['71762108006', 14, 18, 11, 15,  9, 12, 16, 20, 8, 10],
    ]
    for row in data:
        ws.append(row)
    save(wb, 'valid_m1.xlsx')


# ── Valid M2 ──────────────────────────────────────────────────────────────────
def create_valid_m2():
    wb = Workbook()
    ws = wb.active
    ws.title = "M2 Marks"
    headers = ['Register No', 'CO1 Obtained', 'CO1 Max', 'CO2 Obtained', 'CO2 Max',
               'CO3 Obtained', 'CO3 Max', 'CO4 Obtained', 'CO4 Max']
    ws.append(headers)
    data = [
        ['71762108001', 11, 18, 13, 15, 9, 12, 15, 20],
        ['71762108002', 14, 18, 11, 15, 8, 12, 17, 20],
        ['71762108003',  9, 18, 10, 15, 6, 12, 11, 20],
        ['71762108004', 17, 18, 14, 15, 10, 12, 19, 20],
        ['71762108005',  7, 18,  8, 15, 4, 12,  9, 20],
        ['71762108006', 13, 18, 12, 15, 8, 12, 15, 20],
    ]
    for row in data:
        ws.append(row)
    save(wb, 'valid_m2.xlsx')


# ── Valid Assignment ──────────────────────────────────────────────────────────
def create_valid_assignment():
    wb = Workbook()
    ws = wb.active
    ws.title = "Assignment"
    headers = ['Register No', 'CO1 Obtained', 'CO1 Max', 'CO2 Obtained', 'CO2 Max',
               'CO3 Obtained', 'CO3 Max']
    ws.append(headers)
    data = [
        ['71762108001', 8, 10, 9, 10, 7, 10],
        ['71762108002', 9, 10, 8, 10, 8, 10],
        ['71762108003', 7, 10, 7, 10, 6, 10],
        ['71762108004', 10, 10, 10, 10, 9, 10],
        ['71762108005', 6, 10, 5, 10, 5, 10],
        ['71762108006', 8, 10, 8, 10, 7, 10],
    ]
    for row in data:
        ws.append(row)
    save(wb, 'valid_assignment.xlsx')


# ── Valid End-Sem ─────────────────────────────────────────────────────────────
def create_valid_endsem():
    wb = Workbook()
    ws = wb.active
    ws.title = "EndSem"
    headers = ['Register No', 'CO1 Obtained', 'CO1 Max', 'CO2 Obtained', 'CO2 Max',
               'CO3 Obtained', 'CO3 Max', 'CO4 Obtained', 'CO4 Max', 'CO5 Obtained', 'CO5 Max']
    ws.append(headers)
    data = [
        ['71762108001', 20, 25, 18, 20, 15, 20, 10, 15, 8, 10],
        ['71762108002', 22, 25, 17, 20, 14, 20, 12, 15, 9, 10],
        ['71762108003', 15, 25, 13, 20, 10, 20, 8, 15, 6, 10],
        ['71762108004', 24, 25, 19, 20, 18, 20, 14, 15, 10, 10],
        ['71762108005', 12, 25, 11, 20, 8, 20, 7, 15, 5, 10],
        ['71762108006', 19, 25, 16, 20, 13, 20, 11, 15, 8, 10],
    ]
    for row in data:
        ws.append(row)
    save(wb, 'valid_endsem.xlsx')


# ── Valid Feedback ────────────────────────────────────────────────────────────
def create_valid_feedback():
    wb = Workbook()
    ws = wb.active
    ws.title = "Feedback"
    headers = ['Register No', 'CO1', 'CO2', 'CO3', 'CO4', 'CO5']
    ws.append(headers)
    data = [
        ['71762108001', 'Strong', 'Medium', 'Weak', 'Strong', 'Medium'],
        ['71762108002', 'Medium', 'Strong', 'Strong', 'Medium', 'Weak'],
        ['71762108003', 'Weak', 'Weak', 'Medium', 'Weak', 'Strong'],
        ['71762108004', 'Strong', 'Strong', 'Strong', 'Strong', 'Strong'],
        ['71762108005', 'Medium', 'Medium', 'Weak', 'Medium', 'Medium'],
        ['71762108006', 'Weak', 'Medium', 'Strong', 'Weak', 'Strong'],
    ]
    for row in data:
        ws.append(row)
    save(wb, 'valid_feedback.xlsx')


# ── Feedback with numeric values ──────────────────────────────────────────────
def create_valid_feedback_numeric():
    wb = Workbook()
    ws = wb.active
    ws.title = "Feedback"
    headers = ['Register No', 'CO1', 'CO2', 'CO3', 'CO4', 'CO5']
    ws.append(headers)
    data = [
        ['71762108001', 3, 2, 1, 3, 2],
        ['71762108002', 2, 3, 3, 2, 1],
        ['71762108003', 1, 1, 2, 1, 3],
        ['71762108004', 3, 3, 3, 3, 3],
        ['71762108005', 2, 2, 1, 2, 2],
        ['71762108006', 1, 2, 3, 1, 3],
    ]
    for row in data:
        ws.append(row)
    save(wb, 'valid_feedback_numeric.xlsx')


# ── Invalid: missing register number ─────────────────────────────────────────
def create_missing_register():
    wb = Workbook()
    ws = wb.active
    ws.title = "M1"
    ws.append(['Register No', 'CO1 Obtained', 'CO1 Max'])
    ws.append(['71762108001', 12, 18])
    ws.append(['', 10, 18])           # blank register
    ws.append(['71762108003', 15, 18])
    save(wb, 'error_missing_register.xlsx')


# ── Invalid: duplicate register numbers ──────────────────────────────────────
def create_duplicate_register():
    wb = Workbook()
    ws = wb.active
    ws.title = "M1"
    ws.append(['Register No', 'CO1 Obtained', 'CO1 Max'])
    ws.append(['71762108001', 12, 18])
    ws.append(['71762108002', 10, 18])
    ws.append(['71762108002', 14, 18])  # duplicate!
    save(wb, 'error_duplicate_register.xlsx')


# ── Invalid: mark > max ───────────────────────────────────────────────────────
def create_mark_exceeds_max():
    wb = Workbook()
    ws = wb.active
    ws.title = "M1"
    ws.append(['Register No', 'CO1 Obtained', 'CO1 Max'])
    ws.append(['71762108001', 21, 18])  # 21 > 18
    ws.append(['71762108002', 10, 18])
    save(wb, 'error_mark_exceeds_max.xlsx')


# ── Invalid: non-numeric mark ─────────────────────────────────────────────────
def create_non_numeric_mark():
    wb = Workbook()
    ws = wb.active
    ws.title = "M1"
    ws.append(['Register No', 'CO1 Obtained', 'CO1 Max'])
    ws.append(['71762108001', 'N/A', 18])  # text in mark
    ws.append(['71762108002', 10, 18])
    save(wb, 'error_non_numeric_mark.xlsx')


# ── Invalid: missing mark (blank) ─────────────────────────────────────────────
def create_missing_mark():
    wb = Workbook()
    ws = wb.active
    ws.title = "M1"
    ws.append(['Register No', 'CO1 Obtained', 'CO1 Max', 'CO2 Obtained', 'CO2 Max'])
    ws.append(['71762108001', 12, 18, None, 15])  # CO2 missing
    ws.append(['71762108002', 10, 18, 12, 15])
    save(wb, 'error_missing_mark.xlsx')


# ── Invalid feedback value ────────────────────────────────────────────────────
def create_invalid_feedback():
    wb = Workbook()
    ws = wb.active
    ws.title = "Feedback"
    ws.append(['Register No', 'CO1', 'CO2'])
    ws.append(['71762108001', 'Excellent', 'Weak'])  # 'Excellent' is invalid
    ws.append(['71762108002', 'Strong', '5'])         # 5 out of range
    save(wb, 'error_invalid_feedback.xlsx')


# ── Leading zeros ─────────────────────────────────────────────────────────────
def create_leading_zeros():
    wb = Workbook()
    ws = wb.active
    ws.title = "M1"
    ws.append(['Register No', 'CO1 Obtained', 'CO1 Max'])
    ws.append(['071762108001', 12, 18])
    ws.append(['071762108002', 15, 18])
    save(wb, 'leading_zeros.xlsx')


if __name__ == '__main__':
    print("Generating sample Excel files...")
    create_valid_m1()
    create_valid_m2()
    create_valid_assignment()
    create_valid_endsem()
    create_valid_feedback()
    create_valid_feedback_numeric()
    create_missing_register()
    create_duplicate_register()
    create_mark_exceeds_max()
    create_non_numeric_mark()
    create_missing_mark()
    create_invalid_feedback()
    create_leading_zeros()
    print(f"\nDone! Files saved to: {SAMPLES_DIR}")
