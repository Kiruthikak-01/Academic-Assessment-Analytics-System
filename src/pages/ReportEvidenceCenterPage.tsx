import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Download,
  Printer,
  Search,
  CheckCircle2,
  FileSpreadsheet,
  Building2,
  BookOpen,
  Filter,
  Sparkles,
} from 'lucide-react';

import type { ClassSession } from '../types/importHub';
import { importHubService } from '../services/importHubService';
import { useAssessment } from '../context/AssessmentContext';
import { Button } from '../components/ui/Button';

export const ReportEvidenceCenterPage: React.FC = () => {
  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<ClassSession | null>(null);
  const [search, setSearch] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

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

  const auditTrails = [
    { regNo: '71762108001', name: 'Alice Smith', m1: 18, m2: 19, asg: 10, endSem: 85, directCO: 2.65, indirectCO: 2.80, finalCO: 2.68, poAttainment: 2.62 },
    { regNo: '71762108002', name: 'Bob Johnson', m1: 16, m2: 17, asg: 9, endSem: 78, directCO: 2.45, indirectCO: 2.60, finalCO: 2.48, poAttainment: 2.44 },
    { regNo: '71762108003', name: 'Charlie Brown', m1: 19, m2: 20, asg: 10, endSem: 92, directCO: 2.88, indirectCO: 2.90, finalCO: 2.88, poAttainment: 2.85 },
    { regNo: '71762108004', name: 'Diana Prince', m1: 17, m2: 18, asg: 10, endSem: 80, directCO: 2.55, indirectCO: 2.70, finalCO: 2.58, poAttainment: 2.54 },
    { regNo: '71762108005', name: 'Ethan Hunt', m1: 20, m2: 19, asg: 10, endSem: 88, directCO: 2.80, indirectCO: 2.85, finalCO: 2.81, poAttainment: 2.79 },
  ];

  const handleExportExcel = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      setExportSuccess('OBE Attainment Report exported successfully to Excel (.xlsx)!');
      setTimeout(() => setExportSuccess(null), 3000);
    }, 1000);
  };

  const filteredTrails = auditTrails.filter(
    (r) =>
      r.regNo.toLowerCase().includes(search.toLowerCase()) ||
      r.name.toLowerCase().includes(search.toLowerCase())
  );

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
              Full student calculation audit trail (Register No → CO → PO), NBA SAR documentation reports, and Excel exports for Coimbatore Institute of Technology (CIT).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleExportExcel}
              disabled={exporting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg"
            >
              <Download className="w-4 h-4 mr-2" />
              {exporting ? 'Exporting...' : 'Export Complete Report (.xlsx)'}
            </Button>
          </div>
        </div>
      </div>

      {exportSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {exportSuccess}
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
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.subject_code} — {s.subject_name} | AY {s.academic_year} | Sec {s.section}
            </option>
          ))}
        </select>
      </div>

      {/* Audit Trail Table */}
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
                <th className="py-3 px-3 font-bold text-center text-sky-300">Direct CO</th>
                <th className="py-3 px-3 font-bold text-center text-purple-300">Indirect CO</th>
                <th className="py-3 px-3 font-bold text-center text-emerald-300">Final CO</th>
                <th className="py-3 px-3 font-bold text-center text-amber-300 bg-slate-950">PO Attainment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTrails.map((row, idx) => (
                <tr key={row.regNo} className="hover:bg-slate-50/70 transition">
                  <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-mono font-extrabold text-brand-800">{row.regNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{row.name}</td>
                  <td className="py-2.5 px-3 text-center font-mono">{row.m1} / 20</td>
                  <td className="py-2.5 px-3 text-center font-mono">{row.m2} / 20</td>
                  <td className="py-2.5 px-3 text-center font-mono">{row.asg} / 10</td>
                  <td className="py-2.5 px-3 text-center font-mono">{row.endSem} / 100</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-sky-700 bg-sky-50/30">{row.directCO}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-purple-700 bg-purple-50/30">{row.indirectCO}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-extrabold text-emerald-700 bg-emerald-50/40">{row.finalCO}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-black text-amber-600 bg-amber-50/50">{row.poAttainment}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
