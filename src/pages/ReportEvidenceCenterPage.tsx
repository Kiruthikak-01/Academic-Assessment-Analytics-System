import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Download,
  Search,
  CheckCircle2,
  FileSpreadsheet,
  Filter,
  AlertTriangle,
  BarChart3,
  TrendingUp,
  ArrowRight,
  Sparkles,
  BookOpen,
} from 'lucide-react';

import type { ClassSession } from '../types/importHub';
import { importHubService } from '../services/importHubService';
import { useAssessment } from '../context/AssessmentContext';
import { Button } from '../components/ui/Button';
import { generateConsolidatedExcelWorkbook } from '../services/excelService';
import type {
  ConsolidatedCalculationOutput,
  StudentCalculatedResult,
  COAttainmentSummary,
  POAttainmentSummary,
} from '../types/excelWorkflow';

type ActiveTab = 'audit' | 'co' | 'po';

export const ReportEvidenceCenterPage: React.FC = () => {
  const { consolidatedOutput, setCurrentPage } = useAssessment();

  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<ClassSession | null>(null);
  const [search, setSearch] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('audit');

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await importHubService.getSessions();
      setSessions(data);
      if (data.length > 0) {
        setSelectedSession(data[0]);
      }
    } catch (err) {
      console.warn('Backend error:', err);
    }
  };

  const hasData = !!consolidatedOutput;
  const studentResults: StudentCalculatedResult[] = consolidatedOutput?.studentResults || [];
  const coAttainments: COAttainmentSummary[] = consolidatedOutput?.coAttainments || [];
  const poAttainments: POAttainmentSummary[] = consolidatedOutput?.poAttainments || [];

  const handleExportExcel = () => {
    if (!consolidatedOutput) return;
    setExporting(true);
    try {
      generateConsolidatedExcelWorkbook(consolidatedOutput);
      setExportSuccess(
        `OBE Report exported successfully! File: OBE_Report_${consolidatedOutput.courseSetup.courseCode}_${consolidatedOutput.courseSetup.academicYear}.xlsx`
      );
    } catch (err: any) {
      setExportSuccess(`Export failed: ${err.message || 'Unknown error'}`);
    } finally {
      setExporting(false);
      setTimeout(() => setExportSuccess(null), 5000);
    }
  };

  const filteredStudents = studentResults.filter(
    (r) =>
      r.registerNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.studentName.toLowerCase().includes(search.toLowerCase())
  );

  const tabItems: { key: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { key: 'audit', label: 'Student Audit Trail', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { key: 'co', label: 'CO Attainment', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'po', label: 'PO / PSO Attainment', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-brand-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold mb-2">
              <FileCheck2 className="w-3.5 h-3.5" /> Module 6: Report & Evidence Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              OBE Calculation Audit Trail & Export Center
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl leading-relaxed">
              Full student calculation audit trail (Register No → CO → PO), NBA SAR documentation reports, and
              Excel exports for Coimbatore Institute of Technology (CIT).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleExportExcel}
              disabled={exporting || !hasData}
              className={`font-bold px-5 py-2.5 rounded-xl shadow-lg ${
                hasData
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Download className="w-4 h-4 mr-2" />
              {exporting ? 'Exporting...' : 'Export Complete Report (.xlsx)'}
            </Button>
          </div>
        </div>

        {/* Summary stats when data is available */}
        {hasData && (
          <div className="mt-6 pt-5 border-t border-slate-700/50 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 rounded-xl px-4 py-3 border border-slate-700/40">
              <div className="text-2xl font-black text-brand-400">{studentResults.length}</div>
              <div className="text-[11px] text-slate-400 font-medium">Students</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl px-4 py-3 border border-slate-700/40">
              <div className="text-2xl font-black text-sky-400">{coAttainments.length}</div>
              <div className="text-[11px] text-slate-400 font-medium">Course Outcomes</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl px-4 py-3 border border-slate-700/40">
              <div className="text-2xl font-black text-purple-400">{poAttainments.filter(p => p.category === 'PO').length}</div>
              <div className="text-[11px] text-slate-400 font-medium">Program Outcomes</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl px-4 py-3 border border-slate-700/40">
              <div className="text-2xl font-black text-amber-400">{poAttainments.filter(p => p.category === 'PSO').length}</div>
              <div className="text-[11px] text-slate-400 font-medium">PSOs</div>
            </div>
          </div>
        )}
      </div>

      {exportSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {exportSuccess}
        </div>
      )}

      {/* No Data Warning */}
      {!hasData && (
        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            No Calculation Data Available
          </div>
          <p className="text-xs leading-relaxed text-amber-700">
            You need to run the Excel-Based Calculation Workflow first (Module 3 → Excel Hub) to generate student results, CO attainments, and PO/PSO data. 
            Once calculated, the data will appear here and the Export button will be enabled.
          </p>
          <Button
            onClick={() => setCurrentPage('excel-workflow')}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
          >
            <ArrowRight className="w-3.5 h-3.5 mr-1.5" />
            Go to Excel Workflow
          </Button>
        </div>
      )}

      {/* Session Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-rose-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">Select Academic Course Session</h3>
            <p className="text-xs text-slate-500">Filters calculation trail for NBA & NAAC accreditation portfolio</p>
          </div>
        </div>

        <select
          className="bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-rose-500"
          value={selectedSession?.id ?? ''}
          onChange={(e) => {
            const found = sessions.find((s) => s.id === Number(e.target.value));
            if (found) setSelectedSession(found);
          }}
        >
          {sessions.length === 0 && <option value="">No sessions loaded</option>}
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.subject_code} — {s.subject_name} | AY {s.academic_year} | Sec {s.section}
            </option>
          ))}
        </select>
      </div>

      {/* Tabs */}
      {hasData && (
        <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-xs flex gap-1">
          {tabItems.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.key
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Tab Content */}
      {hasData && activeTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-rose-600" />
                Complete Register-No → CO → PO Audit Trail
              </h3>
              <p className="text-xs text-slate-500">
                Traceable marks, direct/indirect attainment, final CO, and PO rollup values per student
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search register no..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="min-w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white border-b border-slate-800">
                  <th className="py-3 px-3 font-bold w-8">#</th>
                  <th className="py-3 px-3 font-bold">Register Number</th>
                  <th className="py-3 px-3 font-bold">Student Name</th>
                  <th className="py-3 px-3 font-bold text-center">M1 Marks</th>
                  <th className="py-3 px-3 font-bold text-center">M2 Marks</th>
                  <th className="py-3 px-3 font-bold text-center">Asg Marks</th>
                  <th className="py-3 px-3 font-bold text-center">End-Sem</th>
                  <th className="py-3 px-3 font-bold text-center">Internal (40)</th>
                  <th className="py-3 px-3 font-bold text-center">Semester (60)</th>
                  <th className="py-3 px-3 font-bold text-center text-emerald-300">Final (100)</th>
                  <th className="py-3 px-3 font-bold text-center text-amber-300">Grade</th>
                  <th className="py-3 px-3 font-bold text-center text-sky-300 bg-slate-950">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((row, idx) => (
                  <tr key={row.registerNumber} className="hover:bg-slate-50/70 transition">
                    <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-mono font-extrabold text-brand-800">{row.registerNumber}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{row.studentName}</td>
                    <td className="py-2.5 px-3 text-center font-mono">{row.m1Raw}</td>
                    <td className="py-2.5 px-3 text-center font-mono">{row.m2Raw}</td>
                    <td className="py-2.5 px-3 text-center font-mono">{row.assignmentRaw}</td>
                    <td className="py-2.5 px-3 text-center font-mono">{row.semesterRaw}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-purple-700 bg-purple-50/30">{row.internal40Score}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-sky-700 bg-sky-50/30">{row.semester60Score}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-extrabold text-emerald-700 bg-emerald-50/40">{row.final100Mark}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-black text-amber-600">{row.grade}</td>
                    <td className={`py-2.5 px-3 text-center font-mono font-bold ${row.status === 'PASS' ? 'text-emerald-600 bg-emerald-50/50' : 'text-red-600 bg-red-50/50'}`}>
                      {row.status}
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={12} className="py-8 text-center text-slate-400 text-sm">
                      No students match the search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CO Attainment Tab */}
      {hasData && activeTab === 'co' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-sky-600" />
            Course Outcome (CO) Attainment Summary
          </h3>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="min-w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white border-b border-slate-800">
                  <th className="py-3 px-3 font-bold">CO ID</th>
                  <th className="py-3 px-3 font-bold">Description</th>
                  <th className="py-3 px-3 font-bold text-center text-sky-300">Direct %</th>
                  <th className="py-3 px-3 font-bold text-center text-sky-300">Direct Level</th>
                  <th className="py-3 px-3 font-bold text-center text-purple-300">Indirect %</th>
                  <th className="py-3 px-3 font-bold text-center text-purple-300">Indirect Level</th>
                  <th className="py-3 px-3 font-bold text-center text-emerald-300">Final %</th>
                  <th className="py-3 px-3 font-bold text-center text-amber-300 bg-slate-950">Final Level (0-3)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coAttainments.map((co) => (
                  <tr key={co.coId} className="hover:bg-slate-50/70 transition">
                    <td className="py-2.5 px-3 font-extrabold text-slate-900">{co.coId}</td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate">{co.coDescription}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-sky-700">{co.directAttainmentPercentage}%</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-sky-700 bg-sky-50/30">{co.directAttainmentLevel}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-purple-700">{co.indirectAttainmentPercentage}%</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-purple-700 bg-purple-50/30">{co.indirectAttainmentLevel}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-extrabold text-emerald-700">{co.finalAttainmentPercentage}%</td>
                    <td className="py-2.5 px-3 text-center font-mono font-black text-amber-600 bg-amber-50/50">{co.finalAttainmentLevel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PO / PSO Attainment Tab */}
      {hasData && activeTab === 'po' && (
        <div className="space-y-6">
          {/* PO Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              Program Outcome (PO) Attainment — PO1 to PO12
            </h3>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="min-w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white border-b border-slate-800">
                    <th className="py-3 px-3 font-bold">PO ID</th>
                    <th className="py-3 px-3 font-bold">PO Name</th>
                    <th className="py-3 px-3 font-bold text-center">Correlated COs</th>
                    <th className="py-3 px-3 font-bold text-center text-emerald-300">Attainment Level (0-3)</th>
                    <th className="py-3 px-3 font-bold text-center text-amber-300">Attainment %</th>
                    <th className="py-3 px-3 font-bold text-center bg-slate-950">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {poAttainments
                    .filter((p) => p.category === 'PO')
                    .map((po) => (
                      <tr key={po.poId} className="hover:bg-slate-50/70 transition">
                        <td className="py-2.5 px-3 font-extrabold text-slate-900">{po.poId}</td>
                        <td className="py-2.5 px-3 text-slate-600">{po.poName}</td>
                        <td className="py-2.5 px-3 text-center font-mono text-slate-700">{po.totalCorrelatedCOs}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-extrabold text-emerald-700 bg-emerald-50/40">{po.attainmentLevel}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-amber-600">{po.attainmentPercentage}%</td>
                        <td className={`py-2.5 px-3 text-center font-bold text-xs ${
                          po.levelRating === 'HIGH'
                            ? 'text-emerald-700 bg-emerald-50'
                            : po.levelRating === 'MODERATE'
                            ? 'text-amber-700 bg-amber-50'
                            : po.levelRating === 'LOW'
                            ? 'text-orange-700 bg-orange-50'
                            : 'text-red-700 bg-red-50'
                        }`}>
                          {po.levelRating}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* PSO Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              Program Specific Outcome (PSO) Attainment
            </h3>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="min-w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white border-b border-slate-800">
                    <th className="py-3 px-3 font-bold">PSO ID</th>
                    <th className="py-3 px-3 font-bold">PSO Name</th>
                    <th className="py-3 px-3 font-bold text-center">Correlated COs</th>
                    <th className="py-3 px-3 font-bold text-center text-emerald-300">Attainment Level (0-3)</th>
                    <th className="py-3 px-3 font-bold text-center text-amber-300">Attainment %</th>
                    <th className="py-3 px-3 font-bold text-center bg-slate-950">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {poAttainments
                    .filter((p) => p.category === 'PSO')
                    .map((pso) => (
                      <tr key={pso.poId} className="hover:bg-slate-50/70 transition">
                        <td className="py-2.5 px-3 font-extrabold text-slate-900">{pso.poId}</td>
                        <td className="py-2.5 px-3 text-slate-600">{pso.poName}</td>
                        <td className="py-2.5 px-3 text-center font-mono text-slate-700">{pso.totalCorrelatedCOs}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-extrabold text-emerald-700 bg-emerald-50/40">{pso.attainmentLevel}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-amber-600">{pso.attainmentPercentage}%</td>
                        <td className={`py-2.5 px-3 text-center font-bold text-xs ${
                          pso.levelRating === 'HIGH'
                            ? 'text-emerald-700 bg-emerald-50'
                            : pso.levelRating === 'MODERATE'
                            ? 'text-amber-700 bg-amber-50'
                            : pso.levelRating === 'LOW'
                            ? 'text-orange-700 bg-orange-50'
                            : 'text-red-700 bg-red-50'
                        }`}>
                          {pso.levelRating}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
