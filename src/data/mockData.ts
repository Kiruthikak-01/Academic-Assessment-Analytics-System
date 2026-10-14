import { Student, DirectAssessment, IndirectAssessment, HistoryRecord } from '../types/assessment';

export const mockStudents: Student[] = [
  {
    id: 'std-1',
    name: 'Arun Kumar',
    registerNumber: '71762108001',
    department: 'Artificial Intelligence & Data Science',
    programme: 'B.Tech.',
    semester: 'V',
    section: 'A',
    academicYear: '2025-2026',
    courseCode: 'AD501',
    courseName: 'Deep Learning & Neural Networks',
    facultyName: 'Dr. S. Meenakshi'
  },
  {
    id: 'std-2',
    name: 'Priya Sharma',
    registerNumber: '71762108002',
    department: 'Artificial Intelligence & Data Science',
    programme: 'B.Tech.',
    semester: 'V',
    section: 'A',
    academicYear: '2025-2026',
    courseCode: 'AD501',
    courseName: 'Deep Learning & Neural Networks',
    facultyName: 'Dr. S. Meenakshi'
  },
  {
    id: 'std-3',
    name: 'Karthik Raja',
    registerNumber: '71762108003',
    department: 'Artificial Intelligence & Data Science',
    programme: 'B.Tech.',
    semester: 'V',
    section: 'B',
    academicYear: '2025-2026',
    courseCode: 'AD502',
    courseName: 'Big Data Analytics & Systems',
    facultyName: 'Dr. S. Meenakshi'
  },
  {
    id: 'std-4',
    name: 'Ananya Verma',
    registerNumber: '71762108004',
    department: 'Artificial Intelligence & Data Science',
    programme: 'B.Tech.',
    semester: 'V',
    section: 'A',
    academicYear: '2025-2026',
    courseCode: 'AD501',
    courseName: 'Deep Learning & Neural Networks',
    facultyName: 'Dr. S. Meenakshi'
  },
  {
    id: 'std-5',
    name: 'Siddharth Nair',
    registerNumber: '71762108005',
    department: 'Artificial Intelligence & Data Science',
    programme: 'B.Tech.',
    semester: 'V',
    section: 'A',
    academicYear: '2025-2026',
    courseCode: 'AD701',
    courseName: 'Computer Vision & Generative AI',
    facultyName: 'Dr. S. Meenakshi'
  }
];

