import React, { useState } from 'react';
import { PlusCircle, BookOpen, ChevronDown, Users, Check, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { importHubService } from '../../services/importHubService';
import { DEPARTMENTS } from '../../constants/departments';
import type { ClassSession } from '../../types/importHub';

interface ClassSelectorBarProps {
  sessions: ClassSession[];
  selectedSession: ClassSession | null;
  onSessionSelect: (session: ClassSession) => void;
  onSessionsRefresh: () => void;
  studentCount: number;
}

const YEARS = ['2024-25', '2025-26', '2026-27', '2027-28'];
const STUDENT_YEARS = [1, 2, 3, 4];
const SECTIONS = ['A', 'B', 'C', 'D', 'E'];

export const ClassSelectorBar: React.FC<ClassSelectorBarProps> = ({
  sessions,
  selectedSession,
  onSessionSelect,
  onSessionsRefresh,
  studentCount,
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state for creating a new session
  const [form, setForm] = useState({
    subject_code: '',
    subject_name: '',
    academic_year: '2026-27',
    student_year: 3,
    section: 'A',
    department: 'Department of Artificial Intelligence & Data Science',
    faculty_name: '',
    student_list_raw: '', // newline-separated register numbers
  });

  const handleCreate = async () => {
    setError(null);
    if (!form.subject_code.trim() || !form.subject_name.trim()) {
      setError('Subject code and name are required.');
      return;
    }

    const lines = form.student_list_raw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const students = lines.map((l) => {
      const parts = l.split(',');
      return {
        register_no: parts[0]?.trim() ?? l,
        student_name: parts[1]?.trim() ?? '',
      };
    });

    setCreating(true);
    try {
      const session = await importHubService.createSession({
        subject_code: form.subject_code.trim(),
        subject_name: form.subject_name.trim(),
        academic_year: form.academic_year,
        student_year: form.student_year,
        section: form.section,
        department: form.department.trim(),
        faculty_name: form.faculty_name.trim(),
        students,
      });
      onSessionsRefresh();
      onSessionSelect(session);
      setShowCreateForm(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to create session');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Session selector */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Select Class Session
          </label>
          <div className="relative">
            <select
              className="w-full appearance-none bg-white border border-slate-300 rounded-lg pl-3 pr-8 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-400 transition"
              value={selectedSession?.id ?? ''}
              onChange={(e) => {
                const id = Number(e.target.value);
                const found = sessions.find((s) => s.id === id);
                if (found) onSessionSelect(found);
              }}
            >
              <option value="">— Choose a session —</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject_code} — {s.subject_name} | AY {s.academic_year} | Year {s.student_year} | Sec {s.section}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={<PlusCircle className="w-4 h-4" />}
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="self-end"
        >
          New Session
        </Button>
      </div>

      {/* Selected session info */}
      {selectedSession && (
        <div className="flex flex-wrap gap-3 p-3 bg-brand-50 border border-brand-200/60 rounded-xl">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand-600" />
            <span className="text-sm font-semibold text-brand-800">
              {selectedSession.subject_code}
            </span>
            <span className="text-sm text-brand-700">{selectedSession.subject_name}</span>
          </div>
          <span className="text-slate-400 text-sm hidden sm:inline">|</span>
          <span className="text-xs font-medium text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200">
            AY {selectedSession.academic_year}
          </span>
          <span className="text-xs font-medium text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200">
            Year {selectedSession.student_year}
          </span>
          <span className="text-xs font-medium text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200">
            Section {selectedSession.section}
          </span>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-slate-500">
            <Users className="w-3.5 h-3.5" />
            <span>
              {studentCount > 0
                ? `${studentCount} students in class list`
                : 'No students yet — add them below'}
            </span>
            {studentCount > 0 && <Check className="w-3.5 h-3.5 text-emerald-500" />}
          </div>
        </div>
      )}

      {/* Create form */}
      {showCreateForm && (
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800">Create New Class Session</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Subject Code *"
              placeholder="e.g. CS501"
              value={form.subject_code}
              onChange={(e) => setForm((f) => ({ ...f, subject_code: e.target.value }))}
            />
            <Input
              label="Subject Name *"
              placeholder="e.g. Data Structures"
              value={form.subject_name}
              onChange={(e) => setForm((f) => ({ ...f, subject_name: e.target.value }))}
            />
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year *</label>
              <select
                className="w-full appearance-none bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={form.academic_year}
                onChange={(e) => setForm((f) => ({ ...f, academic_year: e.target.value }))}
              >
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student Year *</label>
              <select
                className="w-full appearance-none bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={form.student_year}
                onChange={(e) => setForm((f) => ({ ...f, student_year: Number(e.target.value) }))}
              >
                {STUDENT_YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Section *</label>
              <select
                className="w-full appearance-none bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={form.section}
                onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))}
              >
                {SECTIONS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department *</label>
              <select
                className="w-full appearance-none bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Faculty Name"
              placeholder="e.g. Dr. Meenakshi"
              value={form.faculty_name}
              onChange={(e) => setForm((f) => ({ ...f, faculty_name: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Student Register Numbers{' '}
              <span className="font-normal text-slate-400">
                (one per line; optional name: REGNO, Name)
              </span>
            </label>
            <textarea
              className="w-full h-32 text-sm font-mono border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y"
              placeholder={`71762108001\n71762108002, Alice Kumar\n71762108003`}
              value={form.student_list_raw}
              onChange={(e) => setForm((f) => ({ ...f, student_list_raw: e.target.value }))}
            />
          </div>

          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => { setShowCreateForm(false); setError(null); }}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              onClick={handleCreate}
              disabled={creating}
            >
              {creating ? 'Creating…' : 'Create Session'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
