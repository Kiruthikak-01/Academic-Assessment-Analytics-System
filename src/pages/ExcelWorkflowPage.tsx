import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Download,
  Settings,
  BookOpen,
  Calculator,
  UserCheck,
  Award,
  Eye,
  ChevronRight,
  Sliders,
  Check,
  FileCheck
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import {
  CourseSetupData,
  CalculationWeightsConfig,
  ParsedMidsemFile,
  ParsedSemesterFile,
  ParsedAssignmentsFile,
  ParsedFeedbackFile,
  ValidationReport,
  ConsolidatedCalculationOutput,
  StudentCalculatedResult
} from '../types/excelWorkflow';
import {
  readExcelSheetJSON,
  parseMidsemExcel,
  parseSemesterExcel,
  parseAssignmentsExcel,
  parseFeedbackExcel,
  validateAndMatchStudents,
  generateConsolidatedExcelWorkbook,
  downloadSampleExcelFile,
  readSingleMasterWorkbook,
  downloadSingleMasterSampleFile
} from '../services/excelService';
import { runConsolidatedCalculation } from '../services/calculationService';
import { useAssessment } from '../context/AssessmentContext';

type StepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const initialCourseSetup: CourseSetupData = {
  courseCode: 'AD501',
  courseName: 'Deep Learning & Neural Networks',
  department: 'Artificial Intelligence & Data Science',
  programme: 'B.Tech',
  semester: '3',
  section: 'A',
  academicYear: '2025-2026',
  facultyName: 'Dr. R. Sharma',
  numberOfStudents: 10,
  numberOfUnits: 5,
  units: [
    { unitNumber: 1, title: 'Unit 1: Linear Data Structures' },
    { unitNumber: 2, title: 'Unit 2: Trees & Hierarchical Structures' },
    { unitNumber: 3, title: 'Unit 3: Graphs & Sorting Algorithms' },
    { unitNumber: 4, title: 'Unit 4: Dynamic Programming & Greedy' },
    { unitNumber: 5, title: 'Unit 5: Advanced Graph & Hash Tables' },
  ],
  cos: [
    { id: 'CO1', code: 'CO1', description: 'Analyze linear data structures and complexity' },
    { id: 'CO2', code: 'CO2', description: 'Implement non-linear tree algorithms' },
    { id: 'CO3', code: 'CO3', description: 'Design graph traversal and shortest path solutions' },
    { id: 'CO4', code: 'CO4', description: 'Apply dynamic programming and greedy strategies' },
    { id: 'CO5', code: 'CO5', description: 'Evaluate hashing techniques and advanced data structures' },
  ]
};

const initialWeights: CalculationWeightsConfig = {
  midsem1InternalWeight: 12,
  midsem2InternalWeight: 12,
  assignmentInternalWeight: 16,
  directWeightPercentage: 80,
  indirectWeightPercentage: 20,
  coCutoffPercentage: 50
};

