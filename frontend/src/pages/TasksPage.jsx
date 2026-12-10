import { Badge, Card } from '../components/common';

function TasksPage() {
  return (
    <Card
      title="Task Management"
      subtitle="Create, filter, sort, and track your academic assignments"
      action={<Badge variant="brand" dot>Phase 6 Ready</Badge>}
    >
      <p className="text-sm text-slate-600">
        Full task CRUD, priority tags, deadlines, and search controls will be
        implemented here in Phase 6.
      </p>
    </Card>
  );
}

export default TasksPage;
