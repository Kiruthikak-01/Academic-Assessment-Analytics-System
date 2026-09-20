import { WrittenExamPartA, WrittenExamPartB, InternalAssessment, QuestionMark } from '../types/assessment';
import { AssessmentConfig, defaultConfig } from '../types/config';

/**
 * Calculates the total marks obtained in Written Part A (2-mark questions)
 */
export function calculatePartATotal(questions: QuestionMark[]): number {
  return questions.reduce((sum, q) => sum + (Number(q.marksObtained) || 0), 0);
}

/**
 * Calculates the total marks obtained in Written Part B (configurable questions)
 */
export function calculatePartBTotal(questions: QuestionMark[]): number {
  return questions.reduce((sum, q) => sum + (Number(q.marksObtained) || 0), 0);
}

/**
 * Calculates total written exam mark (Part A + Part B) out of 60
 */
export function calculateWrittenTotal(partAObtained: number, partBObtained: number): number {
  const total = (Number(partAObtained) || 0) + (Number(partBObtained) || 0);
  return Math.min(60, Math.max(0, Math.round(total * 100) / 100));
}

/**
 * Calculates total internal assessment marks (Assignments + Tutorials + Other) out of 40
 */
export function calculateInternalTotal(
  assignmentsObtained: number,
  tutorialsObtained: number,
  otherObtained: number
): number {
  const total = (Number(assignmentsObtained) || 0) + (Number(tutorialsObtained) || 0) + (Number(otherObtained) || 0);
  return Math.min(40, Math.max(0, Math.round(total * 100) / 100));
}

/**
 * Calculates total midsem mark (Written 60 + Internal 40) out of 100
 */
export function calculateMidsemTotal(writtenTotal: number, internalTotal: number): number {
  const total = (Number(writtenTotal) || 0) + (Number(internalTotal) || 0);
  return Math.min(100, Math.max(0, Math.round(total * 100) / 100));
}

/**
 * Aggregates Midsem 1 (100) and Midsem 2 (100) into 40 marks component
 * Default formula: Average of (Midsem 1 + Midsem 2) / 2 converted to 40 weightage -> (M1 + M2) * 0.20
 */
export function calculateMidsemAggregate(
  midsem1Total: number,
  midsem2Total: number,
  config: AssessmentConfig = defaultConfig
): number {
  const m1 = Math.min(100, Math.max(0, Number(midsem1Total) || 0));
  const m2 = Math.min(100, Math.max(0, Number(midsem2Total) || 0));
  
  // Average out of 100
  const avg = (m1 + m2) / 2;
  
  // Convert 100 scale to midsemAggregateWeight (default 40)
  const weight = config.finalDirectAssessment.midsemAggregateWeight || 40;
  const aggregate = (avg / 100) * weight;
  
  return Math.round(aggregate * 100) / 100;
}

/**
 * Converts Semester Examination mark (0-100 scale) to 60 marks component
 */
export function calculateSemesterComponent(
  rawSemesterMark: number,
  config: AssessmentConfig = defaultConfig
): number {
  const raw = Math.min(100, Math.max(0, Number(rawSemesterMark) || 0));
  const rawMax = config.semesterExam.rawMaxMarks || 100;
  const convertedMax = config.semesterExam.convertedMaxMarks || 60;
  
  const component = (raw / rawMax) * convertedMax;
  return Math.round(component * 100) / 100;
}

/**
 * Calculates the Final Direct Assessment Mark (0 - 100)
 * Aggregated Midsem (out of 40) + Converted Semester (out of 60)
 */
export function calculateFinalMark(
  midsemAggregate40: number,
  semesterComponent60: number
): number {
  const m40 = Math.min(40, Math.max(0, Number(midsemAggregate40) || 0));
  const s60 = Math.min(60, Math.max(0, Number(semesterComponent60) || 0));
  
  const finalScore = m40 + s60;
  return Math.round(finalScore * 100) / 100;
}

/**
 * Computes Grade based on final mark percentage (100 scale)
 * Standard academic grading scale:
 * >= 90: S (Outstanding)
 * >= 80: A (Excellent)
 * >= 70: B (Very Good)
 * >= 60: C (Good)
 * >= 50: D (Satisfactory)
 * >= 40: E (Pass)
 * < 40:  F (Fail)
 */
