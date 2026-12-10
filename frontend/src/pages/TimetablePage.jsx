import { Badge, Card } from '../components/common';

function TimetablePage() {
  return (
    <Card
      title="Weekly Study Timetable"
      subtitle="Schedule daily study blocks and monitor upcoming sessions"
      action={<Badge variant="brand" dot>Phase 8 Ready</Badge>}
    >
      <p className="text-sm text-slate-600">
        Interactive weekly timetable and session scheduler will be built here in
        Phase 8.
      </p>
    </Card>
  );
}

export default TimetablePage;
