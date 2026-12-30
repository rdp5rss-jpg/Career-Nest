import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Calculator,
  ChevronDown,
  Compass,
  FileCheck2,
  Menu,
  Search,
  Target,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import type { PageRoute, SurvivalCalcId, ToolTabId } from '../types';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (
    page: PageRoute,
    toolTab?: ToolTabId,
    calcId?: SurvivalCalcId,
    templateTab?: 'templates' | 'interviews',
    anchorId?: string
  ) => void;
  onStartCareerDiscovery: () => void;
  onOpenSearch: () => void;
  onOpenLogin: () => void;
  studentName: string | null;
  userRole?: 'student' | 'admin' | null;
  savedCount: number;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'tools', label: 'Tools' },
  { id: 'projects', label: 'Projects' },
  { id: 'jobs', label: 'Jobs' },
  { id: 'templates', label: 'Templates' },
  { id: 'about', label: 'About' },
];

interface ToolsMenuItem {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onStartCareerDiscovery,
  onOpenSearch,
  onOpenLogin,
  studentName,
  userRole,
  savedCount,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [databaseStatus, setDatabaseStatus] = useState<
    'checking' | 'connected' | 'disconnected'
  >('checking');
  const [databaseConfigured, setDatabaseConfigured] = useState<boolean | null>(null);
  const [databaseError, setDatabaseError] = useState('');
  const [healthRequestError, setHealthRequestError] = useState('');
  const [databaseDetailsOpen, setDatabaseDetailsOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);
  const checkDatabaseRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    let active = true;

    const checkDatabase = async () => {
      try {
        const health = await api.health();
        if (!active) return;
        setDatabaseStatus(health.databaseConnected ? 'connected' : 'disconnected');
        setDatabaseConfigured(health.databaseConfigured);
        setDatabaseError(health.databaseError || '');
        setHealthRequestError('');
      } catch (err) {
        if (!active) return;
        setDatabaseStatus('disconnected');
        setDatabaseConfigured(false);
        setDatabaseError('');
        setHealthRequestError(
          err instanceof Error ? err.message : 'Unable to retrieve database status.'
        );
      }
    };

