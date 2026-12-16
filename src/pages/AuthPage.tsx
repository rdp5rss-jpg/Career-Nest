import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import type { PageRoute } from '../types';

export interface RegisteredAccount {
  fullName: string;
  email: string;
  password: string;
  role: 'student' | 'jobseeker';
}

interface AuthPageProps {
  mode: 'login' | 'register';
  studentName: string | null;
  onNavigate: (page: PageRoute) => void;
  onAuthSuccess: (account: { fullName: string; email: string; role: 'student' | 'jobseeker' }) => void;
  onLogout: () => void;
}

const ACCOUNTS_STORAGE_KEY = 'careernest_accounts';

function readStoredAccounts(): RegisteredAccount[] {
  try {
    const raw =
      localStorage.getItem(ACCOUNTS_STORAGE_KEY) ||
      localStorage.getItem('aspirepath_accounts');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: RegisteredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  studentName,
  onNavigate,
  onAuthSuccess,
  onLogout,
}) => {
  // Register state
  const [role, setRole] = useState<'student' | 'jobseeker'>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Login extra state
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [forgotSent, setForgotSent] = useState(false);

  // Shared UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }

    const accounts = readStoredAccounts();
    const existing = accounts.find((a) => a.email === trimmedEmail);
    if (existing) {
      setError('An account with this email already exists. Please sign in.');
      return;
    }

    const newAccount: RegisteredAccount = {
      fullName: trimmedName,
      email: trimmedEmail,
      password,
      role,
    };
    saveStoredAccounts([...accounts, newAccount]);
    setError('');
    onAuthSuccess({ fullName: trimmedName, email: trimmedEmail, role });
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter your password.');
      return;
    }

    const accounts = readStoredAccounts();
    const matched = accounts.find((a) => a.email === trimmedEmail);
    if (matched && matched.password !== password) {
      setError('Incorrect password for this email address.');
      return;
    }

    const derivedName =
      matched?.fullName ||
      trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    setError('');
    onAuthSuccess({
      fullName: derivedName,
      email: trimmedEmail,
      role: matched?.role || 'student',
    });
  };

  const handleForgotPassword = () => {
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter your email address above first to receive a reset link.');
      return;
    }
    setError('');
    setForgotSent(true);
  };

  if (studentName) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="glass-card rounded-[24px] p-8 text-center space-y-5">
          <div
            className="mx-auto inline-grid h-12 w-12 place-items-center rounded-2xl text-white text-lg font-bold"
            style={{
              background: 'linear-gradient(135deg, #6c63ff, #8f86ff)',
              boxShadow: '0 10px 24px -6px #6c63ff',
            }}
            aria-hidden="true"
          >
            ✦
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-on-surface">
              Signed in as {studentName}
            </h1>
            <p className="text-sm text-on-surface-variant">
              Your saved jobs, skill checklists, and student projects are active in your workspace.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="btn-aurora-primary flex-1 rounded-full py-2.5 text-sm font-semibold"
            >
              Back to home
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="btn-aurora-glass flex-1 rounded-full py-2.5 text-sm font-semibold"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[460px] px-4 py-8 sm:py-12">
      {/* Brand Lockup + Heading */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        className="text-center mb-7"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2.5 mb-5 focus-visible:outline-none"
        >
          <span
            className="inline-grid h-9 w-9 place-items-center rounded-[12px] text-white text-base font-bold"
            style={{
              background: 'linear-gradient(135deg, #6c63ff, #8f86ff)',
              boxShadow: '0 8px 18px -6px #6c63ff',
            }}
            aria-hidden="true"
          >
            ✦
          </span>
          <span className="font-display text-[22px] font-bold tracking-[-0.02em] text-on-surface">
            Career Nest
          </span>
        </button>

        <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-on-surface">
          {mode === 'register' ? 'Create your account' : 'Sign in to your account'}
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-on-surface-variant max-w-sm mx-auto">
          {mode === 'register'
            ? 'Build your portfolio from real-world projects and land your next role.'
            : 'Access your projects, resume builder, and job application tracker.'}
        </p>
      </motion.div>

      {/* Main Auth Card */}
      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        className="glass-card rounded-[24px] p-6 sm:p-8"
      >
        {mode === 'register' ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* Role Toggle (Student / Learner & Job Seeker only — no Admin) */}
            <div>
              <span className="block text-[13px] font-semibold text-on-surface mb-2">
                I am joining as a
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[13.5px] font-semibold transition-all ${
                    role === 'student'
                      ? 'border-primary bg-primary/10 text-primary shadow-xs'
                      : 'border-outline-variant bg-white/80 text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <GraduationCap className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">Student / Learner</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('jobseeker')}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[13.5px] font-semibold transition-all ${
                    role === 'jobseeker'
                      ? 'border-primary bg-primary/10 text-primary shadow-xs'
                      : 'border-outline-variant bg-white/80 text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Briefcase className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">Job Seeker</span>
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-[13px] font-semibold text-on-surface mb-1.5"
              >
                Full Name <span className="text-error">*</span>
              </label>
              <div className="relative flex items-center">
                <User className="pointer-events-none absolute left-3.5 h-4 w-4 text-outline" />
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Chen"
                  className="w-full rounded-xl border border-outline-variant bg-white/85 pl-10 pr-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="reg-email"
                className="block text-[13px] font-semibold text-on-surface mb-1.5"
              >
                Email Address <span className="text-error">*</span>
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-outline" />
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex.chen@university.edu"
                  className="w-full rounded-xl border border-outline-variant bg-white/85 pl-10 pr-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="reg-password"
                className="block text-[13px] font-semibold text-on-surface mb-1.5"
              >
                Password <span className="text-error">*</span>
              </label>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-outline" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-outline-variant bg-white/85 pl-10 pr-10 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-outline hover:text-on-surface"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="reg-confirm-password"
                className="block text-[13px] font-semibold text-on-surface mb-1.5"
              >
                Confirm Password <span className="text-error">*</span>
              </label>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-outline" />
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-outline-variant bg-white/85 pl-10 pr-10 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 text-outline hover:text-on-surface"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Terms Agreement */}
            <label className="flex items-start gap-2.5 pt-1 text-[13px] text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-outline-variant accent-primary"
              />
              <span>
                I agree to the{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="font-semibold text-primary hover:underline"
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="font-semibold text-primary hover:underline"
                >
                  Privacy Policy
                </button>
                .
              </span>
            </label>

            {error && (
              <p className="rounded-xl bg-error-container px-3.5 py-2.5 text-xs font-semibold text-on-error-container">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-aurora-primary w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-semibold"
            >
              <span>Create account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Email Address (no Admin Username option) */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-[13px] font-semibold text-on-surface mb-1.5"
              >
                Email Address <span className="text-error">*</span>
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-outline" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (forgotSent) setForgotSent(false);
                  }}
                  placeholder="you@university.edu"
                  className="w-full rounded-xl border border-outline-variant bg-white/85 pl-10 pr-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="text-[13px] font-semibold text-on-surface"
                >
                  Password <span className="text-error">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[12.5px] font-semibold text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-outline" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-outline-variant bg-white/85 pl-10 pr-10 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-outline hover:text-on-surface"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Keep me signed in */}
            <label className="flex items-center gap-2.5 pt-1 text-[13px] text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
                className="h-4 w-4 rounded border-outline-variant accent-primary"
              />
              <span>Keep me signed in on this device</span>
            </label>

            {forgotSent && (
              <div className="flex items-center gap-2 rounded-xl bg-wash-mint px-3.5 py-2.5 text-xs font-semibold text-secondary">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Password reset instructions prepared for {email.trim()}.</span>
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-error-container px-3.5 py-2.5 text-xs font-semibold text-on-error-container">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-aurora-primary w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-semibold"
            >
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </motion.div>

      {/* Bottom Switch Link */}
      <p className="mt-6 text-center text-[13.5px] text-on-surface-variant">
        {mode === 'register' ? (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => {
                setError('');
                onNavigate('login');
              }}
              className="font-semibold text-primary hover:underline"
            >
              Sign in here
            </button>
          </>
        ) : (
          <>
            Don&apos;t have an account yet?{' '}
            <button
              type="button"
              onClick={() => {
                setError('');
                onNavigate('register');
              }}
              className="font-semibold text-primary hover:underline"
            >
              Create an account for free
            </button>
          </>
        )}
      </p>
    </div>
  );
};
