import React, { useState } from 'react';
import { 
  MessageSquare, 
  Star, 
  Save, 
  Sparkles, 
  UserCheck, 
  TrendingUp, 
  Award, 
  CheckCircle2 
} from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { Student, IndirectAssessment, IndirectFeedbackCriterion } from '../types/assessment';
import { calculateIndirectFeedback } from '../services/calculationService';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';

export const IndirectCalcPage: React.FC = () => {
  const { 
    students, 
    activeCalcStudent, 
    addHistoryRecord, 
    navigateToResult 
  } = useAssessment();

  // Student details state
  const [student, setStudent] = useState<Student>({
    id: activeCalcStudent?.id || `std-${Date.now()}`,
    name: activeCalcStudent?.name || 'Priya Sharma',
    registerNumber: activeCalcStudent?.registerNumber || '71762108002',
    department: activeCalcStudent?.department || 'Artificial Intelligence & Data Science',
    programme: activeCalcStudent?.programme || 'B.Tech.',
    semester: activeCalcStudent?.semester || 'V',
    section: activeCalcStudent?.section || 'A',
    academicYear: activeCalcStudent?.academicYear || '2025-2026',
    courseCode: activeCalcStudent?.courseCode || 'AD501',
    courseName: activeCalcStudent?.courseName || 'Deep Learning & Neural Networks',
    facultyName: activeCalcStudent?.facultyName || 'Dr. S. Meenakshi'
  });

  const [numberOfResponses, setNumberOfResponses] = useState<number>(48);
  const [feedbackCategory, setFeedbackCategory] = useState<string>('End-Semester Course Exit Survey');

  // Feedback criteria rating states (1 to 5 scale)
  const [criteria, setCriteria] = useState<IndirectFeedbackCriterion[]>([
    { id: 'c1', name: 'Teaching Effectiveness', rating: 5 },
    { id: 'c2', name: 'Course Content & Syllabus Coverage', rating: 4 },
    { id: 'c3', name: 'Communication & Clarity', rating: 5 },
    { id: 'c4', name: 'Subject Knowledge', rating: 5 },
    { id: 'c5', name: 'Classroom Engagement & Interaction', rating: 4 },
    { id: 'c6', name: 'Assessment & Feedback Quality', rating: 4 }
  ]);

  const updateRating = (id: string, rating: number) => {
    setCriteria(prev => prev.map(c => c.id === id ? { ...c, rating } : c));
  };

  const ratingsArray = criteria.map(c => c.rating);
  const { averageRating, percentage, indirectMark100, grade, status } = calculateIndirectFeedback(ratingsArray);

  const handleSaveIndirectCalc = () => {
    const indirectRecord: IndirectAssessment = {
      id: `ind-${Date.now()}`,
      student,
      feedbackScore: averageRating,
      numberOfResponses,
      feedbackCategory,
      criteria,
      feedbackPercentage: percentage,
      indirectAssessmentMark100: indirectMark100,
      grade,
      status,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    const historyItem = {
      id: indirectRecord.id,
      studentName: student.name,
      registerNumber: student.registerNumber,
      courseCode: student.courseCode,
      courseName: student.courseName,
      semester: student.semester,
      method: 'Indirect' as const,
      finalMark: indirectMark100,
      grade,
      status,
      date: indirectRecord.createdAt,
      rawRecord: { method: 'INDIRECT' as const, data: indirectRecord }
    };

    addHistoryRecord(historyItem);
    navigateToResult(historyItem);
  };

  const ratingDescriptions: Record<number, { text: string; color: string }> = {
    1: { text: 'Poor (1)', color: 'text-rose-600 bg-rose-50 border-rose-200' },
    2: { text: 'Fair (2)', color: 'text-amber-600 bg-amber-50 border-amber-200' },
    3: { text: 'Good (3)', color: 'text-sky-600 bg-sky-50 border-sky-200' },
    4: { text: 'Very Good (4)', color: 'text-brand-600 bg-brand-50 border-brand-200' },
    5: { text: 'Excellent (5)', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Banner Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 border-l-4 border-l-sky-500">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="info">Indirect Method</Badge>
            <span className="text-xs font-semibold text-slate-400">Feedback Evaluation</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
            Indirect Mark Calculation
          </h2>
          <p className="text-slate-600 text-sm mt-1">
            Calculate assessment marks based on student and course exit feedback scores.
          </p>
        </div>

        {/* Dynamic Summary Card */}
        <div className="px-5 py-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
            <Star className="w-6 h-6 fill-sky-600" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold uppercase">Indirect Mark</div>
            <div className="text-2xl font-black text-slate-900">{indirectMark100} / 100</div>
            <div className="text-[11px] text-slate-500">Avg Rating: {averageRating} / 5 ({percentage}%)</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feedback Form Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Student Info Card */}
          <Card
            title={
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-sky-600" />
                <span>Student & Course Context</span>
              </div>
            }
          >
            {students.length > 0 && (
              <div className="mb-4">
                <Select
                  label="Quick Select Student"
                  options={[
                    { label: '-- Select Student --', value: '' },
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <Input
                label="Student Name"
                value={student.name}
                onChange={e => setStudent({ ...student, name: e.target.value })}
              />
              <Input
                label="Register Number"
                value={student.registerNumber}
                onChange={e => setStudent({ ...student, registerNumber: e.target.value })}
              />
              <Input
                label="Department"
                value={student.department}
                onChange={e => setStudent({ ...student, department: e.target.value })}
              />
              <Input
                label="Course Code & Name"
                value={`${student.courseCode} - ${student.courseName}`}
                onChange={e => setStudent({ ...student, courseName: e.target.value })}
              />
              <Input
                label="Faculty Name"
                value={student.facultyName}
                onChange={e => setStudent({ ...student, facultyName: e.target.value })}
              />
              <Input
                label="Feedback Category"
                value={feedbackCategory}
                onChange={e => setFeedbackCategory(e.target.value)}
              />
              <Input
                label="Total Student Responses"
                type="number"
                value={numberOfResponses}
                onChange={e => setNumberOfResponses(parseInt(e.target.value) || 0)}
                suffix="responses"
              />
            </div>
          </Card>

          {/* Feedback Rating Criteria */}
          <Card
            title="Course & Teaching Feedback Evaluation Criteria"
            subtitle="Rate each assessment metric on a 1 (Poor) to 5 (Excellent) scale"
          >
            <div className="space-y-6">
              {criteria.map((item, index) => (
                <div key={item.id} className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">
                      {index + 1}. {item.name}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-md border ${ratingDescriptions[item.rating].color}`}>
                      {ratingDescriptions[item.rating].text}
                    </span>
                  </div>

                  {/* Rating Selector Buttons (1 to 5) */}
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map(val => {
                      const isSelected = item.rating === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => updateRating(item.id, val)}
                          className={`py-2 px-3 rounded-lg border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                            isSelected
                              ? 'bg-sky-600 text-white border-sky-600 shadow-md scale-105'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isSelected ? 'fill-white' : 'fill-slate-300'}`} />
                          <span>{val}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Calculation Preview Sidebar */}
        <div className="space-y-6">
          <Card title="Indirect Assessment Preview">
            <div className="space-y-6">
              {/* Score Metric Circular Gauge */}
              <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-b from-sky-50 to-white rounded-2xl border border-sky-100 text-center">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                  Calculated Indirect Score
                </span>
                <div className="text-4xl font-black text-slate-900 mt-2">
                  {indirectMark100} <span className="text-lg text-slate-400 font-normal">/ 100</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant={status === 'PASS' ? 'success' : 'danger'} size="lg">
                    Grade {grade} ({status})
                  </Badge>
                </div>
              </div>

              {/* Breakdown metrics */}
              <div className="space-y-4 text-xs">
                <ProgressBar
                  label="Average Rating (Scale 1 - 5)"
                  sublabel={`${averageRating} / 5`}
                  value={(averageRating / 5) * 100}
                  color="sky"
                />

                <ProgressBar
                  label="Feedback Score Percentage"
                  sublabel={`${percentage}%`}
                  value={percentage}
                  color="emerald"
                />

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Sample Size:</span>
                    <span className="font-bold text-slate-900">{numberOfResponses} Feedback Form Responses</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Category:</span>
                    <span className="font-bold text-slate-900">{feedbackCategory}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <Button
                variant="primary"
                size="lg"
                onClick={handleSaveIndirectCalc}
                icon={<Save className="w-5 h-5" />}
                className="w-full bg-sky-600 hover:bg-sky-700 shadow-lg shadow-sky-600/20 font-bold"
              >
                Save & View Result
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
