import ProfilePreferencesForm from '../components/settings/ProfilePreferencesForm';

function SettingsPage() {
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProfilePreferencesForm />
        </div>
        <div className="space-y-6" />
      </div>
    </div>
  );
}

export default SettingsPage;