export function calculateGrade(finalMark: number): { grade: string; status: 'PASS' | 'FAIL' } {
  const score = Math.round(finalMark);
  if (score >= 90) return { grade: 'O', status: 'PASS' }; // S or O
  if (score >= 80) return { grade: 'A+', status: 'PASS' };
  if (score >= 70) return { grade: 'A', status: 'PASS' };
  if (score >= 60) return { grade: 'B+', status: 'PASS' };
  if (score >= 50) return { grade: 'B', status: 'PASS' };
  if (score >= 40) return { grade: 'C', status: 'PASS' };
  return { grade: 'F', status: 'FAIL' };
}

/**
 * Calculates Indirect Assessment Mark based on student feedback scores
 * Criteria ratings are 1-5 scale.
 */
export function calculateIndirectFeedback(ratings: number[]): {
  averageRating: number;
  percentage: number;
  indirectMark100: number;
  grade: string;
  status: 'PASS' | 'FAIL';
} {
  if (!ratings.length) {
    return { averageRating: 0, percentage: 0, indirectMark100: 0, grade: 'F', status: 'FAIL' };
  }
  
  const sum = ratings.reduce((acc, r) => acc + (Number(r) || 0), 0);
  const avg = sum / ratings.length;
  
  const percentage = (avg / 5) * 100;
  const indirectMark100 = Math.round(percentage * 10) / 10;
  const { grade, status } = calculateGrade(indirectMark100);
  
  return {
    averageRating: Math.round(avg * 100) / 100,
    percentage: Math.round(percentage * 10) / 10,
    indirectMark100,
    grade,
    status
  };
}

/**
 * Converts CO attainment percentage to the standard 3-point attainment scale
 * > 75%   -> 3
 * 60 - 75% -> 2
 * 50 - 60% -> 1
 * < 50%   -> 0
 */
export function calculateCOLevel(percentage: number): number {
  if (percentage >= 75) return 3;
  if (percentage >= 60) return 2;
  if (percentage >= 50) return 1;
  return 0;
}

import {
  CourseSetupData,
  CalculationWeightsConfig,
  ParsedMidsemFile,
  ParsedSemesterFile,
  ParsedAssignmentsFile,
  ParsedFeedbackFile,
  StudentCalculatedResult,
  COAttainmentSummary,
  ConsolidatedCalculationOutput,
  POAttainmentSummary,
  COPOMatrixConfig
} from '../types/excelWorkflow';

export const defaultPOList: { id: string; name: string; category: 'PO' | 'PSO' }[] = [
  { id: 'PO1', name: 'Engineering Knowledge', category: 'PO' },
  { id: 'PO2', name: 'Problem Analysis', category: 'PO' },
  { id: 'PO3', name: 'Design/Development of Solutions', category: 'PO' },
  { id: 'PO4', name: 'Conduct Investigations of Complex Problems', category: 'PO' },
  { id: 'PO5', name: 'Modern Tool Usage', category: 'PO' },
  { id: 'PO6', name: 'The Engineer and Society', category: 'PO' },
  { id: 'PO7', name: 'Environment and Sustainability', category: 'PO' },
  { id: 'PO8', name: 'Ethics', category: 'PO' },
  { id: 'PO9', name: 'Individual and Team Work', category: 'PO' },
  { id: 'PO10', name: 'Communication', category: 'PO' },
  { id: 'PO11', name: 'Project Management and Finance', category: 'PO' },
  { id: 'PO12', name: 'Life-long Learning', category: 'PO' },
  { id: 'PSO1', name: 'Domain Specific Technical Expertise', category: 'PSO' },
  { id: 'PSO2', name: 'Software System Design & Architecture', category: 'PSO' },
  { id: 'PSO3', name: 'Professional & Entrepreneurial Skills', category: 'PSO' },
];

