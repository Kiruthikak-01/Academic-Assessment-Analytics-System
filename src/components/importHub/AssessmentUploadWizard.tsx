import React, { useState } from 'react';
import { clsx } from 'clsx';
import {
  ArrowLeft,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Database,
  ArrowRight,
  RefreshCw,
  Save,
  CheckCircle,
  FileText,
  Sparkles,
} from 'lucide-react';

import type {
  AssessmentType,
  ClassSession,
  ColumnMapping,
  ValidationReport,
} from '../../types/importHub';

import { importHubService } from '../../services/importHubService';
import { UploadPanel } from './UploadPanel';
import { ColumnMappingTable } from './ColumnMappingTable';
import { DataPreviewTable } from './DataPreviewTable';
import { ValidationResultPanel } from './ValidationResultPanel';
import { Button } from '../ui/Button';
import * as XLSX from 'xlsx';

const generateSampleFileForAssessment = (assessmentType: AssessmentType): File => {
  const sampleRegs = [
    { reg: '71762108001', name: 'Aarav Sharma' },
    { reg: '71762108002', name: 'Ananya Verma' },
    { reg: '71762108003', name: 'Bhavya Patel' },
    { reg: '71762108004', name: 'Chirag Rao' },
    { reg: '71762108005', name: 'Divya Iyer' },
    { reg: '71762108006', name: 'Eshaan Nair' },
  ];

  let rows: any[] = [];
  let filename = '';

  if (assessmentType === 'M1') {
    filename = 'Sample_Midsem_1_Marks.xlsx';
    rows = sampleRegs.map((s, idx) => ({
      'Register No': s.reg,
      'Student Name': s.name,
      'CO1 Obtained': 12 + (idx % 4),
      'CO1 Max': 15,
      'CO2 Obtained': 11 + (idx % 3),
      'CO2 Max': 15,
      'CO3 Obtained': 14 - (idx % 3),
      'CO3 Max': 15,
      'CO4 Obtained': 13 + (idx % 2),
      'CO4 Max': 15,
      'CO5 Obtained': 10 + (idx % 4),
      'CO5 Max': 15,
    }));
  } else if (assessmentType === 'M2') {
    filename = 'Sample_Midsem_2_Marks.xlsx';
    rows = sampleRegs.map((s, idx) => ({
      'Register No': s.reg,
      'Student Name': s.name,
      'CO1 Obtained': 13 + (idx % 3),
      'CO1 Max': 15,
      'CO2 Obtained': 12 + (idx % 3),
      'CO2 Max': 15,
      'CO3 Obtained': 13 - (idx % 2),
      'CO3 Max': 15,
      'CO4 Obtained': 14 + (idx % 2),
      'CO4 Max': 15,
      'CO5 Obtained': 11 + (idx % 3),
      'CO5 Max': 15,
    }));
  } else if (assessmentType === 'Assignment') {
    filename = 'Sample_Assignment_Marks.xlsx';
    rows = sampleRegs.map((s, idx) => ({
      'Register No': s.reg,
      'Student Name': s.name,
      'CO1 Obtained': 9,
      'CO1 Max': 10,
      'CO2 Obtained': 8 + (idx % 2),
      'CO2 Max': 10,
      'CO3 Obtained': 9 - (idx % 2),
      'CO3 Max': 10,
      'CO4 Obtained': 10,
      'CO4 Max': 10,
      'CO5 Obtained': 8 + (idx % 3),
      'CO5 Max': 10,
    }));
  } else if (assessmentType === 'EndSem') {
    filename = 'Sample_EndSemester_Marks.xlsx';
    rows = sampleRegs.map((s, idx) => ({
      'Register No': s.reg,
      'Student Name': s.name,
      'CO1 Obtained': 78 + (idx % 12),
      'CO1 Max': 100,
      'CO2 Obtained': 75 + (idx % 15),
      'CO2 Max': 100,
      'CO3 Obtained': 82 - (idx % 10),
      'CO3 Max': 100,
      'CO4 Obtained': 80 + (idx % 14),
      'CO4 Max': 100,
      'CO5 Obtained': 74 + (idx % 16),
      'CO5 Max': 100,
    }));
  } else {
    filename = 'Sample_Course_Exit_Feedback.xlsx';
    rows = sampleRegs.map((s, idx) => ({
      'Register No': s.reg,
      'Student Name': s.name,
      'CO1': idx % 3 === 0 ? 3 : 2,
      'CO2': 3,
      'CO3': idx % 2 === 0 ? 3 : 2,
      'CO4': 3,
      'CO5': idx % 4 === 0 ? 2 : 3,
    }));
  }

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Marks');
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  return new File([blob], filename, {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
};

interface AssessmentUploadWizardProps {
  assessmentType: AssessmentType;
  session: ClassSession;
  onBack: () => void;
  onSaveSuccess: () => void;
}

const ASSESSMENT_TITLES: Record<AssessmentType, string> = {
  M1: 'Upload Midsem 1 Marks',
  M2: 'Upload Midsem 2 Marks',
  Assignment: 'Upload Assignment Marks',
  EndSem: 'Upload End Semester Marks',
  Feedback: 'Upload Course Exit Feedback',
};

export const AssessmentUploadWizard: React.FC<AssessmentUploadWizardProps> = ({
  assessmentType,
  session,
  onBack,
  onSaveSuccess,
}) => {
  const [step, setStep] = useState<'upload' | 'mapping' | 'preview' | 'validation' | 'save'>('upload');

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadId, setUploadId] = useState<number | null>(null);
  const [filename, setFilename] = useState<string>('');
  const [totalRows, setTotalRows] = useState<number>(0);
  const [columns, setColumns] = useState<string[]>([]);
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({});
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);

  const [isParsing, setIsParsing] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const title = ASSESSMENT_TITLES[assessmentType];

  const parseGivenFile = async (file: File) => {
    setIsParsing(true);
    setError(null);

    try {
      const res = await importHubService.uploadFile(file, session.id, assessmentType);
      setUploadId(res.upload_id);
      setFilename(res.filename);
      setTotalRows(res.total_rows);
      setColumns(res.columns);
      setPreviewRows(res.preview);
      setColumnMapping(res.suggested_mapping);

      setStep('mapping');
      setSuccessMsg(`Parsed "${res.filename}" successfully (${res.columns.length} columns, ${res.total_rows} rows).`);
    } catch (err: any) {
      setError(
        err.message ||
          'Failed to parse Excel file. Please ensure it has Register Number and Mark columns, or click "Download Sample Template".'
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileSelect = (file: File) => {
    setUploadedFile(file);
    setFilename(file.name);
    setError(null);
    parseGivenFile(file);
  };

  const handleParseExcel = async () => {
    if (!uploadedFile) {
      setError('Please select an Excel file first, or click "Load Sample Test Data".');
      return;
    }
    parseGivenFile(uploadedFile);
  };

  const handleDownloadSample = () => {
    try {
      const sampleFile = generateSampleFileForAssessment(assessmentType);
      const url = URL.createObjectURL(sampleFile);
      const a = document.createElement('a');
      a.href = url;
      a.download = sampleFile.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError('Failed to download sample file: ' + err.message);
    }
  };

  const handleLoadSampleData = () => {
    try {
      const sampleFile = generateSampleFileForAssessment(assessmentType);
      setUploadedFile(sampleFile);
      setFilename(sampleFile.name);
      parseGivenFile(sampleFile);
    } catch (err: any) {
      setError('Failed to generate sample data: ' + err.message);
    }
  };

  const handleRunValidation = async () => {
    if (!uploadId) {
      setError('No active upload found.');
      return;
    }

    setIsValidating(true);
    setError(null);

    try {
      const report = await importHubService.validateData(uploadId, columnMapping);
      setValidationReport(report);
      setStep('validation');

      if (report.is_valid) {
        setSuccessMsg(`Validation Passed! ${report.valid_rows} clean rows ready to save.`);
      } else {
        setError(`Validation failed with ${report.error_count} error(s). Please review details below.`);
      }
    } catch (err: any) {
      setError(err.message || 'Validation request failed.');
    } finally {
      setIsValidating(false);
    }
  };

  const handleSaveAssessment = async () => {
    if (!uploadId) return;
    setIsSaving(true);
    setError(null);

    try {
      const res = await importHubService.confirmImport(uploadId, columnMapping, true);
      if (res.success) {
        setSuccessMsg(`Successfully saved ${assessmentType} records into database!`);
        setTimeout(() => {
          onSaveSuccess();
        }, 1200);
      } else {
        setError(res.message);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save assessment dataset.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-600 transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Assessments
          </button>
          
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mb-1">
            <span>Assessment Import Hub</span>
            <span>→</span>
            <span className="text-slate-600 font-semibold">{assessmentType}</span>
            <span>→</span>
            <span className="text-brand-600 font-semibold uppercase">{step}</span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600">
          <div>
            <div className="font-bold text-slate-800">{session.subject_code} — {session.subject_name}</div>
            <div className="text-[11px] text-slate-500">AY {session.academic_year} | Year {session.student_year} | Section {session.section}</div>
          </div>
        </div>
      </div>

      {/* Progress Stepper Bar */}
      <div className="bg-slate-900 text-slate-300 p-4 rounded-2xl border border-slate-800 flex items-center justify-between overflow-x-auto text-xs font-medium">
        <div className={clsx('flex items-center gap-2 px-3 py-1.5 rounded-lg', step === 'upload' ? 'bg-brand-600 text-white font-bold' : 'text-slate-400')}>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">1</span>
          Upload File
        </div>
        <span className="text-slate-700">→</span>
        <div className={clsx('flex items-center gap-2 px-3 py-1.5 rounded-lg', step === 'mapping' ? 'bg-brand-600 text-white font-bold' : 'text-slate-400')}>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">2</span>
          Map Columns
        </div>
        <span className="text-slate-700">→</span>
        <div className={clsx('flex items-center gap-2 px-3 py-1.5 rounded-lg', step === 'preview' ? 'bg-brand-600 text-white font-bold' : 'text-slate-400')}>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">3</span>
          Preview Data
        </div>
        <span className="text-slate-700">→</span>
        <div className={clsx('flex items-center gap-2 px-3 py-1.5 rounded-lg', step === 'validation' ? 'bg-brand-600 text-white font-bold' : 'text-slate-400')}>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">4</span>
          Validate Rules
        </div>
        <span className="text-slate-700">→</span>
        <div className={clsx('flex items-center gap-2 px-3 py-1.5 rounded-lg', step === 'save' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400')}>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">5</span>
          Save Assessment
        </div>
      </div>

      {/* Global Alerts */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 shadow-xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm font-medium">{error}</div>
          <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700 font-bold text-sm">✕</button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start gap-3 shadow-xs">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm font-medium">{successMsg}</div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-500 hover:text-emerald-700 font-bold text-sm">✕</button>
        </div>
      )}

      {/* STEP 1: UPLOAD FILE */}
      {step === 'upload' && (
        <UploadPanel
          assessmentType={assessmentType}
          currentFileName={filename}
          status="not_uploaded"
          availableSheets={[]}
          selectedSheet=""
          onSheetSelect={() => {}}
          onFileSelect={handleFileSelect}
          onParse={handleParseExcel}
          onClear={() => {
            setUploadedFile(null);
            setFilename('');
          }}
          onDownloadSample={handleDownloadSample}
          onLoadSampleData={handleLoadSampleData}
          isParsing={isParsing}
        />
      )}

      {/* STEP 2: COLUMN MAPPING */}
      {step === 'mapping' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Step 2: Map Required Columns</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Bind your Excel file column headers to system database fields (`Register Number`, `CO1 Marks Obtained`, `CO1 Max`, etc.).
            </p>
          </div>

          <ColumnMappingTable
            excelColumns={columns}
            mapping={columnMapping}
            assessmentType={assessmentType}
            onChange={(m) => setColumnMapping(m)}
          />

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setStep('upload')}>
              ← Back to File Upload
            </Button>
            <Button
              onClick={() => setStep('preview')}
              className="bg-brand-600 hover:bg-brand-700 text-white font-semibold"
            >
              Continue to Preview →
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: PREVIEW DATA */}
      {step === 'preview' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Step 3: Preview Data Sheet</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Review the first 10-20 rows before running full validation against the class session roster.
              </p>
            </div>

            {/* Metadata Badges */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-slate-700 border border-slate-200">
                Total Rows: {totalRows}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-brand-50 font-semibold text-brand-700 border border-brand-200">
                Assessment: {assessmentType}
              </span>
            </div>
          </div>

          <DataPreviewTable
            columns={columns}
            rows={previewRows}
            columnMapping={columnMapping}
          />

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setStep('mapping')}>
              ← Back to Mapping
            </Button>
            <Button
              onClick={handleRunValidation}
              disabled={isValidating}
              className="bg-brand-600 hover:bg-brand-700 text-white font-semibold"
            >
              {isValidating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  Validate Data Structure →
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* STEP 4 & 5: VALIDATION & SAVE */}
      {(step === 'validation' || step === 'save') && validationReport && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Step 4 & 5: Validation Report & Database Storage</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspected against 12 validation rules (register numbers, duplicate entries, numeric bounds, missing marks, feedback 1-5 scale).
            </p>
          </div>

          <ValidationResultPanel report={validationReport} />

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setStep('preview')}>
              ← Back to Preview
            </Button>

            {validationReport.is_valid && (
              <Button
                onClick={handleSaveAssessment}
                disabled={isSaving}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md shadow-emerald-600/20"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Saving Assessment...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Assessment
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
