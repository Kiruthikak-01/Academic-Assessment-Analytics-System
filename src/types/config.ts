export interface AssessmentConfig {
  semester: {
    totalLessons: number; // default 5
  };
  midsem1: {
    lessonCoverageDefault: number; // 2 or 2.5
    writtenMax: number; // 60
    internalMax: number; // 40
    totalMax: number; // 100
  };
  midsem2: {
    writtenMax: number; // 60
    internalMax: number; // 40
    totalMax: number; // 100
  };
  writtenExam: {
    partA: {
      marksPerQuestion: number; // 2
      numberOfQuestions: number; // 10
      totalMax: number; // 20
    };
    partB: {
      numberOfQuestions: number; // 4
      marksPerQuestion: number; // 10
      totalMax: number; // 40
    };
  };
  internalAssessment: {
    assignments: {
      count: number; // 4
      totalMax: number; // 20
    };
    tutorials: {
      count: number; // 5
      totalMax: number; // 10
    };
    otherActivities: {
      count: number; // 3
      totalMax: number; // 10
    };
  };
  semesterExam: {
    rawMaxMarks: number; // 100
    convertedMaxMarks: number; // 60
  };
  finalDirectAssessment: {
    midsemAggregateWeight: number; // 40
    semesterExamWeight: number; // 60
    totalMax: number; // 100
  };
}

export const defaultConfig: AssessmentConfig = {
  semester: {
    totalLessons: 5,
  },
  midsem1: {
    lessonCoverageDefault: 2,
    writtenMax: 60,
    internalMax: 40,
    totalMax: 100,
  },
  midsem2: {
    writtenMax: 60,
    internalMax: 40,
    totalMax: 100,
  },
  writtenExam: {
    partA: {
      marksPerQuestion: 2,
      numberOfQuestions: 10,
      totalMax: 20,
    },
    partB: {
      numberOfQuestions: 4,
      marksPerQuestion: 10,
      totalMax: 40,
    },
  },
  internalAssessment: {
    assignments: {
      count: 4,
      totalMax: 20,
    },
    tutorials: {
      count: 5,
      totalMax: 10,
    },
    otherActivities: {
      count: 3,
      totalMax: 10,
    },
  },
  semesterExam: {
    rawMaxMarks: 100,
    convertedMaxMarks: 60,
  },
  finalDirectAssessment: {
    midsemAggregateWeight: 40,
    semesterExamWeight: 60,
    totalMax: 100,
  },
};
