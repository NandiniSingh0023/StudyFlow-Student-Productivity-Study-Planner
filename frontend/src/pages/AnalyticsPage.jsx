import { Badge, Card } from '../components/common';

function AnalyticsPage() {
  return (
    <Card
      title="Productivity Analytics"
      subtitle="Interactive Recharts insights powered by your study records"
      action={<Badge variant="brand" dot>Phase 9 Ready</Badge>}
    >
      <p className="text-sm text-slate-600">
        Weekly activity, subject progress, and monthly completion trends will be
        visualized here in Phase 9.
      </p>
    </Card>
  );
}

export default AnalyticsPage;
