import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import TopNavbar from './components/layout/TopNavbar';
import { Card } from './components/common';

function PlaceholderView({ title }) {
  return (
    <Card title={title} subtitle="TopNavbar and Sidebar layout components active">
      <p className="text-sm text-slate-600">
        Ready to wrap into DashboardLayout and connect all StudyFlow routes.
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

        <div className="lg:pl-64 flex flex-col min-h-screen">
          <TopNavbar onOpenSidebar={() => setSidebarOpen(true)} />

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<PlaceholderView title="Dashboard" />} />
              <Route path="/tasks" element={<PlaceholderView title="Tasks" />} />
              <Route path="/subjects" element={<PlaceholderView title="Subjects" />} />
              <Route path="/timetable" element={<PlaceholderView title="Timetable" />} />
              <Route path="/analytics" element={<PlaceholderView title="Analytics" />} />
              <Route path="/settings" element={<PlaceholderView title="Settings" />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
