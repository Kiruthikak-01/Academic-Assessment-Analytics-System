import React, { useState } from 'react';
import {
  UserCheck,
  Shield,
  KeyRound,
  Building2,
  Mail,
  Award,
  BookOpen,
  FileSpreadsheet,
  Calculator,
  BrainCircuit,
  FileCheck2,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Lock,
  GraduationCap,
  Clock,
  BookMarked,
  Briefcase,
  LogOut,
  Sun,
  Moon,
  Sunset,
  Users,
  Layers,
  Database,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';

import { useAssessment } from '../context/AssessmentContext';
import { Button } from '../components/ui/Button';
import type { StaffUser, HandledSubject } from '../components/auth/StaffLoginScreen';
import { authService } from '../services/authService';
import type { ClassSession } from '../types/importHub';

interface StaffCommandCenterPageProps {
  currentUser?: StaffUser;
  onLogout?: () => void;
}

const DEFAULT_STAFF: StaffUser = {
  name: 'Dr. S. Meenakshi',
  staffId: 'CIT-FAC-1082',
  collegeIdNumber: 'CIT-1956-FAC-1082',
  department: 'Department of Artificial Intelligence & Data Science',
  email: 's.meenakshi@cit.edu.in',
  qualification: 'Ph.D. in Artificial Intelligence & Data Science',
  experience: '17+ Years of Academic & Research Experience',
  position: 'Professor & Head of Department (HOD)',
  avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256',
  handledSubjects: [
    { code: 'AD501', name: 'Deep Learning & Neural Networks', yearSec: '3rd Year, Sec A', academicYear: '2025-2026', semester: '5th Semester', credits: '4 Credits', studentCount: 60 },
    { code: 'AD502', name: 'Big Data Analytics & Systems', yearSec: '3rd Year, Sec B', academicYear: '2025-2026', semester: '5th Semester', credits: '4 Credits', studentCount: 60 },
    { code: 'AD701', name: 'Computer Vision & Generative AI', yearSec: '4th Year, Sec A', academicYear: '2025-2026', semester: '7th Semester', credits: '3 Credits', studentCount: 58 },
  ],
};

const getGreetingDetails = () => {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) {
    return { title: 'Good Morning', subText: 'Have a productive academic day!', icon: <Sun className="w-5 h-5 text-amber-300" /> };
  } else if (hour >= 12 && hour < 17) {
    return { title: 'Good Afternoon', subText: 'Hope your day and lectures are going well!', icon: <Sun className="w-5 h-5 text-amber-400" /> };
  } else if (hour >= 17 && hour < 21) {
    return { title: 'Good Evening', subText: 'Welcome back to your evening assessment hub.', icon: <Sunset className="w-5 h-5 text-amber-400" /> };
  } else {
    return { title: 'Good Evening', subText: 'Working late? Keep up the great effort!', icon: <Moon className="w-5 h-5 text-indigo-300" /> };
  }
};

