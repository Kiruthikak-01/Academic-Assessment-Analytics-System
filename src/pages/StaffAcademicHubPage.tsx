import React, { useState, useEffect } from 'react';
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
  Search,
  PlusCircle,
  FileText,
} from 'lucide-react';

import { useAssessment } from '../context/AssessmentContext';
import { Button } from '../components/ui/Button';
import type { StaffUser, HandledSubject } from '../components/auth/StaffLoginScreen';
import { authService } from '../services/authService';
import type { ClassSession, ClassStudent } from '../types/importHub';
import { importHubService } from '../services/importHubService';

interface StaffAcademicHubPageProps {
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

const getGreetingDetails = () => {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) {
    return { title: 'Good Morning', subText: 'Have a productive academic day!', icon: <Sun className="w-5 h-5 text-amber-300" /> };
  } else if (hour >= 12 && hour < 17) {
    return { title: 'Good Afternoon', subText: 'Hope your day and lectures are going well!', icon: <Sun className="w-5 h-5 text-amber-400" /> };
  } else if (hour >= 17 && hour < 21) {
    return { title: 'Good Evening', subText: 'Welcome back to your academic assessment hub.', icon: <Sunset className="w-5 h-5 text-amber-400" /> };
  } else {
    return { title: 'Good Evening', subText: 'Working late? Keep up the great effort!', icon: <Moon className="w-5 h-5 text-indigo-300" /> };
  }
};

