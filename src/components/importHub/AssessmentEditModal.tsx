import React, { useState, useEffect } from 'react';
import {
  X,
  Edit3,
  Save,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Loader2,
  AlertTriangle,
} from 'lucide-react';

import type { AssessmentType, ClassSession, StoredRecord, EditValidationIssue } from '../../types/importHub';
import { importHubService } from '../../services/importHubService';
import { Button } from '../ui/Button';

interface AssessmentEditModalProps {
  isOpen: boolean;
  assessmentType: AssessmentType;
  session: ClassSession;
  onClose: () => void;
  onSaveSuccess: () => void;
}

export const AssessmentEditModal: React.FC<AssessmentEditModalProps> = ({
  isOpen,
  assessmentType,
  session,
  onClose,
  onSaveSuccess,
}) => {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<StoredRecord[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<EditValidationIssue[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, assessmentType, session.id]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    setIssues([]);
    try {
      const res = await importHubService.getStoredRecords(session.id, assessmentType);
      setRecords(res.records || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load records for editing.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const isFeedback = assessmentType === 'Feedback';

  const handleCellChange = (rowIndex: number, field: string, value: any) => {
    setRecords((prev) => {
      const copy = [...prev];
      copy[rowIndex] = { ...copy[rowIndex], [field]: value };
      return copy;
    });
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    setError(null);
    setIssues([]);

    try {
      const res = await importHubService.updateStoredRecords(session.id, assessmentType, records);
      if (res.success) {
        setSuccessMsg(`Changes saved successfully! (${res.updated_count} fields updated)`);
        setTimeout(() => {
          onSaveSuccess();
          onClose();
        }, 1200);
      }
    } catch (err: any) {
      if (err.issues) {
        setIssues(err.issues);
        setError('Validation failed. Please fix the errors listed below before saving.');
      } else {
        setError(err.message || 'Failed to save edits.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-5xl w-full p-6 shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center font-bold">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Edit Stored Records — {assessmentType}
              </h3>
              <p className="text-xs text-slate-500">
                Modify marks or feedback values for {session.subject_code} ({session.subject_name})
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

        {/* Global Alerts */}
        {error && (
          <div className="mt-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              {error}
            </div>
            {issues.length > 0 && (
              <div className="space-y-1 max-h-32 overflow-y-auto pl-6 font-mono text-[11px]">
                {issues.map((i, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="font-bold">{i.register_no || 'Row'}:</span>
                    <span>[{i.field}] {i.problem}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {successMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {successMsg}
          </div>
        )}

        {/* Content Table */}
        <div className="flex-1 overflow-y-auto my-4 border border-slate-200 rounded-xl">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
              <span>Loading editable records...</span>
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
                {records.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition">
                    <td className="py-2 px-3 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="py-2 px-3 font-mono font-bold text-slate-800">
                      {row.register_no}
                    </td>
                    {[1, 2, 3, 4, 5].map((n) => {
                      if (isFeedback) {
                        const val = row[`co${n}_response`] || 'Medium';
                        return (
                          <td key={n} className="py-2 px-3 text-center">
                            <select
                              value={val}
                              onChange={(e) => handleCellChange(idx, `co${n}_response`, e.target.value)}
                              className="text-xs border border-slate-300 rounded-lg px-2 py-1 bg-white font-medium focus:ring-2 focus:ring-amber-500"
                            >
                              <option value="Weak">Weak (1)</option>
                              <option value="Medium">Medium (2)</option>
                              <option value="Strong">Strong (3)</option>
                            </select>
                          </td>
                        );
                      } else {
                        const ob = row[`co${n}_obtained`] ?? 0;
                        const al = row[`co${n}_allocated`] ?? 0;
                        return (
                          <td key={n} className="py-2 px-3 text-center">
                            <div className="inline-flex items-center gap-1 font-mono">
                              <input
                                type="number"
                                step="0.5"
                                value={ob}
                                onChange={(e) => handleCellChange(idx, `co${n}_obtained`, e.target.value)}
                                className="w-14 text-center border border-slate-300 rounded px-1 py-0.5 font-bold text-brand-700 focus:ring-1 focus:ring-amber-500"
                              />
                              <span className="text-slate-400">/</span>
                              <input
                                type="number"
                                step="0.5"
                                value={al}
                                onChange={(e) => handleCellChange(idx, `co${n}_allocated`, e.target.value)}
                                className="w-14 text-center border border-slate-200 rounded px-1 py-0.5 text-slate-500 bg-slate-50"
                              />
                            </div>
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

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500">
          <span>Editing {records.length} student records for {assessmentType}. Validation will run automatically before saving.</span>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveChanges}
              disabled={isSaving}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-5 py-2 rounded-xl shadow-md shadow-amber-600/20"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Saving Edits...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-1.5" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