    checkDatabaseRef.current = checkDatabase;
    void checkDatabase();
    const intervalId = window.setInterval(checkDatabase, 30000);
    return () => {
      active = false;
      checkDatabaseRef.current = null;
      window.clearInterval(intervalId);
    };
  }, []);

  const toolsMenu: ToolsMenuItem[] = [
    {
      id: 'discovery',
      title: 'Career Discovery',
      description: 'Answer a few questions and get a personal roadmap.',
      icon: Compass,
      onSelect: () => {
        setToolsOpen(false);
        setMobileOpen(false);
        onStartCareerDiscovery();
      },
    },
    {
      id: 'skills',
      title: 'Skill Intelligence',
      description: 'Pick a job role and see which skills you still need.',
      icon: Target,
      onSelect: () => handleLinkClick('tools', 'skills'),
    },
    {
      id: 'ats',
      title: 'ATS Resume Analyzer',
      description: 'Upload your resume and get clear tips to improve it.',
      icon: FileCheck2,
      onSelect: () => handleLinkClick('tools', 'ats'),
    },
    {
      id: 'prep',
      title: 'Placement Preparation',
      description: 'Practise common interview questions for your role.',
      icon: BookOpen,
      onSelect: () => handleLinkClick('templates', undefined, undefined, 'interviews'),
    },
    {
      id: 'survival',
      title: 'College Survival Kit',
      description: 'Attendance, CGPA, eligibility and salary calculators.',
      icon: Calculator,
      onSelect: () => handleLinkClick('tools', 'survival-kit', 'cgpa'),
    },
  ];

  const handleLinkClick = (
    page: PageRoute,
    toolTab?: ToolTabId,
    calcId?: SurvivalCalcId,
    templateTab?: 'templates' | 'interviews'
  ) => {
    setToolsOpen(false);
    setMobileOpen(false);
    onNavigate(page, toolTab, calcId, templateTab);
  };

  useEffect(() => {
    if (!toolsOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setToolsOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [toolsOpen]);

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-3.5 pointer-events-none">
      <a
        href="#main-content"
        className="pointer-events-auto sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <motion.div
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.2, 0.8, 0.2, 1] }}
        className="pointer-events-auto mx-auto flex w-full max-w-[1120px] items-center justify-between gap-2 lg:gap-5 rounded-full glass-card py-2.5 pl-4 pr-2.5 lg:pl-[18px] lg:pr-3"
      >
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="group inline-flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none"
        >
          <span
            className="inline-grid h-8 w-8 place-items-center rounded-[11px] text-white text-[15px] font-bold transition-transform duration-300 group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #6c63ff, #8f86ff)',
              boxShadow: '0 8px 18px -6px #6c63ff',
            }}
            aria-hidden="true"
          >
            ✦
          </span>
          <span className="font-display text-[18px] font-bold tracking-[-0.02em] text-on-surface whitespace-nowrap">
            Career Nest
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Nav Links with Tools Dropdown */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-0.5 lg:gap-1">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;

            if (item.id === 'tools') {
              return (
                <div
                  key={item.id}
                  ref={toolsRef}
                  className="relative"
                  onMouseEnter={() => setToolsOpen(true)}
                  onMouseLeave={() => setToolsOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={toolsOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      if (toolsOpen) {
                        handleLinkClick('tools', 'quiz');
                      } else {
                        setToolsOpen(true);
                      }
                    }}
                    className={`relative inline-flex items-center gap-1 px-2.5 lg:px-[14px] py-2 rounded-full text-[13.5px] lg:text-[14px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 ${
                      toolsOpen
                        ? 'ring-2 ring-primary/80 bg-white text-on-surface font-semibold'
                        : active
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-on-surface-variant hover:bg-primary/10 hover:text-primary'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        toolsOpen ? 'rotate-180 text-primary' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {toolsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
                        role="menu"
                        aria-label="Tools menu"
                        className="absolute left-0 top-full pt-2.5 z-50 w-[340px]"
                      >
                        <div className="rounded-[22px] bg-white/95 backdrop-blur-xl border border-outline-variant shadow-[0_24px_60px_-15px_rgba(27,27,51,0.18)] p-2.5 space-y-1">
                          {toolsMenu.map((entry) => {
                            const Icon = entry.icon;
                            return (
                              <button
                                key={entry.id}
                                type="button"
                                role="menuitem"
                                onClick={entry.onSelect}
                                className="group flex w-full items-start gap-3.5 rounded-[14px] px-3.5 py-3 text-left transition-colors hover:bg-primary/[0.07]"
                              >
                                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block font-display text-[14.5px] font-bold text-on-surface group-hover:text-primary transition-colors">
                                    {entry.title}
                                  </span>
                                  <span className="mt-0.5 block text-[12.5px] leading-snug text-on-surface-variant">
                                    {entry.description}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`relative px-2.5 lg:px-[14px] py-2 rounded-full text-[13.5px] lg:text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-on-surface-variant hover:bg-primary/10 hover:text-primary'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'jobs' && savedCount > 0 && (
                  <span className="ml-1.5 font-mono text-[11px] text-primary tabular-nums">
                    {savedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search + Log in + Get started / Admin */}
        <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
          <div className="relative">
            <button
              type="button"
              aria-label="Show database connection details"
              aria-expanded={databaseDetailsOpen}
              aria-controls="database-status-details"
              title={
                databaseStatus === 'checking'
                  ? 'Checking database connection'
                  : databaseStatus === 'connected'
                  ? 'Database connected'
                  : 'Database disconnected — click for details'
              }
              onClick={() => {
                setDatabaseDetailsOpen((open) => !open);
                void checkDatabaseRef.current?.();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-outline-variant bg-white/75 px-2.5 text-[11px] font-medium text-on-surface-variant hover:bg-white"
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full ${
                  databaseStatus === 'connected'
                    ? 'bg-emerald-500'
                    : databaseStatus === 'disconnected'
                    ? 'bg-red-500'
                    : 'bg-amber-400'
                }`}
              />
              <span className="hidden lg:inline">DB</span>
            </button>
            {databaseDetailsOpen && (
              <div
                id="database-status-details"
                role="status"
                aria-live="polite"
                className="absolute right-0 top-full z-[70] mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-outline-variant bg-white p-4 text-left shadow-xl"
              >
                <p className="font-display text-sm font-bold text-on-surface">
                  Database {databaseStatus}
                </p>
                <p className="mt-2 break-words whitespace-pre-wrap text-xs leading-relaxed text-on-surface-variant">
                  {databaseStatus === 'checking'
                    ? 'Checking the database connection…'
                    : databaseStatus === 'connected'
                    ? 'The database connection is active.'
                    : healthRequestError ||
                      databaseError ||
                      (databaseConfigured === false
                        ? 'MongoDB is not configured. Set MONGODB_URI, MONGODB_USERNAME, and MONGODB_PASSWORD in your local .env file.'
                        : 'The database connection failed. Check your Atlas credentials and Network Access settings.')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDatabaseStatus('checking');
                    void checkDatabaseRef.current?.();
                  }}
                  className="mt-3 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
                >
                  Check again
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Quick search (Ctrl+K)"
            title="Quick search (Ctrl+K)"
            className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-white/75 text-on-surface-variant hover:text-primary hover:bg-white transition-colors shrink-0"
          >
            <Search className="h-4 w-4" />
          </button>

          {userRole === 'admin' && (
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className={`hidden sm:inline-flex items-center rounded-full px-3 py-1.5 text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                currentPage === 'admin'
                  ? 'bg-on-surface text-surface'
                  : 'bg-secondary/15 text-secondary hover:bg-secondary/25'
              }`}
            >
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={onOpenLogin}
            className="hidden sm:inline-flex items-center rounded-full px-3 lg:px-4 py-[8px] text-[13.5px] lg:text-[14px] font-semibold text-on-surface hover:text-primary hover:bg-primary/10 transition-colors whitespace-nowrap shrink-0 max-w-[130px] truncate"
          >
            <span className="truncate">{studentName ? studentName : 'Log in'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setToolsOpen(false);
              onStartCareerDiscovery();
            }}
            className="btn-aurora-primary hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 lg:px-[18px] py-[8px] text-[13.5px] lg:text-[14px] font-semibold whitespace-nowrap shrink-0"
          >
            <span>Get started</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full bg-white/75 border border-outline-variant text-on-surface hover:text-primary transition-colors"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </motion.div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mt-2.5 mx-auto max-w-[1100px] rounded-[24px] glass-card p-4 space-y-3 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              if (item.id === 'tools') {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMobileToolsOpen((prev) => !prev)}
                    className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      active || mobileToolsOpen
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'bg-white/70 text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    <span>Tools</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileToolsOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'bg-white/70 text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'jobs' && savedCount > 0 && (
                    <span className="font-mono text-xs text-primary tabular-nums">{savedCount}</span>
                  )}
                </button>
              );
            })}
          </div>

          {mobileToolsOpen && (
            <div className="rounded-2xl bg-white/80 border border-outline-variant p-2 space-y-1">
              {toolsMenu.map((entry) => {
                const Icon = entry.icon;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={entry.onSelect}
                    className="flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left hover:bg-primary/10"
                  >
                    <Icon className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-xs font-bold text-on-surface">
                        {entry.title}
                      </span>
                      <span className="block text-[11px] text-on-surface-variant">
                        {entry.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenLogin();
              }}
              className="btn-aurora-glass flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold"
            >
              <span>{studentName ? studentName : 'Log in'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartCareerDiscovery();
              }}
              className="btn-aurora-primary flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold"
            >
              <span>Get started →</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSearch();
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-white/60 py-2 text-xs font-medium text-on-surface-variant hover:text-primary"
          >
            <Search className="h-3.5 w-3.5 text-primary" />
            <span>Quick Search</span>
          </button>
        </div>
      )}
    </header>
  );
};
