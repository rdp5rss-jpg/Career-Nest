import React, { useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Briefcase,
  Brain,
  Calculator,
  ChevronRight,
  Compass,
  FileCheck2,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Scale,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import type { AuthUser, PageRoute, SurvivalCalcId, ToolTabId } from '../types';

interface StudentWorkspaceProps {
  currentPage: PageRoute;
  activeToolTab: ToolTabId;
  initialSection: 'templates' | 'interviews';
  currentUser: AuthUser;
  onNavigate: (
    page: PageRoute,
    toolTab?: ToolTabId,
    calcId?: SurvivalCalcId,
    templateTab?: 'templates' | 'interviews'
  ) => void;
  onOpenSearch: () => void;
  onLogout: () => Promise<void>;
  children: React.ReactNode;
}

interface WorkspaceNavLink {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  page: PageRoute;
  toolTab?: ToolTabId;
  templateTab?: 'templates' | 'interviews';
}

const NAV_GROUPS: { label: string; links: WorkspaceNavLink[] }[] = [
  {
    label: 'Your 5 steps',
    links: [
      { label: 'Dashboard', icon: LayoutDashboard, page: 'dashboard' },
      { label: 'Career Discovery', icon: Compass, page: 'tools', toolTab: 'quiz' },
      { label: 'Skill Intelligence', icon: Brain, page: 'tools', toolTab: 'skills' },
      { label: 'Projects', icon: FolderKanban, page: 'projects' },
      { label: 'Resume', icon: FileCheck2, page: 'tools', toolTab: 'ats' },
      { label: 'Jobs', icon: Briefcase, page: 'jobs' },
    ],
  },
  {
    label: 'Campus',
    links: [
      { label: 'Campus placements', icon: GraduationCap, page: 'jobs' },
    ],
  },
  {
    label: 'Tools',
    links: [
      { label: 'Resume Builder', icon: FileCheck2, page: 'templates' },
      { label: 'Placement Preparation', icon: BookOpen, page: 'templates', templateTab: 'interviews' },
      { label: 'College Survival Kit', icon: Calculator, page: 'tools', toolTab: 'survival-kit' },
      { label: 'CTC Comparator', icon: Scale, page: 'tools', toolTab: 'ctc' },
    ],
  },
  {
    label: 'You',
    links: [
      { label: 'Saved', icon: Bookmark, page: 'saved' },
      { label: 'Profile', icon: UserRound, page: 'login' },
    ],
  },
];

function getPageTitle(
  currentPage: PageRoute,
  activeToolTab: ToolTabId,
  initialSection: 'templates' | 'interviews'
) {
  if (currentPage === 'dashboard' || currentPage === 'home') return 'Dashboard';
  if (currentPage === 'tools') {
    if (activeToolTab === 'quiz') return 'Career Discovery';
    if (activeToolTab === 'skills') return 'Skill Intelligence';
    if (activeToolTab === 'ats') return 'Resume';
    if (activeToolTab === 'survival-kit') return 'College Survival Kit';
    return 'CTC Comparator';
  }
  if (currentPage === 'templates') return initialSection === 'interviews' ? 'Placement Preparation' : 'Resume';
  if (currentPage === 'jobs') return 'Jobs';
  if (currentPage === 'projects') return 'Projects';
  if (currentPage === 'saved') return 'Saved';
  if (currentPage === 'login') return 'Profile';
  return 'Career Nest';
}

export const StudentWorkspace: React.FC<StudentWorkspaceProps> = ({
  currentPage,
  activeToolTab,
  initialSection,
  currentUser,
  onNavigate,
  onOpenSearch,
  onLogout,
  children,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const pageTitle = getPageTitle(currentPage, activeToolTab, initialSection);
  const initials = currentUser.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const navigateTo = (
    page: PageRoute,
    toolTab?: ToolTabId,
    templateTab?: 'templates' | 'interviews'
  ) => {
    setMobileNavOpen(false);
    onNavigate(page, toolTab, undefined, templateTab);
  };

  return (
    <div className="min-h-screen bg-[#f7faff] text-slate-900 lg:flex">
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-dvh min-h-0 w-[228px] flex-col border-r border-blue-100 bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-blue-100 px-5">
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-slate-900"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-white">
              <Compass className="h-4 w-4" />
            </span>
            Career Nest
          </button>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav
          aria-label="Student workspace"
          className="workspace-nav-scroll min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-2.5 py-4"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-2.5 text-[11px] font-medium text-slate-400">{group.label}</p>
              <div className="space-y-1">
                {group.links.map((link, index) => {
                  const Icon = link.icon;
                  const active =
                    (link.page === currentPage ||
                      (link.page === 'dashboard' && currentPage === 'home')) &&
                    (!link.toolTab || (currentPage === 'tools' && activeToolTab === link.toolTab)) &&
                    (link.page !== 'templates'
                      ? true
                      : link.templateTab
                      ? currentPage === 'templates' && initialSection === link.templateTab
                      : currentPage === 'templates' && initialSection === 'templates');

                  return (
                    <button
                      key={`${link.label}-${index}`}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => navigateTo(link.page, link.toolTab, link.templateTab)}
                      className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                        active
                          ? 'bg-blue-50 font-semibold text-blue-700'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-blue-700'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1">{link.label}</span>
                      {group.label === 'Your 5 steps' && index > 0 && index < 6 && (
                        <span className="text-[10px] text-slate-400">{index}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-blue-100 p-3">
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
              {initials || 'U'}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-slate-900">
                {currentUser.fullName}
              </span>
              <span className="block truncate text-[11px] text-slate-500">
                {currentUser.branch || 'Student'}
              </span>
            </span>
            <button
              type="button"
              onClick={() => void onLogout()}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-h-screen min-w-0 flex-1 lg:pl-[228px]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-blue-100 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate text-sm font-semibold text-slate-900">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenSearch}
              className="hidden items-center gap-2 rounded-xl border border-blue-100 bg-slate-50 px-3 py-2 text-xs text-slate-500 hover:border-blue-300 sm:flex"
              aria-label="Search projects and jobs"
            >
              <Search className="h-3.5 w-3.5" />
              Search projects
              <kbd className="ml-5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px]">
                Ctrl K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('login')}
              aria-label="Open profile"
              className="inline-flex items-center gap-2 rounded-full text-xs font-semibold text-slate-700 hover:text-blue-700"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-blue-600 text-white">
                {initials || 'U'}
              </span>
              <span className="hidden max-w-24 truncate sm:inline">{currentUser.fullName}</span>
              <ChevronRight className="hidden h-3.5 w-3.5 sm:block" />
            </button>
          </div>
        </header>
        <main id="main-content" className="min-h-[calc(100vh-3.5rem)] px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};
