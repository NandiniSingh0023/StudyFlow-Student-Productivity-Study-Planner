import { Link } from 'react-router-dom';
import { CalendarDays, Clock } from 'lucide-react';
import { Badge, Button, Card } from '../common';
import { formatShortDate } from '../../utils/formatters';

function TodayScheduleCard({ sessions = [], upcomingSessions = [] }) {
  const nextUpcoming = upcomingSessions.slice(0, 3);

  return (
    <Card
      title="Today's Study Schedule"
      subtitle="Planned study blocks for today and upcoming days"
      action={
        <Link
          to="/timetable"
          className="text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          View Timetable
        </Link>
      }
      hover
    >
      {sessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-6 px-4 text-center">
          <CalendarDays className="h-7 w-7 text-slate-400 mb-2" />
          <p className="text-sm font-medium text-slate-700">
            No sessions scheduled for today
          </p>
          <p className="text-xs text-slate-500 mt-0.5 mb-3">
            Plan focused study blocks in your weekly timetable.
          </p>
          <Link to="/timetable">
            <Button variant="secondary" size="sm">
              Schedule Session
            </Button>
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => {
            const subjectName = session.subjectId?.name || 'General Study';
            const subjectColor = session.subjectId?.color || '#2563eb';

            return (
              <li
                key={session._id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: subjectColor }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {session.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {subjectName}
                      {session.notes ? ` • ${session.notes}` : ''}
                    </p>
                  </div>
                </div>

                <Badge variant="brand" className="shrink-0">
                  <Clock className="h-3 w-3" />
                  {session.startTime} – {session.endTime}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}

      {nextUpcoming.length > 0 && (
        <div className="mt-4 pt-3.5 border-t border-slate-100">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Next Upcoming
          </p>
          <ul className="space-y-1.5">
            {nextUpcoming.map((item) => (
              <li
                key={item._id}
                className="flex items-center justify-between gap-2 text-xs text-slate-600"
              >
                <span className="truncate font-medium text-slate-700">
                  {item.title}
                </span>
                <span className="shrink-0 text-slate-400">
                  {formatShortDate(item.date)} • {item.startTime}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

export default TodayScheduleCard;
