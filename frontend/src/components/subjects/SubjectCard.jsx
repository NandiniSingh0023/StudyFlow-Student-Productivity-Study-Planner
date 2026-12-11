import { BookOpen, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../common';

function SubjectCard({ subject, onEdit, onDelete }) {
  const stats = subject.stats || {
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    completionPercentage: 0,
  };

  const color = subject.color || '#2563EB';
  const pct = Math.min(100, Math.max(0, stats.completionPercentage || 0));

  return (
    <article className="card-surface overflow-hidden transition-shadow duration-200 hover:shadow-card-hover flex flex-col">
      {/* Top color accent strip */}
      <div className="h-1.5 w-full" style={{ backgroundColor: color }} />

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                style={{ backgroundColor: color }}
              >
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-slate-900 truncate">
                  {subject.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {stats.totalTasks} {stats.totalTasks === 1 ? 'task' : 'tasks'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onEdit?.(subject)}
                aria-label={`Edit ${subject.name}`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 transition-colors"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(subject)}
                aria-label={`Delete ${subject.name}`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {subject.description && (
            <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {subject.description}
            </p>
          )}
        </div>

        {/* Task Completion Progress */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">
              {stats.completedTasks} / {stats.totalTasks} completed
            </span>
            <Badge variant={pct === 100 && stats.totalTasks > 0 ? 'success' : 'brand'}>
              {pct}%
            </Badge>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: color }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default SubjectCard;
