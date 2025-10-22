// features/event/hooks/useEventContent.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { eventApi } from "../api/eventApi";
import type { Event, CreateEventData, UpdateEventData } from "../types/event.types";

// Obtener todos los eventos
export const useEvents = () => {
  return useQuery({
    queryKey: ["events"],
    queryFn: () => eventApi.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};

// Obtener eventos destacados
export const useFeaturedEvents = () => {
  return useQuery({
    queryKey: ["events", "featured"],
    queryFn: () => eventApi.getFeatured(),
    staleTime: 10 * 60 * 1000, // 10 minutos (menos frecuente)
  });
};

// Obtener próximos eventos
export const useUpcomingEvents = () => {
  return useQuery({
    queryKey: ["events", "upcoming"],
    queryFn: () => eventApi.getUpcoming(),
    staleTime: 2 * 60 * 1000, // 2 minutos (más frecuente por ser tiempo real)
  });
};

// Obtener eventos por organizador
export const useEventsByOrganizer = (organizerId: number) => {
  return useQuery({
    queryKey: ["events", "organizer", organizerId],
    queryFn: () => eventApi.getByOrganizer(organizerId),
    enabled: !!organizerId,
    staleTime: 5 * 60 * 1000,
  });
};

// Obtener un evento por id
export const useEvent = (id: number) => {
  return useQuery({
    queryKey: ["event", id],
    queryFn: () => eventApi.getById(id),
    enabled: !!id,
  });
};

// Crear evento con FormData (imágenes + autenticación)
export const useCreateEvent = (token?: string) => {
  const queryClient = useQueryClient();
  return useMutation<Event, Error, { formData: FormData; token?: string }>({
    mutationFn: ({ formData, token }) => eventApi.createFormData(formData, token),
    onSuccess: () => {
      // Invalidar todas las queries relacionadas con eventos
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};

// Actualizar evento con FormData
export const useUpdateEvent = (token?: string) => {
  const queryClient = useQueryClient();
  return useMutation<
    Event,
    Error,
    { id: number; data: FormData; token?: string }
  >({
    mutationFn: ({ id, data, token }) => {
      console.log("🔄 Actualizando evento", { id, data, token });
      return eventApi.updateFormData(id, data, token);
    },
    onSuccess: (updatedEvent) => {
      // Actualizar cache específico y invalidar listas
      queryClient.setQueryData(["event", updatedEvent.id], updatedEvent);
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["events", "featured"] });
      queryClient.invalidateQueries({ queryKey: ["events", "upcoming"] });
    },
  });
};

// Eliminar evento
export const useDeleteEvent = (token?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => eventApi.remove(id, token),
    onSuccess: (_, deletedId) => {
      // Remover del cache y invalidar listas
      queryClient.removeQueries({ queryKey: ["event", deletedId] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["events", "featured"] });
      queryClient.invalidateQueries({ queryKey: ["events", "upcoming"] });
    },
    onError: (error) => {
      console.error("Error eliminando evento:", error);
    },
  });
};

// Métodos legacy para compatibilidad (sin FormData)
export const useCreateEventLegacy = () => {
  const queryClient = useQueryClient();
  return useMutation<Event, Error, CreateEventData>({
    mutationFn: (data) => eventApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};

export const useUpdateEventLegacy = () => {
  const queryClient = useQueryClient();
  return useMutation<Event, Error, { id: number; data: UpdateEventData }>({
    mutationFn: ({ id, data }) => eventApi.update(id, data),
    onSuccess: (updatedEvent) => {
      queryClient.setQueryData(["event", updatedEvent.id], updatedEvent);
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};