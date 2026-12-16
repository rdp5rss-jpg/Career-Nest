import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ABOUT_FAQS } from '../data/careerData';
import { ApiError, api } from '../services/api';
import type { PageRoute, ToolTabId } from '../types';

interface AboutPageProps {
  onNavigate: (page: PageRoute, toolTab?: ToolTabId) => void;
  onStartCareerDiscovery: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigate,
  onStartCareerDiscovery,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(ABOUT_FAQS[0].id);

  // Contact / Placement Cell form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roleType, setRoleType] = useState<'student' | 'tpo' | 'recruiter'>('tpo');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || message.trim().length < 10) {
      setError('Please enter your name, a valid email address, and a brief note.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await api.contact.submit({
        name: name.trim(),
        email: email.trim(),
        roleType,
        subject:
          roleType === 'tpo'
            ? 'Placement Cell Partnership'
            : roleType === 'recruiter'
            ? 'Campus Hiring / Recruiter Inquiry'
            : 'Student Inquiry',
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not send your message right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fiveSteps = [
    {
      step: 'Step 1: Discover',
      title: 'Find your career path',
      body: 'Answer a few questions and get a roadmap made for you.',
      onClick: onStartCareerDiscovery,
    },
    {
      step: 'Step 2: Learn',
      title: 'Check your skills',
      body: 'Pick a job role and see which skills you still need.',
      onClick: () => onNavigate('tools', 'skills'),
    },
    {
      step: 'Step 3: Build',
      title: 'Show your projects',
      body: 'Add your projects so recruiters can see what you built.',
      onClick: () => onNavigate('projects'),
    },
    {
      step: 'Step 4: Prepare',
      title: 'Get your resume and interviews ready',
      body: 'Check your resume score and practise common interview questions.',
      onClick: () => onNavigate('tools', 'ats'),
    },
    {
      step: 'Step 5: Apply',
      title: 'Apply for jobs',
      body: 'Find internships and fresher jobs, then track every application.',
      onClick: () => onNavigate('jobs'),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-14">
      {/* Hero */}
      <section className="space-y-6">
        <div className="max-w-3xl space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-on-surface leading-[1.08]">
            About Career Nest
          </h1>
          <p className="text-base sm:text-xl text-on-surface-variant leading-relaxed">
            We help students go from their first project to their first job.
          </p>
        </div>

        {/* Why we built it */}
        <div className="glass-card rounded-[24px] p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-2xl font-bold text-on-surface">
            Why we built it
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-3xl">
            Placement preparation is spread across many websites, PDFs and group chats. Students lose time working out what to do first.
          </p>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-3xl">
            Career Nest puts the main tools in one place and lines them up in a simple order, so you always know your next step.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onStartCareerDiscovery}
              className="btn-aurora-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              <span>Get started free</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="btn-aurora-glass inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              <span>Explore student projects</span>
            </button>
          </div>
        </div>
      </section>

      {/* The five steps */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            The five steps
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-on-surface-variant">
            Every tool on Career Nest fits into one of these steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {fiveSteps.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={item.onClick}
              className="glass-card rounded-[22px] p-5 text-left flex flex-col justify-between group hover:-translate-y-0.5 transition-all"
            >
              <div>
                <span className="text-xs font-semibold text-primary">{item.step}</span>
                <h3 className="mt-2 font-display text-lg font-bold text-on-surface group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-on-surface-variant">
                  {item.body}
                </p>
              </div>
              <span className="mt-4 inline-block text-xs font-semibold text-primary">
                Open →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* What we care about */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
          What we care about
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-container text-primary">
              <Sparkles className="h-5 w-5" />
            </span>
            <h3 className="font-headline text-lg font-semibold text-on-surface">
              Free for students
            </h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Every tool on Career Nest is free to use.
            </p>
          </div>

          <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary-container text-secondary">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <h3 className="font-headline text-lg font-semibold text-on-surface">
              Honest scores
            </h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Scores are estimates to guide you. They never promise a job.
            </p>
          </div>

          <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-wash-sky text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h3 className="font-headline text-lg font-semibold text-on-surface">
              Your data stays yours
            </h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Your resume, projects and progress are only used to help you.
            </p>
          </div>
        </div>
      </section>

      {/* Colleges & Placement Cells + FAQs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-headline text-2xl font-bold text-on-surface">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {ABOUT_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-xl border border-outline-variant bg-surface overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-surface-subtle transition-colors"
                  >
                    <span className="text-sm font-semibold text-on-surface">{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-on-surface-variant shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-on-surface-variant border-t border-outline-variant/50 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Colleges and placement cells */}
        <div
          id="contact-section"
          className="lg:col-span-5 glass-panel rounded-2xl border border-outline-variant p-6 space-y-4 scroll-mt-24"
        >
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-primary" />
            <h2 className="font-headline text-xl font-bold text-on-surface">
              Colleges and placement cells
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            Want Career Nest for your students? Tell us about your college and we will get in touch, or email{' '}
            <a href="mailto:careernest.team@gmail.com" className="font-semibold text-primary hover:underline">
              careernest.team@gmail.com
            </a>
            .
          </p>

          {submitted ? (
            <div className="rounded-xl bg-wash-mint/75 border border-secondary/30 p-5 space-y-2">
              <div className="flex items-center gap-2 text-secondary font-semibold text-sm">
                <Mail className="h-5 w-5" />
                <span>Message received!</span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Thanks, {name}. Our Career Nest campus team will reply shortly at {email}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="text-xs font-semibold text-primary hover:underline pt-1"
              >
                Send another note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <p className="rounded-lg bg-error-container px-3 py-2 text-xs font-medium text-on-error-container">
                  {error}
                </p>
              )}
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">I am reaching out as</span>
                <select
                  value={roleType}
                  onChange={(e) => setRoleType(e.target.value as typeof roleType)}
                  className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                >
                  <option value="tpo">Placement Cell / College Coordinator</option>
                  <option value="student">Student / Campus Builder</option>
                  <option value="recruiter">Hiring Team / Startup</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface">About your college or question</span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your college name, batch size, or how Career Nest can help..."
                  className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="btn-aurora-primary w-full rounded-full py-2.5 text-xs font-semibold disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Privacy & Terms Sections */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div
          id="privacy-section"
          className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-2.5 scroll-mt-24"
        >
          <h2 className="font-headline text-xl font-bold text-on-surface">Privacy Policy</h2>
          <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            Career Nest collects only the profile, academic, and project details you explicitly submit to match campus roles and save your preparation progress. Passwords are hashed with bcrypt, sessions use HTTP-only cookies, and uploaded PDF text is processed solely for ATS feedback.
          </p>
        </div>

        <div
          id="terms-section"
          className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-2.5 scroll-mt-24"
        >
          <h2 className="font-headline text-xl font-bold text-on-surface">Terms of Service</h2>
          <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            Career Nest tools provide transparent estimates for ATS readiness, CGPA planning, and salary breakdowns—they do not guarantee interview shortlists. Student project submissions must represent authentic student work and respect campus academic guidelines.
          </p>
        </div>
      </section>
    </div>
  );
};
