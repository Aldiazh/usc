import api from '../api';
import { UserListParams, UserListResponse, UserStats, UserPayload, User } from '../../types/user';

export const fetchUsers = async (params: UserListParams): Promise<{ data: UserListResponse }> => {
  const res = await api.get('/admin/users', { params });
  return res.data;
};

export const fetchUserStats = async (): Promise<UserStats> => {
  const res = await api.get('/admin/users/stats');
  return res.data;
};

export const createUser = async (payload: UserPayload): Promise<User> => {
  const res = await api.post('/admin/users', payload);
  return res.data;
};

export const updateUser = async (id: number, payload: UserPayload): Promise<User> => {
  const res = await api.put(`/admin/users/${id}`, payload);
  return res.data;
};

export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/admin/users/${id}`);
};

export const toggleUserActive = async (id: number): Promise<void> => {
  await api.patch(`/admin/users/${id}/toggle-active`);
};
