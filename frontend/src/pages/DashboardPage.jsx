import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { Button, Card } from '../components/common';
import KpiCard from '../components/dashboard/KpiCard';
import CompletionProgressCard from '../components/dashboard/CompletionProgressCard';
import TodayScheduleCard from '../components/dashboard/TodayScheduleCard';
import WeeklyProductivityCard from '../components/dashboard/WeeklyProductivityCard';
import RecentActivityCard from '../components/dashboard/RecentActivityCard';
import useAuth from '../hooks/useAuth';
import { fetchDashboardSummary } from '../services/dashboardService';
import { fetchUpcomingSessions } from '../services/timetableService';
import { getErrorMessage } from '../utils/formatters';

function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [data, upcoming] = await Promise.all([
        fetchDashboardSummary(),
        fetchUpcomingSessions(3),
      ]);
      setDashboard(data);
      setUpcomingSessions(upcoming);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard summary'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="h-36 rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  if (error) {
    return (
      <Card title="Unable to Load Dashboard" subtitle={error}>
        <Button onClick={loadDashboard} variant="secondary" size="sm">
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </Card>
    );
  }

  const summary = dashboard?.summary || {
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    completionPercentage: 0,
  };

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'Student'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Here is your live academic overview and study progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/timetable">
            <Button variant="secondary" size="sm">
              <CalendarDays className="h-4 w-4" />
              Timetable
            </Button>
          </Link>
          <Link to="/tasks">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Manage Tasks
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Tasks"
          value={summary.totalTasks}
          subtitle="All planned coursework"
          icon={ListTodo}
          tone="brand"
        />
        <KpiCard
          title="Completed Tasks"
          value={summary.completedTasks}
          subtitle="Finished assignments"
          icon={CheckCircle2}
          tone="success"
        />
        <KpiCard
          title="Pending Tasks"
          value={summary.pendingTasks}
          subtitle="Remaining to complete"
          icon={Clock}
          tone="warning"
        />
        <KpiCard
          title="Overdue Tasks"
          value={summary.overdueTasks}
          subtitle="Past due deadline"
          icon={AlertTriangle}
          tone="danger"
        />
      </div>

      {/* Completion Progress */}
      <CompletionProgressCard
        completionPercentage={summary.completionPercentage}
        completedTasks={summary.completedTasks}
        totalTasks={summary.totalTasks}
      />

      {/* Schedule, Weekly Productivity & Activity Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TodayScheduleCard
          sessions={dashboard?.todaySchedule || []}
          upcomingSessions={upcomingSessions}
        />
        <WeeklyProductivityCard
          weeklyProductivity={dashboard?.weeklyProductivity || []}
        />
      </div>

      <RecentActivityCard activities={dashboard?.recentActivities || []} />
    </div>
  );
}

export default DashboardPage;
