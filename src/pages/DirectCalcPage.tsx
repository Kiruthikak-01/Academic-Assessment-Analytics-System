import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight, 
  Save, 
  RotateCcw, 
  AlertCircle, 
  Printer, 
  Download, 
  BookOpen, 
  Calculator, 
  Sparkles, 
  FileText,
  UserCheck
} from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { Student, MidsemMarks, DirectAssessment, QuestionMark } from '../types/assessment';
import { 
  calculatePartATotal, 
  calculatePartBTotal, 
  calculateWrittenTotal, 
  calculateInternalTotal, 
  calculateMidsemTotal, 
  calculateMidsemAggregate, 
  calculateSemesterComponent, 
  calculateFinalMark, 
  calculateGrade 
} from '../services/calculationService';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ScoreDonutChart } from '../components/ui/ScoreDonutChart';

export const DirectCalcPage: React.FC = () => {
  const { 
    students, 
    activeCalcStudent, 
    config, 
    addHistoryRecord, 
    navigateToResult, 
    setCurrentPage 
  } = useAssessment();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Student Form State
  const [student, setStudent] = useState<Student>({
    id: activeCalcStudent?.id || `std-${Date.now()}`,
    name: activeCalcStudent?.name || 'Arun Kumar',
    registerNumber: activeCalcStudent?.registerNumber || '71762108001',
    department: activeCalcStudent?.department || 'Artificial Intelligence & Data Science',
    programme: activeCalcStudent?.programme || 'B.Tech.',
    semester: activeCalcStudent?.semester || 'V',
    section: activeCalcStudent?.section || 'A',
    academicYear: activeCalcStudent?.academicYear || '2025-2026',
    courseCode: activeCalcStudent?.courseCode || 'AD501',
    courseName: activeCalcStudent?.courseName || 'Deep Learning & Neural Networks',
    facultyName: activeCalcStudent?.facultyName || 'Dr. S. Meenakshi'
  });

  // Helper generator for default Midsem structure
  const createDefaultMidsem = (id: 'midsem1' | 'midsem2', title: string, lessonCount: number, lessonNumbers: number[]): MidsemMarks => {
    const partAQuestions: QuestionMark[] = Array.from({ length: 10 }, (_, i) => ({
      questionNo: `Q${i + 1}`,
      maxMarks: 2,
      marksObtained: id === 'midsem1' ? (i % 2 === 0 ? 2 : 1.5) : (i % 3 === 0 ? 2 : 1.5)
    }));

    const partBQuestions: QuestionMark[] = [
      { questionNo: 'Q11', maxMarks: 10, marksObtained: id === 'midsem1' ? 9 : 8 },
      { questionNo: 'Q12', maxMarks: 10, marksObtained: id === 'midsem1' ? 8.5 : 7.5 },
      { questionNo: 'Q13', maxMarks: 10, marksObtained: id === 'midsem1' ? 9 : 8.5 },
      { questionNo: 'Q14', maxMarks: 10, marksObtained: id === 'midsem1' ? 8 : 8 }
    ];

    const partATotal = calculatePartATotal(partAQuestions);
    const partBTotal = calculatePartBTotal(partBQuestions);
    const writtenTotal = calculateWrittenTotal(partATotal, partBTotal);

    const assignments = [
      { id: 'a1', name: 'Assignment 1', maxMarks: 5, marksObtained: id === 'midsem1' ? 4.5 : 4 },
      { id: 'a2', name: 'Assignment 2', maxMarks: 5, marksObtained: id === 'midsem1' ? 5 : 4.5 },
      { id: 'a3', name: 'Assignment 3', maxMarks: 5, marksObtained: id === 'midsem1' ? 4 : 4 },
      { id: 'a4', name: 'Assignment 4', maxMarks: 5, marksObtained: id === 'midsem1' ? 4.5 : 4.5 }
    ];

    const tutorials = [
      { id: 't1', name: 'Tutorial 1', maxMarks: 2, marksObtained: 2 },
      { id: 't2', name: 'Tutorial 2', maxMarks: 2, marksObtained: 1.5 },
      { id: 't3', name: 'Tutorial 3', maxMarks: 2, marksObtained: 2 },
      { id: 't4', name: 'Tutorial 4', maxMarks: 2, marksObtained: 1.5 },
      { id: 't5', name: 'Tutorial 5', maxMarks: 2, marksObtained: 2 }
    ];

    const otherActivities = [
      { id: 'o1', name: 'Activity 1 (Seminar)', maxMarks: 4, marksObtained: 3.5 },
      { id: 'o2', name: 'Activity 2 (Lab Quiz)', maxMarks: 3, marksObtained: 3 },
      { id: 'o3', name: 'Activity 3 (Interaction)', maxMarks: 3, marksObtained: 2.5 }
    ];

    const assignObtained = assignments.reduce((acc, a) => acc + (Number(a.marksObtained) || 0), 0);
    const tutObtained = tutorials.reduce((acc, t) => acc + (Number(t.marksObtained) || 0), 0);
    const othObtained = otherActivities.reduce((acc, o) => acc + (Number(o.marksObtained) || 0), 0);

    const internalTotal = calculateInternalTotal(assignObtained, tutObtained, othObtained);
    const midsemTotal = calculateMidsemTotal(writtenTotal, internalTotal);

    return {
      id,
      title,
      written: {
        partA: { questions: partAQuestions, totalMax: 20, totalObtained: partATotal },
        partB: { questions: partBQuestions, totalMax: 40, totalObtained: partBTotal },
        totalMax: 60,
        totalObtained: writtenTotal
      },
      internal: {
        assignments,
        tutorials,
        otherActivities,
        assignmentsTotalMax: 20,
        assignmentsTotalObtained: assignObtained,
        tutorialsTotalMax: 10,
        tutorialsTotalObtained: tutObtained,
        otherTotalMax: 10,
        otherTotalObtained: othObtained,
        totalMax: 40,
        totalObtained: internalTotal
      },
      totalMax: 100,
      totalObtained: midsemTotal,
      coverage: {
        totalLessonsInSemester: config.semester.totalLessons || 5,
        lessonsCoveredCount: lessonCount,
        coveredLessonNumbers: lessonNumbers,
        isPartialLesson: lessonCount % 1 !== 0
      }
    };
  };

  const [midsem1, setMidsem1] = useState<MidsemMarks>(() =>
    createDefaultMidsem('midsem1', 'Midsem 1 Assessment', 2, [1, 2])
  );

  const [midsem2, setMidsem2] = useState<MidsemMarks>(() =>
    createDefaultMidsem('midsem2', 'Midsem 2 Assessment', 3, [3, 4, 5])
  );

  const [semesterRawMark, setSemesterRawMark] = useState<number>(84);

  // Sync student selection when activeCalcStudent changes
  useEffect(() => {
    if (activeCalcStudent) {
      setStudent(activeCalcStudent);
    }
  }, [activeCalcStudent]);

  // Recalculate helper functions for live state updates
  const updateMidsem1WrittenPartA = (index: number, val: number) => {
    const questions = [...midsem1.written.partA.questions];
    questions[index].marksObtained = Math.min(questions[index].maxMarks, Math.max(0, val));

    const partATotal = calculatePartATotal(questions);
    const partBTotal = midsem1.written.partB.totalObtained;
    const writtenTotal = calculateWrittenTotal(partATotal, partBTotal);
    const midsemTotal = calculateMidsemTotal(writtenTotal, midsem1.internal.totalObtained);

    setMidsem1(prev => ({
      ...prev,
      written: {
        ...prev.written,
        partA: { ...prev.written.partA, questions, totalObtained: partATotal },
        totalObtained: writtenTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem1WrittenPartB = (index: number, val: number) => {
    const questions = [...midsem1.written.partB.questions];
    questions[index].marksObtained = Math.min(questions[index].maxMarks, Math.max(0, val));

    const partATotal = midsem1.written.partA.totalObtained;
    const partBTotal = calculatePartBTotal(questions);
    const writtenTotal = calculateWrittenTotal(partATotal, partBTotal);
    const midsemTotal = calculateMidsemTotal(writtenTotal, midsem1.internal.totalObtained);

    setMidsem1(prev => ({
      ...prev,
      written: {
        ...prev.written,
        partB: { ...prev.written.partB, questions, totalObtained: partBTotal },
        totalObtained: writtenTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem1Assignment = (index: number, val: number) => {
    const assignments = [...midsem1.internal.assignments];
    assignments[index].marksObtained = Math.min(assignments[index].maxMarks, Math.max(0, val));

    const assignObtained = assignments.reduce((acc, a) => acc + (Number(a.marksObtained) || 0), 0);
    const internalTotal = calculateInternalTotal(assignObtained, midsem1.internal.tutorialsTotalObtained, midsem1.internal.otherTotalObtained);
    const midsemTotal = calculateMidsemTotal(midsem1.written.totalObtained, internalTotal);

    setMidsem1(prev => ({
      ...prev,
      internal: {
        ...prev.internal,
        assignments,
        assignmentsTotalObtained: assignObtained,
        totalObtained: internalTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem1Tutorial = (index: number, val: number) => {
    const tutorials = [...midsem1.internal.tutorials];
    tutorials[index].marksObtained = Math.min(tutorials[index].maxMarks, Math.max(0, val));

    const tutObtained = tutorials.reduce((acc, t) => acc + (Number(t.marksObtained) || 0), 0);
    const internalTotal = calculateInternalTotal(midsem1.internal.assignmentsTotalObtained, tutObtained, midsem1.internal.otherTotalObtained);
    const midsemTotal = calculateMidsemTotal(midsem1.written.totalObtained, internalTotal);

    setMidsem1(prev => ({
      ...prev,
      internal: {
        ...prev.internal,
        tutorials,
        tutorialsTotalObtained: tutObtained,
        totalObtained: internalTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem1Other = (index: number, val: number) => {
    const otherActivities = [...midsem1.internal.otherActivities];
    otherActivities[index].marksObtained = Math.min(otherActivities[index].maxMarks, Math.max(0, val));

    const othObtained = otherActivities.reduce((acc, o) => acc + (Number(o.marksObtained) || 0), 0);
    const internalTotal = calculateInternalTotal(midsem1.internal.assignmentsTotalObtained, midsem1.internal.tutorialsTotalObtained, othObtained);
    const midsemTotal = calculateMidsemTotal(midsem1.written.totalObtained, internalTotal);

    setMidsem1(prev => ({
      ...prev,
      internal: {
        ...prev.internal,
        otherActivities,
        otherTotalObtained: othObtained,
        totalObtained: internalTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem1CoverageCount = (count: number) => {
    const coveredLessonNumbers = count === 2.5 ? [1, 2, 3] : [1, 2];
    const m2Count = 5 - count;
    const m2Lessons = count === 2.5 ? [3, 4, 5] : [3, 4, 5];

    setMidsem1(prev => ({
      ...prev,
      coverage: {
        ...prev.coverage,
        lessonsCoveredCount: count,
        coveredLessonNumbers,
        isPartialLesson: count % 1 !== 0
      }
    }));

    setMidsem2(prev => ({
      ...prev,
      coverage: {
        ...prev.coverage,
        lessonsCoveredCount: m2Count,
        coveredLessonNumbers: m2Lessons,
        isPartialLesson: m2Count % 1 !== 0
      }
    }));
  };

  // Midsem 2 Updater functions
  const updateMidsem2WrittenPartA = (index: number, val: number) => {
    const questions = [...midsem2.written.partA.questions];
    questions[index].marksObtained = Math.min(questions[index].maxMarks, Math.max(0, val));

    const partATotal = calculatePartATotal(questions);
    const partBTotal = midsem2.written.partB.totalObtained;
    const writtenTotal = calculateWrittenTotal(partATotal, partBTotal);
    const midsemTotal = calculateMidsemTotal(writtenTotal, midsem2.internal.totalObtained);

    setMidsem2(prev => ({
      ...prev,
      written: {
        ...prev.written,
        partA: { ...prev.written.partA, questions, totalObtained: partATotal },
        totalObtained: writtenTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem2WrittenPartB = (index: number, val: number) => {
    const questions = [...midsem2.written.partB.questions];
    questions[index].marksObtained = Math.min(questions[index].maxMarks, Math.max(0, val));

    const partATotal = midsem2.written.partA.totalObtained;
    const partBTotal = calculatePartBTotal(questions);
    const writtenTotal = calculateWrittenTotal(partATotal, partBTotal);
    const midsemTotal = calculateMidsemTotal(writtenTotal, midsem2.internal.totalObtained);

    setMidsem2(prev => ({
      ...prev,
      written: {
        ...prev.written,
        partB: { ...prev.written.partB, questions, totalObtained: partBTotal },
        totalObtained: writtenTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem2Assignment = (index: number, val: number) => {
    const assignments = [...midsem2.internal.assignments];
    assignments[index].marksObtained = Math.min(assignments[index].maxMarks, Math.max(0, val));

    const assignObtained = assignments.reduce((acc, a) => acc + (Number(a.marksObtained) || 0), 0);
    const internalTotal = calculateInternalTotal(assignObtained, midsem2.internal.tutorialsTotalObtained, midsem2.internal.otherTotalObtained);
    const midsemTotal = calculateMidsemTotal(midsem2.written.totalObtained, internalTotal);

    setMidsem2(prev => ({
      ...prev,
      internal: {
        ...prev.internal,
        assignments,
        assignmentsTotalObtained: assignObtained,
        totalObtained: internalTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem2Tutorial = (index: number, val: number) => {
    const tutorials = [...midsem2.internal.tutorials];
    tutorials[index].marksObtained = Math.min(tutorials[index].maxMarks, Math.max(0, val));

    const tutObtained = tutorials.reduce((acc, t) => acc + (Number(t.marksObtained) || 0), 0);
    const internalTotal = calculateInternalTotal(midsem2.internal.assignmentsTotalObtained, tutObtained, midsem2.internal.otherTotalObtained);
    const midsemTotal = calculateMidsemTotal(midsem2.written.totalObtained, internalTotal);

    setMidsem2(prev => ({
      ...prev,
      internal: {
        ...prev.internal,
        tutorials,
        tutorialsTotalObtained: tutObtained,
        totalObtained: internalTotal
      },
      totalObtained: midsemTotal
    }));
  };

  const updateMidsem2Other = (index: number, val: number) => {
    const otherActivities = [...midsem2.internal.otherActivities];
    otherActivities[index].marksObtained = Math.min(otherActivities[index].maxMarks, Math.max(0, val));

    const othObtained = otherActivities.reduce((acc, o) => acc + (Number(o.marksObtained) || 0), 0);
    const internalTotal = calculateInternalTotal(midsem2.internal.assignmentsTotalObtained, midsem2.internal.tutorialsTotalObtained, othObtained);
    const midsemTotal = calculateMidsemTotal(midsem2.written.totalObtained, internalTotal);

    setMidsem2(prev => ({
      ...prev,
      internal: {
        ...prev.internal,
        otherActivities,
        otherTotalObtained: othObtained,
        totalObtained: internalTotal
      },
      totalObtained: midsemTotal
    }));
  };

  // Calculations for Final Direct Assessment
  const midsemAggregate40 = calculateMidsemAggregate(midsem1.totalObtained, midsem2.totalObtained, config);
  const semesterComponent60 = calculateSemesterComponent(semesterRawMark, config);
  const finalMark100 = calculateFinalMark(midsemAggregate40, semesterComponent60);
  const { grade, status } = calculateGrade(finalMark100);

  // Validation handler
  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!student.name.trim()) newErrors.name = 'Student Name is required';
    if (!student.registerNumber.trim()) newErrors.registerNumber = 'Register Number is required';
    if (!student.courseCode.trim()) newErrors.courseCode = 'Course Code is required';
    if (!student.courseName.trim()) newErrors.courseName = 'Course Name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!validateStep1()) return;
    }
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSaveCalculation = () => {
    const directCalcRecord: DirectAssessment = {
      id: `dir-${Date.now()}`,
      student,
      midsem1,
      midsem2,
      semesterExam: {
        totalMax: 100,
        rawMarkObtained: semesterRawMark,
        convertedMax: 60,
        convertedComponent: semesterComponent60
      },
      midsemAggregate40,
      semesterComponent60,
      finalMark100,
      percentage: finalMark100,
      grade,
      status,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    const historyItem = {
      id: directCalcRecord.id,
      studentName: student.name,
      registerNumber: student.registerNumber,
      courseCode: student.courseCode,
      courseName: student.courseName,
      semester: student.semester,
      method: 'Direct' as const,
      finalMark: finalMark100,
      grade,
      status,
      date: directCalcRecord.createdAt,
      rawRecord: { method: 'DIRECT' as const, data: directCalcRecord }
    };

    addHistoryRecord(historyItem);
    navigateToResult(historyItem);
  };

  // Step Indicators Data
  const wizardSteps = [
    { number: 1, title: 'Student Details' },
    { number: 2, title: 'Midsem 1' },
    { number: 3, title: 'Midsem 2' },
    { number: 4, title: 'Semester Exam' },
    { number: 5, title: 'Final Result' }
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Wizard Header & Progress Bar */}
      <Card className="border-t-4 border-t-brand-600">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="brand">Direct Method</Badge>
              <span className="text-xs font-semibold text-slate-400">Aggregated Assessment</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 mt-1">
              Direct Mark Calculation Workflow
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium">Live Mark Preview:</span>
            <div className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">Final Mark:</span>
              <span className="text-base font-extrabold text-brand-700">{finalMark100} / 100</span>
              <Badge variant={status === 'PASS' ? 'success' : 'danger'} size="sm">
                Grade {grade}
              </Badge>
            </div>
          </div>
        </div>

        {/* Step Progress Pills */}
        <div className="grid grid-cols-5 gap-2 border-t border-slate-100 pt-5">
          {wizardSteps.map(step => {
            const isCompleted = currentStep > step.number;
            const isCurrent = currentStep === step.number;
            return (
              <button
                key={step.number}
                onClick={() => {
                  if (step.number < currentStep || validateStep1()) {
                    setCurrentStep(step.number);
                  }
                }}
                className={`flex flex-col items-center sm:items-start p-2.5 rounded-xl border text-left transition ${
                  isCurrent
                    ? 'bg-brand-50 border-brand-300 text-brand-900 shadow-sm'
                    : isCompleted
                    ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                      isCurrent
                        ? 'bg-brand-600 text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-300 text-slate-600'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.number}
                  </div>
                  <span className="text-xs font-bold hidden sm:inline">{step.title}</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 hidden sm:block">
                  Step {step.number} of 5
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* STEP 1: STUDENT DETAILS */}
      {currentStep === 1 && (
        <Card
          title={
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-brand-600" />
              <span>Step 1: Student & Course Information</span>
            </div>
          }
          subtitle="Enter or select student details for this assessment calculation"
        >
          {students.length > 0 && (
            <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <Select
                label="Select Existing Student (Optional Quick Fill)"
                options={[
                  { label: '-- Select a Student --', value: '' },
                  ...students.map(s => ({
                    label: `${s.name} (${s.registerNumber}) - ${s.courseCode}`,
                    value: s.id
                  }))
                ]}
                onChange={e => {
                  const found = students.find(s => s.id === e.target.value);
                  if (found) setStudent(found);
                }}
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <Input
              label="Student Name"
              required
              value={student.name}
              onChange={e => setStudent({ ...student, name: e.target.value })}
              error={errors.name}
              placeholder="e.g. Arun Kumar"
            />
            <Input
              label="Register Number"
              required
              value={student.registerNumber}
              onChange={e => setStudent({ ...student, registerNumber: e.target.value })}
              error={errors.registerNumber}
              placeholder="e.g. 23CSE101"
            />
            <Input
              label="Department"
              value={student.department}
              onChange={e => setStudent({ ...student, department: e.target.value })}
              placeholder="e.g. Artificial Intelligence & Data Science"
            />
            <Input
              label="Programme"
              value={student.programme}
              onChange={e => setStudent({ ...student, programme: e.target.value })}
              placeholder="e.g. B.E."
            />
            <Input
              label="Semester"
              value={student.semester}
              onChange={e => setStudent({ ...student, semester: e.target.value })}
              placeholder="e.g. V"
            />
            <Input
              label="Section"
              value={student.section}
              onChange={e => setStudent({ ...student, section: e.target.value })}
              placeholder="e.g. A"
            />
            <Input
              label="Academic Year"
              value={student.academicYear}
              onChange={e => setStudent({ ...student, academicYear: e.target.value })}
              placeholder="e.g. 2025-2026"
            />
            <Input
              label="Course Code"
              required
              value={student.courseCode}
              onChange={e => setStudent({ ...student, courseCode: e.target.value })}
              error={errors.courseCode}
              placeholder="e.g. CS501"
            />
            <Input
              label="Course Name"
              required
              value={student.courseName}
              onChange={e => setStudent({ ...student, courseName: e.target.value })}
              error={errors.courseName}
              placeholder="e.g. Data Structures & Algorithms"
            />
            <Input
              label="Faculty Name"
              value={student.facultyName}
              onChange={e => setStudent({ ...student, facultyName: e.target.value })}
              placeholder="e.g. Dr. R. Meenakshi"
              className="sm:col-span-2 lg:col-span-1"
            />
          </div>
        </Card>
      )}

      {/* STEP 2: MIDSEM 1 */}
      {currentStep === 2 && (
        <div className="space-y-6">
          {/* Lesson Coverage Header Bar */}
          <Card className="bg-gradient-to-r from-brand-50 to-sky-50 border-brand-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">Midsem 1 Lesson Coverage</h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Select the portion of total syllabus lessons covered in Midsem 1 assessment (Total Semester Lessons: 5)
                </p>
              </div>

              <div className="flex items-center gap-4">
                <Select
                  label="Lessons Covered"
                  options={[
                    { label: '2 Lessons (Lesson 1 & 2)', value: 2 },
                    { label: '2.5 Lessons (Partial Coverage)', value: 2.5 }
                  ]}
                  value={midsem1.coverage.lessonsCoveredCount}
                  onChange={e => updateMidsem1CoverageCount(Number(e.target.value))}
                />
                <div className="px-3 py-2 bg-white rounded-lg border border-brand-200 text-xs font-bold text-brand-700 whitespace-nowrap self-end mb-0.5">
                  Coverage: {midsem1.coverage.lessonsCoveredCount} / 5 Lessons
                </div>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="mt-4 pt-4 border-t border-brand-200/60 flex flex-wrap gap-4 text-xs font-medium">
              {[1, 2, 3, 4, 5].map(num => {
                const isChecked = midsem1.coverage.coveredLessonNumbers.includes(num);
                const isPartial = num === 3 && midsem1.coverage.lessonsCoveredCount === 2.5;
                return (
                  <label key={num} className="flex items-center gap-2 cursor-pointer bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled
                      className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>Lesson {num} {isPartial ? '(50% covered)' : ''}</span>
                  </label>
                );
              })}
            </div>
          </Card>

          {/* Written Exam Section */}
          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <span>Written Examination — 60 Marks</span>
                <Badge variant="brand" size="lg">Total Written: {midsem1.written.totalObtained} / 60</Badge>
              </div>
            }
            subtitle="Part A (2-mark questions, max 20) + Part B (10-mark questions, max 40)"
          >
            {/* Part A */}
            <div className="mb-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Part A — 2-Mark Questions (Max: 20 Marks)</h4>
                  <p className="text-xs text-slate-500">10 compulsory questions carrying 2 marks each</p>
                </div>
                <div className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded">
                  Part A Total: {midsem1.written.partA.totalObtained} / 20
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {midsem1.written.partA.questions.map((q, idx) => (
                  <Input
                    key={q.questionNo}
                    label={`${q.questionNo} (Max 2)`}
                    type="number"
                    step="0.5"
                    min="0"
                    max="2"
                    value={q.marksObtained}
                    onChange={e => updateMidsem1WrittenPartA(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>

            {/* Part B */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Part B — Descriptive Questions (Max: 40 Marks)</h4>
                  <p className="text-xs text-slate-500">Configurable 10-mark evaluation questions</p>
                </div>
                <div className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded">
                  Part B Total: {midsem1.written.partB.totalObtained} / 40
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {midsem1.written.partB.questions.map((q, idx) => (
                  <Input
                    key={q.questionNo}
                    label={`${q.questionNo} (Max 10)`}
                    type="number"
                    step="0.5"
                    min="0"
                    max="10"
                    value={q.marksObtained}
                    onChange={e => updateMidsem1WrittenPartB(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Internal Assessment Section */}
          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <span>Internal Assessment — 40 Marks</span>
                <Badge variant="info" size="lg">Total Internal: {midsem1.internal.totalObtained} / 40</Badge>
              </div>
            }
            subtitle="Assignments (20) + Tutorials (10) + Other Assessment Components (10)"
          >
            {/* Assignments */}
            <div className="mb-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">Assignments (Max: 20 Marks)</h5>
                <span className="text-xs font-semibold text-slate-600">Subtotal: {midsem1.internal.assignmentsTotalObtained} / 20</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {midsem1.internal.assignments.map((a, idx) => (
                  <Input
                    key={a.id}
                    label={`${a.name} (Max ${a.maxMarks})`}
                    type="number"
                    step="0.5"
                    min="0"
                    max={a.maxMarks}
                    value={a.marksObtained}
                    onChange={e => updateMidsem1Assignment(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>

            {/* Tutorials */}
            <div className="mb-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">Tutorials (Max: 10 Marks)</h5>
                <span className="text-xs font-semibold text-slate-600">Subtotal: {midsem1.internal.tutorialsTotalObtained} / 10</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {midsem1.internal.tutorials.map((t, idx) => (
                  <Input
                    key={t.id}
                    label={`${t.name} (Max ${t.maxMarks})`}
                    type="number"
                    step="0.5"
                    min="0"
                    max={t.maxMarks}
                    value={t.marksObtained}
                    onChange={e => updateMidsem1Tutorial(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>

            {/* Other Activities */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">Other Internal Components (Max: 10 Marks)</h5>
                <span className="text-xs font-semibold text-slate-600">Subtotal: {midsem1.internal.otherTotalObtained} / 10</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {midsem1.internal.otherActivities.map((o, idx) => (
                  <Input
                    key={o.id}
                    label={`${o.name} (Max ${o.maxMarks})`}
                    type="number"
                    step="0.5"
                    min="0"
                    max={o.maxMarks}
                    value={o.marksObtained}
                    onChange={e => updateMidsem1Other(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Midsem 1 Total Summary Bar */}
          <div className="p-4 bg-slate-900 text-white rounded-xl flex items-center justify-between shadow-lg">
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold">Midsem 1 Final Score</span>
              <div className="text-xs text-slate-300">Written ({midsem1.written.totalObtained}/60) + Internal ({midsem1.internal.totalObtained}/40)</div>
            </div>
            <div className="text-2xl font-extrabold text-brand-400">
              {midsem1.totalObtained} / 100
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: MIDSEM 2 */}
      {currentStep === 3 && (
        <div className="space-y-6">
          {/* Lesson Coverage Header Bar */}
          <Card className="bg-gradient-to-r from-brand-50 to-sky-50 border-brand-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">Midsem 2 Lesson Coverage</h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Remaining semester lesson portion allocated to Midsem 2 assessment
                </p>
              </div>

              <div className="px-3 py-2 bg-white rounded-lg border border-brand-200 text-xs font-bold text-brand-700">
                Midsem 2 Coverage: {midsem2.coverage.lessonsCoveredCount} / 5 Lessons
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-brand-200/60 flex flex-wrap gap-4 text-xs font-medium">
              {[1, 2, 3, 4, 5].map(num => {
                const isCoveredInM1 = midsem1.coverage.coveredLessonNumbers.includes(num);
                return (
                  <label key={num} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
                    <input
                      type="checkbox"
                      checked={!isCoveredInM1 || num === 3}
                      disabled
                      className="rounded border-slate-300 text-sky-600"
                    />
                    <span>Lesson {num} {!isCoveredInM1 ? '(Midsem 2 Portion)' : '(Midsem 1 Portion)'}</span>
                  </label>
                );
              })}
            </div>
          </Card>

          {/* Written Exam Section */}
          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <span>Written Examination — 60 Marks</span>
                <Badge variant="brand" size="lg">Total Written: {midsem2.written.totalObtained} / 60</Badge>
              </div>
            }
            subtitle="Part A (2-mark questions, max 20) + Part B (10-mark questions, max 40)"
          >
            {/* Part A */}
            <div className="mb-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Part A — 2-Mark Questions (Max: 20 Marks)</h4>
                  <p className="text-xs text-slate-500">10 compulsory questions carrying 2 marks each</p>
                </div>
                <div className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded">
                  Part A Total: {midsem2.written.partA.totalObtained} / 20
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {midsem2.written.partA.questions.map((q, idx) => (
                  <Input
                    key={q.questionNo}
                    label={`${q.questionNo} (Max 2)`}
                    type="number"
                    step="0.5"
                    min="0"
                    max="2"
                    value={q.marksObtained}
                    onChange={e => updateMidsem2WrittenPartA(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>

            {/* Part B */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Part B — Descriptive Questions (Max: 40 Marks)</h4>
                  <p className="text-xs text-slate-500">Configurable 10-mark evaluation questions</p>
                </div>
                <div className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded">
                  Part B Total: {midsem2.written.partB.totalObtained} / 40
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {midsem2.written.partB.questions.map((q, idx) => (
                  <Input
                    key={q.questionNo}
                    label={`${q.questionNo} (Max 10)`}
                    type="number"
                    step="0.5"
                    min="0"
                    max="10"
                    value={q.marksObtained}
                    onChange={e => updateMidsem2WrittenPartB(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Internal Assessment Section */}
          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <span>Internal Assessment — 40 Marks</span>
                <Badge variant="info" size="lg">Total Internal: {midsem2.internal.totalObtained} / 40</Badge>
              </div>
            }
            subtitle="Assignments (20) + Tutorials (10) + Other Assessment Components (10)"
          >
            {/* Assignments */}
            <div className="mb-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">Assignments (Max: 20 Marks)</h5>
                <span className="text-xs font-semibold text-slate-600">Subtotal: {midsem2.internal.assignmentsTotalObtained} / 20</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {midsem2.internal.assignments.map((a, idx) => (
                  <Input
                    key={a.id}
                    label={`${a.name} (Max ${a.maxMarks})`}
                    type="number"
                    step="0.5"
                    min="0"
                    max={a.maxMarks}
                    value={a.marksObtained}
                    onChange={e => updateMidsem2Assignment(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>

            {/* Tutorials */}
            <div className="mb-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">Tutorials (Max: 10 Marks)</h5>
                <span className="text-xs font-semibold text-slate-600">Subtotal: {midsem2.internal.tutorialsTotalObtained} / 10</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {midsem2.internal.tutorials.map((t, idx) => (
                  <Input
                    key={t.id}
                    label={`${t.name} (Max ${t.maxMarks})`}
                    type="number"
                    step="0.5"
                    min="0"
                    max={t.maxMarks}
                    value={t.marksObtained}
                    onChange={e => updateMidsem2Tutorial(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>

            {/* Other Activities */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">Other Internal Components (Max: 10 Marks)</h5>
                <span className="text-xs font-semibold text-slate-600">Subtotal: {midsem2.internal.otherTotalObtained} / 10</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {midsem2.internal.otherActivities.map((o, idx) => (
                  <Input
                    key={o.id}
                    label={`${o.name} (Max ${o.maxMarks})`}
                    type="number"
                    step="0.5"
                    min="0"
                    max={o.maxMarks}
                    value={o.marksObtained}
                    onChange={e => updateMidsem2Other(idx, parseFloat(e.target.value) || 0)}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Midsem 2 Total Summary Bar */}
          <div className="p-4 bg-slate-900 text-white rounded-xl flex items-center justify-between shadow-lg">
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold">Midsem 2 Final Score</span>
              <div className="text-xs text-slate-300">Written ({midsem2.written.totalObtained}/60) + Internal ({midsem2.internal.totalObtained}/40)</div>
            </div>
            <div className="text-2xl font-extrabold text-sky-400">
              {midsem2.totalObtained} / 100
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: SEMESTER EXAMINATION */}
      {currentStep === 4 && (
        <div className="space-y-6">
          <Card
            title="Semester Examination Input"
            subtitle="Enter the final end-semester examination raw score out of 100"
          >
            <div className="max-w-md space-y-6">
              <Input
                label="Semester Examination Mark (Out of 100)"
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={semesterRawMark}
                onChange={e => setSemesterRawMark(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                suffix="/ 100"
                helperText="Enter student score obtained in 100 marks semester written exam"
              />

              {/* Conversion Preview Box */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                  <Sparkles className="w-4 h-4 text-brand-600" />
                  <span>Visual Weightage Conversion Preview</span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                    <span className="text-xs text-slate-500 font-medium">Raw Semester Mark</span>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {semesterRawMark} <span className="text-xs text-slate-400">/ 100</span>
                    </div>
                  </div>

                  <div className="p-3 bg-brand-50 rounded-xl border border-brand-200 shadow-sm">
                    <span className="text-xs text-brand-700 font-bold">Converted Component (60%)</span>
                    <div className="text-2xl font-extrabold text-brand-700 mt-1">
                      {semesterComponent60} <span className="text-xs text-brand-500">/ 60</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-500 italic text-center">
                  Formula: (Raw Semester Mark / 100) × 60 = Converted Weightage
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* STEP 5: FINAL RESULT SUMMARY */}
      {currentStep === 5 && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Donut Score Visualization */}
            <Card className="lg:col-span-1 flex flex-col justify-center items-center">
              <h4 className="text-base font-bold text-slate-900 mb-2">Final Score Distribution</h4>
              <ScoreDonutChart
                midsemScore40={midsemAggregate40}
                semesterScore60={semesterComponent60}
                finalScore100={finalMark100}
                grade={grade}
                status={status}
                size={220}
              />
            </Card>

            {/* Assessment Breakdown Summary */}
            <Card title="Direct Assessment Summary" className="lg:col-span-2">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 font-medium">Midsem 1 Total</span>
                    <div className="text-lg font-bold text-slate-900 mt-0.5">{midsem1.totalObtained} / 100</div>
                    <span className="text-[11px] text-slate-400">Written: {midsem1.written.totalObtained} | Internal: {midsem1.internal.totalObtained}</span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 font-medium">Midsem 2 Total</span>
                    <div className="text-lg font-bold text-slate-900 mt-0.5">{midsem2.totalObtained} / 100</div>
                    <span className="text-[11px] text-slate-400">Written: {midsem2.written.totalObtained} | Internal: {midsem2.internal.totalObtained}</span>
                  </div>

                  <div className="p-3.5 bg-brand-50 rounded-xl border border-brand-200">
                    <span className="text-xs text-brand-700 font-bold">Midsem Aggregate (40 Component)</span>
                    <div className="text-xl font-extrabold text-brand-900 mt-0.5">{midsemAggregate40} / 40</div>
                    <span className="text-[11px] text-brand-600">Avg(Midsem 1, Midsem 2) × 0.40</span>
                  </div>

                  <div className="p-3.5 bg-sky-50 rounded-xl border border-sky-200">
                    <span className="text-xs text-sky-700 font-bold">Semester Converted (60 Component)</span>
                    <div className="text-xl font-extrabold text-sky-900 mt-0.5">{semesterComponent60} / 60</div>
                    <span className="text-[11px] text-sky-600">Raw Mark: {semesterRawMark} / 100</span>
                  </div>
                </div>

                {/* Final Prominent Score Banner */}
                <div className="p-6 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                      Final Direct Assessment Mark
                    </span>
                    <div className="text-4xl font-extrabold text-white tracking-tight mt-1">
                      {finalMark100} <span className="text-xl text-slate-400 font-normal">/ 100</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-center px-4 py-2 bg-white/10 rounded-xl backdrop-blur-md">
                      <div className="text-[10px] text-slate-300 font-bold uppercase">Grade</div>
                      <div className="text-2xl font-black text-brand-400">{grade}</div>
                    </div>
                    <div className="text-center px-4 py-2 bg-white/10 rounded-xl backdrop-blur-md">
                      <div className="text-[10px] text-slate-300 font-bold uppercase">Result Status</div>
                      <div className={`text-sm font-bold ${status === 'PASS' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {status}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Navigation Buttons Footer */}
      <div className="flex items-center justify-between pt-6 border-t border-slate-200">
        <Button
          variant="outline"
          onClick={handlePrevStep}
          disabled={currentStep === 1}
          icon={<ArrowLeft className="w-4 h-4" />}
        >
          Previous
        </Button>

        <div className="flex items-center gap-3">
          {currentStep < 5 ? (
            <Button
              variant="primary"
              onClick={handleNextStep}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Continue to Step {currentStep + 1}
            </Button>
          ) : (
            <Button
              variant="success"
              size="lg"
              onClick={handleSaveCalculation}
              icon={<Save className="w-5 h-5" />}
              className="shadow-lg shadow-emerald-600/20 font-bold"
            >
              Save & View Final Result
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
