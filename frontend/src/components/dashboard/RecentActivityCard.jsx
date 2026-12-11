import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ListTodo,
  LogIn,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Card } from '../common';
import { formatRelativeTime } from '../../utils/formatters';

function getActionMeta(action = '') {
  if (action.startsWith('TASK_COMPLETED')) {
    return { icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' };
  }
  if (action.startsWith('TASK_')) {
    return { icon: ListTodo, tone: 'bg-brand-50 text-brand-600' };
  }
  if (action.startsWith('SUBJECT_')) {
    return { icon: BookOpen, tone: 'bg-indigo-50 text-indigo-600' };
  }
  if (action.startsWith('SESSION_')) {
    return { icon: CalendarClock, tone: 'bg-amber-50 text-amber-600' };
  }
  if (action.startsWith('AUTH_')) {
    return { icon: LogIn, tone: 'bg-slate-100 text-slate-600' };
  }
  if (action.startsWith('PROFILE_') || action.startsWith('PASSWORD_')) {
    return { icon: ShieldCheck, tone: 'bg-purple-50 text-purple-600' };
  }
  return { icon: Sparkles, tone: 'bg-brand-50 text-brand-600' };
}

function RecentActivityCard({ activities = [] }) {
  return (
    <Card
      title="Recent Activity"
      subtitle="Latest actions across your study workspace"
      hover
    >
      {activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-8 px-4 text-center">
          <Sparkles className="h-8 w-8 text-slate-400 mb-2" />
          <p className="text-sm font-medium text-slate-700">
            No recent activity recorded yet
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Create tasks, add subjects, or schedule study sessions to see updates.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {activities.map((activity) => {
            const { icon: Icon, tone } = getActionMeta(activity.action);
            return (
              <li
                key={activity._id}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800">
                    {activity.description}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {formatRelativeTime(activity.createdAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export default RecentActivityCard;
