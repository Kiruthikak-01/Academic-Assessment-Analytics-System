export interface Student {
  id: string;
  name: string;
  registerNumber: string;
  department: string;
  programme: string;
  semester: string; // e.g. "V" or "5"
  section: string; // e.g. "A"
  academicYear: string; // e.g. "2025-2026"
  courseCode: string;
  courseName: string;
  facultyName: string;
}

export interface QuestionMark {
  questionNo: string; // "Q1", "Q2", etc.
  maxMarks: number;
  marksObtained: number;
}

export interface WrittenExamPartA {
  questions: QuestionMark[];
  totalMax: number; // default 20
  totalObtained: number;
}

export interface WrittenExamPartB {
  questions: QuestionMark[];
  totalMax: number; // default 40
  totalObtained: number;
}

export interface WrittenExam {
  partA: WrittenExamPartA;
  partB: WrittenExamPartB;
  totalMax: number; // default 60
  totalObtained: number;
}

export interface InternalAssessment {
  assignments: { id: string; name: string; maxMarks: number; marksObtained: number }[];
  tutorials: { id: string; name: string; maxMarks: number; marksObtained: number }[];
  otherActivities: { id: string; name: string; maxMarks: number; marksObtained: number }[];
  assignmentsTotalMax: number; // default 20
  assignmentsTotalObtained: number;
  tutorialsTotalMax: number; // default 10
  tutorialsTotalObtained: number;
  otherTotalMax: number; // default 10
  otherTotalObtained: number;
  totalMax: number; // default 40
  totalObtained: number;
}

export interface LessonCoverage {
  totalLessonsInSemester: number; // default 5
  lessonsCoveredCount: number; // 2 or 2.5
  coveredLessonNumbers: number[]; // e.g. [1, 2] or [1, 2, 3] with 3 partial
  isPartialLesson: boolean; // if 2.5
}

export interface MidsemMarks {
  id: 'midsem1' | 'midsem2';
  title: string;
  written: WrittenExam;
  internal: InternalAssessment;
  totalMax: number; // 100
  totalObtained: number; // 0 - 100
  coverage: LessonCoverage;
}

export interface SemesterExam {
  totalMax: number; // 100
  rawMarkObtained: number; // 0 - 100
  convertedMax: number; // 60
  convertedComponent: number; // 0 - 60
}

export interface DirectAssessment {
  id: string;
  student: Student;
  midsem1: MidsemMarks;
  midsem2: MidsemMarks;
  semesterExam: SemesterExam;
  midsemAggregate40: number; // aggregated out of 40
  semesterComponent60: number; // converted out of 60
  finalMark100: number; // out of 100
  percentage: number;
  grade: string; // S, A, B, C, D, E, F
  status: 'PASS' | 'FAIL';
  createdAt: string;
  updatedAt: string;
}

export interface IndirectFeedbackCriterion {
  id: string;
  name: string; // e.g. "Teaching Effectiveness", "Course Content"
  rating: number; // 1 to 5
}

export interface IndirectAssessment {
  id: string;
  student: Student;
  feedbackScore: number; // 1 to 5 average rating
  numberOfResponses: number;
  feedbackCategory: string; // e.g., "End-Semester Course Evaluation"
  criteria: IndirectFeedbackCriterion[];
  feedbackPercentage: number;
  indirectAssessmentMark100: number;
  grade: string;
  status: 'PASS' | 'FAIL';
  createdAt: string;
  updatedAt: string;
}

export type AssessmentCalculation = 
  | { method: 'DIRECT'; data: DirectAssessment }
  | { method: 'INDIRECT'; data: IndirectAssessment };

export interface HistoryRecord {
  id: string;
  studentName: string;
  registerNumber: string;
  courseCode: string;
  courseName: string;
  semester: string;
  method: 'Direct' | 'Indirect';
  finalMark: number;
  grade: string;
  status: 'PASS' | 'FAIL';
  date: string;
  rawRecord: AssessmentCalculation;
}
