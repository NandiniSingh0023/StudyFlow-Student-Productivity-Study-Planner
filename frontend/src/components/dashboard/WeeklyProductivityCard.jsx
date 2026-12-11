import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import { Card } from '../common';

function WeeklyProductivityCard({ weeklyProductivity = [] }) {
  const maxTasks = Math.max(
    1,
    ...weeklyProductivity.map((entry) => entry.completedTasks || 0)
  );
  const totalCompletedWeek = weeklyProductivity.reduce(
    (sum, entry) => sum + (entry.completedTasks || 0),
    0
  );
  const totalHoursWeek = weeklyProductivity
    .reduce((sum, entry) => sum + (entry.studyHours || 0), 0)
    .toFixed(1);

  return (
    <Card
      title="Weekly Productivity"
      subtitle={`${totalCompletedWeek} tasks completed • ${totalHoursWeek}h scheduled over last 7 days`}
      action={
        <Link
          to="/analytics"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Full Analytics
        </Link>
      }
      hover
    >
      <div className="grid grid-cols-7 gap-2 pt-2 items-end h-40">
        {weeklyProductivity.map((entry) => {
          const heightPct =
            entry.completedTasks > 0
              ? Math.max(14, Math.round((entry.completedTasks / maxTasks) * 100))
              : 6;

          return (
            <div
              key={entry.date}
              className="flex flex-col items-center justify-end h-full gap-1.5"
              title={`${entry.day}: ${entry.completedTasks} tasks, ${entry.studyHours}h`}
            >
              <span className="text-[11px] font-semibold text-slate-500">
                {entry.completedTasks}
              </span>
              <div className="w-full max-w-[34px] flex-1 flex items-end rounded-lg bg-slate-100 p-1">
                <div
                  className={`w-full rounded-md transition-all duration-300 ${
                    entry.completedTasks > 0 ? 'bg-brand-600' : 'bg-slate-200'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">
                {entry.day}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export default WeeklyProductivityCard;
