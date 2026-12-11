import api from './api';

export async function fetchSessions(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value != null)
  );
  const { data } = await api.get('/timetable', { params: cleanParams });
  return data.data.sessions;
}

export async function fetchUpcomingSessions(limit = 5) {
  const { data } = await api.get('/timetable/upcoming', { params: { limit } });
  return data.data.sessions;
}

export async function createSession(payload) {
  const { data } = await api.post('/timetable', payload);
  return data.data.session;
}

export async function updateSession(id, payload) {
  const { data } = await api.put(`/timetable/${id}`, payload);
  return data.data.session;
}

export async function deleteSession(id) {
  await api.delete(`/timetable/${id}`);
}