export const defaultCOPOMatrix: COPOMatrixConfig = {
  CO1: { PO1: 3, PO2: 3, PO3: 2, PO4: 1, PO5: 2, PO6: 1, PO7: 1, PO8: 1, PO9: 2, PO10: 2, PO11: 1, PO12: 2, PSO1: 3, PSO2: 2, PSO3: 1 },
  CO2: { PO1: 3, PO2: 3, PO3: 3, PO4: 2, PO5: 2, PO6: 1, PO7: 1, PO8: 1, PO9: 2, PO10: 2, PO11: 1, PO12: 2, PSO1: 3, PSO2: 3, PSO3: 1 },
  CO3: { PO1: 3, PO2: 3, PO3: 3, PO4: 3, PO5: 3, PO6: 1, PO7: 1, PO8: 2, PO9: 2, PO10: 2, PO11: 2, PO12: 3, PSO1: 3, PSO2: 3, PSO3: 2 },
  CO4: { PO1: 3, PO2: 3, PO3: 3, PO4: 3, PO5: 3, PO6: 2, PO7: 1, PO8: 2, PO9: 3, PO10: 2, PO11: 2, PO12: 3, PSO1: 3, PSO2: 3, PSO3: 2 },
  CO5: { PO1: 3, PO2: 3, PO3: 3, PO4: 3, PO5: 3, PO6: 2, PO7: 2, PO8: 2, PO9: 3, PO10: 3, PO11: 3, PO12: 3, PSO1: 3, PSO2: 3, PSO3: 3 },
};

/**
 * Computes PO & PSO Attainment Summary based on CO Attainments and CO-PO Correlation Matrix
 */
export function calculatePOAttainments(
  coAttainments: COAttainmentSummary[],
  copoMatrix: COPOMatrixConfig = defaultCOPOMatrix
): POAttainmentSummary[] {
  return defaultPOList.map(po => {
    let weightedSum = 0;
    let sumWeights = 0;
    let totalCorrelatedCOs = 0;

    coAttainments.forEach(co => {
      const weight = copoMatrix[co.coId]?.[po.id] || 0;
      if (weight > 0) {
        weightedSum += co.finalAttainmentLevel * weight;
        sumWeights += weight;
        totalCorrelatedCOs++;
      }
    });

    const averageCorrelation = totalCorrelatedCOs > 0 ? Math.round((sumWeights / totalCorrelatedCOs) * 100) / 100 : 0;
    const attainmentLevel = sumWeights > 0 ? Math.round((weightedSum / sumWeights) * 100) / 100 : 0;
    const attainmentPercentage = Math.round((attainmentLevel / 3.0) * 100);

    let levelRating: 'HIGH' | 'MODERATE' | 'LOW' | 'UNATTAINED' = 'UNATTAINED';
    if (attainmentLevel >= 2.25) levelRating = 'HIGH';
    else if (attainmentLevel >= 1.80) levelRating = 'MODERATE';
    else if (attainmentLevel >= 1.50) levelRating = 'LOW';

    return {
      poId: po.id,
      poName: po.name,
      category: po.category,
      totalCorrelatedCOs,
      averageCorrelation,
      attainmentLevel,
      attainmentPercentage,
      levelRating
    };
  });
}

/**
 * Computes complete Student Marks + CO Attainments for the Excel Workflow
 */
