import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Modal } from '../common';
import { toLocalIsoDate } from '../../utils/dateUtils';

const INITIAL_FORM = {
  subjectId: '',
  title: '',
  date: '',
  startTime: '09:00',
  endTime: '10:30',
  notes: '',
};

function SessionModal({
  isOpen,
  onClose,
  onSubmit,
  initialSession = null,
  defaultDate = '',
  subjects = [],
  isSaving = false,
}) {
  const isEditing = Boolean(initialSession);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialSession) {
      setForm({
        subjectId:
          initialSession.subjectId?._id || initialSession.subjectId || '',
        title: initialSession.title || '',
        date: toLocalIsoDate(initialSession.date),
        startTime: initialSession.startTime || '09:00',
        endTime: initialSession.endTime || '10:30',
        notes: initialSession.notes || '',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        subjectId: subjects[0]?._id || '',
        date: defaultDate || toLocalIsoDate(new Date()),
      });
    }
    setErrors({});
  }, [isOpen, initialSession, defaultDate, subjects]);

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = form.title.trim();

    if (!form.subjectId) {
      nextErrors.subjectId = 'Please select a subject';
    }

    if (!trimmedTitle) {
      nextErrors.title = 'Session title is required';
    } else if (trimmedTitle.length < 2 || trimmedTitle.length > 100) {
      nextErrors.title = 'Title must be between 2 and 100 characters';
    }

    if (!form.date) {
      nextErrors.date = 'Study date is required';
    }

    if (!form.startTime) {
      nextErrors.startTime = 'Start time is required';
    }

    if (!form.endTime) {
      nextErrors.endTime = 'End time is required';
    } else if (form.startTime && form.endTime <= form.startTime) {
      nextErrors.endTime = 'End time must be after start time';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      subjectId: form.subjectId,
      title: form.title.trim(),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      notes: form.notes.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Study Session' : 'Schedule Study Session'}
      description={
        isEditing
          ? 'Update time slot, subject, or session notes.'
          : 'Block focused study time on your weekly timetable.'
      }
      size="md"
    >
      {subjects.length === 0 ? (
        <div className="space-y-4 text-center py-2">
          <p className="text-sm text-slate-600">
            Create at least one subject first so you can color-code and track
            your study sessions.
          </p>
          <div className="flex justify-center gap-2.5">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Link to="/subjects">
              <Button>Go to Subjects</Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Subject
              </label>
              <select
                value={form.subjectId}
                onChange={handleChange('subjectId')}
                className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 focus-ring ${
                  errors.subjectId
                    ? 'border-rose-400'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <option value="">Select subject</option>
                {subjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name}
                  </option>
                ))}
              </select>
              {errors.subjectId && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.subjectId}
                </p>
              )}
            </div>

            <Input
              label="Study Date"
              type="date"
              value={form.date}
              onChange={handleChange('date')}
              error={errors.date}
            />
          </div>

          <Input
            label="Session Title"
            placeholder="e.g., Trees & Graph Algorithms Revision"
            value={form.title}
            onChange={handleChange('title')}
            error={errors.title}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Start Time"
              type="time"
              value={form.startTime}
              onChange={handleChange('startTime')}
              error={errors.startTime}
            />
            <Input
              label="End Time"
              type="time"
              value={form.endTime}
              onChange={handleChange('endTime')}
              error={errors.endTime}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Notes (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Topics, textbook chapters, or problem sets..."
              value={form.notes}
              onChange={handleChange('notes')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus-ring"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
            <Button variant="secondary" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              {isEditing ? 'Save Changes' : 'Schedule Session'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default SessionModal;
