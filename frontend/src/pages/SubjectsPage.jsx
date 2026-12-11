import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BookOpen, Plus, RefreshCw } from 'lucide-react';
import { Badge, Button, Card, ConfirmModal } from '../components/common';
import SubjectCard from '../components/subjects/SubjectCard';
import SubjectModal from '../components/subjects/SubjectModal';
import {
  createSubject,
  deleteSubject,
  fetchSubjects,
  updateSubject,
} from '../services/subjectService';
import { getErrorMessage } from '../utils/formatters';

function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deletingSubject, setDeletingSubject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSubjects();
      setSubjects(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load subjects'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const handleOpenCreate = () => {
    setEditingSubject(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (subject) => {
    setEditingSubject(subject);
    setModalOpen(true);
  };

  const handleSaveSubject = async (payload) => {
    setSaving(true);
    try {
      if (editingSubject) {
        await updateSubject(editingSubject._id, payload);
        toast.success('Subject updated successfully');
      } else {
        await createSubject(payload);
        toast.success('Subject added successfully');
      }
      setModalOpen(false);
      setEditingSubject(null);
      await loadSubjects();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save subject'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSubject) return;
    setDeleting(true);
    try {
      await deleteSubject(deletingSubject._id);
      toast.success('Subject deleted');
      setDeletingSubject(null);
      await loadSubjects();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete subject'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Subjects
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Organize your courses with color tags and track per-subject progress.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="neutral">{subjects.length} Subjects</Badge>
          <Button size="md" onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Add Subject
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : error ? (
        <Card title="Could not load subjects" subtitle={error}>
          <Button variant="secondary" size="sm" onClick={loadSubjects}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </Card>
      ) : subjects.length === 0 ? (
        <Card className="text-center py-10">
          <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">
            No subjects added yet
          </h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Add your semester courses to link tasks and track subject-wise completion.
          </p>
          <Button size="sm" onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Add First Subject
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject._id}
              subject={subject}
              onEdit={handleOpenEdit}
              onDelete={setDeletingSubject}
            />
          ))}
        </div>
      )}

      <SubjectModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingSubject(null);
        }}
        onSubmit={handleSaveSubject}
        initialSubject={editingSubject}
        isSaving={saving}
      />

      <ConfirmModal
        isOpen={Boolean(deletingSubject)}
        onClose={() => setDeletingSubject(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Subject"
        message={
          deletingSubject
            ? `Are you sure you want to delete "${deletingSubject.name}"? Linked tasks will remain as General tasks.`
            : ''
        }
        confirmLabel="Delete Subject"
        isProcessing={deleting}
      />
    </div>
  );
}

export default SubjectsPage;
