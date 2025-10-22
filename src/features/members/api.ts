//src/features/members/api.ts
import axios from 'axios';
import type{ Member, CreateMemberDto, UpdateMemberDto } from './types';

const api = axios.create({
  baseURL: 'http://localhost:3000/',
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function getMembers(): Promise<Member[]> {
  const response = await api.get('/members');
  return response.data;
}

export async function getMemberById(id: number): Promise<Member> {
  const response = await api.get(`/members/${id}`);
  return response.data;
}

export async function createMember(data: FormData | CreateMemberDto): Promise<Member> {
  const config = data instanceof FormData
    ? { headers: { 'Content-Type': 'multipart/form-data' } }
    : {};
  
  const response = await api.post('/members', data, config);
  return response.data;
}

export async function updateMember(id: number, data: FormData | UpdateMemberDto): Promise<Member> {
  const config = data instanceof FormData
    ? { headers: { 'Content-Type': 'multipart/form-data' } }
    : {};
  
  const response = await api.patch(`/members/${id}`, data, config);
  return response.data;
}

export async function deleteMember(id: number): Promise<void> {
  await api.delete(`/members/${id}`);
}
