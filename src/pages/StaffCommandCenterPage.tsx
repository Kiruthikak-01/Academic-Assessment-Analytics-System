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
} from 'lucide-react';

import { useAssessment, NavigationPage } from '../context/AssessmentContext';
import { Button } from '../components/ui/Button';
import type { StaffUser } from '../components/auth/StaffLoginScreen';

interface StaffCommandCenterPageProps {
  currentUser?: StaffUser;
  onLogout?: () => void;
}

const DEFAULT_STAFF: StaffUser = {
  name: 'Dr. S. Meenakshi',
  staffId: 'CIT-FAC-1082',
  collegeIdNumber: 'CIT-1956-FAC-1082',
  department: 'Department of Computer Science & Engineering',
  email: 's.meenakshi@cit.edu.in',
  qualification: 'Ph.D. in Computer Science & Engineering (M.E., B.E.)',
  experience: '17+ Years of Academic & Research Experience',
  position: 'Professor & Head of Department (HOD)',
  avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256',
  handledSubjects: [
    { code: 'CS501', name: 'Data Structures & Algorithms', yearSec: '3rd Year, Sec A', academicYear: '2025-2026', semester: '5th Semester', credits: '4 Credits', studentCount: 64 },
    { code: 'CS502', name: 'Operating Systems & Kernel Design', yearSec: '3rd Year, Sec B', academicYear: '2025-2026', semester: '5th Semester', credits: '4 Credits', studentCount: 62 },
    { code: 'CS701', name: 'Advanced Machine Learning & AI', yearSec: '4th Year, Sec A', academicYear: '2025-2026', semester: '7th Semester', credits: '3 Credits', studentCount: 58 },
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
  const { setCurrentPage } = useAssessment();
  const [staff, setStaff] = useState<StaffUser>(currentUser);
  const greeting = getGreetingDetails();

  // Edit Profile Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: staff.name,
    position: staff.position,
    department: staff.department,
    collegeIdNumber: staff.collegeIdNumber,
    qualification: staff.qualification,
    experience: staff.experience,
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passForm, setPassForm] = useState({ current: '', newPass: '', confirm: '' });
  const [passSuccess, setPassSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setStaff((prev) => ({
      ...prev,
      name: editForm.name.trim() || prev.name,
      position: editForm.position.trim() || prev.position,
      department: editForm.department,
      collegeIdNumber: editForm.collegeIdNumber.trim() || prev.collegeIdNumber,
      qualification: editForm.qualification.trim() || prev.qualification,
      experience: editForm.experience.trim() || prev.experience,
    }));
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
                {staff.position} • {greeting.subText}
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

      {/* Staff Profile & Handled Subjects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Full Staff Details Card (Mail ID omitted per user instruction) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-4">
                {staff.avatarUrl ? (
                  <img
                    src={staff.avatarUrl}
                    alt={displayName}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400 shadow-sm"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-900 font-black text-xl flex items-center justify-center border border-amber-300">
                    {displayName.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'CIT'}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{displayName}</h3>
                  <p className="text-xs font-bold text-amber-600">{staff.position}</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Staff Profile
              </span>
            </div>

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
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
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

        {/* Currently Handling Subjects Quick Summary Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center font-bold">
                <BookMarked className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Assigned Courses Summary</h3>
                <p className="text-xs text-slate-500">Quick access to active subjects</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {staff.handledSubjects.map((sub) => (
                <div
                  key={sub.code}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs"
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
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-amber-700 hover:bg-amber-50 text-xs font-bold"
                    onClick={() => setCurrentPage('academic-workspace')}
                  >
                    Open
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <Button
              onClick={() => setCurrentPage('academic-workspace')}
              className="w-full justify-center bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold rounded-xl py-2.5 border border-amber-400/30"
            >
              Go to Module 2: Academic Workspace
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>

      {/* DETAILED SUBJECTS HANDLING SECTION (AT THE BOTTOM OF PROFILE & STAFF SECTION) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Staff Handling Subjects & Course Mapping Details
              </h2>
              <p className="text-xs text-slate-500">
                Detailed list of all subjects handled by {staff.name}, including Course ID, Year, Semester, and Section.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300">
            <BookOpen className="w-3.5 h-3.5" /> Total Active Subjects: {staff.handledSubjects.length}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.handledSubjects.map((sub, idx) => (
            <div
              key={sub.code || idx}
              className="p-4 rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50/50 to-amber-50/30 hover:border-amber-400 transition-all duration-200 space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-400 font-mono text-xs font-extrabold shadow-2xs">
                    {sub.code}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    {sub.credits || '4 Credits'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 leading-snug">{sub.name}</h3>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Academic Year:</span>
                    <span className="font-bold text-slate-800">{sub.academicYear || '2025-2026'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Semester:</span>
                    <span className="font-bold text-slate-800">{sub.semester || '5th Semester'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Handling Year & Section:</span>
                    <span className="font-bold text-amber-700">{sub.yearSec}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Enrolled Students:</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <Users className="w-3 h-3 text-slate-400" />
                      {sub.studentCount || 60} Students
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/80">
                <Button
                  size="sm"
                  onClick={() => setCurrentPage('academic-workspace')}
                  className="w-full justify-center bg-white hover:bg-amber-50 text-slate-900 hover:text-amber-800 border border-slate-300 hover:border-amber-400 font-bold text-xs py-1.5"
                >
                  Manage Marks in Workspace
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>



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
                  <option value="Department of Computer Science & Engineering">Department of Computer Science & Engineering</option>
                  <option value="Department of Information Technology">Department of Information Technology</option>
                  <option value="Department of Electronics & Communication">Department of Electronics & Communication</option>
                  <option value="Department of Electrical & Electronics">Department of Electrical & Electronics</option>
                  <option value="Department of Mechanical Engineering">Department of Mechanical Engineering</option>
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
                ✓ Security password updated successfully!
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
              <Button variant="outline" size="sm" onClick={() => setShowPasswordModal(false)}>Cancel</Button>
              <Button
                size="sm"
                className="bg-amber-600 text-white font-bold"
                onClick={() => {
                  setPassSuccess(true);
                  setTimeout(() => {
                    setPassSuccess(false);
                    setShowPasswordModal(false);
                  }, 1200);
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