export function runConsolidatedCalculation(
  courseSetup: CourseSetupData,
  weightsConfig: CalculationWeightsConfig,
  m1: ParsedMidsemFile | null,
  m2: ParsedMidsemFile | null,
  sem: ParsedSemesterFile | null,
  assign: ParsedAssignmentsFile | null,
  feedback: ParsedFeedbackFile | null,
  masterRegisterNumbers: string[]
): ConsolidatedCalculationOutput {
  const cosList = courseSetup.cos.map(c => c.id);

  // Map students to results
  const studentResults: StudentCalculatedResult[] = masterRegisterNumbers.map(regNo => {
    // Look up in each file
    const m1Student = m1?.students.find(s => s.registerNumber.toUpperCase() === regNo.toUpperCase());
    const m2Student = m2?.students.find(s => s.registerNumber.toUpperCase() === regNo.toUpperCase());
    const semStudent = sem?.students.find(s => s.registerNumber.toUpperCase() === regNo.toUpperCase());
    const assignStudent = assign?.students.find(s => s.registerNumber.toUpperCase() === regNo.toUpperCase());

    const name = m1Student?.studentName || m2Student?.studentName || semStudent?.studentName || assignStudent?.studentName || regNo;

    // Raw sums
    const m1Raw = m1Student ? Object.values(m1Student.marks).reduce((a, b) => a + b, 0) : 0;
    const m2Raw = m2Student ? Object.values(m2Student.marks).reduce((a, b) => a + b, 0) : 0;
    const semRaw = semStudent ? Object.values(semStudent.marks).reduce((a, b) => a + b, 0) : 0;
    const assignRaw = assignStudent ? Object.values(assignStudent.marks).reduce((a, b) => a + b, 0) : 0;

    // Converted components to Internal 40
    // Midsem 1 (Weight default 12)
    const m1Converted = (m1Raw / 100) * weightsConfig.midsem1InternalWeight;
    // Midsem 2 (Weight default 12)
    const m2Converted = (m2Raw / 100) * weightsConfig.midsem2InternalWeight;
    // Assignments (Weight default 16)
    const assignConverted = (assignRaw / 40) * weightsConfig.assignmentInternalWeight;

    // Total Internal score out of 40
    const internal40Score = Math.min(40, Math.round((m1Converted + m2Converted + assignConverted) * 100) / 100);

    // Semester exam score out of 60 (Raw / 100 * 60)
    const semester60Score = Math.min(60, Math.round((semRaw / 100) * 60 * 100) / 100);

    // Final mark out of 100
    const final100Mark = Math.min(100, Math.round((internal40Score + semester60Score) * 100) / 100);
    const { grade, status } = calculateGrade(final100Mark);

    // CO Scores mapping for this student
    const coScores: Record<string, { obtained: number; max: number; percentage: number }> = {};
    cosList.forEach(coId => {
      let obtained = 0;
      let max = 0;

      // Add M1 questions mapped to this CO
      m1?.questions.filter(q => q.co === coId).forEach(q => {
        max += q.maxMarks;
        obtained += m1Student?.marks[q.questionNumber] || 0;
      });

      // Add M2 questions mapped to this CO
      m2?.questions.filter(q => q.co === coId).forEach(q => {
        max += q.maxMarks;
        obtained += m2Student?.marks[q.questionNumber] || 0;
      });

      // Add Semester questions mapped to this CO
      sem?.questions.filter(q => q.co === coId).forEach(q => {
        max += q.maxMarks;
        obtained += semStudent?.marks[q.questionNumber] || 0;
      });

      const pct = max > 0 ? (obtained / max) * 100 : 0;
      coScores[coId] = {
        obtained: Math.round(obtained * 10) / 10,
        max,
        percentage: Math.round(pct * 10) / 10
      };
    });

    return {
      registerNumber: regNo,
      studentName: name,
      m1Raw: Math.round(m1Raw * 10) / 10,
      m1Converted: Math.round(m1Converted * 100) / 100,
      m2Raw: Math.round(m2Raw * 10) / 10,
      m2Converted: Math.round(m2Converted * 100) / 100,
      assignmentRaw: Math.round(assignRaw * 10) / 10,
      assignmentConverted: Math.round(assignConverted * 100) / 100,
      internal40Score,
      semesterRaw: Math.round(semRaw * 10) / 10,
      semester60Score,
      final100Mark,
      grade,
      status,
      coScores
    };
  });

  // Calculate CO Attainments
  const totalStudents = masterRegisterNumbers.length || 1;

  const coAttainments: COAttainmentSummary[] = courseSetup.cos.map(coItem => {
    const coId = coItem.id;

    // 1. Midsem 1 Attainment for this CO
    let m1Above = 0;
    studentResults.forEach(s => {
      const coScore = s.coScores[coId];
      if (coScore && coScore.percentage >= weightsConfig.coCutoffPercentage) {
        m1Above++;
      }
    });
    const m1AttainmentPercentage = Math.round((m1Above / totalStudents) * 100);
    const m1AttainmentLevel = calculateCOLevel(m1AttainmentPercentage);

    // 2. Midsem 2 Attainment for this CO
    let m2Above = 0;
    studentResults.forEach(s => {
      const coScore = s.coScores[coId];
      if (coScore && coScore.percentage >= weightsConfig.coCutoffPercentage) {
        m2Above++;
      }
    });
    const m2AttainmentPercentage = Math.round((m2Above / totalStudents) * 100);
    const m2AttainmentLevel = calculateCOLevel(m2AttainmentPercentage);

    // 3. Assignment Attainment for this CO
    let assignAbove = 0;
    studentResults.forEach(s => {
      if (s.assignmentRaw >= (10 * (weightsConfig.coCutoffPercentage / 100))) {
        assignAbove++;
      }
    });
    const assignmentAttainmentPercentage = Math.round((assignAbove / totalStudents) * 100);
    const assignmentAttainmentLevel = calculateCOLevel(assignmentAttainmentPercentage);

    // 4. Semester Attainment for this CO
    let semAbove = 0;
    studentResults.forEach(s => {
      if (s.semesterRaw >= (100 * (weightsConfig.coCutoffPercentage / 100))) {
        semAbove++;
      }
    });
    const semesterAttainmentPercentage = Math.round((semAbove / totalStudents) * 100);
    const semesterAttainmentLevel = calculateCOLevel(semesterAttainmentPercentage);

    // 5. Direct CO Attainment Aggregated % (Average of component %s)
    const directAttainmentPercentage = Math.round(
      (m1AttainmentPercentage + m2AttainmentPercentage + assignmentAttainmentPercentage + semesterAttainmentPercentage) / 4
    );
    const directAttainmentLevel = calculateCOLevel(directAttainmentPercentage);

    // 6. Indirect CO Attainment Survey Ratings (1=Weak, 2=Medium, 3=Strong)
    let weakCount = 0;
    let mediumCount = 0;
    let strongCount = 0;
    let totalFeedbackResponses = 0;
    let ratingSum = 0;

    if (feedback && feedback.students.length > 0) {
      totalFeedbackResponses = feedback.students.length;
      feedback.students.forEach(f => {
        const rating = f.ratings[coId] || 3;
        ratingSum += rating;
        if (rating === 1) weakCount++;
        else if (rating === 2) mediumCount++;
        else if (rating === 3) strongCount++;
      });
    } else {
      // Default mock feedback survey if none uploaded
      totalFeedbackResponses = totalStudents;
      weakCount = Math.round(totalStudents * 0.1);
      mediumCount = Math.round(totalStudents * 0.3);
      strongCount = totalStudents - weakCount - mediumCount;
      ratingSum = (weakCount * 1) + (mediumCount * 2) + (strongCount * 3);
    }

    const indirectWeightedAvg = Math.round((ratingSum / (totalFeedbackResponses || 1)) * 100) / 100;
    const indirectAttainmentPercentage = Math.round((indirectWeightedAvg / 3) * 100);
    const indirectAttainmentLevel = calculateCOLevel(indirectAttainmentPercentage);

    // 7. Final CO Attainment % (80% Direct + 20% Indirect)
    const directWeightRatio = weightsConfig.directWeightPercentage / 100; // 0.80
    const indirectWeightRatio = weightsConfig.indirectWeightPercentage / 100; // 0.20

    const finalAttainmentPercentage = Math.round(
      (directAttainmentPercentage * directWeightRatio) + (indirectAttainmentPercentage * indirectWeightRatio)
    );
    // Final CO level on 0-3 scale: (Final % / 100) * 3
    const finalAttainmentLevel = Math.round(((finalAttainmentPercentage / 100) * 3) * 100) / 100;

    return {
      coId,
      coDescription: coItem.description,
      m1StudentsAboveCutoff: m1Above,
      m1AttainmentPercentage,
      m1AttainmentLevel,
      m2StudentsAboveCutoff: m2Above,
      m2AttainmentPercentage,
      m2AttainmentLevel,
      assignmentStudentsAboveCutoff: assignAbove,
      assignmentAttainmentPercentage,
      assignmentAttainmentLevel,
      semesterStudentsAboveCutoff: semAbove,
      semesterAttainmentPercentage,
      semesterAttainmentLevel,
      directAttainmentPercentage,
      directAttainmentLevel,
      weakCount,
      mediumCount,
      strongCount,
      totalResponses: totalFeedbackResponses,
      indirectWeightedAvg,
      indirectAttainmentPercentage,
      indirectAttainmentLevel,
      finalAttainmentPercentage,
      finalAttainmentLevel
    };
  });

  // Calculate PO & PSO Attainments
  const matrixToUse = weightsConfig.copoMatrix || defaultCOPOMatrix;
  const poAttainments = calculatePOAttainments(coAttainments, matrixToUse);

  return {
    courseSetup,
    weightsConfig: { ...weightsConfig, copoMatrix: matrixToUse },
    studentResults,
    coAttainments,
    poAttainments,
    calculatedAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()
  };
}

