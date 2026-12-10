const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

function Card({
  children,
  title,
  subtitle,
  action,
  padding = 'md',
  hover = false,
  className = '',
}) {
  const padCls = PADDING_CLASSES[padding] || PADDING_CLASSES.md;

  return (
    <section
      className={`card-surface ${
        hover ? 'transition-shadow duration-200 hover:shadow-card-hover' : ''
      } ${padCls} ${className}`}
    >
      {(title || subtitle || action) && (
        <header className="flex items-start justify-between gap-4 mb-4">
          <div>
            {title && (
              <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            )}
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export default Card;
