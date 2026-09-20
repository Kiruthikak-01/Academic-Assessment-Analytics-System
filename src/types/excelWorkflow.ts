// Types for Excel-based Direct & Indirect Assessment Calculation System

export interface CourseSetupData {
  courseCode: string;
  courseName: string;
  department: string;
  programme: string;
  semester: string;
  section: string;
  academicYear: string;
  facultyName: string;
  numberOfStudents: number;
  numberOfUnits: number;
  units: {
    unitNumber: number;
    title: string;
  }[];
  cos: {
    id: string; // CO1, CO2, CO3, CO4, CO5
    code: string;
    description: string;
  }[];
}

export interface QuestionMeta {
  questionNumber: string; // e.g. "Q1", "Q2", "Part A Q1"
  maxMarks: number;
  unit: number; // 1 to 5
  co: string; // CO1..CO5
}

export interface AssignmentMeta {
  id: string; // e.g. "A1", "A2"
  name: string;
  rawMaxMarks: number;
  allocatedWeight: number; // contribution to Internal 40
  unit: number;
  co: string;
}

export interface ExcelColumnMapping {
  registerNumberCol: string;
  studentNameCol: string;
  questionCols: {
    excelColName: string;
    questionNumber: string;
    maxMarks: number;
    co: string;
  }[];
}

export interface StudentParsedRow {
  registerNumber: string;
  studentName: string;
  marks: Record<string, number>; // key: question or assignment name, value: obtained score
}

export interface ParsedMidsemFile {
  fileName: string;
  fileType: 'MIDSEM1' | 'MIDSEM2';
  coverageUnitMode: '2_UNITS' | '2.5_UNITS';
  writtenMaxMarks: number;
  internalMaxMarks: number;
  students: StudentParsedRow[];
  questions: QuestionMeta[];
}

export interface ParsedSemesterFile {
  fileName: string;
  totalMaxMarks: number;
  convertedWeight: number; // 60
  students: StudentParsedRow[];
  questions: QuestionMeta[];
}

export interface ParsedAssignmentsFile {
  fileName: string;
  assignments: AssignmentMeta[];
  students: StudentParsedRow[];
}

export interface IndirectFeedbackRow {
  registerNumber: string;
  studentName: string;
  ratings: Record<string, number>; // CO1..CO5 rating 1 (Weak) to 3 (Strong)
}

export interface ParsedFeedbackFile {
  fileName: string;
  students: IndirectFeedbackRow[];
}

export interface ValidationIssue {
  type: 'ERROR' | 'WARNING' | 'INFO';
  fileKey: string;
  message: string;
  registerNumber?: string;
}

export interface StudentMasterMatch {
  registerNumber: string;
  studentName: string;
  department?: string;
  section?: string;
  hasMidsem1: boolean;
  hasMidsem2: boolean;
  hasSemester: boolean;
  hasAssignments: boolean;
  hasFeedback: boolean;
}

export interface ValidationReport {
  totalStudentsMatched: number;
  allRegisterNumbers: string[];
  issues: ValidationIssue[];
  studentMatches: StudentMasterMatch[];
  isValid: boolean;
}

export type COPOMatrixConfig = Record<string, Record<string, number>>; // key: CO (CO1..CO5), value: { PO1: 3, PO2: 2, ..., PSO1: 3 }

export interface POAttainmentSummary {
  poId: string; // PO1..PO12, PSO1..PSO3
  poName: string;
  category: 'PO' | 'PSO';
  totalCorrelatedCOs: number;
  averageCorrelation: number; // out of 3
  attainmentLevel: number; // out of 3.0
  attainmentPercentage: number; // percentage of 3.0 level
  levelRating: 'HIGH' | 'MODERATE' | 'LOW' | 'UNATTAINED';
}

export interface CalculationWeightsConfig {
  midsem1InternalWeight: number; // default e.g. 12
  midsem2InternalWeight: number; // default e.g. 12
  assignmentInternalWeight: number; // default e.g. 16
  directWeightPercentage: number; // 80%
  indirectWeightPercentage: number; // 20%
  coCutoffPercentage: number; // 50%
  copoMatrix?: COPOMatrixConfig;
}

export interface StudentCalculatedResult {
  registerNumber: string;
  studentName: string;
  m1Raw: number;
  m1Converted: number;
  m2Raw: number;
  m2Converted: number;
  assignmentRaw: number;
  assignmentConverted: number;
  internal40Score: number; // out of 40
  semesterRaw: number;
  semester60Score: number; // out of 60
  final100Mark: number; // out of 100
  grade: string;
  status: 'PASS' | 'FAIL';
  coScores: Record<string, { obtained: number; max: number; percentage: number }>; // CO1..CO5
}

export interface COAttainmentSummary {
  coId: string;
  coDescription: string;
  // Midsem 1
  m1StudentsAboveCutoff: number;
  m1AttainmentPercentage: number;
  m1AttainmentLevel: number;
  // Midsem 2
  m2StudentsAboveCutoff: number;
  m2AttainmentPercentage: number;
  m2AttainmentLevel: number;
  // Assignments
  assignmentStudentsAboveCutoff: number;
  assignmentAttainmentPercentage: number;
  assignmentAttainmentLevel: number;
  // Semester Exam
  semesterStudentsAboveCutoff: number;
  semesterAttainmentPercentage: number;
  semesterAttainmentLevel: number;
  // Direct Aggregated
  directAttainmentPercentage: number;
  directAttainmentLevel: number;
  // Indirect Survey
  weakCount: number;
  mediumCount: number;
  strongCount: number;
  totalResponses: number;
  indirectWeightedAvg: number; // out of 3
  indirectAttainmentPercentage: number;
  indirectAttainmentLevel: number;
  // Final 80:20
  finalAttainmentPercentage: number;
  finalAttainmentLevel: number; // out of 3
}

export interface ConsolidatedCalculationOutput {
  courseSetup: CourseSetupData;
  weightsConfig: CalculationWeightsConfig;
  studentResults: StudentCalculatedResult[];
  coAttainments: COAttainmentSummary[];
  poAttainments: POAttainmentSummary[];
  calculatedAt: string;
}
