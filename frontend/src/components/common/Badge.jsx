const BADGE_VARIANTS = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  danger: 'bg-rose-50 text-rose-700 ring-rose-200',
};

const DOT_VARIANTS = {
  neutral: 'bg-slate-500',
  brand: 'bg-brand-600',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
};

function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  const variantCls = BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral;
  const dotCls = DOT_VARIANTS[variant] || DOT_VARIANTS.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${variantCls} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />}
      {children}
    </span>
  );
}

export default Badge;
