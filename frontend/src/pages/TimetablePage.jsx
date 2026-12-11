import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { Badge, Button, Card, ConfirmModal } from '../components/common';
import WeeklyGrid from '../components/timetable/WeeklyGrid';
import SessionModal from '../components/timetable/SessionModal';
import useAuth from '../hooks/useAuth';
import { fetchSubjects } from '../services/subjectService';
import {
  createSession,
  deleteSession,
  fetchSessions,
  fetchUpcomingSessions,
  updateSession,
} from '../services/timetableService';
import {
  addDays,
  formatWeekRangeLabel,
  getWeekDays,
  toLocalIsoDate,
} from '../utils/dateUtils';
import { formatShortDate, getErrorMessage } from '../utils/formatters';

function TimetablePage() {
  const { user } = useAuth();
  const outletContext = useOutletContext();
  const refreshNotifications = outletContext?.refreshNotifications;

  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [sessions, setSessions] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [defaultDate, setDefaultDate] = useState('');
  const [saving, setSaving] = useState(false);

  const [deletingSession, setDeletingSession] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const weekDays = useMemo(() => getWeekDays(anchorDate), [anchorDate]);
  const weekStartIso = weekDays[0]?.isoDate;
  const weekEndIso = weekDays[6]?.isoDate;

  const loadTimetable = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [weekData, upcomingData] = await Promise.all([
        fetchSessions({ startDate: weekStartIso, endDate: weekEndIso }),
        fetchUpcomingSessions(4),
      ]);
      setSessions(weekData);
      setUpcoming(upcomingData);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load study timetable'));
    } finally {
      setLoading(false);
    }
  }, [weekStartIso, weekEndIso]);

  useEffect(() => {
    loadTimetable();
  }, [loadTimetable]);

  useEffect(() => {
    fetchSubjects()
      .then(setSubjects)
      .catch(() => {
        // Non-blocking; SessionModal prompts if empty
      });
  }, []);

  const handleOpenCreate = (isoDate = toLocalIsoDate(new Date())) => {
    setEditingSession(null);
    setDefaultDate(isoDate);
    setModalOpen(true);
  };

  const handleOpenEdit = (session) => {
    setEditingSession(session);
    setModalOpen(true);
  };

  const handleSaveSession = async (payload) => {
    setSaving(true);
    try {
      if (editingSession) {
        await updateSession(editingSession._id, payload);
        toast.success('Study session updated');
      } else {
        await createSession(payload);
        toast.success('Study session scheduled');
      }
      setModalOpen(false);
      setEditingSession(null);
      await loadTimetable();
      refreshNotifications?.();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save study session'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSession) return;
    setDeleting(true);
    try {
      await deleteSession(deletingSession._id);
      toast.success('Study session deleted');
      setDeletingSession(null);
      await loadTimetable();
      refreshNotifications?.();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete session'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Week Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Weekly Study Timetable
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {formatWeekRangeLabel(weekDays)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setAnchorDate((d) => addDays(d, -7))}
              aria-label="Previous week"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setAnchorDate(new Date())}
              className="px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setAnchorDate((d) => addDays(d, 7))}
              aria-label="Next week"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Button size="md" onClick={() => handleOpenCreate()}>
            <Plus className="h-4 w-4" />
            Schedule Session
          </Button>
        </div>
      </div>

      {/* Weekly Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7 animate-pulse">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : error ? (
        <Card title="Could not load timetable" subtitle={error}>
          <Button variant="secondary" size="sm" onClick={loadTimetable}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </Card>
      ) : (
        <WeeklyGrid
          weekDays={weekDays}
          sessions={sessions}
          canCreate
          compact={Boolean(user?.preferences?.compactView)}
          onAddForDate={handleOpenCreate}
          onEdit={handleOpenEdit}
          onDelete={setDeletingSession}
        />
      )}

      {/* Upcoming Sessions Strip */}
      <Card
        title="Upcoming Study Sessions"
        subtitle="Next scheduled blocks across your calendar"
        action={<Badge variant="brand">{upcoming.length} Upcoming</Badge>}
      >
        {upcoming.length === 0 ? (
          <div className="flex items-center gap-3 text-sm text-slate-500 py-2">
            <CalendarDays className="h-5 w-5 text-slate-400" />
            <span>No upcoming study sessions scheduled yet.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {upcoming.map((item) => (
              <div
                key={item._id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-slate-500">
                    {formatShortDate(item.date)}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.subjectId?.color || '#2563EB' }}
                  />
                </div>
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {item.subjectId?.name || 'Study'}
                </p>
                <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-700">
                  <Clock className="h-3.5 w-3.5" />
                  {item.startTime} – {item.endTime}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <SessionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingSession(null);
        }}
        onSubmit={handleSaveSession}
        initialSession={editingSession}
        defaultDate={defaultDate}
        subjects={subjects}
        isSaving={saving}
      />

      <ConfirmModal
        isOpen={Boolean(deletingSession)}
        onClose={() => setDeletingSession(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Study Session"
        message={
          deletingSession
            ? `Remove "${deletingSession.title}" (${deletingSession.startTime}–${deletingSession.endTime}) from your timetable?`
            : ''
        }
        confirmLabel="Delete Session"
        isProcessing={deleting}
      />
    </div>
  );
}

export default TimetablePage;
