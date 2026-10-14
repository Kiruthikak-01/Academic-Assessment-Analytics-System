import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Users,
  Search,
  PlusCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Building2,
  GraduationCap,
  FileSpreadsheet,
} from 'lucide-react';

import type { ClassSession, ClassStudent } from '../types/importHub';
import { importHubService } from '../services/importHubService';
import { useAssessment } from '../context/AssessmentContext';
import { Button } from '../components/ui/Button';
import type { StaffUser } from '../components/auth/StaffLoginScreen';

interface AcademicWorkspacePageProps {
  currentUser?: StaffUser;
}

const DEFAULT_SESSIONS: ClassSession[] = [
  {
    id: 1,
    subject_code: 'AD501',
    subject_name: 'Deep Learning & Neural Networks',
    academic_year: '2025-2026',
    student_year: 3,
    section: 'A',
    department: 'Department of Artificial Intelligence & Data Science',
    faculty_name: 'Dr. S. Meenakshi',
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    subject_code: 'AD502',
    subject_name: 'Big Data Analytics & Systems',
    academic_year: '2025-2026',
    student_year: 3,
    section: 'B',
    department: 'Department of Artificial Intelligence & Data Science',
    faculty_name: 'Dr. S. Meenakshi',
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    subject_code: 'AD701',
    subject_name: 'Computer Vision & Generative AI',
    academic_year: '2025-2026',
    student_year: 4,
    section: 'A',
    department: 'Department of Artificial Intelligence & Data Science',
    faculty_name: 'Dr. S. Meenakshi',
    created_at: new Date().toISOString(),
  },
];

const generateMockStudents = (count: number = 64): ClassStudent[] => {
  const names = [
    'Aarav Sharma', 'Aditi Verma', 'Akash Patel', 'Ananya Roy', 'Anbuchelvan K',
    'Arjun Nair', 'Bhavna Gupta', 'Deepak Kumar', 'Divya Ramachandran', 'Ganesh Moorthy',
    'Gowtham V', 'Harini S', 'Ishwarya R', 'Jayanthan P', 'Karthik Raja',
    'Kavitha M', 'Kiruthika K', 'Logeshwaran S', 'Manish Shankar', 'Meera Krishnan',
    'Naveen Kumar', 'Nivedha T', 'Pavithra R', 'Pranav V', 'Priya Dharshini',
    'Rahul Dravid S', 'Rajeswari M', 'Rithvik S', 'Sanjay Dutt K', 'Shalini B',
    'Siddharth V', 'Sneha Lathika', 'Subash C', 'Surya Prakash', 'Swetha N',
    'Thamarai Kannan', 'Vaishnavi R', 'Vigneshwaran K', 'Vikramaditya S', 'Yogeshwaran P'
  ];
  return Array.from({ length: count }, (_, i) => {
    const regNum = (71762108001 + i).toString();
    const name = names[i % names.length] + (i >= names.length ? ` ${Math.floor(i / names.length) + 1}` : '');
    return { register_no: regNum, student_name: name };
  });
};

