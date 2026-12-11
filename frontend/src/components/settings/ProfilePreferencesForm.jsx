import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { GraduationCap, Mail, Save, SlidersHorizontal, User } from 'lucide-react';
import { Badge, Button, Card, Input } from '../common';
import useAuth from '../../hooks/useAuth';
import { updateProfile } from '../../services/userService';
import { formatShortDate, getErrorMessage } from '../../utils/formatters';

function ProfilePreferencesForm() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    semester: '',
    bio: '',
    dailyStudyGoalHours: 4,
    dailyTaskGoal: 5,
    overdueAlerts: true,
    compactView: false,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      email: user.email || '',
      semester: user.semester || '',
      bio: user.bio || '',
      dailyStudyGoalHours: user.preferences?.dailyStudyGoalHours ?? 4,
      dailyTaskGoal: user.preferences?.dailyTaskGoal ?? 5,
      overdueAlerts: user.preferences?.overdueAlerts ?? true,
      compactView: user.preferences?.compactView ?? false,
    });
  }, [user]);

  const validate = () => {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();

    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 60) {
      nextErrors.name = 'Name must be between 2 and 60 characters';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    }
    const hrs = Number(form.dailyStudyGoalHours);
    if (Number.isNaN(hrs) || hrs < 1 || hrs > 16) {
      nextErrors.dailyStudyGoalHours = 'Must be between 1 and 16 hours';
    }
    const taskGoal = Number(form.dailyTaskGoal);
    if (Number.isNaN(taskGoal) || taskGoal < 1 || taskGoal > 50) {
      nextErrors.dailyTaskGoal = 'Must be between 1 and 50 tasks';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleToggle = (field) => () => {
    setForm((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const updatedUser = await updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        semester: form.semester.trim(),
        bio: form.bio.trim(),
        preferences: {
          dailyStudyGoalHours: Number(form.dailyStudyGoalHours),
          dailyTaskGoal: Number(form.dailyTaskGoal),
          overdueAlerts: form.overdueAlerts,
          compactView: form.compactView,
        },
      });
      updateUser(updatedUser);
      toast.success('Profile and preferences saved');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Card
        title="Personal Information"
        subtitle="Update your student profile and academic details"
        action={
          <Badge variant="brand" className="capitalize">
            {user?.role || 'student'}
          </Badge>
        }
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 border border-slate-100">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {user?.name || 'Student'}
            </p>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
          <span className="text-xs text-slate-400">
            Joined {formatShortDate(user?.createdAt)}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            icon={User}
            value={form.name}
            onChange={handleField('name')}
            error={errors.name}
          />
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            value={form.email}
            onChange={handleField('email')}
            error={errors.email}
          />
        </div>

        <div className="mt-4 space-y-4">
          <Input
            label="Semester / Program"
            icon={GraduationCap}
            placeholder="e.g., B.Tech CS • Semester 3"
            value={form.semester}
            onChange={handleField('semester')}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Academic Bio (Optional)
            </label>
            <textarea
              rows={3}
              maxLength={200}
              placeholder="Share your study focus or semester goals..."
              value={form.bio}
              onChange={handleField('bio')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus-ring"
            />
          </div>
        </div>
      </Card>

      <Card
        title="Study Preferences"
        subtitle="Customize daily productivity targets and alerts"
        action={<SlidersHorizontal className="h-4 w-4 text-slate-400" />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-5">
          <Input
            label="Daily Study Goal (Hours)"
            type="number"
            min={1}
            max={16}
            value={form.dailyStudyGoalHours}
            onChange={handleField('dailyStudyGoalHours')}
            error={errors.dailyStudyGoalHours}
          />
          <Input
            label="Daily Task Target"
            type="number"
            min={1}
            max={50}
            value={form.dailyTaskGoal}
            onChange={handleField('dailyTaskGoal')}
            error={errors.dailyTaskGoal}
          />
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-800">
                Overdue Task Reminders
              </p>
              <p className="text-xs text-slate-500">
                Highlight overdue tasks in the top navigation bell menu.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.overdueAlerts}
              onChange={handleToggle('overdueAlerts')}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-800">
                Compact Schedule Density
              </p>
              <p className="text-xs text-slate-500">
                Prefer tighter spacing across weekly timetable cards.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.compactView}
              onChange={handleToggle('compactView')}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
          <Button type="submit" isLoading={saving}>
            <Save className="h-4 w-4" />
            Save Profile &amp; Preferences
          </Button>
        </div>
      </Card>
    </form>
  );
}

export default ProfilePreferencesForm;
