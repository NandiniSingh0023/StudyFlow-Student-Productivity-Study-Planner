import { Badge, Card } from '../components/common';

function SubjectsPage() {
  return (
    <Card
      title="Subjects"
      subtitle="Organize courses with color codes and task completion tracking"
      action={<Badge variant="brand" dot>Phase 7 Ready</Badge>}
    >
      <p className="text-sm text-slate-600">
        Subject management cards and task linkage will be built here in Phase 7.
      </p>
    </Card>
  );
}

export default SubjectsPage;
