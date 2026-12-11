import api from './api';

export async function updateProfile(payload) {
  const { data } = await api.put('/users/profile', payload);
  return data.data.user;
}

export async function updatePassword(payload) {
  const { data } = await api.put('/users/password', payload);
  return data;
}
