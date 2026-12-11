import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../common';

function WeeklyProductivityCard({ weeklyProductivity = [] }) {
  const totalCompletedWeek = weeklyProductivity.reduce(
    (sum, entry) => sum + (entry.completedTasks || 0),
    0
  );
  const totalHoursWeek = weeklyProductivity
    .reduce((sum, entry) => sum + (entry.studyHours || 0), 0)
    .toFixed(1);

  return (
    <Card
      title="Weekly Productivity"
      subtitle={`${totalCompletedWeek} tasks completed • ${totalHoursWeek}h scheduled over last 7 days`}
      action={
        <Link
          to="/analytics"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Full Analytics
        </Link>
      }
      hover
    >
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weeklyProductivity}
            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 25px -5px rgb(15 23 42 / 0.08)',
                fontSize: '12px',
              }}
            />
            <Bar
              dataKey="studyHours"
              name="Study Hours"
              fill="#2563EB"
              radius={[5, 5, 0, 0]}
              barSize={14}
            />
            <Bar
              dataKey="completedTasks"
              name="Tasks Done"
              fill="#10B981"
              radius={[5, 5, 0, 0]}
              barSize={14}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export default WeeklyProductivityCard;
