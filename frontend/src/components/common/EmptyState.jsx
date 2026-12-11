import Card from './Card';

function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <Card className={`text-center py-10 px-4 ${className}`}>
      {Icon && <Icon className="h-10 w-10 text-slate-300 mx-auto mb-3" />}
      {title && (
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      )}
      {description && (
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </Card>
  );
}

export default EmptyState;
