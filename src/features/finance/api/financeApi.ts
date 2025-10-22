//features/finance/api/financeApi.ts
import apiClient from '../../../api/client';
import type { FinanceEntry } from '../types/finance';

export const financeApi = {
  getEntries: async (): Promise<FinanceEntry[]> => {
    const res = await apiClient.get('/finance/entries');
    return res.data;
  },

  getEntry: async (id: string): Promise<FinanceEntry> => {
    const res = await apiClient.get(`/finance/entries/${id}`);
    return res.data;
  },

  createEntry: async (userId: number, data: Omit<FinanceEntry, 'id' | 'category'> & { categoryId: number }) => {
  const res = await apiClient.post(`/finance/entries/${userId}`, data);
  return res.data;
},


  updateEntry: async (id: string, userId: number, data: Partial<FinanceEntry>) => {
    const res = await apiClient.patch(`/finance/entries/${id}/${userId}`, data);
    return res.data;
  },

  deleteEntry: async (id: string) => {
    const res = await apiClient.delete(`/finance/entries/${id}`);
    return res.data;
  },

  getCategories: async () => {
    const res = await apiClient.get('/finance/categories');
    return res.data;
  },
};
