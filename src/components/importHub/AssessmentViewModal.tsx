import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  BookOpen,
  Users,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Loader2,
} from 'lucide-react';

import type { AssessmentType, ClassSession, StoredRecord } from '../../types/importHub';
import { importHubService } from '../../services/importHubService';
import { Button } from '../ui/Button';

interface AssessmentViewModalProps {
  isOpen: boolean;
  assessmentType: AssessmentType;
  session: ClassSession;
  onClose: () => void;
}

export const AssessmentViewModal: React.FC<AssessmentViewModalProps> = ({
  isOpen,
  assessmentType,
  session,
  onClose,
}) => {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<StoredRecord[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const maxPerPage = 10;

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, assessmentType, session.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await importHubService.getStoredRecords(session.id, assessmentType);
      setRecords(res.records || []);
    } catch (err: any) {
      console.error('Failed to load stored records:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const filteredRecords = records.filter((r) =>
    String(r.register_no || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredRecords.length / maxPerPage) || 1;
  const pageRows = filteredRecords.slice(page * maxPerPage, (page + 1) * maxPerPage);

  const isFeedback = assessmentType === 'Feedback';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 border border-brand-100 flex items-center justify-center font-bold">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                View Stored Records — {assessmentType}
              </h3>
              <p className="text-xs text-slate-500">
                Read-only database records for {session.subject_code} ({session.subject_name})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Metadata Summary Pill */}
        <div className="my-4 p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-700">Subject: <span className="text-brand-700">{session.subject_code}</span></span>
            <span>•</span>
            <span>AY {session.academic_year}</span>
            <span>•</span>
            <span>Year {session.student_year} (Sec {session.section})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {records.length} Students Validated
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by register number..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Content Table */}
        <div className="flex-1 overflow-y-auto border border-slate-200 rounded-xl">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
              <span>Loading stored records from database...</span>
            </div>
          ) : pageRows.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No matching records found.
            </div>
          ) : (
            <table className="min-w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-2.5 px-3 text-slate-500 font-semibold w-8">#</th>
                  <th className="py-2.5 px-3 text-slate-700 font-semibold">Register Number</th>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <th key={n} className="py-2.5 px-3 text-slate-700 font-semibold text-center">
                      CO{n} {isFeedback ? 'Feedback' : 'Obtained / Max'}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition">
                    <td className="py-2 px-3 text-slate-400 font-mono">
                      {page * maxPerPage + idx + 1}
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-slate-800">
                      {row.register_no}
                    </td>
                    {[1, 2, 3, 4, 5].map((n) => {
                      if (isFeedback) {
                        const val = row[`co${n}_response`] || '—';
                        return (
                          <td key={n} className="py-2 px-3 text-center">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                val === 'Strong'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : val === 'Medium'
                                  ? 'bg-amber-100 text-amber-800'
                                  : val === 'Weak'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {val}
                            </span>
                          </td>
                        );
                      } else {
                        const ob = row[`co${n}_obtained`];
                        const al = row[`co${n}_allocated`];
                        return (
                          <td key={n} className="py-2 px-3 text-center">
                            {ob !== undefined ? (
                              <span className="font-mono text-slate-800">
                                <span className="font-bold text-brand-700">{ob}</span>
                                <span className="text-slate-400 font-normal"> / {al ?? 0}</span>
                              </span>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                        );
                      }
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer & Pagination */}
        <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>
            Showing {page * maxPerPage + 1}–{Math.min((page + 1) * maxPerPage, filteredRecords.length)} of {filteredRecords.length}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
