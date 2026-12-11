import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Button, Card } from '../components/common';
import ProfilePreferencesForm from '../components/settings/ProfilePreferencesForm';
import ChangePasswordForm from '../components/settings/ChangePasswordForm';
import useAuth from '../hooks/useAuth';

function SettingsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Profile &amp; Settings
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your student profile, daily study targets, and account security.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2">
          <ProfilePreferencesForm />
        </div>

        <div className="space-y-6">
          <ChangePasswordForm />

          <Card
            title="Account Session"
            subtitle="Sign out safely from this device"
          >
            <Button
              variant="danger"
              onClick={handleLogout}
              className="w-full"
            >
              <LogOut className="h-4 w-4" />
              Logout of StudyFlow
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
