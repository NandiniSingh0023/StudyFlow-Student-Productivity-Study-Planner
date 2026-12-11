import api from './api';

export async function fetchAnalyticsOverview() {
  const { data } = await api.get('/analytics/overview');
  return data.data;
}

export async function fetchSubjectAnalytics() {
  const { data } = await api.get('/analytics/subjects');
  return data.data.subjects;
}

export async function fetchProductivityTrends() {
  const { data } = await api.get('/analytics/trends');
  return data.data;
}
