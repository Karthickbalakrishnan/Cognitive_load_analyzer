/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { CircleAlert, TriangleAlert } from 'lucide-react';
import { BADGE_TONES, cx } from './uiTokens.js';

export function Badge({ tone = 'neutral', className, children }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold', BADGE_TONES[tone], className)}>
      {children}
    </span>
  );
}

export function Card({ as: Tag = 'section', className, children, ...rest }) {
  return (
    <Tag className={cx('rounded-lg border border-line bg-surface p-4 sm:p-5', className)} {...rest}>
      {children}
    </Tag>
  );
}

const BUTTON_VARIANTS = {
  primary: 'bg-brand text-on-brand hover:bg-brand-hover disabled:opacity-50',
  secondary: 'border border-strong bg-surface text-ink hover:bg-sunken disabled:opacity-50',
  ghost: 'text-ink hover:bg-sunken disabled:opacity-50',
};

export function Button({ variant = 'secondary', size = 'md', className, type = 'button', children, ...rest }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors disabled:cursor-not-allowed',
        size === 'sm' ? 'min-h-9 px-3 text-sm' : 'min-h-11 px-4 text-sm',
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SectionHeading({ id, children, hint }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 id={id} className="text-lg font-semibold text-ink">
        {children}
      </h2>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function Alert({ tone = 'crit', title, children, action }) {
  const Icon = tone === 'crit' ? CircleAlert : TriangleAlert;
  return (
    <div
      role={tone === 'crit' ? 'alert' : 'status'}
      className={cx('flex items-start gap-3 rounded-lg border border-line p-4', BADGE_TONES[tone])}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
      {action}
    </div>
  );
}
