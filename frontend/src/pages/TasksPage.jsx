import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ClipboardList, Plus, RefreshCw } from 'lucide-react';
import { Badge, Button, Card, ConfirmModal, EmptyState } from '../components/common';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskTable from '../components/tasks/TaskTable';
import TaskModal from '../components/tasks/TaskModal';
import useDebounce from '../hooks/useDebounce';
import {
  createTask,
  deleteTask,
  fetchTasks,
  toggleTaskCompletion,
  updateTask,
} from '../services/taskService';
import { fetchSubjects } from '../services/subjectService';
import { getErrorMessage } from '../utils/formatters';

function TasksPage() {
  const outletContext = useOutletContext();
  const refreshNotifications = outletContext?.refreshNotifications;

  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create/Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  // Toggle & Delete state
  const [togglingId, setTogglingId] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  useEffect(() => {
    fetchSubjects()
      .then(setSubjects)
      .catch(() => {
        // Non-blocking: tasks still work without subject options
      });
  }, []);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSaving(true);
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        toast.success('Task updated successfully');
      } else {
        await createTask(payload);
        toast.success('Task created successfully');
      }
      setModalOpen(false);
      setEditingTask(null);
      await loadTasks();
      refreshNotifications?.();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save task'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleComplete = async (task) => {
    setTogglingId(task._id);
    try {
      const updated = await toggleTaskCompletion(task._id);
      toast.success(
        updated.status === 'completed'
          ? 'Task marked as completed'
          : 'Task reopened as pending'
      );
      await loadTasks();
      refreshNotifications?.();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update task status'));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleting(true);
    try {
      await deleteTask(deletingTask._id);
      toast.success('Task deleted');
      setDeletingTask(null);
      await loadTasks();
      refreshNotifications?.();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete task'));
    } finally {
      setDeleting(false);
    }
  };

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
          <Button size="md" onClick={handleOpenCreate}>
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
        subjects={subjects}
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
        <EmptyState
          icon={ClipboardList}
          title="No matching tasks found"
          description="Create your first task or adjust your search and filter criteria."
          action={
            <Button size="sm" onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" />
              Create Task
            </Button>
          }
        />
      ) : (
        <TaskTable
          tasks={tasks}
          onEdit={handleOpenEdit}
          onDelete={setDeletingTask}
          onToggleComplete={handleToggleComplete}
          togglingId={togglingId}
        />
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialTask={editingTask}
        subjects={subjects}
        isSaving={saving}
      />

      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={
          deletingTask
            ? `Are you sure you want to delete "${deletingTask.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        isProcessing={deleting}
      />
    </div>
  );
}

export default TasksPage;
