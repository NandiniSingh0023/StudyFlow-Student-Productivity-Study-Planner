import api from './api';

export async function fetchTasks(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value != null)
  );
  const { data } = await api.get('/tasks', { params: cleanParams });
  return data.data.tasks;
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload);
  return data.data.task;
}

export async function updateTask(id, payload) {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data.data.task;
}

export async function toggleTaskCompletion(id) {
  const { data } = await api.patch(`/tasks/${id}/toggle`);
  return data.data.task;
}

export async function deleteTask(id) {
  await api.delete(`/tasks/${id}`);
}
