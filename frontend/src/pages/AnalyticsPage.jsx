import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { Button, Card } from '../components/common';
import KpiCard from '../components/dashboard/KpiCard';
import WeeklyActivityChart from '../components/analytics/WeeklyActivityChart';
import TaskStatusPie from '../components/analytics/TaskStatusPie';
import SubjectProgressBar from '../components/analytics/SubjectProgressBar';
import DailyProductivityChart from '../components/analytics/DailyProductivityChart';
import MonthlyTrendChart from '../components/analytics/MonthlyTrendChart';
import {
  fetchAnalyticsOverview,
  fetchProductivityTrends,
  fetchSubjectAnalytics,
} from '../services/analyticsService';
import { getErrorMessage } from '../utils/formatters';

function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ovData, subjData, trendData] = await Promise.all([
        fetchAnalyticsOverview(),
        fetchSubjectAnalytics(),
        fetchProductivityTrends(),
      ]);
      setOverview(ovData);
      setSubjects(subjData);
      setTrends(trendData);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load productivity analytics'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 rounded-2xl bg-slate-200/70" />
          <div className="h-80 rounded-2xl bg-slate-200/70" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card title="Unable to Load Analytics" subtitle={error}>
        <Button variant="secondary" size="sm" onClick={loadAnalytics}>
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </Card>
    );
  }

  const breakdown = overview?.taskBreakdown || {};
  const highlights = overview?.highlights || {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Productivity Analytics
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Interactive visualizations calculated directly from your study records
          ({subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'} tracked,{' '}
          {trends?.dailyProductivity?.length || 14}-day window).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Weekly Study Hours"
          value={`${highlights.totalStudyHoursWeek || 0}h`}
          subtitle="Scheduled last 7 days"
          icon={Clock}
          tone="brand"
        />
        <KpiCard
          title="Completed (7d)"
          value={highlights.totalCompletedWeek || 0}
          subtitle="Tasks finished this week"
          icon={CheckCircle2}
          tone="success"
        />
        <KpiCard
          title="Completion Rate"
          value={`${breakdown.completionRate || 0}%`}
          subtitle={`${breakdown.completed || 0} of ${breakdown.total || 0} total`}
          icon={TrendingUp}
          tone="brand"
        />
        <KpiCard
          title="Overdue Tasks"
          value={breakdown.overdue || 0}
          subtitle="Needs attention"
          icon={AlertTriangle}
          tone="danger"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <WeeklyActivityChart data={overview?.weeklyStudyActivity || []} />
        <TaskStatusPie breakdown={breakdown} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <SubjectProgressBar subjects={subjects} />
        <MonthlyTrendChart data={trends?.monthlyCompletion || []} />
      </div>

      <DailyProductivityChart data={trends?.dailyProductivity || []} />
    </div>
  );
}

export default AnalyticsPage;