export const ExcelWorkflowPage: React.FC = () => {
  const { setConsolidatedOutput } = useAssessment();
  const [currentStep, setCurrentStep] = useState<StepNumber>(1);

  // Form State
  const [courseSetup, setCourseSetup] = useState<CourseSetupData>(initialCourseSetup);
  const [weightsConfig, setWeightsConfig] = useState<CalculationWeightsConfig>(initialWeights);

  // Uploaded & Parsed Files
  const [m1File, setM1File] = useState<ParsedMidsemFile | null>(null);
  const [m2File, setM2File] = useState<ParsedMidsemFile | null>(null);
  const [semFile, setSemFile] = useState<ParsedSemesterFile | null>(null);
  const [assignFile, setAssignFile] = useState<ParsedAssignmentsFile | null>(null);
  const [feedbackFile, setFeedbackFile] = useState<ParsedFeedbackFile | null>(null);

  // Uploading state
  const [loadingFile, setLoadingFile] = useState<string | null>(null);

  // Validation Report
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);

  // Calculation Results
  const [calculationResult, setCalculationResult] = useState<ConsolidatedCalculationOutput | null>(null);

  // Audit Student Detail Modal
  const [selectedStudentAudit, setSelectedStudentAudit] = useState<StudentCalculatedResult | null>(null);

  // Active Results Tab
  const [activeResultTab, setActiveResultTab] = useState<'STUDENT_RESULTS' | 'CO_RESULTS' | 'PO_RESULTS'>('STUDENT_RESULTS');

  // Handle Excel Upload File change
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fileType: 'M1' | 'M2' | 'SEM' | 'ASSIGN' | 'FEEDBACK'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoadingFile(fileType);
    try {
      const json = await readExcelSheetJSON(file);

      if (fileType === 'M1') {
        const parsed = parseMidsemExcel(json, file.name, 'MIDSEM1');
        setM1File(parsed);
      } else if (fileType === 'M2') {
        const parsed = parseMidsemExcel(json, file.name, 'MIDSEM2');
        setM2File(parsed);
      } else if (fileType === 'SEM') {
        const parsed = parseSemesterExcel(json, file.name);
        setSemFile(parsed);
      } else if (fileType === 'ASSIGN') {
        const parsed = parseAssignmentsExcel(json, file.name);
        setAssignFile(parsed);
      } else if (fileType === 'FEEDBACK') {
        const parsed = parseFeedbackExcel(json, file.name);
        setFeedbackFile(parsed);
      }
    } catch (err: any) {
      alert(`Error reading Excel file ${file.name}: ${err.message || err}`);
    } finally {
      setLoadingFile(null);
    }
  };

  // Handle Single Master Excel Upload (Reads all sheets from 1 workbook)
  const handleSingleMasterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoadingFile('MASTER');
    try {
      const res = await readSingleMasterWorkbook(file);
      if (res.m1) setM1File(res.m1);
      if (res.m2) setM2File(res.m2);
      if (res.sem) setSemFile(res.sem);
      if (res.assign) setAssignFile(res.assign);
      if (res.feedback) setFeedbackFile(res.feedback);
    } catch (err: any) {
      alert(`Error reading Master Excel workbook ${file.name}: ${err.message || err}`);
    } finally {
      setLoadingFile(null);
    }
  };

  // Run validation step
  const handleRunValidation = () => {
    const report = validateAndMatchStudents(m1File, m2File, semFile, assignFile, feedbackFile);
    setValidationReport(report);
    setCurrentStep(3);
  };

  // Execute full consolidated calculation
  const handleExecuteCalculation = () => {
    const masterRegs = validationReport?.allRegisterNumbers || [];
    const output = runConsolidatedCalculation(
      courseSetup,
      weightsConfig,
      m1File,
      m2File,
      semFile,
      assignFile,
      feedbackFile,
      masterRegs
    );
    setCalculationResult(output);
    setConsolidatedOutput(output);
    setCurrentStep(7);
  };

  // Export Excel action
  const handleExportConsolidatedExcel = () => {
    if (!calculationResult) return;
    generateConsolidatedExcelWorkbook(calculationResult);
  };

  const stepsList = [
    { num: 1, label: 'Course Setup' },
    { num: 2, label: 'Upload Excel' },
    { num: 3, label: 'Validate' },
    { num: 4, label: 'Configure' },
    { num: 5, label: 'CO Mapping' },
    { num: 6, label: 'Calculate' },
    { num: 7, label: 'Results' },
    { num: 8, label: 'Export' },
  ];

  return (
    <div className="space-y-8">
      {/* 8-STEP WORKFLOW PROGRESS HEADER */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-brand-400 font-bold text-xs uppercase tracking-wider">
              <FileSpreadsheet className="w-4 h-4" />
              <span>Consolidated Batch Engine</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
              Excel-Based Direct & Indirect Calculation Workflow
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Upload class Excel spreadsheets, validate student register numbers, calculate internal marks, semester contribution, and generate single consolidated 9-sheet Excel workbook.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => {
                setM1File(null);
                setM2File(null);
                setSemFile(null);
                setAssignFile(null);
                setFeedbackFile(null);
                setValidationReport(null);
                setCalculationResult(null);
                setCurrentStep(1);
              }}
              className="text-slate-300 border-slate-700 hover:bg-slate-800"
            >
              Reset All
            </Button>
          </div>
        </div>

        {/* Wizard Step Progress Tracker */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {stepsList.map(step => {
            const isDone = currentStep > step.num;
            const isCurrent = currentStep === step.num;
            return (
              <button
                key={step.num}
                onClick={() => {
                  if (step.num <= currentStep || (step.num === 3 && (m1File || m2File))) {
                    setCurrentStep(step.num as StepNumber);
                  }
                }}
                className={`flex flex-col items-center p-2 rounded-xl text-center transition-all ${
                  isCurrent
                    ? 'bg-brand-600 text-white font-bold shadow-lg shadow-brand-600/30 ring-2 ring-brand-400'
                    : isDone
                    ? 'bg-slate-800/90 text-brand-400 hover:bg-slate-800'
                    : 'bg-slate-800/40 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black mb-1 bg-white/10">
                  {isDone ? <Check className="w-3.5 h-3.5 text-brand-400" /> : step.num}
                </div>
                <span className="text-[11px] leading-tight truncate w-full font-medium">
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: COURSE SETUP */}
      {currentStep === 1 && (
        <Card className="p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Step 1 — Course & Academic Metadata</h3>
              <p className="text-xs text-slate-500">Specify course parameters, unit syllabus breakdowns, and CO descriptions</p>
            </div>
            <Badge variant="brand">Step 1 of 8</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Course Code"
              value={courseSetup.courseCode}
              onChange={e => setCourseSetup({ ...courseSetup, courseCode: e.target.value })}
            />
            <Input
              label="Course Name"
              value={courseSetup.courseName}
              onChange={e => setCourseSetup({ ...courseSetup, courseName: e.target.value })}
            />
            <Input
              label="Department"
              value={courseSetup.department}
              onChange={e => setCourseSetup({ ...courseSetup, department: e.target.value })}
            />
            <Input
              label="Programme"
              value={courseSetup.programme}
              onChange={e => setCourseSetup({ ...courseSetup, programme: e.target.value })}
            />
            <Select
              label="Semester"
              options={[
                { label: 'Semester 1', value: '1' },
                { label: 'Semester 2', value: '2' },
                { label: 'Semester 3', value: '3' },
                { label: 'Semester 4', value: '4' },
                { label: 'Semester 5', value: '5' },
                { label: 'Semester 6', value: '6' },
                { label: 'Semester 7', value: '7' },
                { label: 'Semester 8', value: '8' },
              ]}
              value={courseSetup.semester}
              onChange={e => setCourseSetup({ ...courseSetup, semester: e.target.value })}
            />
            <Input
              label="Section"
              value={courseSetup.section}
              onChange={e => setCourseSetup({ ...courseSetup, section: e.target.value })}
            />
            <Input
              label="Academic Year"
              value={courseSetup.academicYear}
              onChange={e => setCourseSetup({ ...courseSetup, academicYear: e.target.value })}
            />
            <Input
              label="Faculty Name"
              value={courseSetup.facultyName}
              onChange={e => setCourseSetup({ ...courseSetup, facultyName: e.target.value })}
            />
            <Input
              label="Number of Units (Default: 5)"
              type="number"
              value={courseSetup.numberOfUnits}
              onChange={e => setCourseSetup({ ...courseSetup, numberOfUnits: parseInt(e.target.value) || 5 })}
            />
          </div>

          {/* Units Breakdown Display */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Syllabus Units Breakdown (5 Units)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {courseSetup.units.map(u => (
                <div key={u.unitNumber} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <div className="font-extrabold text-brand-700">Unit {u.unitNumber}</div>
                  <div className="text-slate-600 mt-1 truncate">{u.title}</div>
                </div>
              ))}
            </div>
          </div>

          {/* CO Descriptions Input */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Course Outcomes (CO1 to CO5)</h4>
            <div className="space-y-2">
              {courseSetup.cos.map((co, idx) => (
                <div key={co.id} className="flex items-center gap-3">
                  <span className="w-12 font-bold text-xs text-brand-800 bg-brand-50 px-2 py-1.5 rounded border border-brand-200 text-center">
                    {co.id}
                  </span>
                  <Input
                    value={co.description}
                    onChange={e => {
                      const updated = [...courseSetup.cos];
                      updated[idx].description = e.target.value;
                      setCourseSetup({ ...courseSetup, cos: updated });
                    }}
                    placeholder={`Enter description for ${co.id}...`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button
              variant="primary"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={() => setCurrentStep(2)}
              className="shadow-md font-bold"
            >
              Proceed to Upload Excel Files
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 2: UPLOAD EXCEL FILES */}
      {currentStep === 2 && (
        <Card className="p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Step 2 — Upload Class Excel Spreadsheet Files</h3>
              <p className="text-xs text-slate-500">Upload `.xlsx` files for Midsems, Semester Exam, Assignments, and Feedback. System auto-detects column structures.</p>
            </div>
            <Badge variant="brand">Step 2 of 8</Badge>
          </div>

          {/* Option A: Single Master Excel Upload */}
          <div className="p-6 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl border border-slate-700 text-white shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>RECOMMENDED METHOD</span>
                </div>
                <h4 className="text-lg font-extrabold text-white">Option A: Upload 1 Single Master Excel Workbook</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Upload ONE `.xlsx` workbook containing all sheets (Sheet 1: Midsem 1, Sheet 2: Midsem 2, Sheet 3: Semester, Sheet 4: Assignments, Sheet 5: Feedback).
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={<Download className="w-4 h-4 text-emerald-400" />}
                onClick={() => downloadSingleMasterSampleFile()}
                className="bg-slate-800 text-white hover:bg-slate-700 border border-slate-600 shrink-0 font-bold"
              >
                Download Master Excel Template (.xlsx)
              </Button>
            </div>

            <label className="block w-full cursor-pointer">
              <input
                type="file"
                accept=".xlsx, .xls, .xlsm"
                onChange={handleSingleMasterUpload}
                className="hidden"
              />
              <div className="w-full p-6 rounded-xl border-2 border-dashed border-emerald-500/40 hover:border-emerald-400 bg-emerald-950/20 hover:bg-emerald-950/40 transition text-center flex flex-col items-center justify-center gap-2">
                <FileSpreadsheet className="w-10 h-10 text-emerald-400" />
                <span className="font-bold text-sm text-white">
                  {loadingFile === 'MASTER' ? 'Parsing Master Excel Workbook...' : 'Click to Upload Single Master Excel File (.xlsx)'}
                </span>
                <span className="text-xs text-slate-400">
                  Auto-detects and extracts all 5 assessment components in one click
                </span>
              </div>
            </label>

            {/* Quick Status Bar */}
            {(m1File || m2File || semFile || assignFile || feedbackFile) && (
              <div className="mt-4 pt-4 border-t border-slate-700/80 flex flex-wrap items-center gap-3 text-xs">
                <span className="text-slate-400 font-semibold">Loaded Components:</span>
                {m1File && <Badge variant="success">✓ M1 ({m1File.students.length})</Badge>}
                {m2File && <Badge variant="success">✓ M2 ({m2File.students.length})</Badge>}
                {semFile && <Badge variant="success">✓ Semester ({semFile.students.length})</Badge>}
                {assignFile && <Badge variant="success">✓ Assignments ({assignFile.students.length})</Badge>}
                {feedbackFile && <Badge variant="info">✓ Feedback ({feedbackFile.students.length})</Badge>}
              </div>
            )}
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-slate-400 uppercase tracking-widest">OR (Option B: Upload Individual Files)</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {/* Sample Download Bar */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Sparkles className="w-4 h-4 text-brand-600" />
              <span>Download individual template files:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => downloadSampleExcelFile('MIDSEM1')}>
                Sample M1
              </Button>
              <Button size="sm" variant="outline" onClick={() => downloadSampleExcelFile('MIDSEM2')}>
                Sample M2
              </Button>
              <Button size="sm" variant="outline" onClick={() => downloadSampleExcelFile('SEMESTER')}>
                Sample Sem Exam
              </Button>
              <Button size="sm" variant="outline" onClick={() => downloadSampleExcelFile('ASSIGNMENTS')}>
                Sample Assign
              </Button>
              <Button size="sm" variant="outline" onClick={() => downloadSampleExcelFile('FEEDBACK')}>
                Sample Feedback
              </Button>
            </div>
          </div>

          {/* Excel File Drop Boxes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Midsem 1 Box */}
            <div className={`p-5 rounded-2xl border-2 border-dashed transition-all ${
              m1File ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-300 hover:border-brand-500 bg-slate-50/50'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">MIDSEM 1 EXCEL</span>
                {m1File ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Upload className="w-5 h-5 text-slate-400" />}
              </div>
              <p className="text-xs text-slate-500 mb-4">Written 60 + Internal 40 component (Part A & B)</p>
              
              <label className="block w-full">
                <input
                  type="file"
                  accept=".xlsx, .xls, .xlsm"
                  onChange={e => handleFileUpload(e, 'M1')}
                  className="hidden"
                />
                <div className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 shadow-sm text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  {loadingFile === 'M1' ? 'Parsing M1...' : m1File ? `✓ ${m1File.fileName} (${m1File.students.length} students)` : 'Choose M1 Excel File'}
                </div>
              </label>
            </div>

            {/* Midsem 2 Box */}
            <div className={`p-5 rounded-2xl border-2 border-dashed transition-all ${
              m2File ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-300 hover:border-brand-500 bg-slate-50/50'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">MIDSEM 2 EXCEL</span>
                {m2File ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Upload className="w-5 h-5 text-slate-400" />}
              </div>
              <p className="text-xs text-slate-500 mb-4">Written 60 + Internal 40 component for second half</p>
              
              <label className="block w-full">
                <input
                  type="file"
                  accept=".xlsx, .xls, .xlsm"
                  onChange={e => handleFileUpload(e, 'M2')}
                  className="hidden"
                />
                <div className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 shadow-sm text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  {loadingFile === 'M2' ? 'Parsing M2...' : m2File ? `✓ ${m2File.fileName} (${m2File.students.length} students)` : 'Choose M2 Excel File'}
                </div>
              </label>
            </div>

            {/* Semester Exam Box */}
            <div className={`p-5 rounded-2xl border-2 border-dashed transition-all ${
              semFile ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-300 hover:border-brand-500 bg-slate-50/50'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">SEMESTER EXAM EXCEL</span>
                {semFile ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Upload className="w-5 h-5 text-slate-400" />}
              </div>
              <p className="text-xs text-slate-500 mb-4">100 Max marks converted to 60 weightage</p>
              
              <label className="block w-full">
                <input
                  type="file"
                  accept=".xlsx, .xls, .xlsm"
                  onChange={e => handleFileUpload(e, 'SEM')}
                  className="hidden"
                />
                <div className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 shadow-sm text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  {loadingFile === 'SEM' ? 'Parsing Semester Exam...' : semFile ? `✓ ${semFile.fileName} (${semFile.students.length} students)` : 'Choose Semester Excel File'}
                </div>
              </label>
            </div>

            {/* Assignments Box */}
            <div className={`p-5 rounded-2xl border-2 border-dashed transition-all ${
              assignFile ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-300 hover:border-brand-500 bg-slate-50/50'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">ASSIGNMENTS EXCEL</span>
                {assignFile ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Upload className="w-5 h-5 text-slate-400" />}
              </div>
              <p className="text-xs text-slate-500 mb-4">Dynamic teacher-defined assignment columns</p>
              
              <label className="block w-full">
                <input
                  type="file"
                  accept=".xlsx, .xls, .xlsm"
                  onChange={e => handleFileUpload(e, 'ASSIGN')}
                  className="hidden"
                />
                <div className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 shadow-sm text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  {loadingFile === 'ASSIGN' ? 'Parsing Assignments...' : assignFile ? `✓ ${assignFile.fileName} (${assignFile.students.length} students)` : 'Choose Assignments Excel File'}
                </div>
              </label>
            </div>

            {/* Feedback Box */}
            <div className={`p-5 rounded-2xl border-2 border-dashed transition-all ${
              feedbackFile ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-300 hover:border-brand-500 bg-slate-50/50'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">COURSE FEEDBACK EXCEL</span>
                {feedbackFile ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Upload className="w-5 h-5 text-slate-400" />}
              </div>
              <p className="text-xs text-slate-500 mb-4">Course exit survey ratings (1=Weak, 2=Med, 3=Strong)</p>
              
              <label className="block w-full">
                <input
                  type="file"
                  accept=".xlsx, .xls, .xlsm"
                  onChange={e => handleFileUpload(e, 'FEEDBACK')}
                  className="hidden"
                />
                <div className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 shadow-sm text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  {loadingFile === 'FEEDBACK' ? 'Parsing Feedback...' : feedbackFile ? `✓ ${feedbackFile.fileName} (${feedbackFile.students.length} responses)` : 'Choose Feedback Excel File'}
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <Button variant="outline" onClick={() => setCurrentStep(1)}>
              Back
            </Button>
            <Button
              variant="primary"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={handleRunValidation}
              disabled={!m1File && !m2File && !semFile}
              className="shadow-md font-bold"
            >
              Validate & Match Students
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 3: VALIDATE & PREVIEW DATA */}
      {currentStep === 3 && validationReport && (
        <Card className="p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Step 3 — Student Register Number Validation Report</h3>
              <p className="text-xs text-slate-500">Cross-file verification matching students by Register Number</p>
            </div>
            <Badge variant={validationReport.isValid ? 'success' : 'warning'}>
              {validationReport.isValid ? 'Validation Passed' : 'Warnings Detected'}
            </Badge>
          </div>

          {/* Validation Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-brand-50 rounded-xl border border-brand-200">
              <span className="text-[10px] font-bold uppercase text-brand-700">Total Unique Students</span>
              <div className="text-2xl font-black text-brand-900">{validationReport.totalStudentsMatched}</div>
            </div>
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-[10px] font-bold uppercase text-emerald-700">Midsem 1 Matches</span>
              <div className="text-2xl font-black text-emerald-900">{m1File?.students.length || 0}</div>
            </div>
            <div className="p-4 bg-sky-50 rounded-xl border border-sky-200">
              <span className="text-[10px] font-bold uppercase text-sky-700">Midsem 2 Matches</span>
              <div className="text-2xl font-black text-sky-900">{m2File?.students.length || 0}</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
              <span className="text-[10px] font-bold uppercase text-purple-700">Semester Exam Matches</span>
              <div className="text-2xl font-black text-purple-900">{semFile?.students.length || 0}</div>
            </div>
          </div>

          {/* Student Register Table Preview */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Master Student Cross-File Matching List</h4>
            <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-64 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-100 font-bold text-slate-700">
                  <tr>
                    <th className="p-3 border-b border-slate-200">Register Number</th>
                    <th className="p-3 border-b border-slate-200">Student Name</th>
                    <th className="p-3 border-b border-slate-200 text-center">Midsem 1</th>
                    <th className="p-3 border-b border-slate-200 text-center">Midsem 2</th>
                    <th className="p-3 border-b border-slate-200 text-center">Semester Exam</th>
                    <th className="p-3 border-b border-slate-200 text-center">Assignments</th>
                    <th className="p-3 border-b border-slate-200 text-center">Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {validationReport.studentMatches.map(s => (
                    <tr key={s.registerNumber} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-brand-700">{s.registerNumber}</td>
                      <td className="p-3 font-semibold text-slate-800">{s.studentName}</td>
                      <td className="p-3 text-center">{s.hasMidsem1 ? <Badge variant="success">Found</Badge> : <Badge variant="danger">Missing</Badge>}</td>
                      <td className="p-3 text-center">{s.hasMidsem2 ? <Badge variant="success">Found</Badge> : <Badge variant="danger">Missing</Badge>}</td>
                      <td className="p-3 text-center">{s.hasSemester ? <Badge variant="success">Found</Badge> : <Badge variant="danger">Missing</Badge>}</td>
                      <td className="p-3 text-center">{s.hasAssignments ? <Badge variant="success">Found</Badge> : <Badge variant="danger">Missing</Badge>}</td>
                      <td className="p-3 text-center">{s.hasFeedback ? <Badge variant="info">Found</Badge> : <Badge variant="neutral">Default</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <Button variant="outline" onClick={() => setCurrentStep(2)}>
              Back
            </Button>
            <Button
              variant="primary"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={() => setCurrentStep(4)}
              className="shadow-md font-bold"
            >
              Proceed to Assessment Configuration
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 4: ASSESSMENT CONFIGURATION */}
      {currentStep === 4 && (
        <Card className="p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Step 4 — Weightage & Cutoff Configuration</h3>
              <p className="text-xs text-slate-500">Configure proportional internal weights and CO attainment thresholds</p>
            </div>
            <Badge variant="brand">Step 4 of 8</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Midsem 1 Internal Weight (Default: 12)"
              type="number"
              value={weightsConfig.midsem1InternalWeight}
              onChange={e => setWeightsConfig({ ...weightsConfig, midsem1InternalWeight: parseFloat(e.target.value) || 12 })}
            />
            <Input
              label="Midsem 2 Internal Weight (Default: 12)"
              type="number"
              value={weightsConfig.midsem2InternalWeight}
              onChange={e => setWeightsConfig({ ...weightsConfig, midsem2InternalWeight: parseFloat(e.target.value) || 12 })}
            />
            <Input
              label="Assignment Internal Weight (Default: 16)"
              type="number"
              value={weightsConfig.assignmentInternalWeight}
              onChange={e => setWeightsConfig({ ...weightsConfig, assignmentInternalWeight: parseFloat(e.target.value) || 16 })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
            <Input
              label="Direct CO Ratio % (Default: 80%)"
              type="number"
              value={weightsConfig.directWeightPercentage}
              onChange={e => setWeightsConfig({ ...weightsConfig, directWeightPercentage: parseFloat(e.target.value) || 80 })}
            />
            <Input
              label="Indirect CO Ratio % (Default: 20%)"
              type="number"
              value={weightsConfig.indirectWeightPercentage}
              onChange={e => setWeightsConfig({ ...weightsConfig, indirectWeightPercentage: parseFloat(e.target.value) || 20 })}
            />
            <Input
              label="CO Cutoff Score Threshold % (Default: 50%)"
              type="number"
              value={weightsConfig.coCutoffPercentage}
              onChange={e => setWeightsConfig({ ...weightsConfig, coCutoffPercentage: parseFloat(e.target.value) || 50 })}
            />
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <Button variant="outline" onClick={() => setCurrentStep(3)}>
              Back
            </Button>
            <Button
              variant="primary"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={() => setCurrentStep(5)}
              className="shadow-md font-bold"
            >
              Proceed to CO Mapping
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 5: CO MAPPING MATRIX */}
      {currentStep === 5 && (
        <Card className="p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Step 5 — Assessment Question to CO Mapping Matrix</h3>
              <p className="text-xs text-slate-500">Map Midsem and Semester exam questions to specific Course Outcomes (CO1 to CO5)</p>
            </div>
            <Badge variant="brand">Step 5 of 8</Badge>
          </div>

          {/* M1 Question CO Mapping */}
          {m1File && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Midsem 1 Question Mapping</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {m1File.questions.map((q, idx) => (
                  <div key={q.questionNumber} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="font-bold text-slate-900">{q.questionNumber} ({q.maxMarks}M)</div>
                    <Select
                      options={courseSetup.cos.map(c => ({ label: c.id, value: c.id }))}
                      value={q.co}
                      onChange={e => {
                        const updated = [...m1File.questions];
                        updated[idx].co = e.target.value;
                        setM1File({ ...m1File, questions: updated });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* M2 Question CO Mapping */}
          {m2File && (
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Midsem 2 Question Mapping</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {m2File.questions.map((q, idx) => (
                  <div key={q.questionNumber} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="font-bold text-slate-900">{q.questionNumber} ({q.maxMarks}M)</div>
                    <Select
                      options={courseSetup.cos.map(c => ({ label: c.id, value: c.id }))}
                      value={q.co}
                      onChange={e => {
                        const updated = [...m2File.questions];
                        updated[idx].co = e.target.value;
                        setM2File({ ...m2File, questions: updated });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <Button variant="outline" onClick={() => setCurrentStep(4)}>
              Back
            </Button>
            <Button
              variant="primary"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={() => setCurrentStep(6)}
              className="shadow-md font-bold"
            >
              Proceed to Calculate
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 6: CALCULATE TRIGGER */}
      {currentStep === 6 && (
        <Card className="p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center mx-auto">
            <Calculator className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">Step 6 — Execute Consolidated Batch Calculation</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Ready to execute complete Internal Marks (40), Semester Conversion (60), Final Marks (100), Direct CO Attainment, Indirect Feedback Survey CO Attainment (80:20 ratio), and Final CO Levels.
            </p>
          </div>

          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => setCurrentStep(5)}>
              Back
            </Button>
            <Button
              variant="primary"
              size="lg"
              icon={<Sparkles className="w-5 h-5" />}
              onClick={handleExecuteCalculation}
              className="shadow-xl font-bold px-8 bg-brand-600 hover:bg-brand-700"
            >
              Run Calculation Engine
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 7: RESULTS DASHBOARD */}
      {currentStep === 7 && calculationResult && (
        <div className="space-y-6">
          {/* Top Result Banner */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                CONSOLIDATED ASSESSMENT RESULTS
              </span>
              <h3 className="text-2xl font-black text-white mt-0.5">
                {courseSetup.courseCode} — {courseSetup.courseName}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Calculated for {calculationResult.studentResults.length} students on {calculationResult.calculatedAt}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                icon={<Download className="w-4 h-4" />}
                onClick={handleExportConsolidatedExcel}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg shadow-emerald-600/30"
              >
                Export Final Excel (.xlsx)
              </Button>
            </div>
          </div>

          {/* Results Tab Switcher */}
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => setActiveResultTab('STUDENT_RESULTS')}
              className={`px-5 py-3 font-bold text-sm border-b-2 transition-all ${
                activeResultTab === 'STUDENT_RESULTS'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Student Final Results ({calculationResult.studentResults.length})
            </button>
            <button
              onClick={() => setActiveResultTab('CO_RESULTS')}
              className={`px-5 py-3 font-bold text-sm border-b-2 transition-all ${
                activeResultTab === 'CO_RESULTS'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              CO Attainment Matrix (CO1 - CO5)
            </button>
            <button
              onClick={() => setActiveResultTab('PO_RESULTS')}
              className={`px-5 py-3 font-bold text-sm border-b-2 transition-all ${
                activeResultTab === 'PO_RESULTS'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              PO / PSO Attainment Summary ({calculationResult.poAttainments?.length || 15})
            </button>
          </div>

          {/* TAB 1: STUDENT RESULTS TABLE */}
          {activeResultTab === 'STUDENT_RESULTS' && (
            <Card className="p-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 font-bold text-slate-700 border-b border-slate-200">
                      <th className="p-3">Register No</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3 text-center">M1 Raw (100)</th>
                      <th className="p-3 text-center">M2 Raw (100)</th>
                      <th className="p-3 text-center">Assign (10)</th>
                      <th className="p-3 text-center text-brand-700 bg-brand-50/50">Internal / 40</th>
                      <th className="p-3 text-center text-sky-700 bg-sky-50/50">Semester / 60</th>
                      <th className="p-3 text-center text-slate-900 bg-slate-100">Final Mark / 100</th>
                      <th className="p-3 text-center">Grade</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3 text-right">Audit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {calculationResult.studentResults.map(s => (
                      <tr key={s.registerNumber} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-brand-700">{s.registerNumber}</td>
                        <td className="p-3 font-bold text-slate-900">{s.studentName}</td>
                        <td className="p-3 text-center">{s.m1Raw}</td>
                        <td className="p-3 text-center">{s.m2Raw}</td>
                        <td className="p-3 text-center">{s.assignmentRaw}</td>
                        <td className="p-3 text-center font-extrabold text-brand-800 bg-brand-50/30">{s.internal40Score}</td>
                        <td className="p-3 text-center font-extrabold text-sky-800 bg-sky-50/30">{s.semester60Score}</td>
                        <td className="p-3 text-center font-black text-slate-900 text-sm bg-slate-50">{s.final100Mark}</td>
                        <td className="p-3 text-center font-bold">{s.grade}</td>
                        <td className="p-3 text-center">
                          <Badge variant={s.status === 'PASS' ? 'success' : 'danger'}>
                            {s.status}
                          </Badge>
                        </td>
                        <td className="p-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={<Eye className="w-3.5 h-3.5 text-brand-600" />}
                            onClick={() => setSelectedStudentAudit(s)}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* TAB 2: CO ATTAINMENT MATRIX */}
          {activeResultTab === 'CO_RESULTS' && (
            <Card className="p-4 space-y-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold">
                      <th className="p-3 border-r border-slate-800">CO</th>
                      <th className="p-3 border-r border-slate-800 text-center">M1 Attain %</th>
                      <th className="p-3 border-r border-slate-800 text-center">M2 Attain %</th>
                      <th className="p-3 border-r border-slate-800 text-center">Assign %</th>
                      <th className="p-3 border-r border-slate-800 text-center">Semester %</th>
                      <th className="p-3 border-r border-slate-800 text-center bg-brand-800 text-brand-200">Direct CO %</th>
                      <th className="p-3 border-r border-slate-800 text-center bg-sky-800 text-sky-200">Indirect CO %</th>
                      <th className="p-3 border-r border-slate-800 text-center bg-emerald-800 text-emerald-100 font-extrabold">Final CO % (80:20)</th>
                      <th className="p-3 text-center bg-emerald-900 text-emerald-300 font-extrabold">Final CO Level (0-3)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {calculationResult.coAttainments.map(c => (
                      <tr key={c.coId} className="hover:bg-slate-50">
                        <td className="p-3 font-extrabold text-brand-800 border-r border-slate-200">{c.coId}</td>
                        <td className="p-3 text-center border-r border-slate-200">{c.m1AttainmentPercentage}%</td>
                        <td className="p-3 text-center border-r border-slate-200">{c.m2AttainmentPercentage}%</td>
                        <td className="p-3 text-center border-r border-slate-200">{c.assignmentAttainmentPercentage}%</td>
                        <td className="p-3 text-center border-r border-slate-200">{c.semesterAttainmentPercentage}%</td>
                        <td className="p-3 text-center font-bold text-brand-700 bg-brand-50/40 border-r border-slate-200">{c.directAttainmentPercentage}%</td>
                        <td className="p-3 text-center font-bold text-sky-700 bg-sky-50/40 border-r border-slate-200">{c.indirectAttainmentPercentage}%</td>
                        <td className="p-3 text-center font-black text-emerald-900 bg-emerald-50/60 border-r border-slate-200 text-sm">{c.finalAttainmentPercentage}%</td>
                        <td className="p-3 text-center font-black text-emerald-800 bg-emerald-100 text-sm">
                          {c.finalAttainmentLevel} / 3.0
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* TAB 3: PO / PSO ATTAINMENT SUMMARY */}
          {activeResultTab === 'PO_RESULTS' && calculationResult.poAttainments && (
            <Card className="p-4 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Program Outcomes (PO1-PO12) & PSOs Attainment Roll-up</h4>
                  <p className="text-xs text-slate-500">Calculated using CO-PO Correlation Matrix weights and Final CO Levels (0 - 3.0 scale)</p>
                </div>
                <Badge variant="brand">Calculation Core Engine</Badge>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold">
                      <th className="p-3 border-r border-slate-800">Outcome ID</th>
                      <th className="p-3 border-r border-slate-800">Outcome Name</th>
                      <th className="p-3 border-r border-slate-800 text-center">Category</th>
                      <th className="p-3 border-r border-slate-800 text-center">Correlated COs</th>
                      <th className="p-3 border-r border-slate-800 text-center">Avg Weight (1-3)</th>
                      <th className="p-3 border-r border-slate-800 text-center bg-brand-800 text-brand-100 font-extrabold">Attainment Level (0-3.0)</th>
                      <th className="p-3 border-r border-slate-800 text-center bg-emerald-800 text-emerald-100 font-extrabold">Attainment %</th>
                      <th className="p-3 text-center">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {calculationResult.poAttainments.map(p => (
                      <tr key={p.poId} className="hover:bg-slate-50">
                        <td className="p-3 font-black text-brand-800 border-r border-slate-200">{p.poId}</td>
                        <td className="p-3 font-semibold text-slate-800 border-r border-slate-200">{p.poName}</td>
                        <td className="p-3 text-center border-r border-slate-200">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.category === 'PO' ? 'bg-sky-100 text-sky-800' : 'bg-purple-100 text-purple-800'}`}>
                            {p.category}
                          </span>
                        </td>
                        <td className="p-3 text-center border-r border-slate-200 font-semibold">{p.totalCorrelatedCOs} COs</td>
                        <td className="p-3 text-center border-r border-slate-200 font-mono">{p.averageCorrelation}</td>
                        <td className="p-3 text-center font-black text-brand-900 bg-brand-50/60 border-r border-slate-200 text-sm">
                          {p.attainmentLevel} / 3.0
                        </td>
                        <td className="p-3 text-center font-black text-emerald-900 bg-emerald-50/60 border-r border-slate-200 text-sm">
                          {p.attainmentPercentage}%
                        </td>
                        <td className="p-3 text-center">
                          <Badge variant={p.levelRating === 'HIGH' ? 'success' : p.levelRating === 'MODERATE' ? 'info' : p.levelRating === 'LOW' ? 'warning' : 'danger'}>
                            {p.levelRating}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <Button variant="outline" onClick={() => setCurrentStep(6)}>
              Back to Calculation Setup
            </Button>
            <Button
              variant="primary"
              icon={<Download className="w-4 h-4" />}
              onClick={() => setCurrentStep(8)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md"
            >
              Proceed to Export Consolidated Excel
            </Button>
          </div>
        </div>
      )}

      {/* STEP 8: EXPORT CONSOLIDATED EXCEL WORKBOOK */}
      {currentStep === 8 && (
        <Card className="p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-lg">
            <FileSpreadsheet className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900">Step 8 — Consolidated 9-Sheet Excel Workbook Export</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
              Downloads ONE single `.xlsx` file containing 9 structured academic sheets: Final Student Results, M1 CO Analysis, M2 CO Analysis, Assignment CO Analysis, Semester CO Analysis, Direct CO, Indirect CO, Final CO (80:20), and CO-PO/PSO Mapping.
            </p>
          </div>

          <div className="flex justify-center gap-4 pt-4">
            <Button
              variant="primary"
              size="lg"
              icon={<Download className="w-5 h-5" />}
              onClick={handleExportConsolidatedExcel}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-10 py-4 text-base shadow-xl shadow-emerald-600/30"
            >
              Download Consolidated Excel Workbook (.xlsx)
            </Button>
          </div>
        </Card>
      )}

      {/* AUDIT STUDENT DETAIL MODAL */}
      {selectedStudentAudit && (
        <Modal
          isOpen={!!selectedStudentAudit}
          onClose={() => setSelectedStudentAudit(null)}
          title={`Calculation Audit — ${selectedStudentAudit.studentName} (${selectedStudentAudit.registerNumber})`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <span>Midsem 1 Converted:</span>
                <span className="font-bold text-slate-900">{selectedStudentAudit.m1Converted} / {weightsConfig.midsem1InternalWeight}</span>
              </div>
              <div className="flex justify-between">
                <span>Midsem 2 Converted:</span>
                <span className="font-bold text-slate-900">{selectedStudentAudit.m2Converted} / {weightsConfig.midsem2InternalWeight}</span>
              </div>
              <div className="flex justify-between">
                <span>Assignments Converted:</span>
                <span className="font-bold text-slate-900">{selectedStudentAudit.assignmentConverted} / {weightsConfig.assignmentInternalWeight}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-brand-800 text-sm">
                <span>Total Internal Score:</span>
                <span>{selectedStudentAudit.internal40Score} / 40</span>
              </div>
            </div>

            <div className="p-4 bg-sky-50 rounded-xl border border-sky-200 space-y-2">
              <div className="flex justify-between">
                <span>Semester Exam Raw Score:</span>
                <span className="font-bold text-sky-900">{selectedStudentAudit.semesterRaw} / 100</span>
              </div>
              <div className="flex justify-between font-bold text-sky-900 text-sm pt-1">
                <span>Semester Contribution (60 Weightage):</span>
                <span>{selectedStudentAudit.semester60Score} / 60</span>
              </div>
            </div>

            <div className="p-4 bg-slate-900 text-white rounded-xl flex justify-between items-center">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">FINAL STUDENT MARK</span>
                <div className="text-2xl font-black text-white">{selectedStudentAudit.final100Mark} / 100</div>
              </div>
              <Badge variant={selectedStudentAudit.status === 'PASS' ? 'success' : 'danger'}>
                Grade {selectedStudentAudit.grade} ({selectedStudentAudit.status})
              </Badge>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

