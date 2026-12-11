import { useEffect, useState } from 'react';
import { Button, Input, Modal } from '../common';

function toDateInputValue(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

const INITIAL_FORM = {
  title: '',
  description: '',
  subjectId: '',
  priority: 'medium',
  status: 'pending',
  dueDate: '',
};

function TaskModal({
  isOpen,
  onClose,
  onSubmit,
  initialTask = null,
  subjects = [],
  isSaving = false,
}) {
  const isEditing = Boolean(initialTask);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        subjectId: initialTask.subjectId?._id || initialTask.subjectId || '',
        priority: initialTask.priority || 'medium',
        status: initialTask.status || 'pending',
        dueDate: toDateInputValue(initialTask.dueDate),
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        dueDate: new Date().toISOString().slice(0, 10),
      });
    }
    setErrors({});
  }, [isOpen, initialTask]);

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Task title is required';
    } else if (trimmedTitle.length < 2 || trimmedTitle.length > 120) {
      nextErrors.title = 'Title must be between 2 and 120 characters';
    }

    if (!form.dueDate) {
      nextErrors.dueDate = 'Deadline is required';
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
      title: form.title.trim(),
      description: form.description.trim(),
      subjectId: form.subjectId || null,
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create New Task'}
      description={
        isEditing
          ? 'Update task details, deadline, or priority.'
          : 'Add a new academic task or assignment to your planner.'
      }
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Task Title"
          placeholder="e.g., Complete Operating Systems Lab 4"
          value={form.title}
          onChange={handleChange('title')}
          error={errors.title}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Description (Optional)
          </label>
          <textarea
            rows={3}
            placeholder="Add notes, chapters, or submission guidelines..."
            value={form.description}
            onChange={handleChange('description')}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus-ring"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Subject
            </label>
            <select
              value={form.subjectId}
              onChange={handleChange('subjectId')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus-ring"
            >
              <option value="">General / No Subject</option>
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Deadline"
            type="date"
            value={form.dueDate}
            onChange={handleChange('dueDate')}
            error={errors.dueDate}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Priority
            </label>
            <select
              value={form.priority}
              onChange={handleChange('priority')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus-ring"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Status
            </label>
            <select
              value={form.status}
              onChange={handleChange('status')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus-ring"
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default TaskModal;
