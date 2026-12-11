import { Target } from 'lucide-react';
import { Badge, Card } from '../common';

function getProgressStatus(percentage, totalTasks) {
  if (totalTasks === 0) return { label: 'No Tasks Yet', variant: 'neutral' };
  if (percentage === 100) return { label: 'All Caught Up', variant: 'success' };
  if (percentage >= 60) return { label: 'On Track', variant: 'brand' };
  return { label: 'In Progress', variant: 'warning' };
}

function CompletionProgressCard({
  completionPercentage = 0,
  completedTasks = 0,
  totalTasks = 0,
}) {
  const status = getProgressStatus(completionPercentage, totalTasks);
  const clamped = Math.min(100, Math.max(0, completionPercentage));

  return (
    <Card
      title="Overall Completion"
      subtitle="Calculated from all your recorded academic tasks"
      action={
        <Badge variant={status.variant} dot>
          {status.label}
        </Badge>
      }
      hover
    >
      <div className="flex items-end justify-between gap-4 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold tracking-tight text-slate-900">
              {clamped}%
            </p>
            <p className="text-xs text-slate-500">
              {completedTasks} of {totalTasks}{' '}
              {totalTasks === 1 ? 'task' : 'tasks'} completed
            </p>
          </div>
        </div>
      </div>

      <div
        className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-500 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </Card>
  );
}

export default CompletionProgressCard;
