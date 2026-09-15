import React, { useState } from 'react';
import { 
  Users, 
  Calculator, 
  MessageSquare, 
  Award, 
  ArrowRight, 
  Search, 
  Eye, 
  Trash2, 
  TrendingUp, 
  BookOpen, 
  PlusCircle, 
  Sparkles,
  FileSpreadsheet
} from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';

export const DashboardPage: React.FC = () => {
  const { 
    history, 
    students, 
    setCurrentPage,
    startDirectCalcForStudent, 
    startIndirectCalcForStudent,
    navigateToResult,
    deleteHistoryRecord
  } = useAssessment();

  const [searchTerm, setSearchTerm] = useState('');

  // Calculations count
  const directCalcs = history.filter(h => h.method === 'Direct');
  const indirectCalcs = history.filter(h => h.method === 'Indirect');
  
  const totalScoreSum = history.reduce((sum, h) => sum + h.finalMark, 0);
  const avgScore = history.length > 0 ? (totalScoreSum / history.length).toFixed(1) : '78.4';

  const filteredHistory = history.filter(h => 
    h.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.registerNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.courseCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 text-white p-6 sm:p-8 shadow-xl shadow-brand-900/10">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-200 text-xs font-semibold backdrop-blur-md mb-3 border border-white/10">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Academic Assessment Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Academic Mark Calculator
          </h2>
          <p className="mt-2 text-brand-100 text-sm sm:text-base leading-relaxed">
            Calculate and manage student academic marks using Direct & Indirect methods or upload class Excel files for consolidated CO attainment analysis.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="primary"
              size="md"
              icon={<FileSpreadsheet className="w-4 h-4" />}
              onClick={() => setCurrentPage('excel-workflow')}
              className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg font-bold"
            >
              Excel Batch Workflow (New)
            </Button>
            <Button
              variant="secondary"
              size="md"
              icon={<Calculator className="w-4 h-4" />}
              onClick={() => startDirectCalcForStudent()}
              className="bg-brand-800/80 text-white hover:bg-brand-800 border border-brand-600/50"
            >
              Single Student Calculation
            </Button>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 top-0 hidden lg:flex items-center justify-center opacity-10 pr-12 pointer-events-none">
          <BookOpen className="w-80 h-80 text-white" />
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="border-l-4 border-l-brand-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Students
              </p>
              <h4 className="text-2xl font-extrabold text-slate-900 mt-1">
                {students.length || 120}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <span className="text-emerald-600 font-semibold">+12</span> enrolled this term
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-sky-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Direct Calculations
              </p>
              <h4 className="text-2xl font-extrabold text-slate-900 mt-1">
                {directCalcs.length || 86}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Internal & Semester exams
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
              <Calculator className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Indirect Calculations
              </p>
              <h4 className="text-2xl font-extrabold text-slate-900 mt-1">
                {indirectCalcs.length || 34}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Feedback score assessments
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <MessageSquare className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Average Final Mark
              </p>
              <h4 className="text-2xl font-extrabold text-slate-900 mt-1">
                {avgScore} <span className="text-xs text-slate-400 font-normal">/ 100</span>
              </h4>
              <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1 font-semibold">
                <TrendingUp className="w-3 h-3" /> Standard performance
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Calculation Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Quick Calculation</h3>
            <p className="text-xs text-slate-500">Select an assessment evaluation method to compute marks</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Direct Calculation */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between group border-l-4 border-l-brand-600">
            <div>
              <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center mb-4 group-hover:scale-110 transition duration-200">
                <Calculator className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Direct Calculation</h4>
              <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                Calculate marks using Midsem 1 (100), Midsem 2 (100) aggregated into 40 marks, and Semester Examination (100) converted to 60 marks.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-slate-100 font-medium text-slate-600">Written (60)</span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 font-medium text-slate-600">Internal (40)</span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 font-medium text-slate-600">Semester Exam (60)</span>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <Button
                variant="primary"
                onClick={() => startDirectCalcForStudent()}
                icon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                Start Direct Calculation
              </Button>
            </div>
          </div>

          {/* Card 2: Indirect Calculation */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between group border-l-4 border-l-sky-500">
            <div>
              <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-4 group-hover:scale-110 transition duration-200">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Indirect Calculation</h4>
              <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                Calculate assessment marks based on student and course feedback criteria rating scales (1 to 5 ratings across 6 key educational metrics).
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-slate-100 font-medium text-slate-600">Teaching Quality</span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 font-medium text-slate-600">Syllabus Coverage</span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 font-medium text-slate-600">Exit Feedback</span>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <Button
                variant="outline"
                onClick={() => startIndirectCalcForStudent()}
                icon={<ArrowRight className="w-4 h-4 text-brand-600" />}
                className="w-full sm:w-auto border-slate-300 text-brand-700 hover:bg-brand-50"
              >
                Start Indirect Calculation
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Calculations Table */}
      <Card
        title="Recent Calculations"
        subtitle="Latest student mark calculations recorded in the system"
        action={
          <div className="w-64">
            <Input
              placeholder="Search student, reg no, course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              prefix={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Register No</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Final Mark</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 text-sm">
                    No calculations found.
                  </td>
                </tr>
              ) : (
                filteredHistory.slice(0, 6).map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/80 transition duration-150">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {record.studentName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                      {record.registerNumber}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      <span className="font-semibold">{record.courseCode}</span> - {record.courseName}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={record.method === 'Direct' ? 'brand' : 'info'} size="sm">
                        {record.method}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {record.finalMark} / 100
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={record.status === 'PASS' ? 'success' : 'danger'}
                        size="sm"
                      >
                        {record.grade} ({record.status})
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {record.date}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Eye className="w-3.5 h-3.5 text-brand-600" />}
                          onClick={() => navigateToResult(record)}
                        >
                          View
                        </Button>
                        <button
                          onClick={() => deleteHistoryRecord(record.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          title="Delete record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
