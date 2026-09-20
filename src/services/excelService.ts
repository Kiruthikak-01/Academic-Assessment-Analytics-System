import * as XLSX from 'xlsx';
import {
  StudentParsedRow,
  QuestionMeta,
  ParsedMidsemFile,
  ParsedSemesterFile,
  ParsedAssignmentsFile,
  IndirectFeedbackRow,
  ParsedFeedbackFile,
  ValidationReport,
  ValidationIssue,
  StudentMasterMatch,
  ConsolidatedCalculationOutput,
  AssignmentMeta
} from '../types/excelWorkflow';

// Helper to normalize strings for comparison (lowercasing, trim, removing spaces/dashes)
const normalizeKey = (str: string): string => {
  return str.toString().trim().toLowerCase().replace(/[\s_\-\.]/g, '');
};

// Common register number column names
const REG_NO_ALIASES = [
  'registernumber', 'registerNo', 'regno', 'rollno', 'rollnumber',
  'studentid', 'studentno', 'regn', 'register', 'htno', 'hallticketno'
];

// Common student name column names
const NAME_ALIASES = [
  'studentname', 'name', 'fullname', 'nameofthestudent', 'candidate'
];

/**
 * Parses any uploaded Excel file into raw JSON rows using SheetJS
 */
export const readExcelSheetJSON = async (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
        resolve(json);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Detect Register Number & Student Name columns automatically from header keys
 */
export const autoDetectHeaderColumns = (sampleRow: Record<string, any>) => {
  const keys = Object.keys(sampleRow);
  let regNoKey = '';
  let nameKey = '';

  for (const k of keys) {
    const norm = normalizeKey(k);
    if (!regNoKey && REG_NO_ALIASES.some(alias => norm.includes(alias))) {
      regNoKey = k;
    }
    if (!nameKey && NAME_ALIASES.some(alias => norm === alias || norm.includes('studentname'))) {
      nameKey = k;
    }
  }

  // Fallback heuristics if not found by strict alias
  if (!regNoKey) {
    regNoKey = keys.find(k => normalizeKey(k).includes('reg') || normalizeKey(k).includes('roll')) || keys[0] || '';
  }
  if (!nameKey) {
    nameKey = keys.find(k => normalizeKey(k).includes('name')) || keys[1] || '';
  }

  return { regNoKey, nameKey };
};

/**
 * Parse Midsem Excel File (M1 or M2)
 */
export const parseMidsemExcel = (
  jsonRows: any[],
  fileName: string,
  fileType: 'MIDSEM1' | 'MIDSEM2',
  coverageUnitMode: '2_UNITS' | '2.5_UNITS' = '2_UNITS'
): ParsedMidsemFile => {
  if (jsonRows.length === 0) {
    throw new Error(`File ${fileName} is empty.`);
  }

  const sample = jsonRows[0];
  const { regNoKey, nameKey } = autoDetectHeaderColumns(sample);
  const allKeys = Object.keys(sample);

  // Question columns are all numeric/mark columns excluding regNo and name
  const questionKeys = allKeys.filter(k => k !== regNoKey && k !== nameKey);

  const questions: QuestionMeta[] = questionKeys.map((qKey, index) => {
    // Basic heuristic for Part A (2 marks) vs Part B (higher)
    const isPartA = qKey.toLowerCase().includes('parta') || qKey.toLowerCase().includes('2m') || index < 10;
    const maxMarks = isPartA ? 2 : 10;

    // Unit assignment heuristic
    const unit = coverageUnitMode === '2_UNITS' 
      ? (index < Math.ceil(questionKeys.length / 2) ? 1 : 2)
      : (index < Math.ceil(questionKeys.length * 0.4) ? 1 : index < Math.ceil(questionKeys.length * 0.8) ? 2 : 3);

    const coNum = (unit % 5) || 5;

    return {
      questionNumber: qKey,
      maxMarks,
      unit,
      co: `CO${coNum}`
    };
  });

  const students: StudentParsedRow[] = jsonRows.map(row => {
    const regNo = String(row[regNoKey] || '').trim();
    const name = String(row[nameKey] || '').trim();
    const marks: Record<string, number> = {};

    questionKeys.forEach(qKey => {
      const val = parseFloat(row[qKey]);
      marks[qKey] = isNaN(val) ? 0 : val;
    });

    return {
      registerNumber: regNo,
      studentName: name,
      marks
    };
  }).filter(s => s.registerNumber !== '');

  return {
    fileName,
    fileType,
    coverageUnitMode,
    writtenMaxMarks: 60,
    internalMaxMarks: 40,
    students,
    questions
  };
};

/**
 * Parse Semester Exam Excel File
 */
export const parseSemesterExcel = (
  jsonRows: any[],
  fileName: string
): ParsedSemesterFile => {
  if (jsonRows.length === 0) {
    throw new Error(`Semester Exam File ${fileName} is empty.`);
  }

  const sample = jsonRows[0];
  const { regNoKey, nameKey } = autoDetectHeaderColumns(sample);
  const allKeys = Object.keys(sample);
  const questionKeys = allKeys.filter(k => k !== regNoKey && k !== nameKey);

  const questions: QuestionMeta[] = questionKeys.map((qKey, index) => {
    const unit = (index % 5) + 1;
    return {
      questionNumber: qKey,
      maxMarks: 20,
      unit,
      co: `CO${unit}`
    };
  });

  const students: StudentParsedRow[] = jsonRows.map(row => {
    const regNo = String(row[regNoKey] || '').trim();
    const name = String(row[nameKey] || '').trim();
    const marks: Record<string, number> = {};

    questionKeys.forEach(qKey => {
      const val = parseFloat(row[qKey]);
      marks[qKey] = isNaN(val) ? 0 : val;
    });

    return {
      registerNumber: regNo,
      studentName: name,
      marks
    };
  }).filter(s => s.registerNumber !== '');

  return {
    fileName,
    totalMaxMarks: 100,
    convertedWeight: 60,
    students,
    questions
  };
};

/**
 * Parse Assignments Excel File
 */
export const parseAssignmentsExcel = (
  jsonRows: any[],
  fileName: string
): ParsedAssignmentsFile => {
  if (jsonRows.length === 0) {
    throw new Error(`Assignments File ${fileName} is empty.`);
  }

  const sample = jsonRows[0];
  const { regNoKey, nameKey } = autoDetectHeaderColumns(sample);
  const allKeys = Object.keys(sample);
  const assignKeys = allKeys.filter(k => k !== regNoKey && k !== nameKey);

  const assignments: AssignmentMeta[] = assignKeys.map((aKey, idx) => {
    const unit = (idx % 5) + 1;
    return {
      id: aKey,
      name: aKey,
      rawMaxMarks: 10,
      allocatedWeight: 4, // contribution to 16
      unit,
      co: `CO${unit}`
    };
  });

  const students: StudentParsedRow[] = jsonRows.map(row => {
    const regNo = String(row[regNoKey] || '').trim();
    const name = String(row[nameKey] || '').trim();
    const marks: Record<string, number> = {};

    assignKeys.forEach(aKey => {
      const val = parseFloat(row[aKey]);
      marks[aKey] = isNaN(val) ? 0 : val;
    });

    return {
      registerNumber: regNo,
      studentName: name,
      marks
    };
  }).filter(s => s.registerNumber !== '');

  return {
    fileName,
    assignments,
    students
  };
};

/**
 * Parse Indirect Exit Survey Feedback Excel File
 */
export const parseFeedbackExcel = (
  jsonRows: any[],
  fileName: string
): ParsedFeedbackFile => {
  if (jsonRows.length === 0) {
    throw new Error(`Feedback File ${fileName} is empty.`);
  }

  const sample = jsonRows[0];
  const { regNoKey, nameKey } = autoDetectHeaderColumns(sample);

  const students: IndirectFeedbackRow[] = jsonRows.map(row => {
    const regNo = String(row[regNoKey] || '').trim();
    const name = String(row[nameKey] || '').trim();

    const ratings: Record<string, number> = {
      CO1: parseFloat(row['CO1'] || row['Teaching'] || '3') || 3,
      CO2: parseFloat(row['CO2'] || row['Content'] || '3') || 3,
      CO3: parseFloat(row['CO3'] || row['Clarity'] || '3') || 3,
      CO4: parseFloat(row['CO4'] || row['Engagement'] || '3') || 3,
      CO5: parseFloat(row['CO5'] || row['Assessment'] || '3') || 3,
    };

    return {
      registerNumber: regNo,
      studentName: name,
      ratings
    };
  }).filter(s => s.registerNumber !== '');

  return {
    fileName,
    students
  };
};

/**
 * Cross-Validate Uploaded Files and Build Master Student Matching Report
 */
export const validateAndMatchStudents = (
  m1?: ParsedMidsemFile | null,
  m2?: ParsedMidsemFile | null,
  sem?: ParsedSemesterFile | null,
  assign?: ParsedAssignmentsFile | null,
  feedback?: ParsedFeedbackFile | null
): ValidationReport => {
  const issues: ValidationIssue[] = [];
  const studentMap = new Map<string, StudentMasterMatch>();

  const processStudentList = (
    students: { registerNumber: string; studentName: string }[],
    fileKey: string,
    flag: keyof StudentMasterMatch
  ) => {
    students.forEach(s => {
      if (!s.registerNumber) return;
      const normalizedReg = s.registerNumber.toUpperCase();

      if (!studentMap.has(normalizedReg)) {
        studentMap.set(normalizedReg, {
          registerNumber: s.registerNumber,
          studentName: s.studentName || 'Unknown Student',
          hasMidsem1: false,
          hasMidsem2: false,
          hasSemester: false,
          hasAssignments: false,
          hasFeedback: false
        });
      }

      const match = studentMap.get(normalizedReg)!;
      (match[flag] as boolean) = true;

      // Update name if master was generic
      if (s.studentName && match.studentName === 'Unknown Student') {
        match.studentName = s.studentName;
      }
    });
  };

  if (m1) processStudentList(m1.students, 'MIDSEM1', 'hasMidsem1');
  if (m2) processStudentList(m2.students, 'MIDSEM2', 'hasMidsem2');
  if (sem) processStudentList(sem.students, 'SEMESTER', 'hasSemester');
  if (assign) processStudentList(assign.students, 'ASSIGNMENTS', 'hasAssignments');
  if (feedback) processStudentList(feedback.students, 'FEEDBACK', 'hasFeedback');

  const studentMatches = Array.from(studentMap.values());
  const allRegisterNumbers = studentMatches.map(s => s.registerNumber);

  // Checks for missing records across files
  studentMatches.forEach(s => {
    if (m1 && !s.hasMidsem1) {
      issues.push({
        type: 'WARNING',
        fileKey: 'MIDSEM1',
        message: `Student missing from Midsem 1 file`,
        registerNumber: s.registerNumber
      });
    }
    if (m2 && !s.hasMidsem2) {
      issues.push({
        type: 'WARNING',
        fileKey: 'MIDSEM2',
        message: `Student missing from Midsem 2 file`,
        registerNumber: s.registerNumber
      });
    }
    if (sem && !s.hasSemester) {
      issues.push({
        type: 'WARNING',
        fileKey: 'SEMESTER',
        message: `Student missing from Semester Exam file`,
        registerNumber: s.registerNumber
      });
    }
    if (assign && !s.hasAssignments) {
      issues.push({
        type: 'WARNING',
        fileKey: 'ASSIGNMENTS',
        message: `Student missing from Assignments file`,
        registerNumber: s.registerNumber
      });
    }
  });

  if (studentMatches.length === 0) {
    issues.push({
      type: 'ERROR',
      fileKey: 'GLOBAL',
      message: 'No student records found in uploaded files.'
    });
  }

  return {
    totalStudentsMatched: studentMatches.length,
    allRegisterNumbers,
    issues,
    studentMatches,
    isValid: issues.filter(i => i.type === 'ERROR').length === 0
  };
};

/**
 * Generate ONE Consolidated Excel (.xlsx) Workbook containing 9 Organized Sheets
 */
export const generateConsolidatedExcelWorkbook = (output: ConsolidatedCalculationOutput): void => {
  const wb = XLSX.utils.book_new();

  // SHEET 1: Final Student Results
  const studentResultsData = output.studentResults.map(s => ({
    'Register Number': s.registerNumber,
    'Student Name': s.studentName,
    'M1 Raw (100)': s.m1Raw,
    'M1 Converted (12)': s.m1Converted,
    'M2 Raw (100)': s.m2Raw,
    'M2 Converted (12)': s.m2Converted,
    'Assignment Raw (10)': s.assignmentRaw,
    'Assignment Converted (16)': s.assignmentConverted,
    'Internal Score (40)': s.internal40Score,
    'Semester Raw (100)': s.semesterRaw,
    'Semester Score (60)': s.semester60Score,
    'Final Mark (100)': s.final100Mark,
    'Grade': s.grade,
    'Status': s.status
  }));
  const wsStudent = XLSX.utils.json_to_sheet(studentResultsData);
  XLSX.utils.book_append_sheet(wb, wsStudent, 'Final Student Results');

  // SHEET 2: M1 CO Analysis
  const m1COData = output.coAttainments.map(c => ({
    'Course Outcome': c.coId,
    'Students Above Cutoff (>=50%)': c.m1StudentsAboveCutoff,
    'Total Students': c.totalResponses,
    'Attainment %': `${c.m1AttainmentPercentage}%`,
    'CO Attainment Level': c.m1AttainmentLevel
  }));
  const wsM1 = XLSX.utils.json_to_sheet(m1COData);
  XLSX.utils.book_append_sheet(wb, wsM1, 'M1 CO Analysis');

  // SHEET 3: M2 CO Analysis
  const m2COData = output.coAttainments.map(c => ({
    'Course Outcome': c.coId,
    'Students Above Cutoff (>=50%)': c.m2StudentsAboveCutoff,
    'Total Students': c.totalResponses,
    'Attainment %': `${c.m2AttainmentPercentage}%`,
    'CO Attainment Level': c.m2AttainmentLevel
  }));
  const wsM2 = XLSX.utils.json_to_sheet(m2COData);
  XLSX.utils.book_append_sheet(wb, wsM2, 'M2 CO Analysis');

  // SHEET 4: Assignment CO Analysis
  const assignCOData = output.coAttainments.map(c => ({
    'Course Outcome': c.coId,
    'Students Above Cutoff (>=50%)': c.assignmentStudentsAboveCutoff,
    'Total Students': c.totalResponses,
    'Attainment %': `${c.assignmentAttainmentPercentage}%`,
    'CO Attainment Level': c.assignmentAttainmentLevel
  }));
  const wsAssign = XLSX.utils.json_to_sheet(assignCOData);
  XLSX.utils.book_append_sheet(wb, wsAssign, 'Assignment CO Analysis');

  // SHEET 5: Semester CO Analysis
  const semCOData = output.coAttainments.map(c => ({
    'Course Outcome': c.coId,
    'Students Above Cutoff (>=50%)': c.semesterStudentsAboveCutoff,
    'Total Students': c.totalResponses,
    'Attainment %': `${c.semesterAttainmentPercentage}%`,
    'CO Attainment Level': c.semesterAttainmentLevel
  }));
  const wsSem = XLSX.utils.json_to_sheet(semCOData);
  XLSX.utils.book_append_sheet(wb, wsSem, 'Semester CO Analysis');

  // SHEET 6: Direct CO Attainment
  const directCOData = output.coAttainments.map(c => ({
    'Course Outcome': c.coId,
    'Midsem 1 %': `${c.m1AttainmentPercentage}%`,
    'Midsem 2 %': `${c.m2AttainmentPercentage}%`,
    'Assignments %': `${c.assignmentAttainmentPercentage}%`,
    'Semester Exam %': `${c.semesterAttainmentPercentage}%`,
    'Direct CO Attainment %': `${c.directAttainmentPercentage}%`,
    'Direct CO Level (0-3)': c.directAttainmentLevel
  }));
  const wsDirect = XLSX.utils.json_to_sheet(directCOData);
  XLSX.utils.book_append_sheet(wb, wsDirect, 'Direct CO');

  // SHEET 7: Indirect CO Attainment
  const indirectCOData = output.coAttainments.map(c => ({
    'Course Outcome': c.coId,
    'Weak (1)': c.weakCount,
    'Medium (2)': c.mediumCount,
    'Strong (3)': c.strongCount,
    'Total Survey Responses': c.totalResponses,
    'Weighted Avg Rating (out of 3)': c.indirectWeightedAvg,
    'Indirect CO Attainment %': `${c.indirectAttainmentPercentage}%`,
    'Indirect CO Level (0-3)': c.indirectAttainmentLevel
  }));
  const wsIndirect = XLSX.utils.json_to_sheet(indirectCOData);
  XLSX.utils.book_append_sheet(wb, wsIndirect, 'Indirect CO');

  // SHEET 8: Final CO Attainment (80% Direct + 20% Indirect)
  const finalCOData = output.coAttainments.map(c => ({
    'Course Outcome': c.coId,
    'Direct CO %': `${c.directAttainmentPercentage}%`,
    'Direct Weight': '80%',
    'Indirect CO %': `${c.indirectAttainmentPercentage}%`,
    'Indirect Weight': '20%',
    'Final CO Attainment %': `${c.finalAttainmentPercentage}%`,
    'Final CO Attainment Level (0-3)': c.finalAttainmentLevel
  }));
  const wsFinal = XLSX.utils.json_to_sheet(finalCOData);
  XLSX.utils.book_append_sheet(wb, wsFinal, 'Final CO');

  // SHEET 9: CO-PO / PSO Correlation Matrix
  const copoMatrix = output.weightsConfig.copoMatrix || {};
  const copoData = output.coAttainments.map(c => {
    const row: Record<string, any> = {
      'Course Outcome': c.coId,
      'Final CO Level (0-3)': c.finalAttainmentLevel
    };
    const coMatrix = copoMatrix[c.coId] || {};
    ['PO1','PO2','PO3','PO4','PO5','PO6','PO7','PO8','PO9','PO10','PO11','PO12','PSO1','PSO2','PSO3'].forEach(p => {
      row[p] = coMatrix[p] ?? 0;
    });
    return row;
  });
  const wsCopo = XLSX.utils.json_to_sheet(copoData);
  XLSX.utils.book_append_sheet(wb, wsCopo, 'CO-PO Matrix');

  // SHEET 10: Final PO & PSO Attainment Summary
  if (output.poAttainments && output.poAttainments.length > 0) {
    const poAttainmentData = output.poAttainments.map(p => ({
      'Outcome ID': p.poId,
      'Outcome Description': p.poName,
      'Category': p.category,
      'Correlated COs Count': p.totalCorrelatedCOs,
      'Average Correlation Weight': p.averageCorrelation,
      'Attainment Level (0-3.0)': p.attainmentLevel,
      'Attainment %': `${p.attainmentPercentage}%`,
      'Rating': p.levelRating
    }));
    const wsPO = XLSX.utils.json_to_sheet(poAttainmentData);
    XLSX.utils.book_append_sheet(wb, wsPO, 'PO-PSO Attainment Summary');
  }

  // Generate binary output and download file
  const fileName = `MarkFlow_${output.courseSetup.courseCode}_Consolidated_Assessment_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
};

/**
 * Generate Realistic Sample Excel Files for quick teacher testing
 */
export const downloadSampleExcelFile = (type: 'MIDSEM1' | 'MIDSEM2' | 'SEMESTER' | 'ASSIGNMENTS' | 'FEEDBACK'): void => {
  const sampleStudents = [
    { reg: '23CS001', name: 'Aarav Sharma' },
    { reg: '23CS002', name: 'Ananya Verma' },
    { reg: '23CS003', name: 'Bhavya Patel' },
    { reg: '23CS004', name: 'Chirag Rao' },
    { reg: '23CS005', name: 'Divya Iyer' },
    { reg: '23CS006', name: 'Eshaan Nair' },
    { reg: '23CS007', name: 'Farhan Khan' },
    { reg: '23CS008', name: 'Gautam Deshmukh' },
    { reg: '23CS009', name: 'Harini Reddy' },
    { reg: '23CS010', name: 'Ishita Gupta' },
  ];

  let data: any[] = [];
  let filename = '';

  if (type === 'MIDSEM1') {
    filename = 'Sample_Midsem_1_Marks.xlsx';
    data = sampleStudents.map((s, idx) => ({
      'Register Number': s.reg,
      'Student Name': s.name,
      'Part A Q1 (2M)': (idx % 2 === 0 ? 2 : 1.5),
      'Part A Q2 (2M)': (idx % 3 === 0 ? 2 : 1),
      'Part A Q3 (2M)': 2,
      'Part A Q4 (2M)': 1.5,
      'Part A Q5 (2M)': 2,
      'Part B Q6 (10M)': 8 + (idx % 3),
      'Part B Q7 (10M)': 7 + (idx % 4),
      'Part B Q8 (10M)': 9 - (idx % 2),
      'Assignment 1 (10M)': 8 + (idx % 2),
      'Tutorial 1 (10M)': 9
    }));
  } else if (type === 'MIDSEM2') {
    filename = 'Sample_Midsem_2_Marks.xlsx';
    data = sampleStudents.map((s, idx) => ({
      'Register Number': s.reg,
      'Student Name': s.name,
      'Part A Q1 (2M)': 2,
      'Part A Q2 (2M)': 1.5,
      'Part A Q3 (2M)': (idx % 2 === 0 ? 2 : 1),
      'Part A Q4 (2M)': 2,
      'Part A Q5 (2M)': 1.5,
      'Part B Q6 (10M)': 9 - (idx % 3),
      'Part B Q7 (10M)': 8 + (idx % 2),
      'Part B Q8 (10M)': 8 + (idx % 3),
      'Assignment 2 (10M)': 9,
      'Tutorial 2 (10M)': 8.5
    }));
  } else if (type === 'SEMESTER') {
    filename = 'Sample_Semester_Exam_Marks.xlsx';
    data = sampleStudents.map((s, idx) => ({
      'Register Number': s.reg,
      'Student Name': s.name,
      'Q1 (CO1)': 16 + (idx % 4),
      'Q2 (CO2)': 15 + (idx % 5),
      'Q3 (CO3)': 17 - (idx % 3),
      'Q4 (CO4)': 14 + (idx % 6),
      'Q5 (CO5)': 18 - (idx % 2)
    }));
  } else if (type === 'ASSIGNMENTS') {
    filename = 'Sample_Assignments_Marks.xlsx';
    data = sampleStudents.map((s, idx) => ({
      'Register Number': s.reg,
      'Student Name': s.name,
      'Assignment 1 (CO1)': 9,
      'Assignment 2 (CO2)': 8.5 + (idx % 2 ? 1 : 0),
      'Assignment 3 (CO3)': 8 + (idx % 3),
      'Assignment 4 (CO4)': 9.5
    }));
  } else if (type === 'FEEDBACK') {
    filename = 'Sample_Course_Exit_Survey_Feedback.xlsx';
    data = sampleStudents.map((s, idx) => ({
      'Register Number': s.reg,
      'Student Name': s.name,
      'CO1': (idx % 5 === 0 ? 2 : 3),
      'CO2': (idx % 4 === 0 ? 2 : 3),
      'CO3': 3,
      'CO4': (idx % 3 === 0 ? 1 : 3),
      'CO5': 3
    }));
  }

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Marks');
  XLSX.writeFile(wb, filename);
};

/**
 * Parses a Single Master Excel Workbook containing multiple sheets
 * (Sheet 1: Midsem 1, Sheet 2: Midsem 2, Sheet 3: Semester Exam, Sheet 4: Assignments, Sheet 5: Feedback)
 */
export const readSingleMasterWorkbook = async (file: File): Promise<{
  m1: ParsedMidsemFile | null;
  m2: ParsedMidsemFile | null;
  sem: ParsedSemesterFile | null;
  assign: ParsedAssignmentsFile | null;
  feedback: ParsedFeedbackFile | null;
}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        let m1: ParsedMidsemFile | null = null;
        let m2: ParsedMidsemFile | null = null;
        let sem: ParsedSemesterFile | null = null;
        let assign: ParsedAssignmentsFile | null = null;
        let feedback: ParsedFeedbackFile | null = null;

        workbook.SheetNames.forEach((sheetName, index) => {
          const worksheet = workbook.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
          if (!json || json.length === 0) return;

          const normName = normalizeKey(sheetName);

          if (normName.includes('midsem1') || normName.includes('m1') || index === 0) {
            m1 = parseMidsemExcel(json, `${file.name} [Sheet: ${sheetName}]`, 'MIDSEM1');
          } else if (normName.includes('midsem2') || normName.includes('m2') || index === 1) {
            m2 = parseMidsemExcel(json, `${file.name} [Sheet: ${sheetName}]`, 'MIDSEM2');
          } else if (normName.includes('semester') || normName.includes('sem') || normName.includes('exam') || index === 2) {
            sem = parseSemesterExcel(json, `${file.name} [Sheet: ${sheetName}]`);
          } else if (normName.includes('assignment') || normName.includes('assign') || index === 3) {
            assign = parseAssignmentsExcel(json, `${file.name} [Sheet: ${sheetName}]`);
          } else if (normName.includes('feedback') || normName.includes('survey') || normName.includes('exit') || index === 4) {
            feedback = parseFeedbackExcel(json, `${file.name} [Sheet: ${sheetName}]`);
          }
        });

        resolve({ m1, m2, sem, assign, feedback });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Downloads ONE Single Master Sample Excel Workbook containing 5 structured sheets
 */
export const downloadSingleMasterSampleFile = (): void => {
  const sampleStudents = [
    { reg: '23CS001', name: 'Aarav Sharma' },
    { reg: '23CS002', name: 'Ananya Verma' },
    { reg: '23CS003', name: 'Bhavya Patel' },
    { reg: '23CS004', name: 'Chirag Rao' },
    { reg: '23CS005', name: 'Divya Iyer' },
    { reg: '23CS006', name: 'Eshaan Nair' },
    { reg: '23CS007', name: 'Farhan Khan' },
    { reg: '23CS008', name: 'Gautam Deshmukh' },
    { reg: '23CS009', name: 'Harini Reddy' },
    { reg: '23CS010', name: 'Ishita Gupta' },
  ];

  const wb = XLSX.utils.book_new();

  // Sheet 1: Midsem 1
  const m1Data = sampleStudents.map((s, idx) => ({
    'Register Number': s.reg,
    'Student Name': s.name,
    'Part A Q1 (2M)': (idx % 2 === 0 ? 2 : 1.5),
    'Part A Q2 (2M)': (idx % 3 === 0 ? 2 : 1),
    'Part A Q3 (2M)': 2,
    'Part A Q4 (2M)': 1.5,
    'Part A Q5 (2M)': 2,
    'Part B Q6 (10M)': 8 + (idx % 3),
    'Part B Q7 (10M)': 7 + (idx % 4),
    'Part B Q8 (10M)': 9 - (idx % 2),
    'Assignment 1 (10M)': 8 + (idx % 2),
    'Tutorial 1 (10M)': 9
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(m1Data), 'Midsem 1');

  // Sheet 2: Midsem 2
  const m2Data = sampleStudents.map((s, idx) => ({
    'Register Number': s.reg,
    'Student Name': s.name,
    'Part A Q1 (2M)': 2,
    'Part A Q2 (2M)': 1.5,
    'Part A Q3 (2M)': (idx % 2 === 0 ? 2 : 1),
    'Part A Q4 (2M)': 2,
    'Part A Q5 (2M)': 1.5,
    'Part B Q6 (10M)': 9 - (idx % 3),
    'Part B Q7 (10M)': 8 + (idx % 2),
    'Part B Q8 (10M)': 8 + (idx % 3),
    'Assignment 2 (10M)': 9,
    'Tutorial 2 (10M)': 8.5
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(m2Data), 'Midsem 2');

  // Sheet 3: Semester Exam
  const semData = sampleStudents.map((s, idx) => ({
    'Register Number': s.reg,
    'Student Name': s.name,
    'Q1 (CO1)': 16 + (idx % 4),
    'Q2 (CO2)': 15 + (idx % 5),
    'Q3 (CO3)': 17 - (idx % 3),
    'Q4 (CO4)': 14 + (idx % 6),
    'Q5 (CO5)': 18 - (idx % 2)
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(semData), 'Semester Exam');

  // Sheet 4: Assignments
  const assignData = sampleStudents.map((s, idx) => ({
    'Register Number': s.reg,
    'Student Name': s.name,
    'Assignment 1 (CO1)': 9,
    'Assignment 2 (CO2)': 8.5 + (idx % 2 ? 1 : 0),
    'Assignment 3 (CO3)': 8 + (idx % 3),
    'Assignment 4 (CO4)': 9.5
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(assignData), 'Assignments');

  // Sheet 5: Course Exit Feedback
  const feedbackData = sampleStudents.map((s, idx) => ({
    'Register Number': s.reg,
    'Student Name': s.name,
    'CO1': (idx % 5 === 0 ? 2 : 3),
    'CO2': (idx % 4 === 0 ? 2 : 3),
    'CO3': 3,
    'CO4': (idx % 3 === 0 ? 1 : 3),
    'CO5': 3
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(feedbackData), 'Course Feedback');

  XLSX.writeFile(wb, 'MarkFlow_Single_Master_Assessment_Sheet.xlsx');
};