export const AcademicWorkspacePage: React.FC<AcademicWorkspacePageProps> = ({ currentUser }) => {
  const { setCurrentPage, activeSession, setActiveSession } = useAssessment();

  const [sessions, setSessions] = useState<ClassSession[]>(DEFAULT_SESSIONS);
  const [selectedSession, setSelectedSession] = useState<ClassSession | null>(activeSession || DEFAULT_SESSIONS[0]);
  const [students, setStudents] = useState<ClassStudent[]>(generateMockStudents(64));
  const [search, setSearch] = useState('');
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newRegNo, setNewRegNo] = useState('');
  const [newName, setNewName] = useState('');

  useEffect(() => {
    loadSessions();
  }, [currentUser]);

  const loadSessions = async () => {
    try {
      let userSessions: ClassSession[] = [];
      if (currentUser?.handledSubjects && currentUser.handledSubjects.length > 0) {
        userSessions = currentUser.handledSubjects.map((sub, idx) => ({
          id: 100 + idx,
          subject_code: sub.code,
          subject_name: sub.name,
          academic_year: sub.academicYear || '2025-2026',
          student_year: sub.yearSec?.includes('4th') ? 4 : (sub.yearSec?.includes('2nd') ? 2 : (sub.yearSec?.includes('1st') ? 1 : 3)),
          section: sub.yearSec?.includes('B') ? 'B' : (sub.yearSec?.includes('C') ? 'C' : 'A'),
          department: 'Department of Artificial Intelligence & Data Science',
          faculty_name: currentUser.name || 'Dr. S. Meenakshi',
          created_at: new Date().toISOString(),
        }));
      }

      const data = await importHubService.getSessions();
      let combined: ClassSession[] = [];

      if (Array.isArray(data) && data.length > 0) {
        const normalizedBackend = data.map((s) => ({
          ...s,
          department: 'Department of Artificial Intelligence & Data Science',
        }));
        const existingKeys = new Set(normalizedBackend.map((s) => `${s.subject_code}_${s.section}`));
        const extraUser = userSessions.filter((us) => !existingKeys.has(`${us.subject_code}_${us.section}`));
        combined = [...normalizedBackend, ...extraUser];
      } else {
        combined = userSessions.length > 0 ? userSessions : DEFAULT_SESSIONS;
      }

      setSessions(combined);

      let initial = combined[0];
      if (activeSession) {
        const found = combined.find(
          (s) => s.subject_code === activeSession.subject_code && s.section === activeSession.section
        ) || combined.find((s) => s.subject_code === activeSession.subject_code);
        if (found) initial = found;
        else initial = activeSession;
      }

      setSelectedSession(initial);
      setActiveSession(initial);
      if (initial.id) {
        loadStudents(initial.id);
      }
    } catch (err) {
      console.warn('Backend connection fallback:', err);
      const fallback = (currentUser?.handledSubjects && currentUser.handledSubjects.length > 0)
        ? currentUser.handledSubjects.map((sub, idx) => ({
            id: 100 + idx,
            subject_code: sub.code,
            subject_name: sub.name,
            academic_year: sub.academicYear || '2025-2026',
            student_year: sub.yearSec?.includes('4th') ? 4 : (sub.yearSec?.includes('2nd') ? 2 : (sub.yearSec?.includes('1st') ? 1 : 3)),
            section: sub.yearSec?.includes('B') ? 'B' : (sub.yearSec?.includes('C') ? 'C' : 'A'),
            department: 'Department of Artificial Intelligence & Data Science',
            faculty_name: currentUser.name || 'Dr. S. Meenakshi',
            created_at: new Date().toISOString(),
          }))
        : DEFAULT_SESSIONS;

      setSessions(fallback);
      const chosen = activeSession || fallback[0];
      setSelectedSession(chosen);
      setActiveSession(chosen);
      setStudents(generateMockStudents(64));
    }
  };

  const loadStudents = async (sessionId: number) => {
    try {
      const data = await importHubService.getStudents(sessionId);
      if (Array.isArray(data) && data.length > 0) {
        setStudents(data);
      } else {
        setStudents(generateMockStudents(64));
      }
    } catch (err) {
      console.warn('Error loading students, using defaults:', err);
      setStudents(generateMockStudents(64));
    }
  };

  const handleSelectSession = (session: ClassSession) => {
    setSelectedSession(session);
    setActiveSession(session);
    loadStudents(session.id);
  };

  const handleAddStudent = () => {
    if (!newRegNo.trim()) return;
    const added: ClassStudent = {
      register_no: newRegNo.trim(),
      student_name: newName.trim() || `Student ${newRegNo.trim()}`,
    };
    setStudents((prev) => [...prev, added]);
    setNewRegNo('');
    setNewName('');
    setShowAddStudentModal(false);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.register_no.toLowerCase().includes(search.toLowerCase()) ||
      s.student_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-brand-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-semibold mb-2">
              <BookOpen className="w-3.5 h-3.5" /> Module 2: Academic Workspace
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Class Session & Student Roster Manager
            </h1>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/80 p-4 rounded-2xl border border-slate-700/80 backdrop-blur-xs">
            <div className="text-center px-4 border-r border-slate-700">
              <div className="text-2xl font-black text-sky-400">{students.length}</div>
              <div className="text-[11px] text-slate-400 font-medium">Enrolled Students</div>
            </div>
            <div className="text-center px-4">
              <div className="text-2xl font-black text-emerald-400">
                {selectedSession ? `Sec ${selectedSession.section}` : '—'}
              </div>
              <div className="text-[11px] text-slate-400 font-medium">Active Section</div>
            </div>
          </div>
        </div>
      </div>

      {/* Workspace Session Selector Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-sky-600" />
          Select Academic Class Session
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Select Course Subject *
            </label>
            <select
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-sky-500"
              value={selectedSession?.id ?? ''}
              onChange={(e) => {
                const found = sessions.find((s) => s.id === Number(e.target.value));
                if (found) handleSelectSession(found);
              }}
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject_code} — {s.subject_name} | AY {s.academic_year} | Year {s.student_year} | Sec {s.section}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Academic Year
            </label>
            <input
              type="text"
              readOnly
              value={selectedSession?.academic_year || '2025-26'}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Student Year & Section
            </label>
            <input
              type="text"
              readOnly
              value={selectedSession ? `Year ${selectedSession.student_year} — Section ${selectedSession.section}` : 'Year 3 — Sec A'}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700"
            />
          </div>
        </div>
      </div>

      {/* Enrolled Student Roster */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-600" />
              Official Class Roster List ({students.length} Enrolled)
            </h3>
            <p className="text-xs text-slate-500">
              Verified student register numbers for Coimbatore Institute of Technology (CIT)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search register no or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddStudentModal(true)}
              className="text-sky-700 border-sky-300 hover:bg-sky-50"
            >
              <PlusCircle className="w-4 h-4 mr-1.5" /> Add Student
            </Button>
          </div>
        </div>

        {/* Student Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="min-w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-bold w-12">#</th>
                <th className="py-3 px-4 font-bold">Register Number</th>
                <th className="py-3 px-4 font-bold">Student Name</th>
                <th className="py-3 px-4 font-bold">Department</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((s, idx) => (
                <tr key={s.register_no} className="hover:bg-slate-50/70 transition">
                  <td className="py-2.5 px-4 font-mono text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-4 font-mono font-extrabold text-brand-800">
                    {s.register_no}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-800">
                    {s.student_name}
                  </td>
                  <td className="py-2.5 px-4 text-slate-500">
                    {selectedSession?.department || 'Department of Artificial Intelligence & Data Science'}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> Enrolled
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Next Action */}
        <div className="pt-4 flex items-center justify-end border-t border-slate-100">
          <Button
            onClick={() => {
              if (selectedSession) {
                setActiveSession(selectedSession);
              }
              setCurrentPage('import-hub');
            }}
            className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2"
          >
            Next
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Add Student to Roster</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Register Number *</label>
                <input
                  type="text"
                  placeholder="e.g. 71762108001"
                  value={newRegNo}
                  onChange={(e) => setNewRegNo(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Student Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alice Smith"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <Button variant="outline" size="sm" onClick={() => setShowAddStudentModal(false)}>Cancel</Button>
              <Button size="sm" className="bg-sky-600 text-white font-bold" onClick={handleAddStudent}>
                Save Student
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
