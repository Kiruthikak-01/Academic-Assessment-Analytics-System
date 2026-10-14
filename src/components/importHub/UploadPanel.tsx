import React, { useRef, useState } from 'react';
import { clsx } from 'clsx';
import {
  UploadCloud,
  FileSpreadsheet,
  X,
  Play,
  CheckCircle2,
  AlertCircle,
  FileText,
  Layers,
  Download,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/Button';
import type { AssessmentType, SheetInfo, UploadStatus } from '../../types/importHub';

interface UploadPanelProps {
  assessmentType: AssessmentType;
  currentFileName?: string;
  status: UploadStatus;
  availableSheets: SheetInfo[];
  selectedSheet: string;
  onSheetSelect: (sheetName: string) => void;
  onFileSelect: (file: File) => void;
  onParse: () => void;
  onClear: () => void;
  onDownloadSample?: () => void;
  onLoadSampleData?: () => void;
  isParsing?: boolean;
}

const ASSESSMENT_LABELS: Record<AssessmentType, { title: string; desc: string; sampleCols: string }> = {
  M1: {
    title: 'Midsem 1 (M1) Marks Excel',
    desc: 'Upload marks breakdown for Internal Midsem 1 assessment.',
    sampleCols: 'Register No, Student Name, Q1a, Q1b, Q2a, Q2b... Total Marks',
  },
  M2: {
    title: 'Midsem 2 (M2) Marks Excel',
    desc: 'Upload marks breakdown for Internal Midsem 2 assessment.',
    sampleCols: 'Register No, Student Name, Q1a, Q1b, Q2a, Q2b... Total Marks',
  },
  Assignment: {
    title: 'Assignment Marks Excel',
    desc: 'Upload assignment marks scored per student.',
    sampleCols: 'Register No, Student Name, A1, A2... Assignment Total',
  },
  EndSem: {
    title: 'End Semester Examination Excel',
    desc: 'Upload final end-semester examination marks.',
    sampleCols: 'Register No, Student Name, EndSem Marks / Grade',
  },
  Feedback: {
    title: 'Course Exit Feedback Survey Excel',
    desc: 'Upload student exit survey responses (Rating 1 to 5 per CO).',
    sampleCols: 'Register No, Student Name, CO1, CO2, CO3, CO4, CO5, CO6',
  },
};

export const UploadPanel: React.FC<UploadPanelProps> = ({
  assessmentType,
  currentFileName,
  status,
  availableSheets,
  selectedSheet,
  onSheetSelect,
  onFileSelect,
  onParse,
  onClear,
  onDownloadSample,
  onLoadSampleData,
  isParsing = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const info = ASSESSMENT_LABELS[assessmentType];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const allowedExtensions = ['.xlsx', '.xls', '.xlsm', '.csv'];
      const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      if (allowedExtensions.includes(extension)) {
        setSelectedFile(file);
        onFileSelect(file);
      } else {
        alert('Please upload a valid Excel (.xlsx, .xls, .xlsm) or CSV file.');
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const allowedExtensions = ['.xlsx', '.xls', '.xlsm', '.csv'];
      const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();

      if (!allowedExtensions.includes(extension)) {
        alert('Please upload a valid Excel (.xlsx, .xls, .xlsm) or CSV file.');
        e.target.value = '';
        return;
      }

      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
      <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 border border-brand-100 flex items-center justify-center font-bold">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">{info.title}</h3>
            <p className="text-xs text-slate-500">{info.desc}</p>
          </div>
        </div>

        {currentFileName && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              File Loaded
            </span>
            <Button variant="outline" size="sm" onClick={onClear} className="text-red-600 border-red-200 hover:bg-red-50">
              <X className="w-3.5 h-3.5 mr-1" /> Clear
            </Button>
          </div>
        )}
      </div>

      <div className="p-6">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInputChange}
          accept=".xlsx,.xls,.xlsm,.csv"
          className="hidden"
        />

        {/* Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={clsx(
            'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3',
            isDragOver ? 'border-brand-500 bg-brand-50/50 scale-[0.99]' : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50/70',
            selectedFile || currentFileName ? 'bg-slate-50/50 border-brand-300' : ''
          )}
        >
          <div className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center shadow-inner">
            <UploadCloud className="w-7 h-7" />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-700">
              {selectedFile ? selectedFile.name : currentFileName ? currentFileName : 'Click to upload or drag & drop Excel file'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports .xlsx, .xls, .xlsm, .csv (Max 15MB)
            </p>
          </div>

          <div className="text-[11px] text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs font-mono max-w-md">
            Expected Headers: <span className="text-brand-600">{info.sampleCols}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-600/20 transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Choose Excel File
            </button>

            {onDownloadSample && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDownloadSample();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
              >
                <Download className="w-3.5 h-3.5 text-brand-600" />
                Download Sample Template
              </button>
            )}

            {onLoadSampleData && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onLoadSampleData();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2 text-xs font-bold text-emerald-800 shadow-2xs hover:bg-emerald-100 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Load Sample Test Data
              </button>
            )}
          </div>
        </div>

        {/* Sheet Selection if multiple sheets exist */}
        {availableSheets.length > 1 && (
          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Layers className="w-4 h-4 text-brand-600" />
              <span>Select Excel Worksheet:</span>
            </div>
            <select
              value={selectedSheet}
              onChange={(e) => onSheetSelect(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white font-medium text-slate-800 focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              {availableSheets.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.rowCount} rows)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex items-center justify-end gap-3">
          {selectedFile && (
            <Button
              onClick={onParse}
              disabled={isParsing}
              className="bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/20"
            >
              <Play className="w-4 h-4 mr-2" />
              {isParsing ? 'Parsing Excel...' : 'Parse & Process Sheet'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

