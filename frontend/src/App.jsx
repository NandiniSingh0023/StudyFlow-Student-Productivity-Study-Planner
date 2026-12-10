import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import { Button, Card } from './components/common';

function PlaceholderView({ title }) {
  return (
    <Card title={title} subtitle="Responsive Sidebar and Mobile Drawer verified">
      <p className="text-sm text-slate-600">
        Navigate across modules using the desktop sidebar or mobile drawer.
      </p>
    </Card>
  );
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-surface-canvas">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="lg:pl-64">
          <div className="p-4 sm:p-6">
            <div className="mb-4 lg:hidden">
              <Button variant="secondary" size="sm" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-4 w-4" />
                Menu
              </Button>
            </div>

            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<PlaceholderView title="Dashboard" />} />
              <Route path="/tasks" element={<PlaceholderView title="Tasks" />} />
              <Route path="/subjects" element={<PlaceholderView title="Subjects" />} />
              <Route path="/timetable" element={<PlaceholderView title="Timetable" />} />
              <Route path="/analytics" element={<PlaceholderView title="Analytics" />} />
              <Route path="/settings" element={<PlaceholderView title="Settings" />} />
            </Routes>
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
