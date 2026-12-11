import api from './api';

export async function fetchDashboardSummary() {
  const { data } = await api.get('/dashboard');
  return data.data;
}

export async function fetchDashboardNotifications() {
  const { data } = await api.get('/dashboard/notifications');
  return data.data.notifications;
}
