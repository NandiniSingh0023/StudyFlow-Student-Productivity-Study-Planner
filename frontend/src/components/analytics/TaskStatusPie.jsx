import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { CheckCircle2 } from 'lucide-react';
import { Card } from '../common';

function TaskStatusPie({ breakdown }) {
  const total = breakdown?.total || 0;
  const chartData = [
    { name: 'Completed', value: breakdown?.completed || 0, color: '#10B981' },
    { name: 'In Progress', value: breakdown?.inProgress || 0, color: '#2563EB' },
    { name: 'Pending', value: breakdown?.pending || 0, color: '#F59E0B' },
  ].filter((item) => item.value > 0);

  return (
    <Card
      title="Completed vs. Pending Tasks"
      subtitle={`${breakdown?.completionRate || 0}% overall task completion rate`}
      hover
    >
      {total === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center text-center">
          <CheckCircle2 className="h-9 w-9 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">No tasks recorded yet</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Create tasks to visualize your completion ratio.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={58}
                outerRadius={88}
                paddingAngle={3}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

export default TaskStatusPie;
