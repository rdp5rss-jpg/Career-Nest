import React from 'react';
import { ArrowRight, Briefcase, Check, FolderGit2 } from 'lucide-react';

interface HowItWorksStep {
  title: string;
  description: string;
}

interface ToolOverviewHeaderProps {
  title: string;
  subtitle: string;
  ctaLabel: string;
  onCtaClick: () => void;
  showLoginPrompt?: boolean;
  onLoginClick?: () => void;
  steps: [HowItWorksStep, HowItWorksStep, HowItWorksStep];
  benefits: string[];
  disclaimer?: string;
}

export const ToolOverviewHeader: React.FC<ToolOverviewHeaderProps> = ({
  title,
  subtitle,
  ctaLabel,
  onCtaClick,
  showLoginPrompt = false,
  onLoginClick,
  steps,
  benefits,
  disclaimer,
}) => {
  return (
    <div className="space-y-8 mb-8">
      {/* Header Row with Primary CTA */}
      <div className="glass-card rounded-[24px] p-6 sm:p-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-on-surface">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            {subtitle}
          </p>
          {showLoginPrompt && onLoginClick && (
            <p className="pt-1 text-xs sm:text-sm text-on-surface-variant">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onLoginClick}
                className="font-semibold text-primary hover:underline"
              >
                Log in
              </button>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onCtaClick}
          className="btn-aurora-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 self-start md:self-center"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* How it works (3 steps) */}
      <div className="space-y-4">
        <h3 className="font-display text-xl font-bold text-on-surface">How it works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map((step, idx) => (
            <div
              key={step.title}
              className="glass-card rounded-[20px] p-5 space-y-2.5"
            >
              <span className="inline-grid h-8 w-8 place-items-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary tabular-nums">
                {idx + 1}
              </span>
              <h4 className="font-display text-base font-bold text-on-surface">
                {step.title}
              </h4>
              <p className="text-xs sm:text-sm leading-relaxed text-on-surface-variant">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* What you get */}
      <div className="space-y-3">
        <h3 className="font-display text-xl font-bold text-on-surface">What you get</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
          {benefits.map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-sm text-on-surface">
              <Check className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
        {disclaimer && (
          <p className="pt-1 text-xs text-on-surface-variant leading-relaxed">
            {disclaimer}
          </p>
        )}
      </div>
    </div>
  );
};

interface ToolAfterBannerProps {
  stepLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  icon: 'project' | 'jobs';
  onAction: () => void;
}

export const ToolAfterBanner: React.FC<ToolAfterBannerProps> = ({
  stepLabel,
  title,
  description,
  ctaLabel,
  icon,
  onAction,
}) => {
  return (
    <div className="mt-8 glass-card rounded-[22px] p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start sm:items-center gap-4">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          {icon === 'project' ? (
            <FolderGit2 className="h-5 w-5" />
          ) : (
            <Briefcase className="h-5 w-5" />
          )}
        </span>
        <div>
          <span className="block text-xs font-semibold text-primary">
            {stepLabel}
          </span>
          <h3 className="font-display text-lg font-bold text-on-surface mt-0.5">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onAction}
        className="btn-aurora-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center"
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
};
