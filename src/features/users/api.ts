//features/users/api.ts 
//Lógica para llamadas HTTP al backend

import apiClient from '../../api/client';
import type { User } from './types';

export async function getUsers(): Promise<User[]> {
  const res = await apiClient.get('/users');
  return res.data;
}

export async function createUser(user: Partial<User>) {
  const res = await apiClient.post('/users', user);
  return res.data;
}

export async function updateUser(id: number, user: Partial<User>) {
  const res = await apiClient.patch(`/users/${id}`, user);
  return res.data;
}

export async function deleteUser(id: number) {
  try {
    const res = await apiClient.delete(`/users/${id}`);
    return res.data;
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error eliminando:', err.message);
    throw err;
  }
}
