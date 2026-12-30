import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Database,
  Edit3,
  FolderGit2,
  LayoutDashboard,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { AdminLiveLogs } from '../components/AdminLiveLogs';
import { ApiError, api } from '../services/api';
import type {
  AdminSection,
  AnnouncementItem,
  ApplicationRecord,
  AuthUser,
  ContactMessageRecord,
  JobListing,
  StudentProject,
} from '../types';

interface AdminDashboardPageProps {
  section: AdminSection;
  currentUser: AuthUser;
  onSelectSection: (section: AdminSection) => void;
  onNotify: (msg: string, tone?: 'success' | 'error' | 'info') => void;
  onDataChanged: () => void;
}

const SIDEBAR_ITEMS: {
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'jobs', label: 'Jobs & Drives', icon: Briefcase },
  { id: 'jobs-create', label: 'Create Job', icon: Plus },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'applications', label: 'Applications', icon: ClipboardList },
  { id: 'announcements', label: 'Announcements', icon: Bell },
  { id: 'contacts', label: 'Contacts', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  section,
  currentUser,
  onSelectSection,
  onNotify,
  onDataChanged,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Overview metrics & lists
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    activeJobs: 0,
    expiredJobs: 0,
    totalApplications: 0,
    totalProjects: 0,
    pendingProjects: 0,
    newContacts: 0,
    publishedAnnouncements: 0,
  });
  const [recentRegistrations, setRecentRegistrations] = useState<AuthUser[]>([]);
  const [recentApplications, setRecentApplications] = useState<ApplicationRecord[]>([]);
  const [recentContacts, setRecentContacts] = useState<ContactMessageRecord[]>([]);

  // Resource collections
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [projects, setProjects] = useState<StudentProject[]>([]);
  const [students, setStudents] = useState<AuthUser[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [contacts, setContacts] = useState<ContactMessageRecord[]>([]);
  const [health, setHealth] = useState<{
    databaseConfigured: boolean;
    databaseConnected: boolean;
    aiConfigured: boolean;
    model: string;
  } | null>(null);

  // Filters
  const [projectStatusFilter, setProjectStatusFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected'
  >('all');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentCollegeFilter, setStudentCollegeFilter] = useState('');
  const [studentBranchFilter, setStudentBranchFilter] = useState('');
  const [studentBatchFilter, setStudentBatchFilter] = useState('All');
  const [appJobFilter, setAppJobFilter] = useState('all');
  const [inspectedStudent, setInspectedStudent] = useState<AuthUser | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const runAction = async (fn: () => Promise<void>, fallbackErr: string) => {
    try {
      await fn();
    } catch (err) {
      onNotify(err instanceof ApiError ? err.message : fallbackErr, 'error');
    }
  };

  // Job Create / Edit Form
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [jobForm, setJobForm] = useState({
    company: '',
    role: '',
    location: 'Bengaluru / Remote',
    workMode: 'Remote' as JobListing['workMode'],
    jobType: 'Full-time' as JobListing['jobType'],
    compensation: '6–9 LPA',
    ctcNumericLpa: 7.5,
    minCgpa: 6.5,
    maxBacklogs: 0,
    batches: '2025, 2026, 2027',
    degrees: 'B.Tech, B.E., MCA',
    skills: 'TypeScript, React, Node.js, SQL',
    deadline: 'Rolling / No expiry',
    applicationDeadline: '',
    applicationUrl: '',
    overview: '',
    status: 'active' as 'active' | 'expired' | 'draft',
    featured: true,
  });

  // Announcement Form
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);
  const [annForm, setAnnForm] = useState({
    title: '',
    description: '',
    category: 'Placement Drive' as AnnouncementItem['category'],
    published: true,
  });

  // Contact reply note
  const [selectedContact, setSelectedContact] = useState<ContactMessageRecord | null>(null);
  const [contactNote, setContactNote] = useState('');

  const loadSectionData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (section === 'overview') {
        const res = await api.admin.dashboard();
        setMetrics(res.metrics);
        setRecentRegistrations(res.recentRegistrations);
        setRecentApplications(res.recentApplications);
        setRecentContacts(res.recentContacts);
      } else if (section === 'jobs' || section === 'jobs-create') {
        const res = await api.admin.jobs();
        setJobs(res.jobs);
      } else if (section === 'projects') {
        const res = await api.admin.projects();
        setProjects(res.projects);
      } else if (section === 'students') {
        const res = await api.admin.students();
        setStudents(res.students);
      } else if (section === 'applications') {
        const [appsRes, jobsRes] = await Promise.all([
          api.admin.applications(),
          api.admin.jobs(),
        ]);
        setApplications(appsRes.applications);
        setJobs(jobsRes.jobs);
      } else if (section === 'announcements') {
        const res = await api.admin.announcements();
        setAnnouncements(res.announcements);
      } else if (section === 'contacts') {
        const res = await api.admin.contacts();
        setContacts(res.contacts);
      } else if (section === 'settings') {
        const h = await api.health();
        setHealth(h);
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load admin data.'
      );
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    loadSectionData();
  }, [loadSectionData]);

  const filteredProjects = useMemo(() => {
    if (projectStatusFilter === 'all') return projects;
    return projects.filter((p) => p.status === projectStatusFilter);
  }, [projects, projectStatusFilter]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    const col = studentCollegeFilter.trim().toLowerCase();
    const br = studentBranchFilter.trim().toLowerCase();
    return students.filter((s) => {
      if (studentBatchFilter !== 'All' && String(s.graduationYear) !== studentBatchFilter) {
        return false;
      }
      if (col && !(s.college || '').toLowerCase().includes(col)) return false;
      if (br && !(s.branch || '').toLowerCase().includes(br)) return false;
      if (!q) return true;
      return `${s.fullName} ${s.email} ${s.college} ${s.branch}`.toLowerCase().includes(q);
    });
  }, [students, studentSearch, studentCollegeFilter, studentBranchFilter, studentBatchFilter]);

  const filteredApplications = useMemo(() => {
    if (appJobFilter === 'all') return applications;
    return applications.filter((a) => a.jobId === appJobFilter);
  }, [applications, appJobFilter]);

  const resetJobForm = () => {
    setEditingJobId(null);
    setJobForm({
      company: '',
      role: '',
      location: 'Bengaluru / Remote',
      workMode: 'Remote',
      jobType: 'Full-time',
      compensation: '6–9 LPA',
      ctcNumericLpa: 7.5,
      minCgpa: 6.5,
      maxBacklogs: 0,
      batches: '2025, 2026, 2027',
      degrees: 'B.Tech, B.E., MCA',
      skills: 'TypeScript, React, Node.js, SQL',
      deadline: 'Rolling / No expiry',
      applicationDeadline: '',
      applicationUrl: '',
      overview: '',
      status: 'active',
      featured: true,
    });
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      company: jobForm.company.trim(),
      role: jobForm.role.trim(),
      location: jobForm.location.trim(),
      workMode: jobForm.workMode,
      jobType: jobForm.jobType,
      compensation: jobForm.compensation.trim(),
      ctcNumericLpa: Number(jobForm.ctcNumericLpa) || 6,
      minCgpa: Number(jobForm.minCgpa) || 0,
      maxBacklogs: Number(jobForm.maxBacklogs) || 0,
      batches: jobForm.batches
        .split(',')
        .map((x) => Number(x.trim()))
        .filter((n) => Number.isFinite(n)),
      degrees: jobForm.degrees.trim(),
      skills: jobForm.skills
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      deadline: jobForm.deadline.trim() || 'Rolling / No expiry',
      applicationDeadline: jobForm.applicationDeadline || null,
      applicationUrl: jobForm.applicationUrl.trim(),
      overview: jobForm.overview.trim(),
      status: jobForm.status,
      featured: jobForm.featured,
    };

    try {
      if (editingJobId) {
        const res = await api.admin.updateJob(editingJobId, payload);
        setJobs((prev) => prev.map((j) => (j.id === editingJobId ? res.job : j)));
        onNotify('Job updated successfully.', 'success');
      } else {
        const res = await api.admin.createJob(payload);
        setJobs((prev) => [res.job, ...prev]);
        onNotify('New job published!', 'success');
      }
      resetJobForm();
      onSelectSection('jobs');
      onDataChanged();
    } catch (err) {
      onNotify(err instanceof ApiError ? err.message : 'Failed to save job.', 'error');
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.description.trim()) {
      onNotify('Title and description are required.', 'error');
      return;
    }
    try {
      if (editingAnnId) {
        const res = await api.admin.updateAnnouncement(editingAnnId, annForm);
        setAnnouncements((prev) =>
          prev.map((a) => (a.id === editingAnnId ? res.announcement : a))
        );
        onNotify('Announcement updated.', 'success');
      } else {
        const res = await api.admin.createAnnouncement(annForm);
        setAnnouncements((prev) => [res.announcement, ...prev]);
        onNotify('Announcement created.', 'success');
      }
      setEditingAnnId(null);
      setAnnForm({ title: '', description: '', category: 'Placement Drive', published: true });
      onDataChanged();
    } catch (err) {
      onNotify(
        err instanceof ApiError ? err.message : 'Failed to save announcement.',
        'error'
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Admin Header */}
      <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-on-surface text-surface">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
              Career Nest Control Plane
            </span>
            <h1 className="font-display text-2xl font-bold text-on-surface">
              Admin Dashboard
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-on-surface-variant hidden sm:inline">
            Signed in as <strong className="text-on-surface">{currentUser.fullName}</strong>
          </span>
          <button
            type="button"
            onClick={loadSectionData}
            className="btn-aurora-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <AdminLiveLogs />

      {/* Responsive Sidebar + Main Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 glass-panel rounded-2xl border border-outline-variant p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5 lg:sticky lg:top-24">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'jobs-create') resetJobForm();
                  onSelectSection(item.id);
                }}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-on-surface text-surface shadow-xs'
                    : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 min-w-0 space-y-6">
          {error && (
            <div className="rounded-2xl border border-error/30 bg-error-container p-4 flex items-center gap-3 text-xs font-semibold text-on-error-container">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="glass-panel rounded-2xl border border-outline-variant p-12 flex items-center justify-center gap-2 text-sm text-on-surface-variant">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span>Loading MongoDB records...</span>
            </div>
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {section === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Registered Students', value: metrics.totalStudents, tone: 'text-primary' },
                      { label: 'Active Jobs', value: metrics.activeJobs, tone: 'text-secondary' },
                      { label: 'Total Applications', value: metrics.totalApplications, tone: 'text-on-surface' },
                      { label: 'Pending Projects', value: metrics.pendingProjects, tone: 'text-warning' },
                      { label: 'Total Projects', value: metrics.totalProjects, tone: 'text-primary' },
                      { label: 'Expired Jobs', value: metrics.expiredJobs, tone: 'text-tertiary' },
                      { label: 'New Enquiries', value: metrics.newContacts, tone: 'text-primary' },
                      { label: 'Published Notices', value: metrics.publishedAnnouncements, tone: 'text-secondary' },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="glass-card rounded-2xl p-4 space-y-1"
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                          {card.label}
                        </span>
                        <div className={`font-mono text-2xl font-bold tabular-nums ${card.tone}`}>
                          {card.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="glass-panel rounded-2xl border border-outline-variant p-5 space-y-3">
                      <h2 className="font-headline text-base font-bold text-on-surface">
                        Recent Student Registrations
                      </h2>
                      {recentRegistrations.length === 0 ? (
                        <p className="text-xs text-on-surface-variant">No students registered yet.</p>
                      ) : (
                        <div className="divide-y divide-outline-variant/50 text-xs">
                          {recentRegistrations.map((s) => (
                            <div key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className="block font-semibold text-on-surface truncate">
                                  {s.fullName}
                                </span>
                                <span className="text-on-surface-variant truncate block">
                                  {s.email} · Batch {s.graduationYear}
                                </span>
                              </div>
                              <span className="font-mono text-secondary shrink-0">
                                {s.cgpa.toFixed(2)} CGPA
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="glass-panel rounded-2xl border border-outline-variant p-5 space-y-3">
                      <h2 className="font-headline text-base font-bold text-on-surface">
                        Recent Applications
                      </h2>
                      {recentApplications.length === 0 ? (
                        <p className="text-xs text-on-surface-variant">No applications submitted yet.</p>
                      ) : (
                        <div className="divide-y divide-outline-variant/50 text-xs">
                          {recentApplications.map((a) => (
                            <div key={a.id} className="py-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className="block font-semibold text-on-surface truncate">
                                  {a.student?.fullName || 'Student'} → {a.job?.role || 'Role'}
                                </span>
                                <span className="text-on-surface-variant">
                                  {a.job?.company || ''}
                                </span>
                              </div>
                              <span className="rounded-full bg-wash-mint px-2.5 py-0.5 font-mono text-[10px] font-semibold text-secondary capitalize shrink-0">
                                {a.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="glass-panel rounded-2xl border border-outline-variant p-5 space-y-3">
                    <h2 className="font-headline text-base font-bold text-on-surface">
                      Recent Contact Enquiries
                    </h2>
                    {recentContacts.length === 0 ? (
                      <p className="text-xs text-on-surface-variant">No contact messages yet.</p>
                    ) : (
                      <div className="divide-y divide-outline-variant/50 text-xs">
                        {recentContacts.map((c) => (
                          <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <span className="font-semibold text-on-surface">{c.name}</span>{' '}
                              <span className="text-on-surface-variant">({c.email})</span>
                              <p className="text-on-surface-variant truncate mt-0.5">{c.message}</p>
                            </div>
                            <span className="rounded-full bg-wash-lavender px-2.5 py-0.5 font-mono text-[10px] font-semibold text-primary uppercase shrink-0">
                              {c.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 2. JOBS TABLE */}
              {section === 'jobs' && (
                <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-headline text-xl font-bold text-on-surface">
                      Manage Jobs &amp; Internships ({jobs.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        resetJobForm();
                        onSelectSection('jobs-create');
                      }}
                      className="btn-aurora-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add New Job</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-outline-variant text-on-surface-variant">
                          <th className="py-2.5 pr-3">Role &amp; Company</th>
                          <th className="py-2.5 pr-3">Mode / CTC</th>
                          <th className="py-2.5 pr-3">Min CGPA</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/50">
                        {jobs.map((j) => (
                          <tr key={j.id}>
                            <td className="py-3 pr-3">
                              <div className="font-semibold text-on-surface">{j.role}</div>
                              <div className="text-on-surface-variant">{j.company}</div>
                            </td>
                            <td className="py-3 pr-3">
                              <div>{j.workMode} · {j.jobType}</div>
                              <div className="font-mono text-secondary">{j.compensation}</div>
                            </td>
                            <td className="py-3 pr-3 font-mono">{j.minCgpa.toFixed(1)}</td>
                            <td className="py-3 pr-3">
                              <select
                                aria-label={`Status for ${j.role}`}
                                value={j.status || 'active'}
                                onChange={(e) => {
                                  const nextStatus = e.target.value as 'active' | 'expired' | 'draft';
                                  runAction(async () => {
                                    const res = await api.admin.updateJob(j.id, { status: nextStatus });
                                    setJobs((prev) => prev.map((x) => (x.id === j.id ? res.job : x)));
                                    onNotify(`Job marked as ${nextStatus}.`, 'success');
                                    onDataChanged();
                                  }, 'Failed to update job status.');
                                }}
                                className="rounded-lg border border-outline-variant bg-surface px-2 py-1 text-xs font-semibold capitalize"
                              >
                                <option value="active">active</option>
                                <option value="draft">draft</option>
                                <option value="expired">expired</option>
                              </select>
                            </td>
                            <td className="py-3 text-right whitespace-nowrap space-x-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const dl = (j as JobListing & { applicationDeadline?: string | null })
                                    .applicationDeadline;
                                  setEditingJobId(j.id);
                                  setJobForm({
                                    company: j.company,
                                    role: j.role,
                                    location: j.location,
                                    workMode: j.workMode,
                                    jobType: j.jobType,
                                    compensation: j.compensation,
                                    ctcNumericLpa: j.ctcNumericLpa,
                                    minCgpa: j.minCgpa,
                                    maxBacklogs: j.maxBacklogs,
                                    batches: j.batches.join(', '),
                                    degrees: j.degrees,
                                    skills: j.skills.join(', '),
                                    deadline: j.deadline,
                                    applicationDeadline: dl ? dl.slice(0, 10) : '',
                                    applicationUrl: j.applicationUrl || '',
                                    overview: j.overview,
                                    status: j.status || 'active',
                                    featured: Boolean(j.featured),
                                  });
                                  onSelectSection('jobs-create');
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 hover:text-primary"
                              >
                                <Edit3 className="h-3 w-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Delete Job Listing?',
                                    message: `This will remove "${j.role} at ${j.company}" and its associated applications.`,
                                    onConfirm: async () => {
                                      await api.admin.deleteJob(j.id);
                                      setJobs((prev) => prev.filter((x) => x.id !== j.id));
                                      onNotify('Job deleted.', 'success');
                                      onDataChanged();
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-error hover:bg-wash-rose"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Delete</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. JOB CREATE / EDIT FORM */}
              {section === 'jobs-create' && (
                <form
                  onSubmit={handleSaveJob}
                  className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-xl font-bold text-on-surface">
                      {editingJobId ? 'Edit Job Listing' : 'Create Job / Internship'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onSelectSection('jobs')}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      ← Back to Jobs
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                    <label className="block space-y-1">
                      <span className="font-semibold">Company Name *</span>
                      <input
                        required
                        type="text"
                        value={jobForm.company}
                        onChange={(e) => setJobForm((f) => ({ ...f, company: e.target.value }))}
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Job Title *</span>
                      <input
                        required
                        type="text"
                        value={jobForm.role}
                        onChange={(e) => setJobForm((f) => ({ ...f, role: e.target.value }))}
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Location</span>
                      <input
                        type="text"
                        value={jobForm.location}
                        onChange={(e) => setJobForm((f) => ({ ...f, location: e.target.value }))}
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Salary / CTC Label</span>
                      <input
                        type="text"
                        value={jobForm.compensation}
                        onChange={(e) => setJobForm((f) => ({ ...f, compensation: e.target.value }))}
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Work Mode</span>
                      <select
                        value={jobForm.workMode}
                        onChange={(e) =>
                          setJobForm((f) => ({
                            ...f,
                            workMode: e.target.value as JobListing['workMode'],
                          }))
                        }
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      >
                        <option value="Remote">Remote</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="On-site">On-site</option>
                      </select>
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Job Type</span>
                      <select
                        value={jobForm.jobType}
                        onChange={(e) =>
                          setJobForm((f) => ({
                            ...f,
                            jobType: e.target.value as JobListing['jobType'],
                          }))
                        }
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Internship">Internship</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Minimum CGPA</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={jobForm.minCgpa}
                        onChange={(e) =>
                          setJobForm((f) => ({ ...f, minCgpa: Number(e.target.value) || 0 }))
                        }
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Max Allowed Backlogs</span>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={jobForm.maxBacklogs}
                        onChange={(e) =>
                          setJobForm((f) => ({ ...f, maxBacklogs: Math.max(0, Number(e.target.value) || 0) }))
                        }
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Eligible Batches (comma-separated)</span>
                      <input
                        type="text"
                        value={jobForm.batches}
                        onChange={(e) => setJobForm((f) => ({ ...f, batches: e.target.value }))}
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Eligible Degrees</span>
                      <input
                        type="text"
                        value={jobForm.degrees}
                        onChange={(e) => setJobForm((f) => ({ ...f, degrees: e.target.value }))}
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Deadline Label</span>
                      <input
                        type="text"
                        value={jobForm.deadline}
                        onChange={(e) => setJobForm((f) => ({ ...f, deadline: e.target.value }))}
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Application Deadline Date (Optional)</span>
                      <input
                        type="date"
                        value={jobForm.applicationDeadline}
                        onChange={(e) =>
                          setJobForm((f) => ({ ...f, applicationDeadline: e.target.value }))
                        }
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">External Application URL (Optional)</span>
                      <input
                        type="url"
                        value={jobForm.applicationUrl}
                        onChange={(e) =>
                          setJobForm((f) => ({ ...f, applicationUrl: e.target.value }))
                        }
                        placeholder="https://company.com/careers/..."
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Publish Status</span>
                      <select
                        value={jobForm.status}
                        onChange={(e) =>
                          setJobForm((f) => ({
                            ...f,
                            status: e.target.value as 'active' | 'expired' | 'draft',
                          }))
                        }
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      >
                        <option value="active">Active (Published)</option>
                        <option value="draft">Draft (Hidden)</option>
                        <option value="expired">Expired (Closed)</option>
                      </select>
                    </label>
                  </div>

                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">Required Skills (comma-separated)</span>
                    <input
                      type="text"
                      value={jobForm.skills}
                      onChange={(e) => setJobForm((f) => ({ ...f, skills: e.target.value }))}
                      className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">Role Description *</span>
                    <textarea
                      required
                      rows={4}
                      value={jobForm.overview}
                      onChange={(e) => setJobForm((f) => ({ ...f, overview: e.target.value }))}
                      className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                    />
                  </label>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectSection('jobs')}
                      className="btn-aurora-glass rounded-full px-5 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-aurora-primary rounded-full px-6 py-2 text-xs font-semibold"
                    >
                      {editingJobId ? 'Save Job Changes' : 'Publish Job'}
                    </button>
                  </div>
                </form>
              )}

              {/* 4. PROJECTS MODERATION */}
              {section === 'projects' && (
                <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-headline text-xl font-bold text-on-surface">
                      Project Moderation ({filteredProjects.length})
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setProjectStatusFilter(st)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            projectStatusFilter === st
                              ? 'bg-on-surface text-surface'
                              : 'bg-surface border border-outline-variant text-on-surface-variant'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredProjects.length === 0 ? (
                    <p className="text-xs text-on-surface-variant py-6 text-center">
                      No projects match this filter.
                    </p>
                  ) : (
                    <div className="divide-y divide-outline-variant/60">
                      {filteredProjects.map((p) => (
                        <div
                          key={p.id}
                          className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-headline text-sm font-bold text-on-surface">
                                {p.title}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                  p.status === 'approved'
                                    ? 'bg-wash-mint text-secondary'
                                    : p.status === 'pending'
                                    ? 'bg-warning-container text-on-warning-container'
                                    : 'bg-error-container text-on-error-container'
                                }`}
                              >
                                {p.status || 'approved'}
                              </span>
                              {p.featured && (
                                <span className="rounded-full bg-wash-lavender px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                                  FEATURED
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-on-surface-variant mt-0.5">
                              By {p.author} · {p.category} · {p.stack.slice(0, 4).join(', ')}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0 text-xs">
                            <button
                              type="button"
                              onClick={() =>
                                runAction(async () => {
                                  const res = await api.admin.updateProject(p.id, { status: 'approved' });
                                  setProjects((prev) =>
                                    prev.map((x) => (x.id === p.id ? res.project : x))
                                  );
                                  onNotify('Project approved.', 'success');
                                  onDataChanged();
                                }, 'Failed to approve project.')
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-secondary/30 bg-wash-mint px-2.5 py-1 font-semibold text-secondary"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                runAction(async () => {
                                  const res = await api.admin.updateProject(p.id, { status: 'rejected' });
                                  setProjects((prev) =>
                                    prev.map((x) => (x.id === p.id ? res.project : x))
                                  );
                                  onNotify('Project rejected.', 'info');
                                  onDataChanged();
                                }, 'Failed to reject project.')
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-tertiary"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                runAction(async () => {
                                  const res = await api.admin.updateProject(p.id, {
                                    featured: !p.featured,
                                  });
                                  setProjects((prev) =>
                                    prev.map((x) => (x.id === p.id ? res.project : x))
                                  );
                                  onNotify(
                                    res.project.featured ? 'Project featured.' : 'Removed featured tag.',
                                    'success'
                                  );
                                  onDataChanged();
                                }, 'Failed to toggle featured state.')
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-primary"
                            >
                              <Star className="h-3.5 w-3.5" />
                              <span>{p.featured ? 'Unfeature' : 'Feature'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  title: 'Delete Project?',
                                  message: `Permanently delete "${p.title}"?`,
                                  onConfirm: async () => {
                                    await api.admin.deleteProject(p.id);
                                    setProjects((prev) => prev.filter((x) => x.id !== p.id));
                                    onNotify('Project deleted.', 'success');
                                    onDataChanged();
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 5. STUDENTS */}
              {section === 'students' && (
                <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-headline text-xl font-bold text-on-surface">
                      Registered Students ({filteredStudents.length})
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface px-3 py-1.5 text-xs">
                        <Search className="h-3.5 w-3.5 text-primary" />
                        <input
                          type="text"
                          value={studentSearch}
                          onChange={(e) => setStudentSearch(e.target.value)}
                          placeholder="Search name or email..."
                          className="bg-transparent focus:outline-none w-36"
                        />
                      </div>
                      <input
                        type="text"
                        value={studentCollegeFilter}
                        onChange={(e) => setStudentCollegeFilter(e.target.value)}
                        placeholder="Filter college..."
                        aria-label="Filter by college"
                        className="rounded-xl border border-outline-variant bg-surface px-3 py-1.5 text-xs w-32"
                      />
                      <input
                        type="text"
                        value={studentBranchFilter}
                        onChange={(e) => setStudentBranchFilter(e.target.value)}
                        placeholder="Filter branch..."
                        aria-label="Filter by branch"
                        className="rounded-xl border border-outline-variant bg-surface px-3 py-1.5 text-xs w-32"
                      />
                      <select
                        aria-label="Filter students by batch"
                        value={studentBatchFilter}
                        onChange={(e) => setStudentBatchFilter(e.target.value)}
                        className="rounded-xl border border-outline-variant bg-surface px-3 py-1.5 text-xs font-semibold"
                      >
                        <option value="All">All Batches</option>
                        <option value="2025">2025</option>
                        <option value="2026">2026</option>
                        <option value="2027">2027</option>
                        <option value="2028">2028</option>
                      </select>
                    </div>
                  </div>

                  {filteredStudents.length === 0 ? (
                    <p className="text-xs text-on-surface-variant py-6 text-center">
                      No matching students found.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-outline-variant text-on-surface-variant">
                            <th className="py-2.5 pr-3">Student</th>
                            <th className="py-2.5 pr-3">College &amp; Branch</th>
                            <th className="py-2.5 pr-3">Batch / CGPA</th>
                            <th className="py-2.5 pr-3">Status</th>
                            <th className="py-2.5 text-right">Manage</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/50">
                          {filteredStudents.map((s) => (
                            <tr key={s.id}>
                              <td className="py-3 pr-3">
                                <div className="font-semibold text-on-surface">{s.fullName}</div>
                                <div className="text-on-surface-variant">{s.email}</div>
                              </td>
                              <td className="py-3 pr-3">
                                <div>{s.college || '—'}</div>
                                <div className="text-on-surface-variant">{s.branch}</div>
                              </td>
                              <td className="py-3 pr-3 font-mono">
                                {s.graduationYear} · {s.cgpa.toFixed(2)} CGPA
                              </td>
                              <td className="py-3 pr-3">
                                <span
                                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                    s.accountStatus === 'active'
                                      ? 'bg-wash-mint text-secondary'
                                      : 'bg-error-container text-on-error-container'
                                  }`}
                                >
                                  {s.accountStatus}
                                </span>
                              </td>
                              <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setInspectedStudent(s)}
                                  className="rounded-lg border border-outline-variant px-2.5 py-1 font-semibold hover:text-primary"
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    runAction(async () => {
                                      const next =
                                        s.accountStatus === 'active' ? 'suspended' : 'active';
                                      const res = await api.admin.updateStudentStatus(s.id, next);
                                      setStudents((prev) =>
                                        prev.map((x) => (x.id === s.id ? res.student : x))
                                      );
                                      onNotify(`Account marked ${next}.`, 'success');
                                    }, 'Failed to update student status.')
                                  }
                                  className="rounded-lg border border-outline-variant px-2.5 py-1 font-semibold text-tertiary"
                                >
                                  {s.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* 6. APPLICATIONS */}
              {section === 'applications' && (
                <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-headline text-xl font-bold text-on-surface">
                      Job Applications ({filteredApplications.length})
                    </h2>
                    <select
                      aria-label="Filter applications by job"
                      value={appJobFilter}
                      onChange={(e) => setAppJobFilter(e.target.value)}
                      className="rounded-xl border border-outline-variant bg-surface px-3 py-1.5 text-xs font-semibold"
                    >
                      <option value="all">All Jobs</option>
                      {jobs.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.role} — {j.company}
                        </option>
                      ))}
                    </select>
                  </div>

                  {filteredApplications.length === 0 ? (
                    <p className="text-xs text-on-surface-variant py-6 text-center">
                      No applications recorded yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-outline-variant text-on-surface-variant">
                            <th className="py-2.5 pr-3">Applicant</th>
                            <th className="py-2.5 pr-3">Job &amp; Company</th>
                            <th className="py-2.5 pr-3">CGPA / Batch</th>
                            <th className="py-2.5 pr-3">Applied On</th>
                            <th className="py-2.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/50">
                          {filteredApplications.map((a) => (
                            <tr key={a.id}>
                              <td className="py-3 pr-3">
                                <div className="font-semibold text-on-surface">
                                  {a.student?.fullName || 'Student'}
                                </div>
                                <div className="text-on-surface-variant">{a.student?.email}</div>
                              </td>
                              <td className="py-3 pr-3">
                                <div className="font-semibold">{a.job?.role || 'Role'}</div>
                                <div className="text-on-surface-variant">{a.job?.company}</div>
                              </td>
                              <td className="py-3 pr-3 font-mono">
                                {a.student ? `${a.student.cgpa.toFixed(2)} · ${a.student.graduationYear}` : '—'}
                              </td>
                              <td className="py-3 pr-3 font-mono">
                                {new Date(a.appliedAt).toLocaleDateString()}
                              </td>
                              <td className="py-3 text-right">
                                <select
                                  aria-label="Update application status"
                                  value={a.status}
                                  onChange={(e) => {
                                    const nextStatus = e.target.value as ApplicationRecord['status'];
                                    runAction(async () => {
                                      const res = await api.admin.updateApplicationStatus(
                                        a.id,
                                        nextStatus
                                      );
                                      setApplications((prev) =>
                                        prev.map((x) => (x.id === a.id ? res.application : x))
                                      );
                                      onNotify(`Application updated to ${nextStatus}.`, 'success');
                                    }, 'Failed to update application status.');
                                  }}
                                  className="rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-xs font-semibold capitalize"
                                >
                                  <option value="applied">applied</option>
                                  <option value="shortlisted">shortlisted</option>
                                  <option value="interviewing">interviewing</option>
                                  <option value="offered">offered</option>
                                  <option value="rejected">rejected</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* 7. ANNOUNCEMENTS */}
              {section === 'announcements' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleSaveAnnouncement}
                    className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4"
                  >
                    <h2 className="font-headline text-xl font-bold text-on-surface">
                      {editingAnnId ? 'Edit Announcement' : 'Create Announcement'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <label className="sm:col-span-2 block space-y-1">
                        <span className="font-semibold">Title *</span>
                        <input
                          required
                          type="text"
                          value={annForm.title}
                          onChange={(e) => setAnnForm((f) => ({ ...f, title: e.target.value }))}
                          className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="font-semibold">Category</span>
                        <select
                          value={annForm.category}
                          onChange={(e) =>
                            setAnnForm((f) => ({
                              ...f,
                              category: e.target.value as AnnouncementItem['category'],
                            }))
                          }
                          className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                        >
                          <option value="Placement Drive">Placement Drive</option>
                          <option value="Workshop">Workshop</option>
                          <option value="Platform Update">Platform Update</option>
                          <option value="Deadline Alert">Deadline Alert</option>
                        </select>
                      </label>
                    </div>
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold">Description *</span>
                      <textarea
                        required
                        rows={2}
                        value={annForm.description}
                        onChange={(e) => setAnnForm((f) => ({ ...f, description: e.target.value }))}
                        className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={annForm.published}
                          onChange={(e) =>
                            setAnnForm((f) => ({ ...f, published: e.target.checked }))
                          }
                          className="h-4 w-4 accent-primary"
                        />
                        <span>Published immediately</span>
                      </label>
                      <div className="flex gap-2">
                        {editingAnnId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAnnId(null);
                              setAnnForm({
                                title: '',
                                description: '',
                                category: 'Placement Drive',
                                published: true,
                              });
                            }}
                            className="btn-aurora-glass rounded-full px-4 py-2 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className="btn-aurora-primary rounded-full px-5 py-2 text-xs font-semibold"
                        >
                          {editingAnnId ? 'Save Changes' : 'Publish Announcement'}
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-3">
                    <h3 className="font-headline text-lg font-bold text-on-surface">
                      All Announcements ({announcements.length})
                    </h3>
                    {announcements.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl border border-outline-variant bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-semibold uppercase text-primary">
                              {a.category}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                a.published
                                  ? 'bg-wash-mint text-secondary'
                                  : 'bg-surface-container text-on-surface-variant'
                              }`}
                            >
                              {a.published ? 'Published' : 'Draft'}
                            </span>
                          </div>
                          <h4 className="font-semibold text-sm text-on-surface mt-0.5">{a.title}</h4>
                          <p className="text-xs text-on-surface-variant mt-0.5">{a.description}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              runAction(async () => {
                                const res = await api.admin.updateAnnouncement(a.id, {
                                  published: !a.published,
                                });
                                setAnnouncements((prev) =>
                                  prev.map((x) => (x.id === a.id ? res.announcement : x))
                                );
                                onDataChanged();
                              }, 'Failed to update announcement.')
                            }
                            className="rounded-lg border border-outline-variant px-2.5 py-1 font-semibold"
                          >
                            {a.published ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAnnId(a.id);
                              setAnnForm({
                                title: a.title,
                                description: a.description,
                                category: a.category,
                                published: a.published,
                              });
                            }}
                            className="rounded-lg border border-outline-variant px-2.5 py-1"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: 'Delete Announcement?',
                                message: `Remove "${a.title}"?`,
                                onConfirm: async () => {
                                  await api.admin.deleteAnnouncement(a.id);
                                  setAnnouncements((prev) => prev.filter((x) => x.id !== a.id));
                                  onNotify('Announcement deleted.', 'success');
                                  onDataChanged();
                                },
                              })
                            }
                            className="rounded-lg border border-outline-variant px-2.5 py-1 text-error"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. CONTACTS */}
              {section === 'contacts' && (
                <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
                  <h2 className="font-headline text-xl font-bold text-on-surface">
                    Contact Enquiries ({contacts.length})
                  </h2>
                  {contacts.length === 0 ? (
                    <p className="text-xs text-on-surface-variant py-6 text-center">
                      No contact messages received yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {contacts.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-outline-variant bg-surface p-4 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-semibold text-sm text-on-surface">{c.name}</span>{' '}
                              <span className="text-xs text-on-surface-variant">
                                ({c.email} · {c.roleType.toUpperCase()})
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <select
                                aria-label="Enquiry status"
                                value={c.status}
                                onChange={(e) => {
                                  const nextStatus = e.target.value;
                                  runAction(async () => {
                                    const res = await api.admin.updateContact(c.id, {
                                      status: nextStatus,
                                    });
                                    setContacts((prev) =>
                                      prev.map((x) => (x.id === c.id ? res.contact : x))
                                    );
                                    onNotify('Enquiry status updated.', 'success');
                                  }, 'Failed to update enquiry status.');
                                }}
                                className="rounded-lg border border-outline-variant bg-surface px-2.5 py-1 font-semibold"
                              >
                                <option value="new">new</option>
                                <option value="in_review">in_review</option>
                                <option value="resolved">resolved</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedContact(c);
                                  setContactNote(c.adminNote || '');
                                }}
                                className="rounded-lg border border-outline-variant px-2.5 py-1 font-semibold text-primary"
                              >
                                Note
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Delete Enquiry?',
                                    message: `Delete message from ${c.name}?`,
                                    onConfirm: async () => {
                                      await api.admin.deleteContact(c.id);
                                      setContacts((prev) => prev.filter((x) => x.id !== c.id));
                                      onNotify('Message deleted.', 'success');
                                    },
                                  })
                                }
                                className="rounded-lg border border-outline-variant px-2.5 py-1 text-error"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-on-surface leading-relaxed">{c.message}</p>
                          {c.adminNote && (
                            <p className="text-[11px] font-mono text-secondary">
                              Admin note: {c.adminNote}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 9. SETTINGS & SYSTEM HEALTH */}
              {section === 'settings' && (
                <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-5">
                  <h2 className="font-headline text-xl font-bold text-on-surface">
                    Platform Configuration &amp; Health
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-xl bg-surface-subtle border border-outline-variant p-4 space-y-1">
                      <span className="font-semibold text-on-surface-variant">MongoDB Atlas</span>
                      <div className="font-mono text-sm font-bold text-secondary">
                        {health?.databaseConnected ? 'Connected' : 'Disconnected'}
                      </div>
                    </div>
                    <div className="rounded-xl bg-surface-subtle border border-outline-variant p-4 space-y-1">
                      <span className="font-semibold text-on-surface-variant">Gemini AI</span>
                      <div className="font-mono text-sm font-bold text-primary">
                        {health?.aiConfigured ? `Active (${health.model})` : 'Heuristic Fallback'}
                      </div>
                    </div>
                    <div className="rounded-xl bg-surface-subtle border border-outline-variant p-4 space-y-1">
                      <span className="font-semibold text-on-surface-variant">Runtime</span>
                      <div className="font-mono text-sm font-bold text-on-surface">
                        Vercel Serverless Node
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-outline-variant flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-on-surface-variant">
                      Idempotently verify initial jobs, projects, and announcements in MongoDB.
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(async () => {
                          const res = await api.admin.seed();
                          onNotify(
                            `Seed verified (Jobs: +${res.jobsSeeded}, Projects: +${res.projectsSeeded}).`,
                            'success'
                          );
                          onDataChanged();
                        }, 'Failed to run seed.')
                      }
                      className="btn-aurora-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
                    >
                      <Database className="h-3.5 w-3.5" />
                      <span>Verify / Run Seed</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Inspect Student Modal */}
      {inspectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
          onClick={() => setInspectedStudent(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface p-6 shadow-2xl space-y-3 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-headline text-lg font-bold text-on-surface">
                {inspectedStudent.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setInspectedStudent(null)}
                className="rounded-lg p-1 text-on-surface-variant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p><strong>Email:</strong> {inspectedStudent.email}</p>
            <p><strong>College:</strong> {inspectedStudent.college || '—'}</p>
            <p><strong>Branch:</strong> {inspectedStudent.branch || '—'}</p>
            <p><strong>Graduation Year:</strong> {inspectedStudent.graduationYear}</p>
            <p><strong>CGPA / Backlogs:</strong> {inspectedStudent.cgpa.toFixed(2)} / {inspectedStudent.backlogs}</p>
            <p><strong>Checked Skills:</strong> {inspectedStudent.skillsChecked.length}</p>
            {inspectedStudent.bio && <p><strong>Bio:</strong> {inspectedStudent.bio}</p>}
          </div>
        </div>
      )}

      {/* Contact Admin Note Modal */}
      {selectedContact && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
          onClick={() => setSelectedContact(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface p-6 shadow-2xl space-y-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-lg font-bold text-on-surface">
              Internal Admin Note ({selectedContact.name})
            </h3>
            <textarea
              rows={3}
              value={contactNote}
              onChange={(e) => setContactNote(e.target.value)}
              placeholder="Add follow-up notes..."
              className="w-full rounded-xl border border-outline-variant bg-surface-subtle p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                className="rounded-full border border-outline-variant px-4 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  runAction(async () => {
                    const res = await api.admin.updateContact(selectedContact.id, {
                      adminNote: contactNote,
                    });
                    setContacts((prev) =>
                      prev.map((x) => (x.id === selectedContact.id ? res.contact : x))
                    );
                    setSelectedContact(null);
                    onNotify('Note saved.', 'success');
                  }, 'Failed to save admin note.')
                }
                className="rounded-full bg-primary px-5 py-2 font-semibold text-white"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
          onClick={() => setConfirmDelete(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-outline-variant bg-surface p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-lg font-bold text-on-surface">
              {confirmDelete.title}
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {confirmDelete.message}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-full border border-outline-variant px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const action = confirmDelete.onConfirm;
                  setConfirmDelete(null);
                  runAction(action, 'Delete action failed.');
                }}
                className="rounded-full bg-error px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
