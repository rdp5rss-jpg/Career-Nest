import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CommandSearchModal } from './components/CommandSearchModal';
import { JobDetailModal, ProjectDetailModal } from './components/DetailModals';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { INITIAL_PROJECTS, JOBS_LISTINGS } from './data/careerData';
import { AboutPage } from './pages/AboutPage';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { JobsPage } from './pages/JobsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { ToolsPage } from './pages/ToolsPage';
import type {
  JobListing,
  PageRoute,
  StudentProject,
  SurvivalCalcId,
  ToolTabId,
} from './types';

function readStorageArray(key: string, fallback: string[] = []): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function parseHashLocation(): {
  page: PageRoute;
  toolTab: ToolTabId;
  calcId: SurvivalCalcId;
} {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');

  const validPages: PageRoute[] = [
    'home',
    'tools',
    'projects',
    'jobs',
    'templates',
    'about',
    'login',
    'register',
  ];
  const page = validPages.includes(pathPart as PageRoute)
    ? (pathPart as PageRoute)
    : 'home';

  const validTabs: ToolTabId[] = [
    'career-twin',
    'roadmap',
    'skills',
    'tracker',
    'quiz',
    'ats',
    'survival-kit',
    'ctc',
  ];
  const qTab = params.get('tab') as ToolTabId | null;
  const toolTab = qTab && validTabs.includes(qTab) ? qTab : 'career-twin';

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

  return { page, toolTab, calcId };
}

