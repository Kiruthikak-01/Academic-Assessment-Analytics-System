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
  AlertCircle,
  Database,
  GraduationCap,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { authService, RegisterPayload } from '../../services/authService';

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
  id?: number;
  name: string;
  username?: string;
  staffId: string;
  department: string;
  email: string;
  collegeIdNumber: string;
  qualification: string;
  experience: string;
  position: string;
  avatarUrl?: string;
  handledSubjects: HandledSubject[];
  createdAt?: string;
}

interface StaffLoginScreenProps {
  onLogin: (user: StaffUser) => void;
}


export const StaffLoginScreen: React.FC<StaffLoginScreenProps> = ({ onLogin }) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Sign In Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [requiresSignUpAlert, setRequiresSignUpAlert] = useState(false);

  // Sign Up Form State
  const [signUpData, setSignUpData] = useState({
    name: '',
    username: '',
    staffId: '',
    email: '',
    department: 'Department of Artificial Intelligence & Data Science',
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
  const [resetStatus, setResetStatus] = useState<{ type: 'success' | 'error'; message: string; requiresSignUp?: boolean } | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  // ── SUBMIT SIGN IN ─────────────────────────────────────────────────────────
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRequiresSignUpAlert(false);

    const enteredIdentifier = email.trim();
    if (!enteredIdentifier || !password.trim()) {
      setError('Staff Email (or Staff ID) and Password are required.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await authService.login(enteredIdentifier, password);

      if (result.success && result.user) {
        onLogin(result.user);
        return;
      }

      // Check if user is not registered
      if (result.requiresSignUp || result.isRegistered === false) {
        setRequiresSignUpAlert(true);
        setError(result.error || 'Account not found in our staff database. Please register as a teacher.');
      } else {
        // Wrong password or other error for an existing user
        setError(result.error || 'Authentication failed. Please verify your credentials.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ── SUBMIT SIGN UP ─────────────────────────────────────────────────────────
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSignupSuccess(null);
    setRequiresSignUpAlert(false);

    if (!signUpData.name || !signUpData.staffId || !signUpData.email || !signUpData.password) {
      setError('Please fill in Name, Staff ID, Official Email, and Password.');
      return;
    }

    if (signUpData.password !== signUpData.confirmPassword) {
      setError('Passwords do not match. Please verify both passwords.');
      return;
    }

    if (signUpData.password.length < 4) {
      setError('Password should be at least 4 characters.');
      return;
    }

    setIsLoading(true);

    const payload: RegisterPayload = {
      name: signUpData.name.trim(),
      username: signUpData.username.trim() || signUpData.email.split('@')[0],
      staffId: signUpData.staffId.trim().toUpperCase(),
      email: signUpData.email.trim().toLowerCase(),
      department: signUpData.department,
      qualification: signUpData.qualification.trim() || 'M.E. / Ph.D. in Engineering',
      experience: signUpData.experience.trim() || 'Teaching Faculty',
      position: signUpData.position,
      password: signUpData.password,
      collegeIdNumber: `CIT-1956-${signUpData.staffId.trim().toUpperCase()}`,
    };

    try {
      const result = await authService.register(payload);

      if (!result.success) {
        setError(result.error || 'Registration failed.');
        setIsLoading(false);
        return;
      }


      setSignupSuccess(
        `Teacher profile for ${signUpData.name.trim()} successfully registered and saved in database! You can now sign in.`
      );
      setAuthMode('signin');
      setEmail(signUpData.email.trim());
      setPassword('');
      setSignUpData({
        name: '',
        username: '',
        staffId: '',
        email: '',
        department: 'Department of Artificial Intelligence & Data Science',
        qualification: '',
        experience: '',
        position: 'Assistant Professor',
        password: '',
        confirmPassword: '',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration error.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ── RESET PASSWORD ─────────────────────────────────────────────────────────
  const handleResetPassword = async () => {
    const target = (resetEmail || email).trim();
    if (!target) {
      setResetStatus({ type: 'error', message: 'Please enter your official Staff Email or Staff ID.' });
      return;
    }

    setIsResetting(true);
    setResetStatus(null);

    const result = await authService.requestResetPassword(target);
    setIsResetting(false);

    if (result.success) {
      setResetStatus({
        type: 'success',
        message: result.message || 'Password reset instructions dispatched to your registered email.',
      });
    } else {
      setResetStatus({
        type: 'error',
        message: result.error || 'Password reset request failed.',
        requiresSignUp: result.requiresSignUp,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#1e488f] flex flex-col items-center justify-center p-4 sm:p-6 select-none relative overflow-hidden font-sans">
      {/* Background Accent Lights */}
      <div className="absolute left-1/4 top-1/4 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute right-1/4 bottom-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border-2 border-amber-300 overflow-hidden relative z-10 animate-in fade-in duration-500">
        
        {/* Top Half: CIT Amber Header */}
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
            {authMode === 'signin' ? 'Registered Staff Sign In' : 'Teacher Account Registration'}
          </h2>
          <p className="text-xs text-amber-950/80 mt-0.5 font-semibold">
            Outcome Based Education (OBE) • Member Assessment Portal
          </p>

          {/* Mode Switcher Tabs */}
          <div className="mt-4 p-1 bg-amber-500/30 rounded-xl flex items-center gap-1 border border-amber-600/30">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setError(null);
                setRequiresSignUpAlert(false);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                authMode === 'signin'
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'text-slate-900 hover:text-black font-extrabold'
              }`}
            >
              Sign In (Registered Staff)
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setError(null);
                setRequiresSignUpAlert(false);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                authMode === 'signup'
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'text-slate-900 hover:text-black font-extrabold'
              }`}
            >
              Sign Up (New Teacher)
            </button>
          </div>
        </div>

        {/* NOT REGISTERED NOTIFICATION BANNER */}
        {requiresSignUpAlert && (
          <div className="mx-6 mt-4 p-4 bg-amber-50 border-2 border-amber-400 text-amber-950 rounded-2xl shadow-sm space-y-2 animate-in slide-in-from-top-2">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-black text-xs uppercase tracking-wider text-amber-900">
                  Staff Account Not Found in Database
                </h4>
                <p className="text-xs text-amber-900/90 mt-1 font-medium leading-relaxed">
                  Sign-in is strictly for registered faculty only. The account <strong>"{email}"</strong> is not found in the staff database.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setSignUpData((prev) => ({
                  ...prev,
                  email: email.trim(),
                  username: email.trim().split('@')[0] || '',
                  staffId: email.trim().toUpperCase().startsWith('CIT-') ? email.trim().toUpperCase() : '',
                }));
                setError(null);
                setRequiresSignUpAlert(false);
              }}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
            >
              <UserPlus className="w-4 h-4" />
              Sign Up This Teacher Now →
            </button>
          </div>
        )}

        {/* Global Error Banner */}
        {error && !requiresSignUpAlert && (
          <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Banner */}
        {signupSuccess && (
          <div className="mx-6 mt-4 p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{signupSuccess}</span>
          </div>
        )}

        {/* ── SIGN IN FORM ── */}
        {authMode === 'signin' ? (
          <form onSubmit={handleSignInSubmit} className="p-6 sm:p-7 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Official Staff Email / Staff ID *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-amber-600 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (requiresSignUpAlert) setRequiresSignUpAlert(false);
                  }}
                  placeholder="e.g. s.meenakshi@cit.edu.in or CIT-FAC-1082"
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
                  onClick={() => {
                    setResetEmail(email);
                    setResetStatus(null);
                    setShowForgotModal(true);
                  }}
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
                  placeholder="Enter staff password (e.g. cit1234)"
                  className="w-full pl-9 pr-4 py-2.5 text-xs font-bold bg-white border border-amber-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full justify-center py-3 bg-[#1e488f] hover:bg-[#163a75] text-white font-bold rounded-xl shadow-lg border border-amber-400/40"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" /> Verifying Staff Registry...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign In to Staff Portal
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </span>
                )}
              </Button>

              <div className="text-center text-xs text-slate-600 font-medium">
                Not a registered staff member yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setError(null);
                    setRequiresSignUpAlert(false);
                  }}
                  className="font-bold text-amber-700 hover:underline"
                >
                  Sign Up Teacher Here
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* ── SIGN UP FORM ── */
          <form onSubmit={handleSignUpSubmit} className="p-6 sm:p-7 space-y-3">
            <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-[11px] text-amber-900 font-semibold flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Registered teachers are permanently stored in the backend SQLite database.</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dr. K. Ramesh"
                value={signUpData.name}
                onChange={(e) => setSignUpData((d) => ({ ...d, name: e.target.value }))}
                className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Staff ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="CIT-FAC-1120"
                  value={signUpData.staffId}
                  onChange={(e) => setSignUpData((d) => ({ ...d, staffId: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-bold font-mono bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Username
                </label>
                <input
                  type="text"
                  placeholder="k.ramesh"
                  value={signUpData.username}
                  onChange={(e) => setSignUpData((d) => ({ ...d, username: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Department *
              </label>
              <select
                value={signUpData.department}
                onChange={(e) => setSignUpData((d) => ({ ...d, department: e.target.value }))}
                className="w-full px-2.5 py-2 text-xs font-bold bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500"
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

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Official Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="ramesh@cit.edu.in"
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
                disabled={isLoading}
                className="w-full justify-center py-2.5 bg-[#1e488f] hover:bg-[#163a75] text-white font-bold rounded-xl shadow-lg border border-amber-400/40"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" /> Saving to Database...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <UserPlus className="w-4 h-4 mr-1" />
                    Register Teacher in Database
                  </span>
                )}
              </Button>

              <div className="text-center text-xs text-slate-600 font-medium">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setError(null);
                    setRequiresSignUpAlert(false);
                  }}
                  className="font-bold text-amber-700 hover:underline"
                >
                  Sign In Here
                </button>
              </div>
            </div>
          </form>
        )}
      </div>


      {/* ── FORGOT PASSWORD MODAL ── */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border-2 border-amber-300 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-600" />
                Staff Password Assistance
              </h3>
              <button onClick={() => setShowForgotModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                ✕
              </button>
            </div>

            {resetStatus?.type === 'success' ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Password Reset Initiated
                </div>
                <p>{resetStatus.message}</p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {resetStatus?.type === 'error' && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl space-y-2">
                    <p className="font-bold">{resetStatus.message}</p>
                    {resetStatus.requiresSignUp && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowForgotModal(false);
                          setAuthMode('signup');
                          setSignUpData((prev) => ({ ...prev, email: resetEmail }));
                        }}
                        className="w-full py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs"
                      >
                        Sign Up as Teacher Now →
                      </button>
                    )}
                  </div>
                )}

                <p className="text-slate-600 leading-relaxed font-medium">
                  Enter your official CIT staff email address or Staff ID below. We will verify your registration against the database.
                </p>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Official Email or Staff ID</label>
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
              <Button variant="outline" size="sm" onClick={() => setShowForgotModal(false)}>
                Close
              </Button>
              {resetStatus?.type !== 'success' && (
                <Button
                  size="sm"
                  disabled={isResetting}
                  className="bg-[#1e488f] text-white font-bold"
                  onClick={handleResetPassword}
                >
                  {isResetting ? 'Verifying Registry...' : 'Send Verification'}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