export const StaffAcademicHubPage: React.FC<StaffAcademicHubPageProps> = ({
  currentUser = DEFAULT_STAFF,
  onLogout,
}) => {
  const { setCurrentPage, activeSession, setActiveSession } = useAssessment();
  const [staff, setStaff] = useState<StaffUser>(currentUser);
  const greeting = getGreetingDetails();

  // Active view tab inside the unified module: 'overview' | 'roster' | 'staff-management'
  const [activeTab, setActiveTab] = useState<'overview' | 'roster' | 'management'>('overview');

  // Academic Sessions & Student Roster State
  const [sessions, setSessions] = useState<ClassSession[]>(DEFAULT_SESSIONS);
  const [selectedSession, setSelectedSession] = useState<ClassSession | null>(activeSession || DEFAULT_SESSIONS[0]);
  const [students, setStudents] = useState<ClassStudent[]>(generateMockStudents(64));
  const [search, setSearch] = useState('');
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newRegNo, setNewRegNo] = useState('');
  const [newName, setNewName] = useState('');

  // Course Add/Edit Modal State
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

  // Change Password Modal State
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passForm, setPassForm] = useState({ current: '', newPass: '', confirm: '' });
  const [passSuccess, setPassSuccess] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  // Sync sessions with staff handled courses & backend
  useEffect(() => {
    loadSessions();
  }, [staff]);

  const loadSessions = async () => {
    try {
      let userSessions: ClassSession[] = [];
      if (staff.handledSubjects && staff.handledSubjects.length > 0) {
        userSessions = staff.handledSubjects.map((sub, idx) => ({
          id: 100 + idx,
          subject_code: sub.code,
          subject_name: sub.name,
          academic_year: sub.academicYear || '2025-2026',
          student_year: sub.yearSec?.includes('4th') ? 4 : (sub.yearSec?.includes('2nd') ? 2 : (sub.yearSec?.includes('1st') ? 1 : 3)),
          section: sub.yearSec?.includes('B') ? 'B' : (sub.yearSec?.includes('C') ? 'C' : 'A'),
          department: staff.department || 'Department of Artificial Intelligence & Data Science',
          faculty_name: staff.name || 'Dr. S. Meenakshi',
          created_at: new Date().toISOString(),
        }));
      }

      const backendData = await importHubService.getSessions();
      let combined: ClassSession[] = [];

      if (Array.isArray(backendData) && backendData.length > 0) {
        const normalized = backendData.map((s) => ({
          ...s,
          department: staff.department || 'Department of Artificial Intelligence & Data Science',
        }));
        const existingKeys = new Set(normalized.map((s) => `${s.subject_code}_${s.section}`));
        const extraUser = userSessions.filter((us) => !existingKeys.has(`${us.subject_code}_${us.section}`));
        combined = [...normalized, ...extraUser];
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
      if (initial?.id) {
        loadStudents(initial.id);
      }
    } catch (err) {
      console.warn('Backend connection fallback in Unified Workspace:', err);
      const fallback = (staff.handledSubjects && staff.handledSubjects.length > 0)
        ? staff.handledSubjects.map((sub, idx) => ({
            id: 100 + idx,
            subject_code: sub.code,
            subject_name: sub.name,
            academic_year: sub.academicYear || '2025-2026',
            student_year: sub.yearSec?.includes('4th') ? 4 : (sub.yearSec?.includes('2nd') ? 2 : (sub.yearSec?.includes('1st') ? 1 : 3)),
            section: sub.yearSec?.includes('B') ? 'B' : (sub.yearSec?.includes('C') ? 'C' : 'A'),
            department: staff.department || 'Department of Artificial Intelligence & Data Science',
            faculty_name: staff.name || 'Dr. S. Meenakshi',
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
      console.warn('Error loading students, fallback mock used:', err);
      setStudents(generateMockStudents(64));
    }
  };

  const handleSelectSession = (session: ClassSession) => {
    setSelectedSession(session);
    setActiveSession(session);
    if (session.id) {
      loadStudents(session.id);
    }
  };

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

  const handleOpenCourseInWorkspace = (sub: HandledSubject, index: number) => {
    const sessionObj: ClassSession = {
      id: index + 1,
      subject_code: sub.code,
      subject_name: sub.name,
      academic_year: sub.academicYear || '2025-2026',
      student_year: sub.yearSec?.includes('4th') ? 4 : (sub.yearSec?.includes('2nd') ? 2 : (sub.yearSec?.includes('1st') ? 1 : 3)),
      section: sub.yearSec?.includes('B') ? 'B' : (sub.yearSec?.includes('C') ? 'C' : 'A'),
      department: staff.department || 'Department of Artificial Intelligence & Data Science',
      faculty_name: staff.name,
      created_at: new Date().toISOString(),
    };
    setSelectedSession(sessionObj);
    setActiveSession(sessionObj);
    setActiveTab('roster');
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

  const filteredStudents = students.filter(
    (s) =>
      s.register_no.toLowerCase().includes(search.toLowerCase()) ||
      s.student_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-16">
      {/* 1. Header Banner */}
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
                {staff.position} • {staff.department}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700/80 backdrop-blur-xs flex items-center gap-4 text-xs">
              <div className="text-center px-3 border-r border-slate-700">
                <div className="text-xl font-bold text-amber-400 font-mono">{staff.staffId}</div>
                <div className="text-[10px] text-slate-400 font-medium">Staff ID</div>
              </div>
              <div className="text-center px-3 border-r border-slate-700">
                <div className="text-xl font-bold text-sky-400">{(staff.handledSubjects || []).length}</div>
                <div className="text-[10px] text-slate-400 font-medium">Subjects Handled</div>
              </div>
              <div className="text-center px-3">
                <div className="text-xl font-bold text-emerald-400">
                  {selectedSession ? `Sec ${selectedSession.section}` : 'Active'}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Active Session</div>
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

        {/* Unified Module Tab Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'overview'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>Staff & Course Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('roster')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'roster'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Academic Workspace & Student Roster ({students.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('management')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'management'
                ? 'bg-indigo-500 text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Staff Details & Security Management</span>
          </button>
        </div>
      </div>

      {/* 2. TAB 1: OVERVIEW (Staff Summary & Assigned Courses) */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Quick Staff Bio Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Faculty Staff Profile</h2>
                  <p className="text-xs text-slate-500">Official profile information for academic assessment</p>
                </div>
              </div>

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
                  className="font-bold text-slate-700 hover:text-amber-700 bg-slate-100 hover:bg-amber-50 px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-1.5 transition text-xs"
                >
                  <Pencil className="w-3.5 h-3.5 text-amber-600" /> Edit Profile
                </button>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="font-bold text-amber-700 hover:bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 flex items-center gap-1.5 transition text-xs"
                >
                  <KeyRound className="w-3.5 h-3.5" /> Password
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 font-semibold block mb-0.5">College ID Number</span>
                <span className="text-slate-900 font-bold font-mono text-amber-700">{staff.collegeIdNumber}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 font-semibold block mb-0.5">Official Email</span>
                <span className="text-slate-900 font-bold">{staff.email}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 font-semibold block mb-0.5">Qualification</span>
                <span className="text-slate-900 font-bold truncate">{staff.qualification}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 font-semibold block mb-0.5">Experience</span>
                <span className="text-slate-900 font-bold">{staff.experience}</span>
              </div>
            </div>
          </div>

          {/* Assigned Courses / Teaching Load */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                  <BookMarked className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Assigned Courses & Classes</h3>
                  <p className="text-xs text-slate-500">Manage courses you teach, open them into the workspace, or proceed to assessments</p>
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(staff.handledSubjects || []).length === 0 ? (
                <div className="col-span-full p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                  <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">No courses added yet</p>
                  <p className="text-[11px] text-slate-500 mt-1 mb-3">Click "+ Add Course" to enter the subjects you teach.</p>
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
                    className="p-4 bg-slate-50/70 hover:bg-amber-50/30 rounded-xl border border-slate-200 hover:border-amber-300 transition flex flex-col justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-400 font-mono text-[11px] font-bold">
                          {sub.code}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditCourse(sub, idx)}
                            title="Edit Course"
                            className="p-1 text-slate-400 hover:text-amber-700 rounded-md transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(idx)}
                            title="Delete Course"
                            className="p-1 text-slate-400 hover:text-rose-600 rounded-md transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="font-bold text-slate-900 text-sm">{sub.name}</div>
                      <div className="text-[11px] text-slate-500 mt-1 space-y-0.5">
                        <div>{sub.yearSec} • {sub.semester || '5th Semester'}</div>
                        <div className="text-amber-700 font-medium">
                          {sub.credits || '4 Credits'} • {sub.studentCount || 60} Students
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-sky-700 hover:bg-sky-50 text-xs font-bold flex-1"
                        onClick={() => handleOpenCourseInWorkspace(sub, idx)}
                      >
                        <Users className="w-3.5 h-3.5 mr-1" /> View Roster
                      </Button>
                      <Button
                        size="sm"
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-3"
                        onClick={() => {
                          handleOpenCourseInWorkspace(sub, idx);
                          setCurrentPage('import-hub');
                        }}
                      >
                        Import Marks →
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Quick Flow Forward */}
            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={() => setActiveTab('roster')}
                className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
              >
                Go to Academic Workspace & Enrolled Roster →
              </button>
              <Button
                onClick={() => {
                  if (selectedSession) setActiveSession(selectedSession);
                  setCurrentPage('import-hub');
                }}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-md flex items-center gap-2 text-xs"
              >
                Proceed to Assessment Import Hub
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB 2: ACADEMIC WORKSPACE & STUDENT ROSTER */}
      {activeTab === 'roster' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Session Selector Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-sky-600" />
              Academic Class Session Selection
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Select Active Subject *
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

          {/* Enrolled Student Roster Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-brand-600" />
                  Official Class Roster ({students.length} Enrolled Students)
                </h3>
                <p className="text-xs text-slate-500">
                  Verified register numbers enrolled in {selectedSession?.subject_code || 'selected course'}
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
            <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-[420px] overflow-y-auto">
              <table className="min-w-full text-xs text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600 shadow-2xs">
                  <tr>
                    <th className="py-3 px-4 font-bold w-12">#</th>
                    <th className="py-3 px-4 font-bold">Register Number</th>
                    <th className="py-3 px-4 font-bold">Student Name</th>
                    <th className="py-3 px-4 font-bold">Department</th>
                    <th className="py-3 px-4 font-bold text-center">Enrollment Status</th>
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
                        {selectedSession?.department || staff.department}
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

            {/* Next Action */}
            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={() => setActiveTab('overview')}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                ← Back to Staff Overview
              </button>
              <Button
                onClick={() => {
                  if (selectedSession) setActiveSession(selectedSession);
                  setCurrentPage('import-hub');
                }}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2 text-xs"
              >
                Proceed to Assessment Import Hub
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 4. TAB 3: STAFF DETAILS & SECURITY MANAGEMENT */}
      {activeTab === 'management' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-600" />
                Staff Record & Security Administration
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage your credentials, departmental affiliation, and account security
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Faculty Details
                  </h4>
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
                    className="text-xs font-bold text-amber-700 hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 block">Full Name:</span>
                    <span className="font-bold text-slate-800">{displayName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Designation:</span>
                    <span className="font-bold text-slate-800">{staff.position}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Staff Code / College ID:</span>
                    <span className="font-bold font-mono text-amber-700">{staff.collegeIdNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Assigned Department:</span>
                    <span className="font-bold text-slate-800">{staff.department}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Security & Authentication
                  </h4>
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="text-xs font-bold text-amber-700 hover:underline"
                  >
                    Change Password
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 block">Registered Email:</span>
                    <span className="font-bold text-slate-800">{staff.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Account Status:</span>
                    <span className="font-bold text-emerald-600">Active & Verified</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Authentication Mode:</span>
                    <span className="font-bold text-slate-700">Encrypted Password / Token</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
