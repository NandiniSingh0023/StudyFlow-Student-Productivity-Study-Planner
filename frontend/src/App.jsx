import { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from './components/common';

function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [sampleTitle, setSampleTitle] = useState('');

  return (
    <main className="min-h-screen bg-surface-canvas flex items-center justify-center p-6">
      <Card
        title="StudyFlow UI Primitives"
        subtitle="Phase 3 design system components ready for layouts and pages"
        action={<Badge variant="brand" dot>Phase 3</Badge>}
        hover
        className="max-w-xl w-full"
      >
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge variant="success" dot>Completed</Badge>
            <Badge variant="warning" dot>Pending</Badge>
            <Badge variant="danger" dot>Overdue</Badge>
            <Badge variant="neutral">General</Badge>
          </div>

          <Input
            label="Quick Preview Input"
            icon={BookOpen}
            placeholder="e.g., Data Structures Lab Assignment"
            value={sampleTitle}
            onChange={(e) => setSampleTitle(e.target.value)}
            helperText="Reusable Input component with icon and focus ring."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Open Sample Modal
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal Component Preview"
        description="Press Escape or click outside to dismiss."
      >
        <p className="text-sm text-slate-600 mb-5">
          {sampleTitle
            ? `Current input value: "${sampleTitle}"`
            : 'Reusable accessible modal ready for tasks, subjects, and study sessions.'}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </main>
  );
}

export default App;
