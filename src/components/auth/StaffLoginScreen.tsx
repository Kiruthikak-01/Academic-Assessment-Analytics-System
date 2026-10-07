import React, { useState } from 'react';
import {
  UserCheck,
  Lock,
  Mail,
  Building2,
  KeyRound,
  ShieldCheck,
  ArrowRight,
  UserPlus,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import {
  isFirebaseConfigured,
  registerStaffWithFirebase,
  signInStaffWithFirebase,
} from '../../firebase';

export interface HandledSubject {
  code: string;
  name: string;
  yearSec: string;
  academicYear?: string;
  semester?: string;
  credits?: string | number;
  studentCount?: number;
}

export interface StaffUser {
  name: string;
  staffId: string;
  department: string;
  email: string;
  collegeIdNumber: string;
  qualification: string;
  experience: string;
  position: string;
  avatarUrl?: string;
  handledSubjects: HandledSubject[];
}

interface StaffLoginScreenProps {
  onLogin: (user: StaffUser) => void;
}

const DEMO_STAFF: StaffUser[] = [
  {
    name: 'Dr. S. Meenakshi',
    staffId: 'CIT-FAC-1082',
    collegeIdNumber: 'CIT-1956-FAC-1082',
    department: 'Department of Computer Science & Engineering',
    email: 's.meenakshi@cit.edu.in',
    qualification: 'Ph.D. in Computer Science & Engineering (M.E., B.E.)',
    experience: '17+ Years of Academic & Research Experience',
    position: 'Professor & Head of Department (HOD)',
    handledSubjects: [
      { code: 'CS501', name: 'Data Structures & Algorithms', yearSec: '3rd Year, Sec A' },
      { code: 'CS502', name: 'Operating Systems & Kernel Design', yearSec: '3rd Year, Sec B' },
      { code: 'CS701', name: 'Advanced Machine Learning & AI', yearSec: '4th Year, Sec A' },
    ],
  },
  {
    name: 'Dr. R. Rajendran',
    staffId: 'CIT-FAC-1094',
    collegeIdNumber: 'CIT-1956-FAC-1094',
    department: 'Department of Information Technology',
    email: 'r.rajendran@cit.edu.in',
    qualification: 'Ph.D. in Information & Communication Engineering',
    experience: '14 Years in Teaching & Industry Collaboration',
    position: 'Associate Professor',
    handledSubjects: [
      { code: 'IT601', name: 'Cloud Computing & Virtualization', yearSec: '3rd Year, Sec A' },
      { code: 'IT602', name: 'Web Technology & Frameworks', yearSec: '3rd Year, Sec C' },
    ],
  },
  {
    name: 'Prof. K. Vignesh',
    staffId: 'CIT-FAC-1108',
    collegeIdNumber: 'CIT-1956-FAC-1108',
    department: 'Department of Electronics & Communication',
    email: 'k.vignesh@cit.edu.in',
    qualification: 'M.E. in Communication Systems (Ph.D. Pursuing)',
    experience: '9 Years in Teaching & Hardware Systems',
    position: 'Assistant Professor (Senior Grade)',
    handledSubjects: [
      { code: 'EC401', name: 'Digital Signal Processing', yearSec: '2nd Year, Sec B' },
      { code: 'EC402', name: 'Microcontrollers & Embedded Systems', yearSec: '2nd Year, Sec A' },
    ],
  },
];

export const StaffLoginScreen: React.FC<StaffLoginScreenProps> = ({ onLogin }) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Sign In Form State (Empty initial values for manual entry)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Sign Up Form State (Empty initial values for manual entry)
  const [signUpData, setSignUpData] = useState({
    name: '',
    username: '',
    staffId: '',
    email: '',
    department: 'Department of Computer Science & Engineering',
    qualification: '',
    experience: '',
    position: 'Assistant Professor',
    password: '',
    confirmPassword: '',
  });
  const [signupSuccess, setSignupSuccess] = useState<string | null>(null);

  // Forgot Password Modal
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Email and Password are required.');
      return;
    }

    if (isFirebaseConfigured) {
      try {
        const result = await signInStaffWithFirebase(email.trim(), password);
        const firebaseUser = result.user;

        onLogin({
          name: firebaseUser.displayName || 'CIT Faculty',
          staffId: `CIT-FAC-${firebaseUser.uid.slice(-4)}`,
          collegeIdNumber: `CIT-1956-${firebaseUser.uid.slice(-4)}`,
          department: 'Department of Computer Science & Engineering',
          email: firebaseUser.email || email.trim(),
          qualification: 'Ph.D. / M.E. in Engineering',
          experience: 'Teaching & Research Faculty',
          position: 'Assistant Professor',
          handledSubjects: [
            { code: 'CS501', name: 'Data Structures & Algorithms', yearSec: '3rd Year, Sec A' },
            { code: 'CS502', name: 'Operating Systems & Kernel Design', yearSec: '3rd Year, Sec B' },
          ],
        });
        return;
      } catch (firebaseError) {
        const message = firebaseError instanceof Error ? firebaseError.message : 'Firebase sign-in failed.';
        setError(message);
        return;
      }
    }

    const enteredValue = email.trim();
    const matched = DEMO_STAFF.find(
      (s) => s.email.toLowerCase() === enteredValue.toLowerCase()
    );

    const deriveName = (userVal: string): string => {
      const cleanUser = userVal.trim();
      const cleanEmail = cleanUser.toLowerCase();

      if (cleanUser && isNaN(Number(cleanUser)) && !cleanUser.toLowerCase().startsWith('cit-')) {
        return cleanUser;
      }

      const prefix = cleanEmail.split('@')[0] || '';
      if (prefix) {
        const parts = prefix
          .split(/[._-]/)
          .filter(Boolean)
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1));
        if (parts.length > 0) {
          return `Prof. ${parts.join(' ')}`;
        }
      }

      return `Faculty Member (${cleanUser})`;
    };

    if (matched) {
      onLogin(matched);
    } else {
      onLogin({
        name: deriveName(enteredValue),
        staffId: `CIT-FAC-${enteredValue.split('@')[0].slice(-4) || '0000'}`,
        collegeIdNumber: `CIT-1956-${enteredValue.split('@')[0]}`,
        department: 'Department of Computer Science & Engineering',
        email: enteredValue,
        qualification: 'Ph.D. / M.E. in Engineering',
        experience: 'Teaching & Research Faculty',
        position: 'Assistant Professor',
        handledSubjects: [
          { code: 'CS501', name: 'Data Structures & Algorithms', yearSec: '3rd Year, Sec A' },
          { code: 'CS502', name: 'Operating Systems & Kernel Design', yearSec: '3rd Year, Sec B' },
        ],
      });
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSignupSuccess(null);

    if (!signUpData.name || !signUpData.username || !signUpData.staffId || !signUpData.email || !signUpData.password) {
      setError('Please fill in all required registration fields.');
      return;
    }

    if (signUpData.password !== signUpData.confirmPassword) {
      setError('Passwords do not match. Please verify your passwords.');
      return;
    }

    if (isFirebaseConfigured) {
      try {
        await registerStaffWithFirebase({
          name: signUpData.name.trim(),
          username: signUpData.username.trim(),
          staffId: signUpData.staffId.trim(),
          email: signUpData.email.trim(),
          department: signUpData.department,
          qualification: signUpData.qualification.trim() || 'M.E. / Ph.D.',
          experience: signUpData.experience.trim() || 'Teaching Faculty',
          position: signUpData.position,
          password: signUpData.password,
        });

        setSignupSuccess(`Account created for ${signUpData.username.trim()}. Please sign in with your email.`);
        setAuthMode('signin');
        setEmail(signUpData.email.trim());
        setPassword('');
        setSignUpData({
          name: '',
          username: '',
          staffId: '',
          email: '',
          department: 'Department of Computer Science & Engineering',
          qualification: '',
          experience: '',
          position: 'Assistant Professor',
          password: '',
          confirmPassword: '',
        });
        return;
      } catch (firebaseError) {
        const message = firebaseError instanceof Error ? firebaseError.message : 'Firebase registration failed.';
        setError(message);
        return;
      }
    }

    const newUser: StaffUser = {
      name: signUpData.name.trim(),
      staffId: signUpData.staffId.trim(),
      collegeIdNumber: `CIT-1956-${signUpData.staffId.trim()}`,
      department: signUpData.department,
      email: signUpData.email.trim(),
      qualification: signUpData.qualification.trim() || 'M.E. / Ph.D.',
      experience: signUpData.experience.trim() || 'Teaching Faculty',
      position: signUpData.position,
      handledSubjects: [
        { code: 'CS501', name: 'Data Structures & Algorithms', yearSec: '3rd Year, Sec A' },
        { code: 'CS502', name: 'Operating Systems & Kernel Design', yearSec: '3rd Year, Sec B' },
      ],
    };

    setSignupSuccess(`Account created for ${signUpData.username.trim()}. Please sign in with your email.`);
    setAuthMode('signin');
    setEmail(signUpData.email.trim());
    setPassword('');
    setSignUpData({
      name: '',
      username: '',
      staffId: '',
      email: '',
      department: 'Department of Computer Science & Engineering',
      qualification: '',
      experience: '',
      position: 'Assistant Professor',
      password: '',
      confirmPassword: '',
    });
    console.log('Registered staff user:', newUser);
  };

  return (
    <div className="min-h-screen bg-[#1e488f] flex flex-col items-center justify-center p-4 sm:p-6 select-none relative overflow-hidden font-sans">
      {/* Background Subtle Accent Lights */}
      <div className="absolute left-1/3 top-1/4 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute right-1/3 bottom-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card: Yellow top half, white bottom half */}
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border-2 border-amber-300 overflow-hidden relative z-10 animate-in fade-in duration-500">
        
        {/* Top Half: Yellow / Amber Header */}
        <div className="bg-amber-400 text-slate-950 p-6 sm:p-7 text-center border-b border-amber-500/30 relative">
          <div className="w-16 h-16 rounded-2xl bg-white p-1.5 mx-auto mb-3 border-2 border-amber-500 shadow-md flex items-center justify-center">
            <img
              src="https://cit.edu.in/themes/img/cit-fav-logo.png"
              alt="CIT Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/10 text-slate-950 border border-amber-950/20 text-[11px] font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-900" /> Coimbatore Institute of Technology
          </span>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-950">
            {authMode === 'signin' ? 'Staff Portal Sign In' : 'Create Staff Account'}
          </h2>
          <p className="text-xs text-amber-950/80 mt-0.5 font-semibold">
            Outcome Based Education (OBE) System
          </p>

          {/* Mode Switcher Tabs */}
          <div className="mt-4 p-1 bg-amber-500/30 rounded-xl flex items-center gap-1 border border-amber-600/30">
            <button
              type="button"
              onClick={() => { setAuthMode('signin'); setError(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                authMode === 'signin'
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'text-slate-900 hover:text-black font-extrabold'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('signup'); setError(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                authMode === 'signup'
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'text-slate-900 hover:text-black font-extrabold'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl">
            {error}
          </div>
        )}
        {signupSuccess && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl">
            {signupSuccess}
          </div>
        )}

        {/* SIGN IN FORM */}
        {authMode === 'signin' ? (
          <form onSubmit={handleSignInSubmit} className="p-6 sm:p-7 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Staff Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-amber-600 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your official staff email"
                  className="w-full pl-9 pr-4 py-2.5 text-xs font-bold bg-white border border-amber-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-bold text-amber-700 hover:text-amber-900 hover:underline flex items-center gap-1"
                >
                  <HelpCircle className="w-3 h-3 text-amber-600" />
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-amber-600 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-4 py-2.5 text-xs font-bold bg-white border border-amber-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <Button
                type="submit"
                className="w-full justify-center py-3 bg-[#1e488f] hover:bg-[#163a75] text-white font-bold rounded-xl shadow-lg border border-amber-400/40"
              >
                Sign In to CIT Portal
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>

              <div className="text-center text-xs text-slate-600 font-medium">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className="font-bold text-amber-700 hover:underline"
                >
                  Sign Up Here
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* SIGN UP FORM */
          <form onSubmit={handleSignUpSubmit} className="p-6 sm:p-7 space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dr. S. Meenakshi"
                value={signUpData.name}
                onChange={(e) => setSignUpData((d) => ({ ...d, name: e.target.value }))}
                className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  placeholder="s.meenakshi"
                  value={signUpData.username}
                  onChange={(e) => setSignUpData((d) => ({ ...d, username: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Staff ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="CIT-FAC-1082"
                  value={signUpData.staffId}
                  onChange={(e) => setSignUpData((d) => ({ ...d, staffId: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-bold font-mono bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Department
                </label>
                <select
                  value={signUpData.department}
                  onChange={(e) => setSignUpData((d) => ({ ...d, department: e.target.value }))}
                  className="w-full px-2 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                >
                  <option value="Department of Computer Science & Engineering">Dept. of CSE</option>
                  <option value="Department of Information Technology">Dept. of IT</option>
                  <option value="Department of Electronics & Communication">Dept. of ECE</option>
                  <option value="Department of Electrical & Electronics">Dept. of EEE</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Official Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="faculty@cit.edu.in"
                value={signUpData.email}
                onChange={(e) => setSignUpData((d) => ({ ...d, email: e.target.value }))}
                className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Qualification
                </label>
                <input
                  type="text"
                  placeholder="Ph.D. / M.E."
                  value={signUpData.qualification}
                  onChange={(e) => setSignUpData((d) => ({ ...d, qualification: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Experience
                </label>
                <input
                  type="text"
                  placeholder="10+ Years"
                  value={signUpData.experience}
                  onChange={(e) => setSignUpData((d) => ({ ...d, experience: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={signUpData.password}
                  onChange={(e) => setSignUpData((d) => ({ ...d, password: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  value={signUpData.confirmPassword}
                  onChange={(e) => setSignUpData((d) => ({ ...d, confirmPassword: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="pt-3 space-y-2">
              <Button
                type="submit"
                className="w-full justify-center py-2.5 bg-[#1e488f] hover:bg-[#163a75] text-white font-bold rounded-xl shadow-lg border border-amber-400/40"
              >
                <UserPlus className="w-4 h-4 mr-1.5" />
                Create Staff Account
              </Button>

              <div className="text-center text-xs text-slate-600 font-medium">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className="font-bold text-amber-700 hover:underline"
                >
                  Sign In Here
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border-2 border-amber-300 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-600" />
                Reset Password
              </h3>
              <button onClick={() => setShowForgotModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {resetSent ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Password Reset Instructions Sent!
                </div>
                <p>Check your email ({resetEmail || email}) for verification instructions.</p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-slate-600 leading-relaxed">
                  Enter your official CIT staff email address or staff ID below. We will send a secure link to reset your password.
                </p>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email or Staff ID</label>
                  <input
                    type="text"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="e.g. s.meenakshi@cit.edu.in"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 font-bold"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setShowForgotModal(false)}>Close</Button>
              {!resetSent && (
                <Button
                  size="sm"
                  className="bg-[#1e488f] text-white font-bold"
                  onClick={() => {
                    setResetSent(true);
                    setTimeout(() => {
                      setResetSent(false);
                      setShowForgotModal(false);
                    }, 2000);
                  }}
                >
                  Send Reset Link
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
