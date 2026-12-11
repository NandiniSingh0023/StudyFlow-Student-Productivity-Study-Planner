import { useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { Button, Card, Input } from '../common';
import { updatePassword } from '../../services/userService';
import { getErrorMessage } from '../../utils/formatters';

const INITIAL_FORM = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

function ChangePasswordForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const nextErrors = {};

    if (!form.currentPassword) {
      nextErrors.currentPassword = 'Current password is required';
    }
    if (!form.newPassword) {
      nextErrors.newPassword = 'New password is required';
    } else if (form.newPassword.length < 6) {
      nextErrors.newPassword = 'New password must be at least 6 characters';
    } else if (form.newPassword === form.currentPassword) {
      nextErrors.newPassword = 'New password must differ from current password';
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password';
    } else if (form.confirmPassword !== form.newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setServerError('');
    try {
      await updatePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(INITIAL_FORM);
      toast.success('Password updated successfully');
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to update password');
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title="Change Password"
      subtitle="Keep your StudyFlow account secure"
      action={<ShieldCheck className="h-4 w-4 text-brand-600" />}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {serverError}
          </div>
        )}

        <div className="relative">
          <Input
            label="Current Password"
            type={showPasswords ? 'text' : 'password'}
            icon={Lock}
            placeholder="Enter current password"
            value={form.currentPassword}
            onChange={handleField('currentPassword')}
            error={errors.currentPassword}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
            className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600"
          >
            {showPasswords ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>

        <Input
          label="New Password"
          type={showPasswords ? 'text' : 'password'}
          icon={KeyRound}
          placeholder="Minimum 6 characters"
          value={form.newPassword}
          onChange={handleField('newPassword')}
          error={errors.newPassword}
        />

        <Input
          label="Confirm New Password"
          type={showPasswords ? 'text' : 'password'}
          icon={KeyRound}
          placeholder="Re-enter new password"
          value={form.confirmPassword}
          onChange={handleField('confirmPassword')}
          error={errors.confirmPassword}
        />

        <Button
          type="submit"
          variant="primary"
          isLoading={saving}
          className="w-full"
        >
          Update Password
        </Button>
      </form>
    </Card>
  );
}

export default ChangePasswordForm;
