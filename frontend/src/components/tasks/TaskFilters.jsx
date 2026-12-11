import { ArrowUpDown, RotateCcw, Search } from 'lucide-react';
import { Button, Input } from '../common';

const SORT_OPTIONS = [
  { value: 'dueDate:asc', label: 'Deadline (Earliest)' },
  { value: 'dueDate:desc', label: 'Deadline (Latest)' },
  { value: 'priority:desc', label: 'Priority (High to Low)' },
  { value: 'priority:asc', label: 'Priority (Low to High)' },
  { value: 'createdAt:desc', label: 'Newest First' },
];

function TaskFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  subjectId,
  onSubjectChange,
  subjects = [],
  sortValue,
  onSortChange,
  onReset,
}) {
  const hasActiveFilters = Boolean(
    search || status || priority || subjectId || sortValue !== 'dueDate:asc'
  );

  return (
    <div className="card-surface p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12 lg:items-end">
        {/* Search */}
        <div className="lg:col-span-4">
          <Input
            label="Search Tasks"
            icon={Search}
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Status */}
        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus-ring"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        {/* Priority */}
        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus-ring"
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Subject (populated in Phase 7) */}
        {subjects.length > 0 && (
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Subject
            </label>
            <select
              value={subjectId}
              onChange={(e) => onSubjectChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus-ring"
            >
              <option value="">All Subjects</option>
              {subjects.map((subj) => (
                <option key={subj._id} value={subj._id}>
                  {subj.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Sort */}
        <div className={subjects.length > 0 ? 'lg:col-span-2' : 'lg:col-span-4'}>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1">
              <ArrowUpDown className="h-3 w-3" />
              Sort By
            </span>
          </label>
          <div className="flex items-center gap-2">
            <select
              value={sortValue}
              onChange={(e) => onSortChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus-ring"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <Button
                variant="secondary"
                size="md"
                onClick={onReset}
                title="Reset filters"
                className="shrink-0 px-3"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskFilters;
