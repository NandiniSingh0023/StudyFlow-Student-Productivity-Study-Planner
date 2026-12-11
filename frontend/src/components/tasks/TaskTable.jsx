import { CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { Badge, Card } from '../common';
import { formatShortDate } from '../../utils/formatters';

const PRIORITY_BADGE = {
  high: { variant: 'danger', label: 'High' },
  medium: { variant: 'warning', label: 'Medium' },
  low: { variant: 'neutral', label: 'Low' },
};

const STATUS_BADGE = {
  completed: { variant: 'success', label: 'Completed' },
  'in-progress': { variant: 'brand', label: 'In Progress' },
  pending: { variant: 'neutral', label: 'Pending' },
};

function isTaskOverdue(task) {
  if (!task || task.status === 'completed' || !task.dueDate) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return new Date(task.dueDate) < startOfToday;
}

function TaskTable({
  tasks = [],
  onEdit,
  onDelete,
  onToggleComplete,
  togglingId = null,
}) {
  return (
    <Card padding="none" className="overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 pl-5 pr-3 w-10">Done</th>
              <th className="py-3.5 px-3">Task</th>
              <th className="py-3.5 px-3">Subject</th>
              <th className="py-3.5 px-3">Priority</th>
              <th className="py-3.5 px-3">Deadline</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => {
              const completed = task.status === 'completed';
              const overdue = isTaskOverdue(task);
              const priorityMeta =
                PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.medium;
              const statusMeta = overdue
                ? { variant: 'danger', label: 'Overdue' }
                : STATUS_BADGE[task.status] || STATUS_BADGE.pending;

              return (
                <tr
                  key={task._id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-3.5 pl-5 pr-3 align-top">
                    <button
                      type="button"
                      disabled={togglingId === task._id}
                      onClick={() => onToggleComplete?.(task)}
                      aria-label={
                        completed ? 'Mark task as pending' : 'Mark task as completed'
                      }
                      className="mt-0.5 text-slate-400 hover:text-brand-600 transition-colors disabled:opacity-50"
                    >
                      {completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                  </td>

                  <td className="py-3.5 px-3 max-w-xs">
                    <p
                      className={`font-semibold ${
                        completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    {task.subjectId?.name ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor: task.subjectId.color || '#2563eb',
                          }}
                        />
                        {task.subjectId.name}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">General</span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <Badge variant={priorityMeta.variant}>
                      {priorityMeta.label}
                    </Badge>
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap text-xs font-medium text-slate-600">
                    {formatShortDate(task.dueDate)}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <Badge variant={statusMeta.variant} dot>
                      {statusMeta.label}
                    </Badge>
                  </td>

                  <td className="py-3.5 pl-3 pr-5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit?.(task)}
                        aria-label={`Edit ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(task)}
                        aria-label={`Delete ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {tasks.map((task) => {
          const completed = task.status === 'completed';
          const overdue = isTaskOverdue(task);
          const priorityMeta =
            PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.medium;
          const statusMeta = overdue
            ? { variant: 'danger', label: 'Overdue' }
            : STATUS_BADGE[task.status] || STATUS_BADGE.pending;

          return (
            <li key={task._id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <button
                    type="button"
                    disabled={togglingId === task._id}
                    onClick={() => onToggleComplete?.(task)}
                    aria-label={
                      completed ? 'Mark task as pending' : 'Mark task as completed'
                    }
                    className="mt-0.5 text-slate-400 hover:text-brand-600 shrink-0"
                  >
                    {completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit?.(task)}
                    aria-label={`Edit ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(task)}
                    aria-label={`Delete ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pl-7">
                <Badge variant={statusMeta.variant} dot>
                  {statusMeta.label}
                </Badge>
                <Badge variant={priorityMeta.variant}>
                  {priorityMeta.label}
                </Badge>
                {task.subjectId?.name && (
                  <Badge variant="neutral">{task.subjectId.name}</Badge>
                )}
                <span className="text-xs text-slate-500 ml-auto">
                  Due {formatShortDate(task.dueDate)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default TaskTable;
