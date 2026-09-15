import React from 'react';
import { 
  Printer, 
  Download, 
  ArrowLeft, 
  BookOpen, 
  Award, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Sparkles, 
  Calculator, 
  MessageSquare 
} from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { DirectAssessment, IndirectAssessment } from '../types/assessment';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ScoreDonutChart } from '../components/ui/ScoreDonutChart';

export const ResultDetailPage: React.FC = () => {
  const { selectedRecord, setCurrentPage } = useAssessment();

  if (!selectedRecord) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-slate-500 text-sm">No calculation record selected.</p>
        <Button variant="primary" onClick={() => setCurrentPage('history')}>
          Back to History
        </Button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const isDirect = selectedRecord.rawRecord.method === 'DIRECT';
  const directData = isDirect ? (selectedRecord.rawRecord.data as DirectAssessment) : null;
  const indirectData = !isDirect ? (selectedRecord.rawRecord.data as IndirectAssessment) : null;

  return (
    <div className="space-y-8 pb-12">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Button
          variant="outline"
          icon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => setCurrentPage('history')}
        >
          Back to History
        </Button>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            icon={<Download className="w-4 h-4" />}
            onClick={handlePrint}
          >
            Download PDF
          </Button>

          <Button
            variant="primary"
            icon={<Printer className="w-4 h-4" />}
            onClick={handlePrint}
            className="shadow-md font-bold"
          >
            Print Academic Report
          </Button>
        </div>
      </div>

      {/* Main Printable Academic Result Sheet */}
      <div className="print-card bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-8">
        {/* Academic Header */}
        <div className="border-b-2 border-slate-900 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-900 text-white flex items-center justify-center font-black text-xl shadow-md">
              MF
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
                ACADEMIC RESULT STATEMENT
              </h1>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                MarkFlow Assessment Evaluation System
              </p>
            </div>
          </div>

          <div className="text-right text-xs text-slate-600">
            <div className="font-bold text-slate-900 text-sm">Date: {selectedRecord.date}</div>
            <div>Evaluation Method: <span className="font-bold text-brand-700">{selectedRecord.method} Assessment</span></div>
            <div>Record ID: <span className="font-mono text-[11px] text-slate-500">{selectedRecord.id}</span></div>
          </div>
        </div>

        {/* Student & Course Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase text-[10px]">Student Name</span>
            <div className="font-bold text-slate-900 text-sm mt-0.5">{selectedRecord.studentName}</div>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase text-[10px]">Register Number</span>
            <div className="font-mono font-bold text-brand-700 text-sm mt-0.5">{selectedRecord.registerNumber}</div>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase text-[10px]">Course Code & Name</span>
            <div className="font-bold text-slate-900 mt-0.5">{selectedRecord.courseCode} — {selectedRecord.courseName}</div>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase text-[10px]">Semester & Term</span>
            <div className="font-bold text-slate-900 mt-0.5">Semester {selectedRecord.semester}</div>
          </div>
        </div>

        {/* DIRECT ASSESSMENT DETAILED BREAKDOWN */}
        {isDirect && directData && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
              Detailed Direct Assessment Component Breakdown
            </h3>

            {/* Midsem 1 & Midsem 2 Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 border-r border-slate-200">Assessment Component</th>
                    <th className="p-3 border-r border-slate-200 text-center">Midsem 1 Marks</th>
                    <th className="p-3 border-r border-slate-200 text-center">Midsem 2 Marks</th>
                    <th className="p-3 text-center">Maximum Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3 font-semibold border-r border-slate-200">Written Examination — Part A (2-Mark Questions)</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem1.written.partA.totalObtained}</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem2.written.partA.totalObtained}</td>
                    <td className="p-3 text-center font-bold">20</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold border-r border-slate-200">Written Examination — Part B (Descriptive)</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem1.written.partB.totalObtained}</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem2.written.partB.totalObtained}</td>
                    <td className="p-3 text-center font-bold">40</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="p-3 border-r border-slate-200">Written Examination Total Subtotal</td>
                    <td className="p-3 text-center border-r border-slate-200 text-brand-700">{directData.midsem1.written.totalObtained}</td>
                    <td className="p-3 text-center border-r border-slate-200 text-brand-700">{directData.midsem2.written.totalObtained}</td>
                    <td className="p-3 text-center font-extrabold">60</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold border-r border-slate-200">Internal Assessment — Assignments</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem1.internal.assignmentsTotalObtained}</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem2.internal.assignmentsTotalObtained}</td>
                    <td className="p-3 text-center font-bold">20</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold border-r border-slate-200">Internal Assessment — Tutorials</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem1.internal.tutorialsTotalObtained}</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem2.internal.tutorialsTotalObtained}</td>
                    <td className="p-3 text-center font-bold">10</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold border-r border-slate-200">Internal Assessment — Other Activities</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem1.internal.otherTotalObtained}</td>
                    <td className="p-3 text-center border-r border-slate-200">{directData.midsem2.internal.otherTotalObtained}</td>
                    <td className="p-3 text-center font-bold">10</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="p-3 border-r border-slate-200">Internal Assessment Total Subtotal</td>
                    <td className="p-3 text-center border-r border-slate-200 text-sky-700">{directData.midsem1.internal.totalObtained}</td>
                    <td className="p-3 text-center border-r border-slate-200 text-sky-700">{directData.midsem2.internal.totalObtained}</td>
                    <td className="p-3 text-center font-extrabold">40</td>
                  </tr>
                  <tr className="bg-brand-50 font-extrabold text-brand-900 border-t-2 border-brand-300">
                    <td className="p-3 border-r border-slate-200">MIDSEM TOTAL SCORE (100 SCALE)</td>
                    <td className="p-3 text-center border-r border-slate-200 text-sm">{directData.midsem1.totalObtained} / 100</td>
                    <td className="p-3 text-center border-r border-slate-200 text-sm">{directData.midsem2.totalObtained} / 100</td>
                    <td className="p-3 text-center text-sm">100</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Semester Exam Component */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="font-bold text-slate-700">Semester Examination Raw Score:</span>
                <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {directData.semesterExam.rawMarkObtained} / {directData.semesterExam.totalMax}
                </div>
              </div>
              <div>
                <span className="font-bold text-sky-700">Converted Semester Component (60 Weightage):</span>
                <div className="text-lg font-extrabold text-sky-800 mt-0.5">
                  {directData.semesterComponent60} / {directData.semesterExam.convertedMax}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* INDIRECT ASSESSMENT CRITERIA BREAKDOWN */}
        {!isDirect && indirectData && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
              Indirect Feedback Evaluation Breakdown
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 border-r border-slate-200">Criterion Name</th>
                    <th className="p-3 border-r border-slate-200 text-center">Rating Score</th>
                    <th className="p-3 text-center">Rating Scale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {indirectData.criteria.map((c, i) => (
                    <tr key={c.id}>
                      <td className="p-3 font-semibold border-r border-slate-200">{i + 1}. {c.name}</td>
                      <td className="p-3 text-center border-r border-slate-200 font-bold text-brand-700">{c.rating} / 5</td>
                      <td className="p-3 text-center text-slate-500">1 (Poor) to 5 (Excellent)</td>
                    </tr>
                  ))}
                  <tr className="bg-sky-50 font-bold">
                    <td className="p-3 border-r border-slate-200">AVERAGE FEEDBACK RATING SCORE</td>
                    <td className="p-3 text-center border-r border-slate-200 text-sky-800 text-sm font-extrabold">
                      {indirectData.feedbackScore} / 5
                    </td>
                    <td className="p-3 text-center text-sky-700 font-bold">{indirectData.feedbackPercentage}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* FINAL PROMINENT MARKS BANNER */}
        <div className="p-6 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              FINAL ACADEMIC EVALUATION MARK
            </span>
            <div className="text-5xl font-black text-white tracking-tight mt-1">
              {selectedRecord.finalMark} <span className="text-2xl text-slate-400 font-normal">/ 100</span>
            </div>
            {isDirect && (
              <div className="text-xs text-slate-300 mt-2">
                Composition: <span className="text-brand-300 font-bold">{directData?.midsemAggregate40} / 40 (Midsem Aggregate)</span> + <span className="text-sky-300 font-bold">{directData?.semesterComponent60} / 60 (Semester Exam)</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="px-5 py-3 bg-white/10 rounded-xl backdrop-blur-md text-center">
              <div className="text-[10px] text-slate-300 font-bold uppercase">GRADE</div>
              <div className="text-3xl font-black text-brand-400">{selectedRecord.grade}</div>
            </div>
            <div className="px-5 py-3 bg-white/10 rounded-xl backdrop-blur-md text-center">
              <div className="text-[10px] text-slate-300 font-bold uppercase">RESULT STATUS</div>
              <div className={`text-base font-extrabold ${selectedRecord.status === 'PASS' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {selectedRecord.status}
              </div>
            </div>
          </div>
        </div>

        {/* Signature Box */}
        <div className="pt-8 grid grid-cols-2 gap-8 text-xs text-slate-500">
          <div>
            <div className="h-10 border-b border-slate-300 mb-1" />
            <span>Faculty Evaluator Signature</span>
          </div>
          <div className="text-right">
            <div className="h-10 border-b border-slate-300 mb-1" />
            <span>Controller of Examinations / HOD</span>
          </div>
        </div>
      </div>
    </div>
  );
};