export const StaffCommandCenterPage: React.FC<StaffCommandCenterPageProps> = ({
  currentUser = DEFAULT_STAFF,
  onLogout,
}) => {
  const { setCurrentPage, setActiveSession } = useAssessment();
  const [staff, setStaff] = useState<StaffUser>(currentUser);
  const greeting = getGreetingDetails();

  // Dynamic Course State
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseFormMode, setCourseFormMode] = useState<'add' | 'edit'>('add');
  const [editingCourseIndex, setEditingCourseIndex] = useState<number | null>(null);
  const [courseForm, setCourseForm] = useState({
    code: '',
    name: '',
    yearSec: '3rd Year, Sec A',
    academicYear: '2025-2026',
    semester: '5th Semester',
    credits: '4 Credits',
    studentCount: 60,
  });

  const handleOpenAddCourse = () => {
    setCourseFormMode('add');
    setEditingCourseIndex(null);
    setCourseForm({
      code: '',
      name: '',
      yearSec: '3rd Year, Sec A',
      academicYear: '2025-2026',
      semester: '5th Semester',
      credits: '4 Credits',
      studentCount: 60,
    });
    setShowCourseModal(true);
  };

  const handleOpenEditCourse = (sub: HandledSubject, index: number) => {
    setCourseFormMode('edit');
    setEditingCourseIndex(index);
    setCourseForm({
      code: sub.code,
      name: sub.name,
      yearSec: sub.yearSec || '3rd Year, Sec A',
      academicYear: sub.academicYear || '2025-2026',
      semester: sub.semester || '5th Semester',
      credits: String(sub.credits || '4 Credits'),
      studentCount: sub.studentCount || 60,
    });
    setShowCourseModal(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.code.trim() || !courseForm.name.trim()) return;

    const courseObj: HandledSubject = {
      code: courseForm.code.trim().toUpperCase(),
      name: courseForm.name.trim(),
      yearSec: courseForm.yearSec.trim(),
      academicYear: courseForm.academicYear.trim(),
      semester: courseForm.semester.trim(),
      credits: courseForm.credits.trim(),
      studentCount: Number(courseForm.studentCount) || 60,
    };

    let updatedSubjects: HandledSubject[];
    if (courseFormMode === 'add') {
      updatedSubjects = [...(staff.handledSubjects || []), courseObj];
    } else if (editingCourseIndex !== null) {
      updatedSubjects = [...(staff.handledSubjects || [])];
      updatedSubjects[editingCourseIndex] = courseObj;
    } else {
      updatedSubjects = staff.handledSubjects || [];
    }

    setStaff((prev) => ({ ...prev, handledSubjects: updatedSubjects }));
    if (staff.id) {
      await authService.updateStaffProfile(staff.id, { handledSubjects: updatedSubjects });
    }
    setShowCourseModal(false);
  };

  const handleDeleteCourse = async (index: number) => {
    if (!window.confirm('Are you sure you want to delete this course from your assigned subjects?')) return;
    const updatedSubjects = (staff.handledSubjects || []).filter((_, i) => i !== index);
    setStaff((prev) => ({ ...prev, handledSubjects: updatedSubjects }));
    if (staff.id) {
      await authService.updateStaffProfile(staff.id, { handledSubjects: updatedSubjects });
    }
  };

  const handleOpenCourse = (sub: HandledSubject, index: number) => {
    const sessionObj: ClassSession = {
      id: index + 1,
      subject_code: sub.code,
      subject_name: sub.name,
      academic_year: sub.academicYear || '2025-2026',
      student_year: sub.yearSec?.includes('4th') ? 4 : (sub.yearSec?.includes('2nd') ? 2 : (sub.yearSec?.includes('1st') ? 1 : 3)),
      section: sub.yearSec?.includes('B') ? 'B' : (sub.yearSec?.includes('C') ? 'C' : 'A'),
      department: 'Department of Artificial Intelligence & Data Science',
      faculty_name: staff.name,
      created_at: new Date().toISOString(),
    };
    setActiveSession(sessionObj);
    setCurrentPage('academic-workspace');
  };

  // Edit Profile Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: staff.name,
    position: staff.position,
    department: 'Department of Artificial Intelligence & Data Science',
    collegeIdNumber: staff.collegeIdNumber,
    qualification: staff.qualification,
    experience: staff.experience,
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passForm, setPassForm] = useState({ current: '', newPass: '', confirm: '' });
  const [passSuccess, setPassSuccess] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      name: editForm.name.trim() || staff.name,
      position: editForm.position.trim() || staff.position,
      department: 'Department of Artificial Intelligence & Data Science',
      collegeIdNumber: editForm.collegeIdNumber.trim() || staff.collegeIdNumber,
      qualification: editForm.qualification.trim() || staff.qualification,
      experience: editForm.experience.trim() || staff.experience,
    };
    setStaff((prev) => ({
      ...prev,
      ...updated,
    }));
    if (staff.id) {
      await authService.updateStaffProfile(staff.id, updated);
    }
    setShowEditModal(false);
  };

  const getDisplayName = (rawName: string, staffId: string) => {
    const clean = rawName ? rawName.trim() : '';
    if (!clean || !isNaN(Number(clean))) {
      return `Prof. Faculty Member`;
    }
    return clean;
  };

  const displayName = getDisplayName(staff.name, staff.staffId);

  return (
    <div className="space-y-8 pb-16">
      {/* Dark Greeting Banner Header (Restored as requested in image) */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-amber-500/20 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            {/* Profile Avatar / Initial Badge */}
            <div className="relative">
              {staff.avatarUrl ? (
                <img
                  src={staff.avatarUrl}
                  alt={displayName}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-md shrink-0"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-500 text-slate-950 font-black text-2xl flex items-center justify-center border-2 border-amber-300 shadow-md shrink-0">
                  {displayName.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'CIT'}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full" title="Online" />
            </div>

            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold mb-2">
                {greeting.icon}
                <span>{greeting.title}, {displayName}!</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
                {displayName}
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-0.5">
                {staff.position}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700/80 backdrop-blur-xs flex items-center gap-4 text-xs">
              <div className="text-center px-3 border-r border-slate-700">
                <div className="text-xl font-bold text-amber-400 font-mono">{staff.staffId}</div>
                <div className="text-[10px] text-slate-400 font-medium">Staff ID</div>
              </div>
              <div className="text-center px-3">
                <div className="text-xl font-bold text-emerald-400">Active</div>
                <div className="text-[10px] text-slate-400 font-medium">Session 2025-26</div>
              </div>
            </div>

            {onLogout && (
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="w-4 h-4 mr-1" /> Logout
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Staff Profile Card — Centered */}
      <div className="max-w-3xl mx-auto w-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col gap-4">
        {/* Card Header: Avatar + Name + Verified Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-4">
            {staff.avatarUrl ? (
              <img
                src={staff.avatarUrl}
                alt={displayName}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-sm shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-900 font-black text-2xl flex items-center justify-center border border-amber-300 shrink-0">
                {displayName.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'CIT'}
              </div>
            )}
            <div>
              <h2 className="text-xl font-black text-slate-900">{displayName}</h2>
              <p className="text-xs font-bold text-amber-600 mt-0.5">{staff.position}</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-center">
            <CheckCircle2 className="w-3.5 h-3.5" /> Verified Staff Profile
          </span>
        </div>

        {/* Staff Detail Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <span className="text-slate-400 font-semibold block mb-0.5">Department</span>
            <span className="text-slate-900 font-bold">{staff.department}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <span className="text-slate-400 font-semibold block mb-0.5">College ID Number</span>
            <span className="text-slate-900 font-bold font-mono text-amber-700">{staff.collegeIdNumber}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <span className="text-slate-400 font-semibold block mb-0.5 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-amber-600" /> Qualification
            </span>
            <span className="text-slate-900 font-bold">{staff.qualification}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <span className="text-slate-400 font-semibold block mb-0.5 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" /> Teaching Experience
            </span>
            <span className="text-slate-900 font-bold">{staff.experience}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setEditForm({
                  name: staff.name,
                  position: staff.position,
                  department: staff.department,
                  collegeIdNumber: staff.collegeIdNumber,
                  qualification: staff.qualification,
                  experience: staff.experience,
                });
                setShowEditModal(true);
              }}
              className="font-bold text-slate-900 hover:text-amber-700 bg-slate-100 hover:bg-amber-50 px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-1.5 transition"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-600" /> Edit Profile Details
            </button>

            <button
              onClick={() => setShowPasswordModal(true)}
              className="font-bold text-amber-700 hover:underline flex items-center gap-1 px-2 py-1.5"
            >
              <KeyRound className="w-3.5 h-3.5" /> Security & Password
            </button>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="font-bold text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200 flex items-center gap-1 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          )}
        </div>
      </div>

      {/* Assigned Courses — Below Staff Card, Centered */}
      <div className="max-w-3xl mx-auto w-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
              <BookMarked className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Assigned Courses</h3>
              <p className="text-xs text-slate-500">Manage and select subjects you are teaching</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenAddCourse}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Course
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300">
              <BookOpen className="w-3.5 h-3.5" /> {(staff.handledSubjects || []).length} Subjects
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {(staff.handledSubjects || []).length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">No courses added yet</p>
              <p className="text-[11px] text-slate-500 mt-1 mb-3">Click "+ Add Course" above to enter what subject you are teaching.</p>
              <button
                onClick={handleOpenAddCourse}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-amber-400 text-xs font-bold transition hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" /> Enter Course Details
              </button>
            </div>
          ) : (
            (staff.handledSubjects || []).map((sub, idx) => (
              <div
                key={`${sub.code}-${idx}`}
                className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs hover:border-amber-300 transition"
              >
                <div>
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-400 font-mono text-[11px] font-bold">
                      {sub.code}
                    </span>
                    <span>{sub.name}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {sub.yearSec} • {sub.semester || '5th Semester'}
                    {sub.credits && <span className="ml-2 text-amber-700 font-semibold">{sub.credits}</span>}
                    {sub.studentCount && <span className="ml-2">• {sub.studentCount} Students</span>}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-amber-700 hover:bg-amber-100/70 text-xs font-bold px-2.5"
                    onClick={() => handleOpenCourse(sub, idx)}
                  >
                    Open
                  </Button>
                  <button
                    onClick={() => handleOpenEditCourse(sub, idx)}
                    title="Edit Course"
                    className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-100/60 rounded-lg transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteCourse(idx)}
                    title="Delete Course"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-2 flex flex-col gap-2">
          {/* Next button */}
          <button
            onClick={() => {
              if (staff.handledSubjects && staff.handledSubjects.length > 0) {
                handleOpenCourse(staff.handledSubjects[0], 0);
              } else {
                setCurrentPage('academic-workspace');
              }
            }}
            className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white font-bold rounded-2xl py-3.5 border border-amber-400/30 shadow-lg transition-all duration-200 group"
          >
            <span className="text-base font-bold tracking-wide text-amber-300">Next</span>
            <ArrowRight className="w-5 h-5 text-amber-400 group-hover:translate-x-1 transition-transform duration-200" />
          </button>

          {/* Back / Secondary action */}
          {onLogout && (
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl py-2.5 border border-slate-200 transition-all duration-200"
            >
              ← Back to Login
            </button>
          )}
        </div>
      </div>

      {/* Course Add / Edit Modal */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border-2 border-amber-300 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-amber-600" />
                {courseFormMode === 'add' ? 'Enter Course Being Taught' : 'Edit Course Details'}
              </h3>
              <button
                onClick={() => setShowCourseModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Course Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AD501"
                    value={courseForm.code}
                    onChange={(e) => setCourseForm((f) => ({ ...f, code: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold font-mono focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Academic Year</label>
                  <input
                    type="text"
                    placeholder="2025-2026"
                    value={courseForm.academicYear}
                    onChange={(e) => setCourseForm((f) => ({ ...f, academicYear: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Course / Subject Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Deep Learning & Neural Networks"
                  value={courseForm.name}
                  onChange={(e) => setCourseForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Year & Section</label>
                  <input
                    type="text"
                    placeholder="3rd Year, Sec A"
                    value={courseForm.yearSec}
                    onChange={(e) => setCourseForm((f) => ({ ...f, yearSec: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Semester</label>
                  <input
                    type="text"
                    placeholder="5th Semester"
                    value={courseForm.semester}
                    onChange={(e) => setCourseForm((f) => ({ ...f, semester: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Credits</label>
                  <input
                    type="text"
                    placeholder="4 Credits"
                    value={courseForm.credits}
                    onChange={(e) => setCourseForm((f) => ({ ...f, credits: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Estimated Students</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="60"
                    value={courseForm.studentCount}
                    onChange={(e) => setCourseForm((f) => ({ ...f, studentCount: Number(e.target.value) }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowCourseModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold">
                  {courseFormMode === 'add' ? 'Save Course' : 'Update Course'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border-2 border-amber-300 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-amber-600" />
                Edit Profile Details
              </h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Designation / Position</label>
                  <input
                    type="text"
                    value={editForm.position}
                    onChange={(e) => setEditForm((f) => ({ ...f, position: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">College ID Number</label>
                  <input
                    type="text"
                    value={editForm.collegeIdNumber}
                    onChange={(e) => setEditForm((f) => ({ ...f, collegeIdNumber: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold font-mono focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Department</label>
                <select
                  value={editForm.department}
                  onChange={(e) => setEditForm((f) => ({ ...f, department: e.target.value }))}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                >
                  <option value="Department of Computer Science & Engineering">Department of Computer Science & Engineering (CSE)</option>
                  <option value="Department of Electronics & Communication Engineering">Department of Electronics & Communication Engineering (ECE)</option>
                  <option value="Department of Electrical & Electronics Engineering">Department of Electrical & Electronics Engineering (EEE)</option>
                  <option value="Department of Civil Engineering">Department of Civil Engineering (CIVIL)</option>
                  <option value="Department of Artificial Intelligence & Data Science">Department of Artificial Intelligence & Data Science (AI & DS)</option>
                  <option value="Department of Mechanical Engineering">Department of Mechanical Engineering (MECH)</option>
                  <option value="Department of Information Technology">Department of Information Technology (IT)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Qualification</label>
                  <input
                    type="text"
                    value={editForm.qualification}
                    onChange={(e) => setEditForm((f) => ({ ...f, qualification: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">Teaching Experience</label>
                  <input
                    type="text"
                    value={editForm.experience}
                    onChange={(e) => setEditForm((f) => ({ ...f, experience: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowEditModal(false)}>Cancel</Button>
                <Button type="submit" size="sm" className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-600" />
                Update Security Password
              </h3>
              <button onClick={() => setShowPasswordModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {passSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold">
                ✓ Security password updated successfully in database!
              </div>
            )}

            {passError && (
              <div className="p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs font-semibold">
                ✕ {passError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  value={passForm.current}
                  onChange={(e) => setPassForm((f) => ({ ...f, current: e.target.value }))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">New Security Password</label>
                <input
                  type="password"
                  value={passForm.newPass}
                  onChange={(e) => setPassForm((f) => ({ ...f, newPass: e.target.value }))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={passForm.confirm}
                  onChange={(e) => setPassForm((f) => ({ ...f, confirm: e.target.value }))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => { setShowPasswordModal(false); setPassError(null); }}>Cancel</Button>
              <Button
                size="sm"
                className="bg-amber-600 text-white font-bold"
                onClick={async () => {
                  setPassError(null);
                  if (!passForm.current || !passForm.newPass) {
                    setPassError('Please enter current and new password.');
                    return;
                  }
                  if (passForm.newPass !== passForm.confirm) {
                    setPassError('New passwords do not match.');
                    return;
                  }
                  const res = await authService.changePassword(staff.email, passForm.current, passForm.newPass);
                  if (res.success) {
                    setPassSuccess(true);
                    setTimeout(() => {
                      setPassSuccess(false);
                      setShowPasswordModal(false);
                      setPassForm({ current: '', newPass: '', confirm: '' });
                    }, 1200);
                  } else {
                    setPassError(res.error || 'Failed to update password.');
                  }
                }}
              >
                Save New Password
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