export default function App() {
  const initialRoute = useMemo(() => parseHashLocation(), []);
  const [currentPage, setCurrentPage] = useState<PageRoute>(initialRoute.page);
  const [activeToolTab, setActiveToolTab] = useState<ToolTabId>(initialRoute.toolTab);
  const [activeCalcId, setActiveCalcId] = useState<SurvivalCalcId>(initialRoute.calcId);
  const [templatesSection, setTemplatesSection] = useState<'templates' | 'interviews'>('templates');

  const [pendingPostAuth, setPendingPostAuth] = useState<{
    page: PageRoute;
    toolTab?: ToolTabId;
    calcId?: SurvivalCalcId;
    templateTab?: 'templates' | 'interviews';
  } | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');
  const [studentName, setStudentName] = useState<string | null>(() => {
    try {
      return (
        localStorage.getItem('careernest_student_name') ||
        localStorage.getItem('aspirepath_student_name')
      );
    } catch {
      return null;
    }
  });

  const [inspectedProject, setInspectedProject] = useState<StudentProject | null>(null);
  const [inspectedJob, setInspectedJob] = useState<JobListing | null>(null);

  const [userCgpa, setUserCgpa] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('careernest_user_cgpa');
      return saved ? Number(saved) || 8.3 : 8.3;
    } catch {
      return 8.3;
    }
  });

  const [savedJobIds, setSavedJobIds] = useState<string[]>(() =>
    readStorageArray('careernest_saved_jobs')
  );
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>(() =>
    readStorageArray('careernest_applied_jobs')
  );
  const [savedProjectIds, setSavedProjectIds] = useState<string[]>(() =>
    readStorageArray('careernest_saved_projects')
  );
  const [upvotedProjectIds, setUpvotedProjectIds] = useState<string[]>(() =>
    readStorageArray('careernest_upvoted_projects')
  );
  const [customProjects, setCustomProjects] = useState<StudentProject[]>(() => {
    try {
      const raw = localStorage.getItem('careernest_custom_projects');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const allProjects = useMemo(
    () => [...customProjects, ...INITIAL_PROJECTS],
    [customProjects]
  );

  // Persist user states
  useEffect(() => {
    try {
      localStorage.setItem('careernest_user_cgpa', String(userCgpa));
    } catch {
      // ignore
    }
  }, [userCgpa]);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_saved_jobs', JSON.stringify(savedJobIds));
    } catch {
      // ignore
    }
  }, [savedJobIds]);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_applied_jobs', JSON.stringify(appliedJobIds));
    } catch {
      // ignore
    }
  }, [appliedJobIds]);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_saved_projects', JSON.stringify(savedProjectIds));
    } catch {
      // ignore
    }
  }, [savedProjectIds]);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_upvoted_projects', JSON.stringify(upvotedProjectIds));
    } catch {
      // ignore
    }
  }, [upvotedProjectIds]);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_custom_projects', JSON.stringify(customProjects));
    } catch {
      // ignore
    }
  }, [customProjects]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashLocation();
      setCurrentPage(parsed.page);
      setActiveToolTab(parsed.toolTab);
      setActiveCalcId(parsed.calcId);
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
      templateTab: 'templates' | 'interviews' = 'templates'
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
        window.location.hash = `#/tools?tab=${nextTab}&calc=${nextCalc}`;
      } else {
        window.location.hash = `#/${page}`;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeToolTab, activeCalcId]
  );

  const handleStartCareerDiscovery = useCallback(() => {
    if (!studentName) {
      setPendingPostAuth({ page: 'tools', toolTab: 'quiz' });
      navigate('register');
      return;
    }
    navigate('tools', 'quiz');
  }, [studentName, navigate]);

  const toggleSaveJob = (id: string) => {
    setSavedJobIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyToJob = (id: string) => {
    setAppliedJobIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const toggleSaveProject = (id: string) => {
    setSavedProjectIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleUpvoteProject = (id: string) => {
    setUpvotedProjectIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleOpenSearch = (initialQuery = '') => {
    setSearchInitialQuery(initialQuery);
    setSearchOpen(true);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-surface flex flex-col">
      {/* Ambient Floating Aurora Background */}
      <div aria-hidden="true" className="aurora-bg">
        <i className="aurora-orb aurora-orb-1" />
        <i className="aurora-orb aurora-orb-2" />
        <i className="aurora-orb aurora-orb-3" />
      </div>

      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        onStartCareerDiscovery={handleStartCareerDiscovery}
        onOpenSearch={() => handleOpenSearch('')}
        onOpenLogin={() => navigate('login')}
        studentName={studentName}
        savedCount={savedJobIds.length}
      />

      <main id="main-content" className={`relative z-10 flex-1 ${currentPage === 'home' ? '' : 'pt-24'}`}>
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {currentPage === 'home' && (
            <HomePage
              projects={allProjects}
              jobs={JOBS_LISTINGS}
              savedJobIds={savedJobIds}
              userCgpa={userCgpa}
              onChangeUserCgpa={setUserCgpa}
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
              onSelectTab={(tab) => navigate('tools', tab)}
              onSelectCalc={(calc) => navigate('tools', 'survival-kit', calc)}
              projects={allProjects}
              jobs={JOBS_LISTINGS}
              savedJobIds={savedJobIds}
              appliedJobIds={appliedJobIds}
              onExploreProject={setInspectedProject}
              onInspectJob={setInspectedJob}
              onNavigate={navigate}
              studentName={studentName}
              userCgpa={userCgpa}
              onChangeUserCgpa={setUserCgpa}
            />
          )}

          {currentPage === 'projects' && (
            <ProjectsPage
              projects={allProjects}
              savedProjectIds={savedProjectIds}
              upvotedProjectIds={upvotedProjectIds}
              onToggleSave={toggleSaveProject}
              onToggleUpvote={toggleUpvoteProject}
              onExploreProject={setInspectedProject}
              onAddProject={(proj) => setCustomProjects((prev) => [proj, ...prev])}
            />
          )}

          {currentPage === 'jobs' && (
            <JobsPage
              jobs={JOBS_LISTINGS}
              savedJobIds={savedJobIds}
              appliedJobIds={appliedJobIds}
              userCgpa={userCgpa}
              onChangeUserCgpa={setUserCgpa}
              onToggleSaveJob={toggleSaveJob}
              onApplyJob={applyToJob}
              onInspectJob={setInspectedJob}
            />
          )}

          {currentPage === 'templates' && (
            <TemplatesPage
              onNavigate={navigate}
              initialSection={templatesSection}
              studentName={studentName}
            />
          )}

          {currentPage === 'about' && (
            <AboutPage
              onNavigate={navigate}
              onStartCareerDiscovery={handleStartCareerDiscovery}
            />
          )}

          {(currentPage === 'login' || currentPage === 'register') && (
            <AuthPage
              mode={currentPage}
              studentName={studentName}
              onNavigate={navigate}
              onAuthSuccess={({ fullName }) => {
                setStudentName(fullName);
                try {
                  localStorage.setItem('careernest_student_name', fullName);
                } catch {
                  // ignore
                }
                if (pendingPostAuth) {
                  const dest = pendingPostAuth;
                  setPendingPostAuth(null);
                  navigate(dest.page, dest.toolTab, dest.calcId, dest.templateTab);
                } else {
                  navigate('home');
                }
              }}
              onLogout={() => {
                setStudentName(null);
                setPendingPostAuth(null);
                try {
                  localStorage.removeItem('careernest_student_name');
                  localStorage.removeItem('aspirepath_student_name');
                } catch {
                  // ignore
                }
              }}
            />
          )}
        </motion.div>
      </main>

      <Footer onNavigate={navigate} onStartCareerDiscovery={handleStartCareerDiscovery} />

      <CommandSearchModal
        open={searchOpen}
        initialQuery={searchInitialQuery}
        onClose={() => setSearchOpen(false)}
        projects={allProjects}
        jobs={JOBS_LISTINGS}
        onNavigate={navigate}
        onStartCareerDiscovery={handleStartCareerDiscovery}
        onOpenProject={setInspectedProject}
        onOpenJob={setInspectedJob}
      />

      <ProjectDetailModal
        project={inspectedProject}
        onClose={() => setInspectedProject(null)}
        saved={inspectedProject ? savedProjectIds.includes(inspectedProject.id) : false}
        upvoted={inspectedProject ? upvotedProjectIds.includes(inspectedProject.id) : false}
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
