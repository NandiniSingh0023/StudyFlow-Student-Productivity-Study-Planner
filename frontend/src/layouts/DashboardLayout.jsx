import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import TopNavbar from '../components/layout/TopNavbar';
import useAuth from '../hooks/useAuth';
import { fetchDashboardNotifications } from '../services/dashboardService';

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const refreshNotifications = useCallback(async () => {
    try {
      const items = await fetchDashboardNotifications();
      setNotifications(items);
    } catch {
      // Non-blocking: navbar keeps previous notifications if request fails
    }
  }, []);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications, location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-surface-canvas text-slate-900">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <TopNavbar
          user={user}
          notifications={notifications}
          onOpenSidebar={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={{ refreshNotifications }} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
