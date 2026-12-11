import api from './api';

export async function fetchSubjects() {
  const { data } = await api.get('/subjects');
  return data.data.subjects;
}

export async function createSubject(payload) {
  const { data } = await api.post('/subjects', payload);
  return data.data.subject;
}

export async function updateSubject(id, payload) {
  const { data } = await api.put(`/subjects/${id}`, payload);
  return data.data.subject;
}

export async function deleteSubject(id) {
  await api.delete(`/subjects/${id}`);
}
