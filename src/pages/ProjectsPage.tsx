import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  Edit3,
  Plus,
  Search,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import type { AuthUser, StudentProject } from '../types';
import { ProjectArtwork } from '../components/ProjectArtwork';

interface ProjectsPageProps {
  projects: (StudentProject & { upvotedByMe?: boolean })[];
  currentUser: AuthUser | null;
  savedProjectIds: string[];
  upvotedProjectIds: string[];
  onToggleSave: (id: string) => void;
  onToggleUpvote: (id: string) => void;
  onExploreProject: (project: StudentProject) => void;
  onAddProject: (payload: {
    title: string;
    tagline: string;
    category: StudentProject['category'];
    difficulty: StudentProject['difficulty'];
    technologies: string[];
    authorName: string;
    campus: string;
    githubUrl?: string;
    liveDemoUrl?: string;
  }) => Promise<boolean>;
  onUpdateProject: (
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
  ) => Promise<boolean>;
  onDeleteProject: (projectId: string) => Promise<void>;
}

const CATEGORIES = [
  'All',
  'Web Development',
  'Full Stack',
  'AI & ML',
  'HealthTech',
  'FinTech',
  'EdTech',
  'Systems',
] as const;

const POPULAR_TOPICS = [
  { label: 'All', query: '', category: 'All' as const },
  { label: 'Web Development', query: '', category: 'Web Development' as const },
  { label: 'Full Stack Development', query: '', category: 'Full Stack' as const },
  { label: 'AI Project', query: 'AI', category: 'All' as const },
  { label: 'Python Project', query: 'Python', category: 'All' as const },
  { label: 'React', query: 'React', category: 'All' as const },
  { label: 'MongoDB', query: 'MongoDB', category: 'All' as const },
  { label: 'GEMINI API', query: 'Gemini', category: 'All' as const },
] as const;

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  projects,
  currentUser,
  savedProjectIds,
  upvotedProjectIds,
  onToggleSave,
  onToggleUpvote,
  onExploreProject,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [difficulty, setDifficulty] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [durationFilter, setDurationFilter] = useState<'All' | '1-2' | '2-3' | '3-4' | '4+'>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'upvoted'>('newest');
  const [savedOnly, setSavedOnly] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudentProject | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Submit / Edit form state
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState(currentUser?.fullName || '');
  const [formCampus, setFormCampus] = useState(currentUser?.college || '');
  const [formCategory, setFormCategory] = useState<StudentProject['category']>('Full Stack');
  const [formDifficulty, setFormDifficulty] = useState<StudentProject['difficulty']>('Intermediate');
  const [formStack, setFormStack] = useState('');
  const [formGithub, setFormGithub] = useState('');
  const [formLiveDemo, setFormLiveDemo] = useState('');
  const [formTagline, setFormTagline] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (durationFilter !== 'All') {
        const bt = p.buildTime.toLowerCase();
        if (durationFilter === '1-2' && !bt.includes('1')) return false;
        if (durationFilter === '2-3' && !(bt.includes('2-3') || bt.includes('2–3') || bt === '2 weeks')) return false;
        if (durationFilter === '3-4' && !(bt.includes('3-4') || bt.includes('3–4'))) return false;
        if (durationFilter === '4+' && !bt.includes('4')) return false;
      }
      if (savedOnly && !savedProjectIds.includes(p.id)) return false;
      if (q) {
        const hay = `${p.title} ${p.tagline} ${p.domain} ${p.stack.join(' ')} ${p.author} ${p.campus}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'upvoted') {
      return [...list].sort(
        (a, b) =>
          b.upvotes + (upvotedProjectIds.includes(b.id) ? 1 : 0) -
          (a.upvotes + (upvotedProjectIds.includes(a.id) ? 1 : 0))
      );
    }
    return list;
  }, [projects, category, difficulty, durationFilter, sortBy, savedOnly, savedProjectIds, upvotedProjectIds, search]);

  const openNewProjectModal = () => {
    setEditingProjectId(null);
    setFormTitle('');
    setFormAuthor(currentUser?.fullName || '');
    setFormCampus(currentUser?.college || '');
    setFormCategory('Full Stack');
    setFormDifficulty('Intermediate');
    setFormStack('');
    setFormGithub('');
    setFormLiveDemo('');
    setFormTagline('');
    setFormError('');
    setSubmitOpen(true);
  };

  const openEditProjectModal = (proj: StudentProject) => {
    setEditingProjectId(proj.id);
    setFormTitle(proj.title);
    setFormAuthor(proj.author);
    setFormCampus(proj.campus);
    setFormCategory(proj.category);
    setFormDifficulty(proj.difficulty);
    setFormStack(proj.stack.join(', '));
    setFormGithub(proj.githubUrl || '');
    setFormLiveDemo(proj.liveDemoUrl || '');
    setFormTagline(proj.tagline);
    setFormError('');
    setSubmitOpen(true);
  };

  const handleCreateOrUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formAuthor.trim() || !formTagline.trim()) {
      setFormError('Please provide project title, your name, and a concise summary.');
      return;
    }

    const stackItems = formStack
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setSubmitting(true);
    setFormError('');

    const payload = {
      title: formTitle.trim(),
      tagline: formTagline.trim(),
      category: formCategory,
      difficulty: formDifficulty,
      technologies: stackItems.length > 0 ? stackItems : ['React', 'TypeScript'],
      authorName: formAuthor.trim(),
      campus: formCampus.trim() || 'Campus Builder',
      githubUrl: formGithub.trim() || undefined,
      liveDemoUrl: formLiveDemo.trim() || undefined,
    };

    const ok = editingProjectId
      ? await onUpdateProject(editingProjectId, payload)
      : await onAddProject(payload);

    setSubmitting(false);
    if (ok) {
      setSubmitOpen(false);
      setEditingProjectId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-on-surface">
            Student projects
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant mt-1.5 max-w-2xl">
            Projects built and shared by students. Browse for ideas, or add your own.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewProjectModal}
          className="btn-aurora-primary inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add your project</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2.5 flex-1 rounded-xl bg-white/80 border border-outline-variant px-3.5 py-2">
            <Search className="h-4 w-4 text-primary shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keywords, tech stack (e.g. FastAPI, React, Docker)..."
              className="w-full bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
              aria-label="Skill Difficulty"
              className="rounded-lg border border-outline-variant bg-white/85 px-3 py-2 text-xs font-semibold text-on-surface focus:outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value as typeof durationFilter)}
              aria-label="Project Duration"
              className="rounded-lg border border-outline-variant bg-white/85 px-3 py-2 text-xs font-semibold text-on-surface focus:outline-none"
            >
              <option value="All">Any Duration</option>
              <option value="1-2">1 to 2 weeks</option>
              <option value="2-3">2 to 3 weeks</option>
              <option value="3-4">3 to 4 weeks</option>
              <option value="4+">4 weeks or more</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort projects"
              className="rounded-lg border border-outline-variant bg-white/85 px-3 py-2 text-xs font-semibold text-on-surface focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="upvoted">Most Upvoted</option>
            </select>

            <button
              type="button"
              onClick={() => setSavedOnly((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                savedOnly
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-outline-variant bg-white/85 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={savedOnly ? 'currentColor' : 'none'} />
              <span>Saved ({savedProjectIds.length})</span>
            </button>
          </div>
        </div>

        {/* Popular shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-on-surface-variant mr-1">Popular:</span>
          {POPULAR_TOPICS.map((topic) => {
            const active = category === topic.category && search === topic.query;
            return (
              <button
                key={topic.label}
                type="button"
                onClick={() => {
                  setCategory(topic.category);
                  setSearch(topic.query);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-white/80 border border-outline-variant text-on-surface-variant hover:text-primary'
                }`}
              >
                {topic.label}
              </button>
            );
          })}
        </div>

        {/* Domain tabs + showing count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/60">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-on-surface text-surface'
                      : 'bg-white/75 border border-outline-variant text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-on-surface-variant tabular-nums">
            Showing {filtered.length} of {projects.length} projects
          </span>
        </div>
      </div>

      {/* Editorial Top Spotlight when unfiltered */}
      {!search.trim() && category === 'All' && difficulty === 'All' && durationFilter === 'All' && !savedOnly && projects.length > 0 && (() => {
        const spotlight = [...projects].sort(
          (a, b) =>
            b.upvotes + (upvotedProjectIds.includes(b.id) ? 1 : 0) -
            (a.upvotes + (upvotedProjectIds.includes(a.id) ? 1 : 0))
        )[0];
        return (
          <section className="mb-10 glass-panel rounded-2xl border border-outline-variant p-6 sm:p-8 bg-gradient-to-r from-wash-lavender/60 via-surface to-wash-sky/60">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <ProjectArtwork
                  variant={spotlight.artworkVariant}
                  title={spotlight.title}
                  domain={spotlight.domain}
                  stack={spotlight.stack}
                  difficulty={spotlight.difficulty}
                  buildTime={spotlight.buildTime}
                />
              </div>
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-semibold uppercase tracking-wider text-primary">
                    Community Spotlight · Most Upvoted
                  </span>
                  <span className="text-on-surface-variant">{spotlight.buildTime}</span>
                </div>
                <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
                  {spotlight.title}
                </h2>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {spotlight.summary}
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {spotlight.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl bg-surface/90 border border-outline-variant/70 p-3"
                    >
                      <span className="block text-[11px] text-on-surface-variant">{m.label}</span>
                      <span className="mt-0.5 block font-mono text-sm font-bold text-on-surface tabular-nums">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-on-surface-variant">
                    By <strong className="text-on-surface">{spotlight.author}</strong> · {spotlight.campus}
                  </span>
                  <button
                    type="button"
                    onClick={() => onExploreProject(spotlight)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-on-surface px-5 py-2 text-xs font-semibold text-surface hover:bg-primary transition-colors"
                  >
                    <span>Inspect Architecture</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-outline-variant bg-surface-subtle p-12 text-center">
          <p className="font-headline text-lg font-semibold text-on-surface">
            No matching projects found
          </p>
          <p className="text-sm text-on-surface-variant mt-1">
            Try clearing your search query or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setDifficulty('All');
              setDurationFilter('All');
              setSavedOnly(false);
            }}
            className="mt-4 rounded-full border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-primary hover:bg-wash-lavender"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filtered.map((proj) => {
            const saved = savedProjectIds.includes(proj.id);
            const upvoted = Boolean(proj.upvotedByMe || upvotedProjectIds.includes(proj.id));
            const isOwner = Boolean(currentUser && proj.authorId && proj.authorId === currentUser.id);

            return (
              <article
                key={proj.id}
                className="flex flex-col justify-between rounded-xl glass-panel border border-outline-variant overflow-hidden transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <div className="p-3 pb-0">
                    <ProjectArtwork
                      variant={proj.artworkVariant}
                      title={proj.title}
                      domain={proj.domain}
                      stack={proj.stack}
                      difficulty={proj.difficulty}
                      buildTime={proj.buildTime}
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide">
                      <span className="text-secondary">{proj.domain}</span>
                      <span className="font-mono text-on-surface-variant">{proj.difficulty}</span>
                    </div>
                    {proj.status && proj.status !== 'approved' && (
                      <span
                        className={`mt-2 inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          proj.status === 'pending'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {proj.status === 'pending' ? 'Pending Admin Approval' : 'Rejected'}
                      </span>
                    )}
                    <h2 className="font-headline text-lg font-semibold text-on-surface mt-1.5">
                      {proj.title}
                    </h2>
                    <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                      {proj.tagline}
                    </p>
                    <p className="mt-4 font-mono text-xs text-on-surface-variant">
                      {proj.stack.join(' · ')} · {proj.buildTime}
                    </p>
                  </div>
                </div>

                <footer className="flex items-center justify-between px-6 py-4 border-t border-outline-variant gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-wash-lavender font-semibold text-xs text-on-primary-container">
                      {proj.authorInitials}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-on-surface truncate">
                        {proj.author}
                      </span>
                      <span className="block text-[11px] text-on-surface-variant truncate">
                        {proj.campus}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditProjectModal(proj)}
                          aria-label={`Edit ${proj.title}`}
                          title="Edit project"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:text-primary"
                        >
                          <Edit3 className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(proj)}
                          aria-label={`Delete ${proj.title}`}
                          title="Delete project"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:text-error"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleUpvote(proj.id)}
                      aria-label={`Upvote ${proj.title}`}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-mono transition-colors ${
                        upvoted
                          ? 'border-secondary bg-wash-mint text-secondary'
                          : 'border-outline-variant text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      <span>{proj.upvotes + (!proj.upvotedByMe && upvotedProjectIds.includes(proj.id) ? 1 : 0)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(proj.id)}
                      aria-label={`Save ${proj.title}`}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                        saved
                          ? 'border-primary bg-primary-container/60 text-primary'
                          : 'border-outline-variant text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onExploreProject(proj)}
                      className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface px-3 py-1 text-xs font-semibold text-on-surface hover:bg-wash-lavender transition-colors"
                    >
                      <span>Explore</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {/* Project Submission Rules */}
      <section
        id="project-rules"
        className="mt-10 glass-panel rounded-2xl border border-outline-variant overflow-hidden scroll-mt-24"
      >
        <button
          type="button"
          onClick={() => setRulesOpen((o) => !o)}
          className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-surface-subtle transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span className="font-headline text-sm sm:text-base font-bold text-on-surface">
              Project Submission Rules &amp; Moderation Guidelines
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-on-surface-variant transition-transform ${
              rulesOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
        {rulesOpen && (
          <div className="px-6 pb-5 pt-2 border-t border-outline-variant/60 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-on-surface-variant leading-relaxed">
            <div>
              <strong className="block text-on-surface mb-1">1. Original Student Work</strong>
              Submit builds you created or co-authored with a clear GitHub repo or live demo link.
            </div>
            <div>
              <strong className="block text-on-surface mb-1">2. Honest Metrics</strong>
              Describe real problem statements and stack choices without fabricated user numbers.
            </div>
            <div>
              <strong className="block text-on-surface mb-1">3. Admin Review Queue</strong>
              New submissions appear immediately in your workspace and enter the public showcase once approved.
            </div>
          </div>
        )}
      </section>

      {/* Submit / Edit Project Modal */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
          onClick={() => setSubmitOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={editingProjectId ? 'Edit Student Project' : 'Submit a Student Project'}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-outline-variant bg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <h2 className="font-headline text-xl font-bold text-on-surface">
                {editingProjectId ? 'Edit Your Project' : 'Submit Your Project'}
              </h2>
              <button
                type="button"
                onClick={() => setSubmitOpen(false)}
                className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrUpdateProject} className="mt-4 space-y-4">
              {formError && (
                <p className="rounded-lg bg-error-container px-3 py-2 text-xs font-medium text-on-error-container">
                  {formError}
                </p>
              )}

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Project Title *</span>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g., NoteSync: Collaborative Lab Log"
                  className="w-full rounded-lg border border-outline-variant px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-on-surface">Your Name *</span>
                  <input
                    type="text"
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full rounded-lg border border-outline-variant px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-on-surface">College / Campus</span>
                  <input
                    type="text"
                    value={formCampus}
                    onChange={(e) => setFormCampus(e.target.value)}
                    placeholder="e.g., NIT Surathkal"
                    className="w-full rounded-lg border border-outline-variant px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-on-surface">Category</span>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as StudentProject['category'])}
                    className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                  >
                    <option value="Full Stack">Full Stack</option>
                    <option value="Web Development">Web Development</option>
                    <option value="AI & ML">AI &amp; ML</option>
                    <option value="Systems">Systems</option>
                    <option value="FinTech">FinTech</option>
                    <option value="HealthTech">HealthTech</option>
                    <option value="EdTech">EdTech</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-on-surface">Difficulty</span>
                  <select
                    value={formDifficulty}
                    onChange={(e) => setFormDifficulty(e.target.value as StudentProject['difficulty'])}
                    className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Tech Stack (comma separated)</span>
                <input
                  type="text"
                  value={formStack}
                  onChange={(e) => setFormStack(e.target.value)}
                  placeholder="React, TypeScript, FastAPI, PostgreSQL"
                  className="w-full rounded-lg border border-outline-variant px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-on-surface">GitHub URL</span>
                  <input
                    type="url"
                    value={formGithub}
                    onChange={(e) => setFormGithub(e.target.value)}
                    placeholder="https://github.com/user/repo"
                    className="w-full rounded-lg border border-outline-variant px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-on-surface">Live Demo URL</span>
                  <input
                    type="url"
                    value={formLiveDemo}
                    onChange={(e) => setFormLiveDemo(e.target.value)}
                    placeholder="https://your-demo.vercel.app"
                    className="w-full rounded-lg border border-outline-variant px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Short Tagline &amp; Impact *</span>
                <textarea
                  rows={3}
                  value={formTagline}
                  onChange={(e) => setFormTagline(e.target.value)}
                  placeholder="Describe what problem your build solves and one measurable outcome..."
                  className="w-full rounded-lg border border-outline-variant px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitOpen(false)}
                  className="rounded-full border border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface-variant"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-on-primary hover:opacity-95 disabled:opacity-60"
                >
                  {submitting
                    ? 'Saving...'
                    : editingProjectId
                    ? 'Save Changes'
                    : 'Submit Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Project Confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
          onClick={() => setDeleteTarget(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-outline-variant bg-surface p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-lg font-bold text-on-surface">Delete project?</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Are you sure you want to remove <strong>{deleteTarget.title}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface-variant"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const targetId = deleteTarget.id;
                  setDeleteTarget(null);
                  await onDeleteProject(targetId);
                }}
                className="rounded-full bg-error px-4 py-2 text-xs font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
