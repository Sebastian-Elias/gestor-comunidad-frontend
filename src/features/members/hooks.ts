// src/features/members/hooks.ts
import { toast } from 'react-toastify';
import { useQuery, useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
import * as api from './api';
import type { Member, CreateMemberDto, UpdateMemberVariables } from './types';

// Query para obtener todos los miembros (sin cambios)
export function useMembers() {
  return useQuery<Member[]>({
    queryKey: ['members'],
    queryFn: api.getMembers,
  });
}

// Mutation para crear miembro (actualizado)
export function useCreateMember(): UseMutationResult<Member, Error, CreateMemberDto | FormData> {
  const queryClient = useQueryClient();
  
  return useMutation<Member, Error, CreateMemberDto | FormData, { previousMembers?: Member[] }>({
    mutationFn: api.createMember,
    onMutate: async (newMember) => {
      await queryClient.cancelQueries({ queryKey: ['members'] });
      const previousMembers = queryClient.getQueryData<Member[]>(['members']);

      // Extraer datos del miembro según el tipo (FormData o CreateMemberDto)
      const memberData = newMember instanceof FormData 
        ? Object.fromEntries(newMember.entries()) as Partial<CreateMemberDto>
        : newMember;

      const tempMember: Member = {
        id: Date.now(),
        firstName: memberData.firstName || '',
        lastName: memberData.lastName || '',
        rut: memberData.rut || '',
        phone: memberData.phone || '',
        address: memberData.address || '',
        email: memberData.email || null,
        passport: memberData.passport,
        isMale: memberData.isMale,
        birthDate: memberData.birthDate,
        incorporationDate: memberData.incorporationDate,
        baptismDate: memberData.baptismDate,
        photoUrl: memberData.photoUrl || null,
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueryData<Member[]>(['members'], (old = []) => [...old, tempMember]);
      return { previousMembers };
    },
    onError: (err, newMember, context) => {
      if (context?.previousMembers) {
        queryClient.setQueryData(['members'], context.previousMembers);
      }
      toast.error('Error al crear miembro');
    },
    onSuccess: (newMember) => {
      queryClient.setQueryData<Member[]>(['members'], (old = []) => 
        old.map(member => member.id === newMember.id ? newMember : member)
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    }
  });
}

// Mutation para actualizar miembro (sin cambios)
export function useUpdateMember(): UseMutationResult<Member, Error, UpdateMemberVariables> {
  const queryClient = useQueryClient();
  return useMutation<Member, Error, UpdateMemberVariables>({
    mutationFn: (variables) => api.updateMember(variables.id, variables.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}

// Mutation para eliminar miembro (sin cambios)
export function useDeleteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.deleteMember(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}