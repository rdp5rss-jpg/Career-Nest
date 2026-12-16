import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  Shield,
  User,
} from 'lucide-react';
import { ApiError, api } from '../services/api';
import type { ApplicationRecord, AuthUser, PageRoute } from '../types';

interface AuthPageProps {
  mode: 'login' | 'register' | 'admin-login';
  currentUser: AuthUser | null;
  applications: ApplicationRecord[];
  savedJobCount: number;
  savedProjectCount: number;
  onNavigate: (page: PageRoute) => void;
  onAuthSuccess: (user: AuthUser, appliedJobIds: string[]) => void;
  onUserUpdated: (user: AuthUser) => void;
  onLogout: () => Promise<void>;
  onNotify: (msg: string, tone?: 'success' | 'error' | 'info') => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  currentUser,
  applications,
  savedJobCount,
  savedProjectCount,
  onNavigate,
  onAuthSuccess,
  onUserUpdated,
  onLogout,
  onNotify,
}) => {
  const isAdminLogin = mode === 'admin-login';

  // Register / Login state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState(2026);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Signed-in Profile Edit & Password state
  const [profName, setProfName] = useState(currentUser?.fullName || '');
  const [profCollege, setProfCollege] = useState(currentUser?.college || '');
  const [profBranch, setProfBranch] = useState(currentUser?.branch || '');
  const [profYear, setProfYear] = useState(currentUser?.graduationYear || 2026);
  const [profCgpa, setProfCgpa] = useState(currentUser?.cgpa ?? 8.3);
  const [profBacklogs, setProfBacklogs] = useState(currentUser?.backlogs ?? 0);
  const [profBio, setProfBio] = useState(currentUser?.bio || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setProfName(currentUser.fullName);
      setProfCollege(currentUser.college || '');
      setProfBranch(currentUser.branch || '');
      setProfYear(currentUser.graduationYear || 2026);
      setProfCgpa(currentUser.cgpa ?? 8.3);
      setProfBacklogs(currentUser.backlogs ?? 0);
      setProfBio(currentUser.bio || '');
    }
  }, [currentUser]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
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

    setError('');
    setSubmitting(true);
    try {
      const res = await api.auth.register({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        college: college.trim(),
        branch: branch.trim(),
        graduationYear,
      });
      onNotify(`Welcome to Career Nest, ${res.user.fullName}!`, 'success');
      onAuthSuccess(res.user, res.appliedJobIds);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to create account right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await api.auth.login({
        email: trimmedEmail,
        password,
        keepSignedIn,
        expectedRole: isAdminLogin ? 'admin' : undefined,
      });
      onNotify(`Signed in as ${res.user.fullName}.`, 'success');
      onAuthSuccess(res.user, res.appliedJobIds);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Invalid email or password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.student.updateProfile({
        fullName: profName,
        college: profCollege,
        branch: profBranch,
        graduationYear: profYear,
        cgpa: profCgpa,
        backlogs: profBacklogs,
        bio: profBio,
      });
      onUserUpdated(res.user);
      onNotify('Student profile saved to MongoDB.', 'success');
    } catch (err) {
      onNotify(
        err instanceof ApiError ? err.message : 'Failed to update profile.',
        'error'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 8) {
      onNotify('New password must be at least 8 characters.', 'error');
      return;
    }
    setChangingPass(true);
    try {
      await api.auth.changePassword({
        currentPassword: currPass,
        newPassword: newPass,
      });
      setCurrPass('');
      setNewPass('');
      onNotify('Password updated securely.', 'success');
    } catch (err) {
      onNotify(
        err instanceof ApiError ? err.message : 'Failed to change password.',
        'error'
      );
    } finally {
      setChangingPass(false);
    }
  };

  if (currentUser) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
        <div className="glass-card rounded-[24px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="inline-grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white text-lg font-bold"
              style={{
                background: 'linear-gradient(135deg, #6c63ff, #8f86ff)',
                boxShadow: '0 10px 24px -6px #6c63ff',
              }}
              aria-hidden="true"
            >
              ✦
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-on-surface">
                  {currentUser.fullName}
                </h1>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary uppercase">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant">{currentUser.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="btn-aurora-primary rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                Open Admin Dashboard →
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="btn-aurora-glass rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              Back to home
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-outline-variant bg-surface px-5 py-2.5 text-xs font-semibold text-tertiary hover:bg-wash-rose"
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Workspace Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="glass-card rounded-2xl p-5 text-left hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>Applied Jobs</span>
              <Briefcase className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 font-mono text-3xl font-bold text-on-surface tabular-nums">
              {applications.length}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="glass-card rounded-2xl p-5 text-left hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>Saved Roles</span>
              <Bookmark className="h-4 w-4 text-secondary" />
            </div>
            <div className="mt-2 font-mono text-3xl font-bold text-on-surface tabular-nums">
              {savedJobCount}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="glass-card rounded-2xl p-5 text-left hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>Saved Projects</span>
              <FolderGit2 className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 font-mono text-3xl font-bold text-on-surface tabular-nums">
              {savedProjectCount}
            </div>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Student Profile Form */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 glass-card rounded-[24px] p-6 space-y-4"
          >
            <h2 className="font-headline text-xl font-bold text-on-surface">
              Academic &amp; Placement Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Full Name</span>
                <input
                  type="text"
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">College / University</span>
                <input
                  type="text"
                  value={profCollege}
                  onChange={(e) => setProfCollege(e.target.value)}
                  placeholder="e.g. NIT Surathkal"
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Branch / Stream</span>
                <input
                  type="text"
                  value={profBranch}
                  onChange={(e) => setProfBranch(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Graduation Year</span>
                <input
                  type="number"
                  min={2020}
                  max={2032}
                  value={profYear}
                  onChange={(e) => setProfYear(Number(e.target.value) || 2026)}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 font-mono text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Current CGPA</span>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  max={10}
                  value={profCgpa}
                  onChange={(e) => setProfCgpa(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 font-mono text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Active Backlogs</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={profBacklogs}
                  onChange={(e) => setProfBacklogs(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 font-mono text-sm"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-on-surface">Short Bio / Target Roles</span>
              <textarea
                rows={3}
                value={profBio}
                onChange={(e) => setProfBio(e.target.value)}
                placeholder="Share your target engineering tracks, internships, or GitHub highlights..."
                className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={savingProfile}
              className="btn-aurora-primary rounded-full px-6 py-2.5 text-xs font-semibold disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          {/* Change Password & Applications History */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleChangePassword}
              className="glass-card rounded-[24px] p-6 space-y-3.5"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-primary" />
                <h2 className="font-headline text-lg font-bold text-on-surface">
                  Change Password
                </h2>
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Current Password</span>
                <input
                  type="password"
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">New Password (8+ chars)</span>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 text-sm"
                />
              </label>
              <button
                type="submit"
                disabled={changingPass}
                className="btn-aurora-glass rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-60"
              >
                {changingPass ? 'Updating...' : 'Update Password'}
              </button>
            </form>

            {applications.length > 0 && (
              <div className="glass-card rounded-[24px] p-6 space-y-3">
                <h2 className="font-headline text-lg font-bold text-on-surface">
                  Recent Applications
                </h2>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {applications.slice(0, 6).map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between rounded-xl bg-surface-subtle border border-outline-variant px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="block font-semibold text-on-surface truncate">
                          {app.job?.role || 'Job Application'}
                        </span>
                        <span className="text-on-surface-variant">
                          {app.job?.company || 'Career Nest'}
                        </span>
                      </div>
                      <span className="rounded-full bg-wash-mint px-2.5 py-0.5 font-mono text-[11px] font-semibold text-secondary capitalize shrink-0">
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[460px] px-4 py-8 sm:py-12">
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
              background: isAdminLogin
                ? 'linear-gradient(135deg, #1b1b33, #4c4a73)'
                : 'linear-gradient(135deg, #6c63ff, #8f86ff)',
              boxShadow: '0 8px 18px -6px #6c63ff',
            }}
            aria-hidden="true"
          >
            {isAdminLogin ? <Shield className="h-4 w-4" /> : '✦'}
          </span>
          <span className="font-display text-[22px] font-bold tracking-[-0.02em] text-on-surface">
            Career Nest
          </span>
        </button>

        <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-on-surface">
          {mode === 'register'
            ? 'Create student account'
            : isAdminLogin
            ? 'Administrator Sign In'
            : 'Sign in to your account'}
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-on-surface-variant max-w-sm mx-auto">
          {mode === 'register'
            ? 'Build your portfolio, save jobs, and track every campus placement milestone.'
            : isAdminLogin
            ? 'Authorized placement & platform administrators only.'
            : 'Access your projects, saved jobs, ATS resume history, and application tracker.'}
        </p>
      </motion.div>

      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        className="glass-card rounded-[24px] p-6 sm:p-8"
      >
        {mode === 'register' ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Student Registration</span>
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12.5px] font-semibold text-on-surface mb-1">
                  College (Optional)
                </label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="NIT Surathkal"
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-semibold text-on-surface mb-1">
                  Batch Year
                </label>
                <select
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(Number(e.target.value))}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 px-3 py-2 text-sm text-on-surface"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                  <option value={2028}>2028</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-on-surface mb-1">
                Branch / Major
              </label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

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
              disabled={submitting}
              className="btn-aurora-primary w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-semibold disabled:opacity-60"
            >
              <span>{submitting ? 'Creating account...' : 'Create account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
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
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdminLogin ? 'admin@careernest.edu' : 'you@university.edu'}
                  className="w-full rounded-xl border border-outline-variant bg-white/85 pl-10 pr-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[13px] font-semibold text-on-surface mb-1.5"
              >
                Password <span className="text-error">*</span>
              </label>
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

            <label className="flex items-center gap-2.5 pt-1 text-[13px] text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
                className="h-4 w-4 rounded border-outline-variant accent-primary"
              />
              <span>Keep me signed in on this device</span>
            </label>

            {error && (
              <p className="rounded-xl bg-error-container px-3.5 py-2.5 text-xs font-semibold text-on-error-container">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-aurora-primary w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-semibold disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Signing in...'
                  : isAdminLogin
                  ? 'Sign in to Admin Dashboard'
                  : 'Sign in'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {isAdminLogin && (
              <div className="rounded-xl bg-surface-subtle border border-outline-variant p-3 text-xs text-on-surface-variant flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  Admin accounts are provisioned via controlled seed configuration (`npm run seed`) and protected by HTTP-only JWT cookies.
                </span>
              </div>
            )}
          </form>
        )}
      </motion.div>

      <div className="mt-6 text-center text-[13.5px] text-on-surface-variant space-y-2">
        {mode === 'register' ? (
          <p>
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
          </p>
        ) : isAdminLogin ? (
          <p>
            Looking for the student portal?{' '}
            <button
              type="button"
              onClick={() => {
                setError('');
                onNavigate('login');
              }}
              className="font-semibold text-primary hover:underline"
            >
              Student Sign In
            </button>
          </p>
        ) : (
          <>
            <p>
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
            </p>
            <p className="text-xs">
              Placement coordinator or admin?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  onNavigate('admin-login');
                }}
                className="font-semibold text-on-surface hover:text-primary hover:underline"
              >
                Admin login →
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
};
