import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Button, Input, Modal } from '../common';

const PRESET_COLORS = [
  '#2563EB',
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
];

const INITIAL_FORM = {
  name: '',
  color: '#2563EB',
  description: '',
};

function SubjectModal({
  isOpen,
  onClose,
  onSubmit,
  initialSubject = null,
  isSaving = false,
}) {
  const isEditing = Boolean(initialSubject);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialSubject) {
      setForm({
        name: initialSubject.name || '',
        color: (initialSubject.color || '#2563EB').toUpperCase(),
        description: initialSubject.description || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [isOpen, initialSubject]);

  const validate = () => {
    const nextErrors = {};
    const trimmed = form.name.trim();

    if (!trimmed) {
      nextErrors.name = 'Subject name is required';
    } else if (trimmed.length < 2 || trimmed.length > 50) {
      nextErrors.name = 'Subject name must be between 2 and 50 characters';
    }

    if (!/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(form.color)) {
      nextErrors.color = 'Choose a valid hex color';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: form.name.trim(),
      color: form.color.toUpperCase(),
      description: form.description.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Subject' : 'Add New Subject'}
      description={
        isEditing
          ? 'Update course title, accent color, or description.'
          : 'Create a subject to group tasks and study sessions.'
      }
      size="sm"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Subject Name"
          placeholder="e.g., Data Structures & Algorithms"
          value={form.name}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, name: e.target.value }));
            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
          }}
          error={errors.name}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Subject Color
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {PRESET_COLORS.map((swatch) => {
              const selected = form.color.toUpperCase() === swatch;
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, color: swatch }))}
                  aria-label={`Select color ${swatch}`}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform ${
                    selected ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch }}
                >
                  {selected && <Check className="h-4 w-4 text-white" />}
                </button>
              );
            })}

            <label
              className="ml-auto flex items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 cursor-pointer hover:bg-slate-50"
              title="Custom hex color"
            >
              <input
                type="color"
                value={form.color}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    color: e.target.value.toUpperCase(),
                  }))
                }
                className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
              />
              <span>{form.color}</span>
            </label>
          </div>
          {errors.color && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.color}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Description (Optional)
          </label>
          <textarea
            rows={3}
            placeholder="Course code, faculty name, or syllabus focus..."
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus-ring"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {isEditing ? 'Save Changes' : 'Add Subject'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default SubjectModal;
