import React from 'react';
import { clsx } from 'clsx';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Upload,
  RefreshCw,
} from 'lucide-react';
import type { AssessmentType, UploadStatus } from '../../types/importHub';

interface Tab {
  id: AssessmentType;
  label: string;
  shortLabel: string;
}

const TABS: Tab[] = [
  { id: 'M1', label: 'Midsem 1', shortLabel: 'M1' },
  { id: 'M2', label: 'Midsem 2', shortLabel: 'M2' },
  { id: 'Assignment', label: 'Assignment', shortLabel: 'Asgn' },
  { id: 'EndSem', label: 'End Semester', shortLabel: 'End-Sem' },
  { id: 'Feedback', label: 'Course Exit Feedback', shortLabel: 'Feedback' },
];

interface AssessmentTabBarProps {
  activeTab: AssessmentType;
  onTabChange: (tab: AssessmentType) => void;
  statusMap: Partial<Record<AssessmentType, UploadStatus>>;
}

function StatusChip({ status }: { status?: UploadStatus }) {
  const s = status ?? 'not_uploaded';

  const config: Record<string, { icon: React.ReactNode; label: string; className: string }> = {
    not_uploaded: {
      icon: <Clock className="w-3 h-3" />,
      label: 'Not Uploaded',
      className: 'bg-slate-100 text-slate-500 border-slate-200',
    },
    uploading: {
      icon: <Upload className="w-3 h-3 animate-bounce" />,
      label: 'Uploading…',
      className: 'bg-brand-50 text-brand-600 border-brand-200',
    },
    uploaded: {
      icon: <Upload className="w-3 h-3" />,
      label: 'Uploaded',
      className: 'bg-sky-50 text-sky-600 border-sky-200',
    },
    validating: {
      icon: <RefreshCw className="w-3 h-3 animate-spin" />,
      label: 'Validating…',
      className: 'bg-amber-50 text-amber-600 border-amber-200',
    },
    validated: {
      icon: <CheckCircle2 className="w-3 h-3" />,
      label: 'Validated ✓',
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    validation_failed: {
      icon: <XCircle className="w-3 h-3" />,
      label: 'Failed',
      className: 'bg-rose-50 text-rose-700 border-rose-200',
    },
    confirming: {
      icon: <RefreshCw className="w-3 h-3 animate-spin" />,
      label: 'Importing…',
      className: 'bg-brand-50 text-brand-600 border-brand-200',
    },
    replaced: {
      icon: <RefreshCw className="w-3 h-3" />,
      label: 'Replaced',
      className: 'bg-violet-50 text-violet-700 border-violet-200',
    },
    error: {
      icon: <AlertTriangle className="w-3 h-3" />,
      label: 'Error',
      className: 'bg-rose-50 text-rose-700 border-rose-200',
    },
  };

  const cfg = config[s] ?? config.not_uploaded;

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border',
        cfg.className
      )}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

export const AssessmentTabBar: React.FC<AssessmentTabBarProps> = ({
  activeTab,
  onTabChange,
  statusMap,
}) => {
  return (
    <div className="flex flex-wrap gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        const status = statusMap[tab.id];
        const isValidated = status === 'validated' || status === 'replaced';
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={clsx(
              'flex-1 min-w-[90px] flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 select-none',
              isActive
                ? 'bg-white shadow-sm text-brand-700 border border-brand-200/60 ring-1 ring-brand-200/40'
                : 'text-slate-500 hover:bg-white/60 hover:text-slate-700'
            )}
          >
            <span className="flex items-center gap-1.5">
              {isValidated && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
              )}
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </span>
            <StatusChip status={status} />
          </button>
        );
      })}
    </div>
  );
};
