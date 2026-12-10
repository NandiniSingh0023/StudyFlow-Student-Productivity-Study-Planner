import { Badge, Card } from '../components/common';

function SettingsPage() {
  return (
    <Card
      title="Profile & Settings"
      subtitle="Manage personal details, study preferences, and account security"
      action={<Badge variant="brand" dot>Phase 10 Ready</Badge>}
    >
      <p className="text-sm text-slate-600">
        Profile editing, daily goal preferences, and password updates will live
        here in Phase 10.
      </p>
    </Card>
  );
}

export default SettingsPage;
