import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ClipboardList, Plus, RefreshCw } from 'lucide-react';
import { Badge, Button, Card } from '../components/common';
import TaskFilters from '../components/tasks/TaskFilters';
import useDebounce from '../hooks/useDebounce';
import { fetchTasks } from '../services/taskService';
import { formatShortDate, getErrorMessage } from '../utils/formatters';

function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter and sort state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [sortValue, setSortValue] = useState('dueDate:asc');

  const debouncedSearch = useDebounce(search, 300);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sortBy, order] = sortValue.split(':');
      const data = await fetchTasks({
        search: debouncedSearch,
        status,
        priority,
        subjectId,
        sortBy,
        order,
      });
      setTasks(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load tasks'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, priority, subjectId, sortValue]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setSubjectId('');
    setSortValue('dueDate:asc');
  };

  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Tasks
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Organize deadlines, priorities, and coursework progress.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
            <Badge variant="neutral">{tasks.length} Shown</Badge>
            <Badge variant="success" dot>
              {completedCount} Done
            </Badge>
          </div>
          <Button size="md" disabled title="Task creation modal arrives in Commit #27">
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* Search, Filter & Sort Controls */}
      <TaskFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        subjectId={subjectId}
        onSubjectChange={setSubjectId}
        sortValue={sortValue}
        onSortChange={setSortValue}
        onReset={handleResetFilters}
      />

      {/* Task Results Container */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : error ? (
        <Card title="Could not load tasks" subtitle={error}>
          <Button variant="secondary" size="sm" onClick={loadTasks}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </Card>
      ) : tasks.length === 0 ? (
        <Card className="text-center py-10">
          <ClipboardList className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">
            No matching tasks found
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Try adjusting your search or filter criteria, or add a new task.
          </p>
        </Card>
      ) : (
        <Card padding="none">
          <ul className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <li
                key={task._id}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      task.status === 'completed'
                        ? 'text-emerald-500'
                        : 'text-slate-300'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      Due {formatShortDate(task.dueDate)}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    task.priority === 'high'
                      ? 'danger'
                      : task.priority === 'medium'
                      ? 'warning'
                      : 'neutral'
                  }
                >
                  {task.priority}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

export default TasksPage;
