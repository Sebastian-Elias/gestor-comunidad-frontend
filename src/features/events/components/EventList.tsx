// features/event/components/EventList.tsx (actualizado)
import React, { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import {
  useEvents,
  useDeleteEvent,
  useCreateEvent,
  useUpdateEvent,
} from "../hooks/useEventContent";
import { Button } from "@mui/material";
import { EventTable } from "./EventTable";
import { EventModal } from "./EventModal";
import { EventDetailModal } from "./EventDetailModal";
import { EventDeleteDialog } from "./EventDeleteDialog";
import { PageTitle } from "../../../components/PageTitle";
import type {
  Event,
  CreateEventData,
  UpdateEventData,
} from "../types/event.types";

export const EventList: React.FC = () => {
  const { user, token } = useAuth();
  const createEvent = useCreateEvent(token ?? undefined);
  const { data: events, isLoading, error } = useEvents();
  const deleteEvent = useDeleteEvent(token ?? undefined);
  const updateEvent = useUpdateEvent(token ?? undefined);

  const [viewModal, setViewModal] = useState<{
    isOpen: boolean;
    event: Event | null;
    mode: "view" | "edit";
  }>({ isOpen: false, event: null, mode: "view" });

  const [createModal, setCreateModal] = useState({ isOpen: false });

  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    event: Event | null;
  }>({ isOpen: false, event: null });

  // Handlers para la tabla
  const handleView = (event: Event) =>
    setViewModal({ event, isOpen: true, mode: "view" });

  const handleEdit = (event: Event) =>
    setViewModal({ event, isOpen: true, mode: "edit" });

  const handleCreate = () => setCreateModal({ isOpen: true });

  const handleDelete = (event: Event) => {
    setDeleteDialog({ isOpen: true, event });
  };

  // features/event/components/EventList.tsx
  // -------------------
  // Crear evento - VERSIÓN CORREGIDA
  // -------------------
  const handleCreateSubmit = async (formData: FormData) => {
    console.log("🔄 Iniciando creación de evento...");

    // ✅ Asegurar que el organizerId se agregue al FormData
    if (user?.id) {
      formData.append("organizerId", user.id.toString());
      console.log("✅ OrganizerId agregado:", user.id);
    } else {
      console.error("❌ No hay usuario autenticado");
      return;
    }

    // Log final del FormData antes de enviar
    console.log("📦 FormData final antes de enviar:");
    for (const [key, value] of formData.entries()) {
      console.log(`   ${key}:`, value);
    }

    try {
      console.log("📤 Enviando formulario...");
      await createEvent.mutateAsync({ formData, token: token ?? undefined });
      console.log("✅ Evento creado exitosamente");
      setCreateModal({ isOpen: false });
    } catch (error) {
      console.error("❌ Error al crear evento:", error);
    }
  };

  // -------------------
  // Actualizar evento
  // -------------------
  const handleUpdateSubmit = async (formData: FormData) => {
    if (!viewModal.event) return;
    await updateEvent.mutateAsync({
      id: viewModal.event.id,
      data: formData,
      token: token ?? undefined,
    });
    setViewModal({ isOpen: false, event: null, mode: "view" });
  };

  // -------------------
  // Eliminar evento
  // -------------------
  const handleConfirmDelete = async () => {
    if (!deleteDialog.event) return;

    try {
      await deleteEvent.mutateAsync(deleteDialog.event.id);
      setDeleteDialog({ isOpen: false, event: null });
    } catch (error) {
      console.error("Error al eliminar el evento:", error);
    }
  };

  // -------------------
  // Cerrar modales
  // -------------------
  const closeViewModal = () =>
    setViewModal({ isOpen: false, event: null, mode: "view" });

  const closeCreateModal = () => setCreateModal({ isOpen: false });

  const closeDeleteDialog = () =>
    setDeleteDialog({ isOpen: false, event: null });

  if (error) return <div>Error al cargar eventos</div>;

  return (
    <div style={{ padding: 16, minHeight: "calc(100vh - 100px)" }}>
      {/* Título */}
      <PageTitle>Gestión de Eventos</PageTitle>

      {/* Botón de crear nuevo evento */}
      <Button
        variant="contained"
        color="primary"
        onClick={handleCreate}
        style={{ marginBottom: 16 }}
      >
        Nuevo Evento
      </Button>

      {isLoading && <div>Cargando eventos...</div>}

      {/* Tabla de eventos */}
      <EventTable
        events={events}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />

      {/* Modal de creación */}
      {createModal.isOpen && (
        <EventModal
          event={null}
          mode="create"
          isOpen={true}
          onClose={closeCreateModal}
          onSubmit={handleCreateSubmit}
          isLoading={createEvent.isPending}
        />
      )}

      {/* Modal de vista/edición */}
      {viewModal.isOpen &&
        viewModal.event &&
        (viewModal.mode === "view" ? (
          <EventDetailModal
            event={viewModal.event}
            isOpen={true}
            onClose={closeViewModal}
          />
        ) : (
          <EventModal
            event={viewModal.event}
            mode="edit"
            isOpen={true}
            onClose={closeViewModal}
            onSubmit={handleUpdateSubmit}
            isLoading={updateEvent.isPending}
          />
        ))}

      {/* Diálogo de confirmación de eliminación */}
      <EventDeleteDialog // ← Cambiado aquí
        open={deleteDialog.isOpen}
        onClose={closeDeleteDialog}
        onConfirm={handleConfirmDelete}
        eventTitle={deleteDialog.event?.title || ""}
        isLoading={deleteEvent.isPending}
      />
    </div>
  );
};
