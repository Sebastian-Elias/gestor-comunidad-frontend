// src/features/finance/hooks/useFinanceEntries.ts
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { financeApi } from '../api/financeApi';
import type { FinanceEntry, FinanceEntryInput } from '../types/finance';

// Definimos el tipo correcto para crear una entrada
type CreateEntryPayload = {
  userId: number;
  data: FinanceEntryInput;
};

export const useFinanceEntries = () => {
  const queryClient = useQueryClient();
  const [localEntries, setLocalEntries] = useState<FinanceEntry[]>([]);

  const { data: entries, isLoading } = useQuery<FinanceEntry[]>({
    queryKey: ['financeEntries'],
    queryFn: financeApi.getEntries,
  });

  // Sincronizar los datos de la query con el estado local
  useEffect(() => {
    if (entries) {
      setLocalEntries(entries);
    }
  }, [entries]);

  const createEntry = useMutation({
    mutationFn: ({ userId, data }: CreateEntryPayload) =>
      financeApi.createEntry(userId, data),
    onSuccess: (newEntry) => {
      setLocalEntries(prev => [...prev, newEntry]);
      queryClient.invalidateQueries({ queryKey: ['financeEntries'] });
    },
  });

  const updateEntry = useMutation({
    mutationFn: ({
      id,
      userId,
      data,
    }: { id: string; userId: number; data: Partial<FinanceEntryInput> }) =>
      financeApi.updateEntry(id, userId, data),
    onSuccess: (updatedEntry) => {
      setLocalEntries(prev => prev.map(entry => 
        entry.id === updatedEntry.id ? updatedEntry : entry
      ));
      queryClient.invalidateQueries({ queryKey: ['financeEntries'] });
    },
  });

  const deleteEntry = useMutation({
    mutationFn: (id: string) => financeApi.deleteEntry(id),
    onSuccess: (deletedId) => {
      setLocalEntries(prev => prev.filter(entry => entry.id !== deletedId));
      queryClient.invalidateQueries({ queryKey: ['financeEntries'] });
    },
  });

  return { 
    entries: localEntries, 
    isLoading, 
    setEntries: setLocalEntries,
    createEntry, 
    updateEntry, 
    deleteEntry 
  };
};