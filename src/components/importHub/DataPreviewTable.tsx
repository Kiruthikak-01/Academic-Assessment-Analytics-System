import React from 'react';
import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';

interface DataPreviewTableProps {
  columns: string[];
  rows: Record<string, string>[];
  columnMapping: Record<string, string>;
  maxRowsPerPage?: number;
}

// Map system field to a human-readable label + colour
function getFieldStyle(systemField: string): { label: string; className: string } {
  if (systemField === 'register_no') return { label: 'Reg No', className: 'bg-brand-50 text-brand-700' };
  if (systemField.endsWith('_obtained')) return { label: 'Obtained', className: 'bg-emerald-50 text-emerald-700' };
  if (systemField.endsWith('_allocated')) return { label: 'Max', className: 'bg-amber-50 text-amber-700' };
  if (systemField.endsWith('_response')) return { label: 'Response', className: 'bg-violet-50 text-violet-700' };
  return { label: '', className: '' };
}

export const DataPreviewTable: React.FC<DataPreviewTableProps> = ({
  columns,
  rows,
  columnMapping,
  maxRowsPerPage = 8,
}) => {
  const [page, setPage] = React.useState(0);
  const totalPages = Math.ceil(rows.length / maxRowsPerPage);
  const pageRows = rows.slice(page * maxRowsPerPage, (page + 1) * maxRowsPerPage);

  if (!rows.length) {
    return (
      <div className="text-center py-8 text-slate-400 text-sm">No preview data available.</div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex flex-wrap gap-2 text-xs">
        {Object.entries(columnMapping)
          .filter(([, v]) => v)
          .slice(0, 8)
          .map(([col, sys]) => {
            const { label, className } = getFieldStyle(sys);
            return (
              <span
                key={col}
                className={clsx('px-2 py-0.5 rounded-full font-medium border border-transparent', className)}
              >
                {col} → {sys}
              </span>
            );
          })}
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="min-w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="py-2 px-3 text-slate-500 font-semibold w-8">#</th>
              {columns.map((col) => {
                const sys = columnMapping[col];
                const { label, className } = sys ? getFieldStyle(sys) : { label: '', className: '' };
                return (
                  <th key={col} className="py-2 px-3 text-slate-600 font-semibold whitespace-nowrap">
                    <div className="flex flex-col gap-0.5">
                      <span>{col}</span>
                      {sys && (
                        <span
                          className={clsx(
                            'text-[10px] font-bold px-1.5 py-0.5 rounded-full w-fit',
                            className || 'bg-slate-100 text-slate-500'
                          )}
                        >
                          {label || sys}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70 transition">
                <td className="py-2 px-3 text-slate-400 font-mono">
                  {page * maxRowsPerPage + idx + 1}
                </td>
                {columns.map((col) => {
                  const sys = columnMapping[col];
                  const val = row[col] ?? '';
                  const isReg = sys === 'register_no';
                  return (
                    <td
                      key={col}
                      className={clsx(
                        'py-2 px-3 whitespace-nowrap',
                        isReg ? 'font-mono font-semibold text-brand-700' : 'text-slate-700'
                      )}
                    >
                      {val === '' || val === null || val === undefined ? (
                        <span className="text-rose-400 italic">empty</span>
                      ) : (
                        val
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Rows {page * maxRowsPerPage + 1}–{Math.min((page + 1) * maxRowsPerPage, rows.length)} of {rows.length}
          </span>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronLeft className="w-3 h-3" />}
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              Prev
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronRight className="w-3 h-3" />}
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
