import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BookOpen } from 'lucide-react';
import { Card } from '../common';

function SubjectProgressBar({ subjects = [] }) {
  return (
    <Card
      title="Subject-Wise Progress"
      subtitle="Task completion percentage across your subjects"
      hover
    >
      {subjects.length === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center text-center">
          <BookOpen className="h-9 w-9 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">
            No subject progress data yet
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Add subjects and link tasks to track per-course progress.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={subjects}
              layout="vertical"
              margin={{ top: 8, right: 20, left: 12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                unit="%"
                tick={{ fill: '#64748b', fontSize: 12 }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fill: '#334155', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value, _name, item) => [
                  `${value}% (${item.payload.completedTasks}/${item.payload.totalTasks} tasks • ${item.payload.studyHours}h)`,
                  'Completion',
                ]}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="completionPercentage"
                name="Completion %"
                radius={[0, 6, 6, 0]}
                barSize={20}
              >
                {subjects.map((subj) => (
                  <Cell key={subj.subjectId} fill={subj.color || '#2563EB'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

export default SubjectProgressBar;
