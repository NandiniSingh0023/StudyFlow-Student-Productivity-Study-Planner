import { Badge, Card } from '../components/common';

function DashboardPage() {
  return (
    <div className="space-y-6">
      <Card
        title="Student Overview"
        subtitle="Real-time task KPIs, today's study schedule, and recent activity"
        action={<Badge variant="brand" dot>Phase 5 Ready</Badge>}
      >
        <p className="text-sm text-slate-600">
          Your StudyFlow dashboard layout is wired. Backend metrics and activity
          widgets will connect here in Phase 5.
        </p>
      </Card>
    </div>
  );
}

export default DashboardPage;
