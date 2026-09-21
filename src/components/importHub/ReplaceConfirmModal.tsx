import React from 'react';
import { AlertTriangle, Trash2, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';
import type { AssessmentType } from '../../types/importHub';

interface ReplaceConfirmModalProps {
  isOpen: boolean;
  assessmentType: AssessmentType;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ReplaceConfirmModal: React.FC<ReplaceConfirmModalProps> = ({
  isOpen,
  assessmentType,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 flex flex-col gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center border border-amber-200">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-800">
            Overwrite Existing Data?
          </h3>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            Target assessment <span className="font-semibold text-slate-900">[{assessmentType}]</span> already contains imported data for this session. Uploading a new file will completely replace existing student marks.
          </p>
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
          ⚠️ Member 3 smart calculation downstream will use the newly validated data upon confirmation.
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="outline" size="sm" onClick={onCancel} className="text-slate-600">
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={onConfirm}
            className="bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20"
          >
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Confirm Overwrite
          </Button>
        </div>
      </div>
    </div>
  );
};
