import React from 'react';
import { clsx } from 'clsx';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Users,
  FileCheck,
  Hash,
} from 'lucide-react';
import type { ValidationReport, ValidationIssue } from '../../types/importHub';

interface ValidationResultPanelProps {
  report: ValidationReport;
}

function IssueRow({ issue }: { issue: ValidationIssue }) {
  const colors = {
    ERROR: 'bg-rose-50 border-rose-200 text-rose-800',
    WARNING: 'bg-amber-50 border-amber-200 text-amber-800',
    INFO: 'bg-sky-50 border-sky-200 text-sky-800',
  };
  const icons = {
    ERROR: <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />,
    WARNING: <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />,
    INFO: <Info className="w-4 h-4 text-sky-500 flex-shrink-0 mt-0.5" />,
  };

  return (
    <div
      className={clsx(
        'flex items-start gap-2.5 px-3 py-2.5 rounded-lg border text-sm',
        colors[issue.issue_type]
      )}
    >
      {icons[issue.issue_type]}
      <div className="flex-1 min-w-0">
        <p className="font-medium leading-snug">{issue.message}</p>
        <div className="flex flex-wrap gap-3 mt-1 text-xs opacity-70">
          {issue.register_no && <span>Reg: <code className="font-mono">{issue.register_no}</code></span>}
          {issue.co && <span>CO: {issue.co}</span>}
          {issue.field && <span>Field: {issue.field}</span>}
        </div>
      </div>
      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white/60 border border-current opacity-60 flex-shrink-0">
        {issue.code}
      </span>
    </div>
  );
}

export const ValidationResultPanel: React.FC<ValidationResultPanelProps> = ({ report }) => {
  const errors = report.issues.filter((i) => i.issue_type === 'ERROR');
  const warnings = report.issues.filter((i) => i.issue_type === 'WARNING');
  const infos = report.issues.filter((i) => i.issue_type === 'INFO');

  return (
    <div className="space-y-4">
      {/* Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
          <div className="flex items-center justify-center gap-1.5 text-slate-500 mb-1">
            <Hash className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold uppercase">Total Rows</span>
          </div>
          <p className="text-2xl font-extrabold text-slate-800">{report.total_rows}</p>
        </div>

        <div
          className={clsx(
            'border rounded-xl p-3 text-center',
            report.valid_rows === report.total_rows && report.error_count === 0
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-slate-50 border-slate-200'
          )}
        >
          <div className="flex items-center justify-center gap-1.5 text-emerald-600 mb-1">
            <FileCheck className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold uppercase">Valid Rows</span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-700">{report.valid_rows}</p>
        </div>

        <div
          className={clsx(
            'border rounded-xl p-3 text-center',
            report.error_count > 0 ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'
          )}
        >
          <div className="flex items-center justify-center gap-1.5 text-rose-500 mb-1">
            <XCircle className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold uppercase">Errors</span>
          </div>
          <p className="text-2xl font-extrabold text-rose-700">{report.error_count}</p>
        </div>

        <div
          className={clsx(
            'border rounded-xl p-3 text-center',
            report.warning_count > 0 ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'
          )}
        >
          <div className="flex items-center justify-center gap-1.5 text-amber-500 mb-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold uppercase">Warnings</span>
          </div>
          <p className="text-2xl font-extrabold text-amber-700">{report.warning_count}</p>
        </div>
      </div>

      {/* All Clear banner */}
      {report.is_valid && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-bold text-emerald-800">Validation Passed!</p>
            <p className="text-xs text-emerald-700 mt-0.5">
              {report.valid_rows} rows are clean and ready to import.
              {report.warning_count > 0 &&
                ` (${report.warning_count} warning${report.warning_count > 1 ? 's' : ''} noted — import is still allowed.)`}
            </p>
          </div>
        </div>
      )}

      {/* Failed banner */}
      {!report.is_valid && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 rounded-xl">
          <XCircle className="w-6 h-6 text-rose-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-bold text-rose-800">
              Validation Failed — {report.error_count} error{report.error_count !== 1 ? 's' : ''} found
            </p>
            <p className="text-xs text-rose-700 mt-0.5">
              Fix the errors listed below, then re-upload the corrected Excel file.
            </p>
          </div>
        </div>
      )}

      {/* Valid students list */}
      {report.valid_register_nos.length > 0 && (
        <div className="flex items-start gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <Users className="w-4 h-4 text-brand-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-slate-600">
            <span className="font-semibold">{report.valid_register_nos.length} valid students: </span>
            <span className="font-mono">{report.valid_register_nos.join(', ')}</span>
          </div>
        </div>
      )}

      {/* Errors */}
      {errors.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" />
            Errors ({errors.length}) — Must Fix
          </h4>
          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {errors.map((issue, idx) => (
              <IssueRow key={idx} issue={issue} />
            ))}
          </div>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Warnings ({warnings.length}) — Review Recommended
          </h4>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {warnings.map((issue, idx) => (
              <IssueRow key={idx} issue={issue} />
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      {infos.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-sky-700 uppercase tracking-wider flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" />
            Info ({infos.length})
          </h4>
          <div className="space-y-1.5">
            {infos.map((issue, idx) => (
              <IssueRow key={idx} issue={issue} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
