import { Clock, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../common';
import { toLocalIsoDate } from '../../utils/dateUtils';

function WeeklyGrid({
  weekDays = [],
  sessions = [],
  onAddForDate,
  onEdit,
  onDelete,
  canCreate = false,
  compact = false,
}) {
  const sessionsByDay = weekDays.reduce((acc, day) => {
    acc[day.isoDate] = [];
    return acc;
  }, {});

  for (const session of sessions) {
    const key = toLocalIsoDate(session.date);
    if (sessionsByDay[key]) {
      sessionsByDay[key].push(session);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
      {weekDays.map((day) => {
        const daySessions = sessionsByDay[day.isoDate] || [];

        return (
          <section
            key={day.isoDate}
            className={`rounded-2xl border flex flex-col transition-colors ${
              compact ? 'p-2.5 min-h-[175px]' : 'p-3 min-h-[220px]'
            } ${
              day.isToday
                ? 'border-brand-500 bg-brand-50/40 ring-2 ring-brand-500/15'
                : 'border-slate-200 bg-white shadow-card'
            }`}
          >
            {/* Day Header */}
            <header className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${
                      day.isToday ? 'text-brand-700' : 'text-slate-500'
                    }`}
                  >
                    {day.dayShort}
                  </span>
                  {day.isToday && <Badge variant="brand">Today</Badge>}
                </div>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {day.monthShort} {day.dayNumber}
                </p>
              </div>

              {canCreate && (
                <button
                  type="button"
                  onClick={() => onAddForDate?.(day.isoDate)}
                  aria-label={`Schedule session for ${day.isoDate}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              )}
            </header>

            {/* Sessions List */}
            {daySessions.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-center px-2">
                <p className="text-xs text-slate-400">No sessions</p>
              </div>
            ) : (
              <ul className="space-y-2 flex-1">
                {daySessions.map((session) => {
                  const color = session.subjectId?.color || '#2563EB';
                  const subjectName = session.subjectId?.name || 'Study';

                  return (
                    <li
                      key={session._id}
                      className="group relative rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm hover:border-slate-300 transition-all"
                      style={{ borderLeftWidth: '4px', borderLeftColor: color }}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <Clock className="h-3 w-3" />
                          {session.startTime}–{session.endTime}
                        </span>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onEdit?.(session)}
                            aria-label={`Edit ${session.title}`}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-brand-600"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete?.(session)}
                            aria-label={`Delete ${session.title}`}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-1 text-xs font-semibold text-slate-900 line-clamp-2">
                        {session.title}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-500 truncate">
                        {subjectName}
                      </p>
                      {session.notes && (
                        <p className="mt-1 text-[11px] text-slate-400 line-clamp-1">
                          {session.notes}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

export default WeeklyGrid;