export const mockDirectAssessment: DirectAssessment = {
  id: 'dir-calc-101',
  student: mockStudents[0],
  midsem1: {
    id: 'midsem1',
    title: 'Midsem 1 Assessment',
    written: {
      partA: {
        questions: Array.from({ length: 10 }, (_, i) => ({
          questionNo: `Q${i + 1}`,
          maxMarks: 2,
          marksObtained: i % 3 === 0 ? 2 : 1.5
        })),
        totalMax: 20,
        totalObtained: 17
      },
      partB: {
        questions: [
          { questionNo: 'Q11', maxMarks: 10, marksObtained: 9 },
          { questionNo: 'Q12', maxMarks: 10, marksObtained: 8.5 },
          { questionNo: 'Q13', maxMarks: 10, marksObtained: 9 },
          { questionNo: 'Q14', maxMarks: 10, marksObtained: 8 }
        ],
        totalMax: 40,
        totalObtained: 34.5
      },
      totalMax: 60,
      totalObtained: 51.5
    },
    internal: {
      assignments: [
        { id: 'a1', name: 'Assignment 1', maxMarks: 5, marksObtained: 4.5 },
        { id: 'a2', name: 'Assignment 2', maxMarks: 5, marksObtained: 5 },
        { id: 'a3', name: 'Assignment 3', maxMarks: 5, marksObtained: 4 },
        { id: 'a4', name: 'Assignment 4', maxMarks: 5, marksObtained: 4.5 }
      ],
      tutorials: [
        { id: 't1', name: 'Tutorial 1', maxMarks: 2, marksObtained: 2 },
        { id: 't2', name: 'Tutorial 2', maxMarks: 2, marksObtained: 1.5 },
        { id: 't3', name: 'Tutorial 3', maxMarks: 2, marksObtained: 2 },
        { id: 't4', name: 'Tutorial 4', maxMarks: 2, marksObtained: 1.5 },
        { id: 't5', name: 'Tutorial 5', maxMarks: 2, marksObtained: 2 }
      ],
      otherActivities: [
        { id: 'o1', name: 'Seminar Presentation', maxMarks: 4, marksObtained: 3.5 },
        { id: 'o2', name: 'Lab Practical Quiz', maxMarks: 3, marksObtained: 3 },
        { id: 'o3', name: 'Class Engagement', maxMarks: 3, marksObtained: 2.5 }
      ],
      assignmentsTotalMax: 20,
      assignmentsTotalObtained: 18,
      tutorialsTotalMax: 10,
      tutorialsTotalObtained: 9,
      otherTotalMax: 10,
      otherTotalObtained: 9,
      totalMax: 40,
      totalObtained: 36
    },
    totalMax: 100,
    totalObtained: 87.5,
    coverage: {
      totalLessonsInSemester: 5,
      lessonsCoveredCount: 2,
      coveredLessonNumbers: [1, 2],
      isPartialLesson: false
    }
  },
  midsem2: {
    id: 'midsem2',
    title: 'Midsem 2 Assessment',
    written: {
      partA: {
        questions: Array.from({ length: 10 }, (_, i) => ({
          questionNo: `Q${i + 1}`,
          maxMarks: 2,
          marksObtained: 1.5
        })),
        totalMax: 20,
        totalObtained: 15
      },
      partB: {
        questions: [
          { questionNo: 'Q11', maxMarks: 10, marksObtained: 8 },
          { questionNo: 'Q12', maxMarks: 10, marksObtained: 7.5 },
          { questionNo: 'Q13', maxMarks: 10, marksObtained: 8.5 },
          { questionNo: 'Q14', maxMarks: 10, marksObtained: 8 }
        ],
        totalMax: 40,
        totalObtained: 32
      },
      totalMax: 60,
      totalObtained: 47
    },
    internal: {
      assignments: [
        { id: 'a1', name: 'Assignment 1', maxMarks: 5, marksObtained: 4 },
        { id: 'a2', name: 'Assignment 2', maxMarks: 5, marksObtained: 4.5 },
        { id: 'a3', name: 'Assignment 3', maxMarks: 5, marksObtained: 4 },
        { id: 'a4', name: 'Assignment 4', maxMarks: 5, marksObtained: 4.5 }
      ],
      tutorials: [
        { id: 't1', name: 'Tutorial 1', maxMarks: 2, marksObtained: 2 },
        { id: 't2', name: 'Tutorial 2', maxMarks: 2, marksObtained: 1.5 },
        { id: 't3', name: 'Tutorial 3', maxMarks: 2, marksObtained: 1.5 },
        { id: 't4', name: 'Tutorial 4', maxMarks: 2, marksObtained: 2 },
        { id: 't5', name: 'Tutorial 5', maxMarks: 2, marksObtained: 1.5 }
      ],
      otherActivities: [
        { id: 'o1', name: 'Seminar Presentation', maxMarks: 4, marksObtained: 3.5 },
        { id: 'o2', name: 'Lab Practical Quiz', maxMarks: 3, marksObtained: 2.5 },
        { id: 'o3', name: 'Class Engagement', maxMarks: 3, marksObtained: 2.5 }
      ],
      assignmentsTotalMax: 20,
      assignmentsTotalObtained: 17,
      tutorialsTotalMax: 10,
      tutorialsTotalObtained: 8.5,
      otherTotalMax: 10,
      otherTotalObtained: 8.5,
      totalMax: 40,
      totalObtained: 34
    },
    totalMax: 100,
    totalObtained: 81,
    coverage: {
      totalLessonsInSemester: 5,
      lessonsCoveredCount: 3,
      coveredLessonNumbers: [3, 4, 5],
      isPartialLesson: false
    }
  },
  semesterExam: {
    totalMax: 100,
    rawMarkObtained: 84,
    convertedMax: 60,
    convertedComponent: 50.4
  },
  midsemAggregate40: 33.7, // ((87.5 + 81)/2 / 100) * 40 = 33.7
  semesterComponent60: 50.4,
  finalMark100: 84.1,
  percentage: 84.1,
  grade: 'A+',
  status: 'PASS',
  createdAt: '2026-08-30',
  updatedAt: '2026-08-30'
};

