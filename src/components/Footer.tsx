import React from 'react';
import type { PageRoute, SurvivalCalcId, ToolTabId } from '../types';

interface FooterProps {
  onNavigate: (
    page: PageRoute,
    toolTab?: ToolTabId,
    calcId?: SurvivalCalcId,
    templateTab?: 'templates' | 'interviews'
  ) => void;
  onStartCareerDiscovery: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onStartCareerDiscovery }) => {
  return (
    <footer className="relative z-10 border-t border-outline-variant bg-white/60 backdrop-blur-md py-14">
      <div className="mx-auto w-[min(1100px,calc(100%-40px))]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2.5 text-left"
            >
              <span
                className="inline-grid h-8 w-8 place-items-center rounded-[11px] text-white text-[15px] font-bold"
                style={{
                  background: 'linear-gradient(135deg, #6c63ff, #8f86ff)',
                  boxShadow: '0 8px 18px -6px #6c63ff',
                }}
                aria-hidden="true"
              >
                ✦
              </span>
              <span className="font-display text-[18px] font-bold tracking-[-0.02em] text-on-surface">
                Career Nest
              </span>
            </button>
            <p className="mt-3 text-[14.5px] leading-relaxed text-on-surface-variant max-w-xs">
              From your first project to your first job.
            </p>
            <a
              href="mailto:careernest.team@gmail.com"
              className="mt-2 inline-block text-[14.5px] text-on-surface-variant transition-all duration-300 hover:text-primary hover:translate-x-1"
            >
              careernest.team@gmail.com
            </a>
          </div>

          <div>
            <h5 className="font-display text-[15px] font-bold text-on-surface mb-3">Tools</h5>
            <ul className="flex flex-col gap-1.5 text-[14.5px] text-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'career-twin')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  AI Career Twin
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'roadmap')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Career Roadmap
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'skills')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Skill Gap Analyzer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('templates', undefined, undefined, 'interviews')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  AI Mock Interviews
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'tracker')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Placement Tracker
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onStartCareerDiscovery}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Career Discovery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'ats')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  ATS Resume Analyzer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'survival-kit', 'cgpa')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  College Survival Kit
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-display text-[15px] font-bold text-on-surface mb-3">Explore</h5>
            <ul className="flex flex-col gap-1.5 text-[14.5px] text-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Projects
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('jobs')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Jobs and internships
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('templates')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Resume Templates
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Project submission rules
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-display text-[15px] font-bold text-on-surface mb-3">Company</h5>
            <ul className="flex flex-col gap-1.5 text-[14.5px] text-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  For placement cells
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Privacy policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="py-0.5 text-left transition-all duration-300 hover:text-primary hover:translate-x-1"
                >
                  Terms of service
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-on-surface-variant">
          <span>© 2026 Career Nest. Built for students.</span>
          <span>Free for students · Batch 2023–2027</span>
        </div>
      </div>
    </footer>
  );
};
