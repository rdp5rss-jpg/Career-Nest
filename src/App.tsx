import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CommandSearchModal } from './components/CommandSearchModal';
import { JobDetailModal, ProjectDetailModal } from './components/DetailModals';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { StudentWorkspace } from './components/StudentWorkspace';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { JobsPage } from './pages/JobsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SavedPage } from './pages/SavedPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { ToolsPage } from './pages/ToolsPage';
import { ApiError, api } from './services/api';
import type {
  AdminSection,
  AnnouncementItem,
  ApplicationRecord,
  AuthUser,
  JobListing,
  PageRoute,
  StudentProject,
  SurvivalCalcId,
  ToolTabId,
} from './types';

function parseLocation(): {
  page: PageRoute;
  toolTab: ToolTabId;
  calcId: SurvivalCalcId;
  adminSection: AdminSection;
} {
  const hashRaw = window.location.hash.replace(/^#\/?/, '');
  const pathRaw = window.location.pathname.replace(/^\/+/, '');
  const source = window.location.hash ? hashRaw : pathRaw;
  const [pathPart, queryPart] = source.split('?');
  const params = new URLSearchParams(queryPart || '');

  const validTabs: ToolTabId[] = ['quiz', 'survival-kit', 'ats', 'skills', 'ctc'];
  const qTab = params.get('tab') as ToolTabId | null;
  const toolTab = qTab && validTabs.includes(qTab) ? qTab : 'quiz';

  const validCalcs: SurvivalCalcId[] = [
    'cgpa',
    'attendance',
    'eligibility',
    'salary',
    'marks',
    'credits',
  ];
  const qCalc = params.get('calc') as SurvivalCalcId | null;
  const calcId = qCalc && validCalcs.includes(qCalc) ? qCalc : 'cgpa';

  // Admin sub-routes: admin, admin/jobs, admin/jobs/create, etc.
  if (pathPart === 'admin' || pathPart.startsWith('admin/')) {
    const sub = pathPart.replace(/^admin\/?/, '');
    let adminSection: AdminSection = 'overview';
    if (sub === 'jobs/create') adminSection = 'jobs-create';
    else if (
      sub === 'jobs' ||
      sub === 'projects' ||
      sub === 'students' ||
      sub === 'applications' ||
      sub === 'announcements' ||
      sub === 'contacts' ||
      sub === 'settings'
    ) {
      adminSection = sub;
    }
    return { page: 'admin', toolTab, calcId, adminSection };
  }

  const validPages: PageRoute[] = [
    'home',
    'dashboard',
    'tools',
    'projects',
    'jobs',
    'saved',
    'templates',
    'about',
    'login',
    'register',
    'admin-login',
  ];
  const page = validPages.includes(pathPart as PageRoute)
    ? (pathPart as PageRoute)
    : 'home';

  return { page, toolTab, calcId, adminSection: 'overview' };
}

const CATALOG_PAGE_SIZE = 100;

async function fetchAllCatalogPages<T>(
  loadPage: (page: number) => Promise<{ items: T[]; total: number }>
): Promise<T[]> {
  const firstPage = await loadPage(1);
  const items = [...firstPage.items];
  const pageCount = Math.ceil(firstPage.total / CATALOG_PAGE_SIZE);

  for (let page = 2; page <= pageCount; page += 1) {
    const result = await loadPage(page);
    items.push(...result.items);
    if (result.items.length === 0) break;
  }

  return items;
}

export default function App() {
  const initialRoute = useMemo(() => parseLocation(), []);
  const [currentPage, setCurrentPage] = useState<PageRoute>(initialRoute.page);
  const [activeToolTab, setActiveToolTab] = useState<ToolTabId>(initialRoute.toolTab);
  const [activeCalcId, setActiveCalcId] = useState<SurvivalCalcId>(initialRoute.calcId);
  const [adminSection, setAdminSection] = useState<AdminSection>(initialRoute.adminSection);
  const [templatesSection, setTemplatesSection] = useState<'templates' | 'interviews'>('templates');

  const [pendingPostAuth, setPendingPostAuth] = useState<{
    page: PageRoute;
    toolTab?: ToolTabId;
    calcId?: SurvivalCalcId;
    templateTab?: 'templates' | 'interviews';
  } | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');

  // Authenticated User & Data State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [projects, setProjects] = useState<(StudentProject & { upvotedByMe?: boolean })[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);

  const [guestCgpa, setGuestCgpa] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('careernest_user_cgpa');
      return saved ? Number(saved) || 8.3 : 8.3;
    } catch {
      return 8.3;
    }
  });

  const [inspectedProject, setInspectedProject] = useState<StudentProject | null>(null);
  const [inspectedJob, setInspectedJob] = useState<JobListing | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'error' | 'info';
  } | null>(null);

  const notify = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'info') => {
      setToast({ message, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const loadCatalogAndSession = useCallback(async () => {
    try {
      const health = await api.health().catch(() => null);
      if (!health || !health.databaseConnected) {
        setCurrentUser(null);
        setApplications([]);
        setJobs([]);
        setProjects([]);
        setAnnouncements([]);
        notify('Career Nest could not connect to its database. Please try again shortly.', 'error');
        return;
      }

      const [meRes, jobsRes, projectsRes, annRes] = await Promise.allSettled([
        api.auth.me(),
        fetchAllCatalogPages((page) =>
          api.jobs.list({ page, limit: CATALOG_PAGE_SIZE }).then(({ jobs: items, total }) => ({
            items,
            total,
          }))
        ),
        fetchAllCatalogPages((page) =>
          api.projects.list({ page, limit: CATALOG_PAGE_SIZE }).then(
            ({ projects: items, total }) => ({ items, total })
          )
        ),
        api.announcements.list(),
      ]);

      if (meRes.status === 'fulfilled') {
        setCurrentUser(meRes.value.user);
        if (meRes.value.user) {
          try {
            const applicationRes = await api.applications.list();
            setApplications(applicationRes.applications);
          } catch (err) {
            setApplications([]);
            notify(
              err instanceof ApiError
                ? err.message
                : 'Could not load your saved job applications.',
              'error'
            );
          }
        } else {
          setApplications([]);
        }
      } else {
        setCurrentUser(null);
        setApplications([]);
        notify(
          meRes.reason instanceof ApiError
            ? meRes.reason.message
            : 'Could not verify your account session.',
          'error'
        );
      }
      if (jobsRes.status === 'fulfilled') {
        setJobs(jobsRes.value);
      } else {
        setJobs([]);
        notify(
          jobsRes.reason instanceof ApiError ? jobsRes.reason.message : 'Could not load jobs.',
          'error'
        );
      }
      if (projectsRes.status === 'fulfilled') {
        setProjects(projectsRes.value);
      } else {
        setProjects([]);
        notify(
          projectsRes.reason instanceof ApiError
            ? projectsRes.reason.message
            : 'Could not load projects.',
          'error'
        );
      }
      if (annRes.status === 'fulfilled') {
        setAnnouncements(annRes.value.announcements);
      } else {
        setAnnouncements([]);
        notify(
          annRes.reason instanceof ApiError
            ? annRes.reason.message
            : 'Could not load announcements.',
          'error'
        );
      }
    } finally {
      setAuthChecked(true);
    }
  }, [notify]);

  useEffect(() => {
    loadCatalogAndSession();
  }, [loadCatalogAndSession]);

  // Persist guest UI preferences cleanly
  useEffect(() => {
    try {
      localStorage.setItem('careernest_user_cgpa', String(guestCgpa));
    } catch {
      // ignore
    }
  }, [guestCgpa]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseLocation();
      setCurrentPage(parsed.page);
      setActiveToolTab(parsed.toolTab);
      setActiveCalcId(parsed.calcId);
      setAdminSection(parsed.adminSection);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchInitialQuery('');
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback(
    (
      page: PageRoute,
      toolTab?: ToolTabId,
      calcId?: SurvivalCalcId,
      templateTab: 'templates' | 'interviews' = 'templates',
      anchorId?: string
    ) => {
      const nextTab = toolTab || activeToolTab;
      const nextCalc = calcId || activeCalcId;

      setCurrentPage(page);
      if (toolTab) setActiveToolTab(toolTab);
      if (calcId) setActiveCalcId(calcId);
      setTemplatesSection(templateTab);

      if (page === 'home') {
        window.location.hash = '#/';
      } else if (page === 'tools') {
        window.location.hash =
          nextTab === 'survival-kit'
            ? `#/tools?tab=${nextTab}&calc=${nextCalc}`
            : `#/tools?tab=${nextTab}`;
      } else if (page === 'admin') {
        const sub =
          adminSection === 'overview'
            ? ''
            : adminSection === 'jobs-create'
            ? '/jobs/create'
            : `/${adminSection}`;
        window.location.hash = `#/admin${sub}`;
      } else {
        window.location.hash = `#/${page}`;
      }

      if (anchorId) {
        window.setTimeout(() => {
          document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeToolTab, activeCalcId, adminSection]
  );

  const navigateAdminSection = useCallback((sec: AdminSection) => {
    setAdminSection(sec);
    setCurrentPage('admin');
    const sub =
      sec === 'overview' ? '' : sec === 'jobs-create' ? '/jobs/create' : `/${sec}`;
    window.location.hash = `#/admin${sub}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isPrivatePage =
    currentPage === 'dashboard' ||
    currentPage === 'saved' ||
    currentPage === 'templates' ||
    (currentPage === 'tools' &&
      (activeToolTab === 'quiz' || activeToolTab === 'skills' || activeToolTab === 'ats'));

  useEffect(() => {
    if (!authChecked || !isPrivatePage) return;
    if (currentUser?.role === 'student') return;
    if (currentUser?.role === 'admin') {
      navigate('admin');
      return;
    }
    setPendingPostAuth({
      page: currentPage,
      toolTab: currentPage === 'tools' ? activeToolTab : undefined,
      calcId: currentPage === 'tools' ? activeCalcId : undefined,
      templateTab: currentPage === 'templates' ? templatesSection : undefined,
    });
    navigate('login');
  }, [
    authChecked,
    currentUser,
    isPrivatePage,
    currentPage,
    activeToolTab,
    activeCalcId,
    templatesSection,
    navigate,
  ]);

  const handleLogout = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch (err) {
      notify(
        err instanceof ApiError ? err.message : 'Could not confirm sign out with the server.',
        'error'
      );
      return;
    }
    setCurrentUser(null);
    setApplications([]);
    setPendingPostAuth(null);
    notify('Signed out.', 'info');
    navigate('home');
  }, [navigate, notify]);

  const savedJobIds = currentUser?.savedJobIds || [];
  const appliedJobIds = currentUser ? applications.map((a) => a.jobId) : [];
  const savedProjectIds = currentUser?.savedProjectIds || [];
  const userCgpa = currentUser ? currentUser.cgpa : guestCgpa;

  const handleChangeUserCgpa = (cgpa: number) => {
    if (currentUser) {
      setCurrentUser((prev) => (prev ? { ...prev, cgpa } : prev));
      api.student.updateProfile({ cgpa }).catch((err) => {
        notify(
          err instanceof ApiError ? err.message : 'Could not save your CGPA to your profile.',
          'error'
        );
      });
    } else {
      setGuestCgpa(cgpa);
    }
  };

  const handleStartCareerDiscovery = useCallback(() => {
    navigate('tools', 'quiz');
  }, [navigate]);

  const toggleSaveJob = async (id: string) => {
    if (!currentUser) {
      notify('Sign in to save jobs to your personal workspace.', 'info');
      setPendingPostAuth({ page: 'jobs' });
      navigate('login');
      return;
    }
    try {
      const res = await api.jobs.toggleSave(id);
      setCurrentUser((prev) => (prev ? { ...prev, savedJobIds: res.savedJobIds } : prev));
      notify(res.saved ? 'Saved job to your workspace.' : 'Removed from saved jobs.', 'info');
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Unable to save job.', 'error');
    }
  };

  const applyToJob = async (id: string) => {
    const target = jobs.find((j) => j.id === id);
    if (
      target &&
      (target.status === 'expired' || target.deadline.toLowerCase().includes('expired'))
    ) {
      notify('Applications are closed because this job listing has expired.', 'error');
      return;
    }

    if (!currentUser) {
      notify('Please sign in or create a student account to apply for jobs.', 'info');
      setPendingPostAuth({ page: 'jobs' });
      navigate('login');
      return;
    }

    try {
      const res = await api.applications.apply(id);
      setApplications((prev) => [res.application, ...prev]);
      notify(`Applied to ${target?.role || 'role'}!`, 'success');
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Failed to submit application.', 'error');
    }
  };

  const withdrawApplication = async (applicationId: string) => {
    try {
      await api.applications.withdraw(applicationId);
      setApplications((prev) => prev.filter((a) => a.id !== applicationId));
      notify('Application withdrawn.', 'info');
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Failed to withdraw application.', 'error');
    }
  };

  const toggleSaveProject = async (id: string) => {
    if (!currentUser) {
      notify('Sign in to save projects to your personal workspace.', 'info');
      setPendingPostAuth({ page: 'projects' });
      navigate('login');
      return;
    }
    try {
      const res = await api.projects.toggleBookmark(id);
      setCurrentUser((prev) =>
        prev ? { ...prev, savedProjectIds: res.savedProjectIds } : prev
      );
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Unable to bookmark project.', 'error');
    }
  };

  const toggleUpvoteProject = async (id: string) => {
    if (!currentUser) {
      notify('Sign in to upvote student projects (prevents duplicate votes).', 'info');
      setPendingPostAuth({ page: 'projects' });
      navigate('login');
      return;
    }
    try {
      const res = await api.projects.toggleUpvote(id);
      setProjects((prev) => prev.map((p) => (p.id === id ? res.project : p)));
      if (inspectedProject?.id === id) {
        setInspectedProject(res.project);
      }
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Unable to toggle upvote.', 'error');
    }
  };

  const handleAddProject = async (payload: {
    title: string;
    tagline: string;
    category: StudentProject['category'];
    difficulty: StudentProject['difficulty'];
    technologies: string[];
    authorName: string;
    campus: string;
    githubUrl?: string;
    liveDemoUrl?: string;
  }): Promise<boolean> => {
    if (!currentUser) {
      notify('Please sign in first to submit your project.', 'info');
      setPendingPostAuth({ page: 'projects' });
      navigate('login');
      return false;
    }
    try {
      const res = await api.projects.create(payload);
      setProjects((prev) => [res.project, ...prev]);
      notify(
        currentUser.role === 'admin'
          ? 'Project published!'
          : 'Project submitted! Awaiting admin approval for public showcase.',
        'success'
      );
      return true;
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Failed to submit project.', 'error');
      return false;
    }
  };

  const handleUpdateProject = async (
    projectId: string,
    payload: {
      title: string;
      tagline: string;
      category: StudentProject['category'];
      difficulty: StudentProject['difficulty'];
      technologies: string[];
      campus: string;
      githubUrl?: string;
      liveDemoUrl?: string;
    }
  ): Promise<boolean> => {
    try {
      const res = await api.projects.update(projectId, payload);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? res.project : p)));
      notify('Project updated.', 'success');
      return true;
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Failed to update project.', 'error');
      return false;
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await api.projects.remove(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      notify('Project deleted.', 'info');
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Failed to delete project.', 'error');
    }
  };

  const handleOpenSearch = (initialQuery = '') => {
    setSearchInitialQuery(initialQuery);
    setSearchOpen(true);
  };

  const isStudentWorkspace =
    currentUser?.role === 'student' &&
    !['register', 'about', 'admin', 'admin-login'].includes(currentPage);
  const pageContent = (
    <motion.div
      key={currentPage}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {isPrivatePage && currentUser?.role !== 'student' ? (
        <div className="mx-auto max-w-md py-20 text-center text-sm text-slate-500">
          {!authChecked ? 'Checking your account…' : 'Taking you to sign in…'}
        </div>
      ) : (
        <>
          {(currentPage === 'dashboard' ||
            (currentPage === 'home' && currentUser?.role === 'student')) &&
            currentUser?.role === 'student' && (
              <DashboardPage
                currentUser={currentUser}
                jobs={jobs}
                projects={projects}
                applications={applications}
                savedJobCount={savedJobIds.length}
                savedProjectCount={savedProjectIds.length}
                onNavigate={navigate}
                onInspectJob={setInspectedJob}
                onExploreProject={setInspectedProject}
                onNotify={notify}
              />
            )}

          {currentPage === 'home' && !currentUser && (
            <HomePage
              projects={projects}
              jobs={jobs}
              announcements={announcements}
              savedJobIds={savedJobIds}
              userCgpa={userCgpa}
              onChangeUserCgpa={handleChangeUserCgpa}
              onToggleSaveJob={toggleSaveJob}
              onNavigate={navigate}
              onStartCareerDiscovery={handleStartCareerDiscovery}
              onOpenSearch={handleOpenSearch}
              onInspectJob={setInspectedJob}
              onExploreProject={setInspectedProject}
            />
          )}

          {currentPage === 'tools' && (
            <ToolsPage
              activeTab={activeToolTab}
              activeCalc={activeCalcId}
              hasWorkspaceNavigation={!authChecked || currentUser?.role === 'student'}
              onSelectTab={(tab) => navigate('tools', tab)}
              onSelectCalc={(calc) => navigate('tools', 'survival-kit', calc)}
              projects={projects}
              jobs={jobs}
              onExploreProject={setInspectedProject}
              onInspectJob={setInspectedJob}
              onNavigate={navigate}
              currentUser={currentUser}
              studentName={currentUser ? currentUser.fullName : null}
              userCgpa={userCgpa}
              onChangeUserCgpa={handleChangeUserCgpa}
              onNotify={notify}
            />
          )}

          {currentPage === 'projects' && (
            <ProjectsPage
              projects={projects}
              currentUser={currentUser}
              savedProjectIds={savedProjectIds}
              upvotedProjectIds={[]}
              onToggleSave={toggleSaveProject}
              onToggleUpvote={toggleUpvoteProject}
              onExploreProject={setInspectedProject}
              onAddProject={handleAddProject}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {currentPage === 'jobs' && (
            <JobsPage
              jobs={jobs}
              savedJobIds={savedJobIds}
              appliedJobIds={appliedJobIds}
              applications={applications}
              userCgpa={userCgpa}
              onChangeUserCgpa={handleChangeUserCgpa}
              onToggleSaveJob={toggleSaveJob}
              onApplyJob={applyToJob}
              onWithdrawApplication={withdrawApplication}
              onInspectJob={setInspectedJob}
            />
          )}

          {currentPage === 'saved' && currentUser?.role === 'student' && (
            <SavedPage
              jobs={jobs}
              projects={projects}
              savedJobIds={savedJobIds}
              savedProjectIds={savedProjectIds}
              onToggleSaveJob={toggleSaveJob}
              onToggleSaveProject={toggleSaveProject}
              onInspectJob={setInspectedJob}
              onExploreProject={setInspectedProject}
              onNavigate={navigate}
            />
          )}

          {currentPage === 'templates' && (
            <TemplatesPage
              onNavigate={navigate}
              initialSection={templatesSection}
              currentUser={currentUser}
              studentName={currentUser ? currentUser.fullName : null}
              onNotify={notify}
            />
          )}

          {currentPage === 'about' && (
            <AboutPage
              onNavigate={navigate}
              onStartCareerDiscovery={handleStartCareerDiscovery}
            />
          )}

          {(currentPage === 'login' ||
            currentPage === 'register' ||
            currentPage === 'admin-login') && (
            <AuthPage
              mode={currentPage}
              currentUser={currentUser}
              applications={applications}
              savedJobCount={savedJobIds.length}
              savedProjectCount={savedProjectIds.length}
              onNavigate={navigate}
              onAuthSuccess={(user) => {
                setCurrentUser(user);
                void loadCatalogAndSession();
                if (user.role === 'admin' && currentPage === 'admin-login') {
                  navigate('admin');
                  return;
                }
                if (pendingPostAuth) {
                  const dest = pendingPostAuth;
                  setPendingPostAuth(null);
                  navigate(dest.page, dest.toolTab, dest.calcId, dest.templateTab);
                } else if (user.role === 'admin') {
                  navigate('admin');
                } else {
                  navigate('dashboard');
                }
              }}
              onUserUpdated={(updated) => setCurrentUser(updated)}
              onLogout={handleLogout}
              onNotify={notify}
            />
          )}

          {currentPage === 'admin' && (
            <>
              {!authChecked ? (
                <div className="mx-auto max-w-md py-20 text-center text-sm text-on-surface-variant">
                  Verifying administrator session...
                </div>
              ) : !currentUser ? (
                <AuthPage
                  mode="admin-login"
                  currentUser={null}
                  applications={[]}
                  savedJobCount={0}
                  savedProjectCount={0}
                  onNavigate={navigate}
                  onAuthSuccess={(user) => {
                    setCurrentUser(user);
                    void loadCatalogAndSession();
                    if (user.role === 'admin') navigate('admin');
                    else navigate('home');
                  }}
                  onUserUpdated={setCurrentUser}
                  onLogout={async () => {}}
                  onNotify={notify}
                />
              ) : currentUser.role !== 'admin' ? (
                <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
                  <div className="glass-card rounded-2xl p-8 space-y-3">
                    <h1 className="font-display text-2xl font-bold text-on-surface">
                      Administrator Access Required
                    </h1>
                    <p className="text-sm text-on-surface-variant">
                      You are currently signed in as a student ({currentUser.email}). Only administrator accounts can view this dashboard.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('dashboard')}
                      className="btn-aurora-primary rounded-full px-5 py-2.5 text-xs font-semibold"
                    >
                      Return to Student Home
                    </button>
                  </div>
                </div>
              ) : (
                <AdminDashboardPage
                  section={adminSection}
                  currentUser={currentUser}
                  onSelectSection={navigateAdminSection}
                  onNotify={notify}
                  onDataChanged={loadCatalogAndSession}
                />
              )}
            </>
          )}
        </>
      )}
    </motion.div>
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-surface flex flex-col">
      {/* Ambient Floating Aurora Background */}
      <div aria-hidden="true" className="aurora-bg">
        <i className="aurora-orb aurora-orb-1" />
        <i className="aurora-orb aurora-orb-2" />
        <i className="aurora-orb aurora-orb-3" />
      </div>

      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-[60] max-w-sm rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg backdrop-blur-md ${
            toast.tone === 'error'
              ? 'border-error/40 bg-error-container text-on-error-container'
              : toast.tone === 'success'
              ? 'border-secondary/40 bg-wash-mint text-secondary'
              : 'border-primary/30 bg-white/95 text-on-surface'
          }`}
        >
          {toast.message}
        </div>
      )}

      {isStudentWorkspace ? (
        <StudentWorkspace
          currentPage={currentPage}
          activeToolTab={activeToolTab}
          initialSection={templatesSection}
          currentUser={currentUser}
          onNavigate={navigate}
          onOpenSearch={() => handleOpenSearch('')}
          onLogout={handleLogout}
        >
          {pageContent}
        </StudentWorkspace>
      ) : (
        <>
          <Navbar
            currentPage={currentPage}
            onNavigate={navigate}
            onStartCareerDiscovery={handleStartCareerDiscovery}
            onOpenSearch={() => handleOpenSearch('')}
            onOpenLogin={() => navigate('login')}
            studentName={currentUser ? currentUser.fullName : null}
            userRole={currentUser?.role || null}
            savedCount={savedJobIds.length}
          />
          <main
            id="main-content"
            className={`relative z-10 flex-1 ${currentPage === 'home' ? '' : 'pt-24'}`}
          >
            {pageContent}
          </main>
          <Footer onNavigate={navigate} onStartCareerDiscovery={handleStartCareerDiscovery} />
        </>
      )}

      <CommandSearchModal
        open={searchOpen}
        initialQuery={searchInitialQuery}
        onClose={() => setSearchOpen(false)}
        projects={projects}
        jobs={jobs}
        onNavigate={navigate}
        onStartCareerDiscovery={handleStartCareerDiscovery}
        onOpenProject={setInspectedProject}
        onOpenJob={setInspectedJob}
      />

      <ProjectDetailModal
        project={inspectedProject}
        onClose={() => setInspectedProject(null)}
        saved={inspectedProject ? savedProjectIds.includes(inspectedProject.id) : false}
        upvoted={
          inspectedProject
            ? Boolean((inspectedProject as StudentProject & { upvotedByMe?: boolean }).upvotedByMe)
            : false
        }
        onToggleSave={toggleSaveProject}
        onToggleUpvote={toggleUpvoteProject}
      />

      <JobDetailModal
        job={inspectedJob}
        onClose={() => setInspectedJob(null)}
        saved={inspectedJob ? savedJobIds.includes(inspectedJob.id) : false}
        applied={inspectedJob ? appliedJobIds.includes(inspectedJob.id) : false}
        userCgpa={userCgpa}
        onToggleSave={toggleSaveJob}
        onApply={applyToJob}
      />
    </div>
  );
}