export const mockIndirectAssessment: IndirectAssessment = {
  id: 'ind-calc-102',
  student: mockStudents[1],
  feedbackScore: 4.4,
  numberOfResponses: 45,
  feedbackCategory: 'End-Semester Course Exit Survey',
  criteria: [
    { id: 'c1', name: 'Teaching Effectiveness', rating: 5 },
    { id: 'c2', name: 'Course Content & Syllabus Coverage', rating: 4 },
    { id: 'c3', name: 'Communication & Clarity', rating: 5 },
    { id: 'c4', name: 'Subject Knowledge', rating: 5 },
    { id: 'c5', name: 'Classroom Engagement & Interaction', rating: 4 },
    { id: 'c6', name: 'Assessment & Feedback Quality', rating: 4 }
  ],
  feedbackPercentage: 88,
  indirectAssessmentMark100: 88,
  grade: 'A+',
  status: 'PASS',
  createdAt: '2026-08-29',
  updatedAt: '2026-08-29'
};

export const mockHistoryRecords: HistoryRecord[] = [
  {
    id: mockDirectAssessment.id,
    studentName: mockDirectAssessment.student.name,
    registerNumber: mockDirectAssessment.student.registerNumber,
    courseCode: mockDirectAssessment.student.courseCode,
    courseName: mockDirectAssessment.student.courseName,
    semester: mockDirectAssessment.student.semester,
    method: 'Direct',
    finalMark: mockDirectAssessment.finalMark100,
    grade: mockDirectAssessment.grade,
    status: mockDirectAssessment.status,
    date: '2026-08-30',
    rawRecord: { method: 'DIRECT', data: mockDirectAssessment }
  },
  {
    id: mockIndirectAssessment.id,
    studentName: mockIndirectAssessment.student.name,
    registerNumber: mockIndirectAssessment.student.registerNumber,
    courseCode: mockIndirectAssessment.student.courseCode,
    courseName: mockIndirectAssessment.student.courseName,
    semester: mockIndirectAssessment.student.semester,
    method: 'Indirect',
    finalMark: mockIndirectAssessment.indirectAssessmentMark100,
    grade: mockIndirectAssessment.grade,
    status: mockIndirectAssessment.status,
    date: '2026-08-29',
    rawRecord: { method: 'INDIRECT', data: mockIndirectAssessment }
  },
  {
    id: 'hist-3',
    studentName: 'Karthik Raja',
    registerNumber: '23ECE204',
    courseCode: 'EC502',
    courseName: 'Digital Signal Processing',
    semester: 'V',
    method: 'Direct',
    finalMark: 76.5,
    grade: 'A',
    status: 'PASS',
    date: '2026-08-28',
    rawRecord: {
      method: 'DIRECT',
      data: {
        ...mockDirectAssessment,
        id: 'hist-3',
        student: mockStudents[2],
        finalMark100: 76.5,
        grade: 'A'
      }
    }
  },
  {
    id: 'hist-4',
    studentName: 'Ananya Verma',
    registerNumber: '23IT308',
    courseCode: 'IT503',
    courseName: 'Web Frameworks & Cloud Services',
    semester: 'V',
    method: 'Indirect',
    finalMark: 92.0,
    grade: 'O',
    status: 'PASS',
    date: '2026-08-27',
    rawRecord: {
      method: 'INDIRECT',
      data: {
        ...mockIndirectAssessment,
        id: 'hist-4',
        student: mockStudents[3],
        indirectAssessmentMark100: 92.0,
        grade: 'O'
      }
    }
  },
  {
    id: 'hist-5',
    studentName: 'Siddharth Nair',
    registerNumber: '23ME401',
    courseCode: 'ME504',
    courseName: 'Thermodynamics & Heat Transfer',
    semester: 'V',
    method: 'Direct',
    finalMark: 64.2,
    grade: 'B+',
    status: 'PASS',
    date: '2026-08-26',
    rawRecord: {
      method: 'DIRECT',
      data: {
        ...mockDirectAssessment,
        id: 'hist-5',
        student: mockStudents[4],
        finalMark100: 64.2,
        grade: 'B+'
      }
    }
  }
];
