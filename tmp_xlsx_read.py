
import openpyxl, os

files = [
    r'd:\studies\CLS WORKS\mark\21AD34-SE.xlsx',
    r'd:\studies\CLS WORKS\mark\21AD35-WEB DEVELOPMENT.xlsx',
    r'd:\studies\CLS WORKS\mark\21AD42-ML INTERNALS.xlsx',
    r'd:\studies\CLS WORKS\mark\AI IN HEALTHCARE FINAL MAPPING (1).xlsx',
]

for fpath in files:
    fname = os.path.basename(fpath)
    print(f'\n=== FILE: {fname} ===')
    try:
        wb = openpyxl.load_workbook(fpath, data_only=False)
        print(f'Sheets: {wb.sheetnames}')
        for shname in wb.sheetnames:
            ws = wb[shname]
            print(f'\n  -- Sheet: {shname} (max_row={ws.max_row}, max_col={ws.max_column}) --')
            for r in ws.iter_rows(min_row=1, max_row=min(60, ws.max_row), values_only=False):
                row_data = []
                for cell in r:
                    v = cell.value
                    if v is not None:
                        row_data.append(f'[{cell.coordinate}]={repr(v)[:120]}')
                if row_data:
                    print('    ' + ' | '.join(row_data))
    except Exception as e:
        print(f'  ERROR: {e}')
