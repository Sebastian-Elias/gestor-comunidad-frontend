// src/features/members/MemberPage.tsx
import React, { useState } from "react";
import { Button, Typography } from "@mui/material";
import { AnimatePresence } from "framer-motion";
import MemberTable from "./MemberTable";
import MemberDetail from "./MemberDetail";
import MemberForm from "./MemberForm";
import type { MemberFormData } from "./MemberForm";
import MemberModal from "./MemberModal";
import {
  formatUTCToLocalDateString,
  formatLocalDateToUTC,
  formatToISO,
} from "../../utils/dateUtils";
import {
  useMembers,
  useCreateMember,
  useUpdateMember,
  useDeleteMember,
} from "./hooks";
import type { Member, CreateMemberDto, UpdateMemberDto } from "./types";
import { toast, ToastContainer } from "react-toastify";
import { PageTitle } from "../../components/PageTitle";
import "react-toastify/dist/ReactToastify.css";

const MemberPage: React.FC = () => {
  const { data: members, isLoading, error } = useMembers();
  const createMutation = useCreateMember();
  const updateMutation = useUpdateMember();
  const deleteMutation = useDeleteMember();

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [modalType, setModalType] = useState<
    "detail" | "edit" | "create" | null
  >(null);

  // Handlers para modales
  const openDetailModal = (member: Member) => {
    setSelectedMember(member);
    setModalType("detail");
  };

  const openEditModal = (member: Member) => {
    setSelectedMember(member);
    setModalType("edit");
  };

  const openCreateModal = () => {
    setSelectedMember(null);
    setModalType("create");
  };

  const closeModal = () => {
    setSelectedMember(null);
    setModalType(null);
  };

  /**
   * Función para limpiar strings vacíos en un objeto.
   * Convierte los valores `""` en `undefined`, lo que suele facilitar el manejo en el backend.
   */
  function cleanEmptyStrings<T extends object>(data: T): T {
    // Clonar el objeto para no mutar el original
    const cleaned = { ...data };

    // Iterar las claves del objeto
    Object.keys(cleaned).forEach((key) => {
      const value = cleaned[key as keyof T];

      // Si el valor es string vacío, lo reemplaza por undefined
      if (value === "") {
        cleaned[key as keyof T] = undefined as any;
      }
    });

    return cleaned;
  }

  // Handlers para operaciones CRUD

  /**
   * Handler para crear un nuevo miembro.
   * Aplica limpieza de strings vacíos y formatea las fechas a formato ISO antes de enviar al backend.
   */
  const handleCreateMember = async (data: MemberFormData | FormData) => {
    try {
      if (data instanceof FormData) {
        // --- Limpiar RUT ---
        const rut = data.get("rut")?.toString() || "";
        data.set("rut", rut.replace(/[.,-]/g, "").toUpperCase());

        // --- Obtener fechas desde FormData o el DOM (como fallback) ---
        const getDateValue = (name: string): string =>
          data.get(name)?.toString() ||
          (document.querySelector(`[name="${name}"]`) as HTMLInputElement)
            ?.value ||
          "";

        const birthDate = formatToISO(getDateValue("birthDate"));
        const incorporationDate = formatToISO(
          getDateValue("incorporationDate")
        );
        const baptismDate = formatToISO(getDateValue("baptismDate"));

        // --- Setear fechas en formato ISO ---
        if (birthDate) data.set("birthDate", birthDate);
        else data.delete("birthDate");

        if (incorporationDate) data.set("incorporationDate", incorporationDate);
        else data.delete("incorporationDate");

        if (baptismDate) data.set("baptismDate", baptismDate);
        else data.delete("baptismDate");

        // --- Debug ---
        console.log("✔️ FormData con fechas ISO:", {
          birthDate: data.get("birthDate"),
          incorporationDate: data.get("incorporationDate"),
          baptismDate: data.get("baptismDate"),
        });

        // --- Enviar FormData ---
        await createMutation.mutateAsync(data);
        toast.success("Miembro creado correctamente");
        closeModal();
      } else {
        // --- Limpiar y transformar MemberFormData ---
        const cleaned = cleanEmptyStrings(data);

        const dto: CreateMemberDto = {
          ...cleaned,
          rut: cleaned.rut.replace(/[.,-]/g, "").toUpperCase(),
          phone: cleaned.phone ?? "",
          email: cleaned.email ?? null,
          address: cleaned.address ?? "",
          incorporationDate: formatToISO(cleaned.incorporationDate),
          birthDate: formatToISO(cleaned.birthDate),
          baptismDate: formatToISO(cleaned.baptismDate),
          photoUrl: cleaned.photoUrl || undefined,
        };

        await createMutation.mutateAsync(dto);
        toast.success("Miembro creado correctamente");
        closeModal();
      }
    } catch (error) {
      console.error("❌ Error al crear miembro:", error);
      toast.error(getErrorMessage(error));
    }
  };

  // Función auxiliar para manejar errores
  function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    if (typeof error === "string") return error;
    return "Error desconocido";
  }

  /**
   * Handler para actualizar un miembro existente.
   * Aplica limpieza de strings vacíos antes de enviar al backend.
   */
  const handleUpdateMember = async (data: MemberFormData | FormData) => {
    if (!selectedMember) return;

    try {
      if (data instanceof FormData) {
        // Procesar FormData para actualización
        const rut = data.get("rut")?.toString() || "";
        data.set("rut", rut.replace(/[.,-]/g, "").toUpperCase());

        await updateMutation.mutateAsync({
          id: selectedMember.id,
          data,
        });
      } else {
        // Procesar objeto normal para actualización
        const cleanedData = cleanEmptyStrings(data);
        await updateMutation.mutateAsync({
          id: selectedMember.id,
          data: cleanedData,
        });
      }

      toast.success("Miembro actualizado correctamente");
      closeModal();
    } catch (err: any) {
      const message = getErrorMessage(err);
      toast.error(message);
      console.error("Error al actualizar miembro:", err);
    }
  };

  /**
   * Estado para controlar el diálogo de eliminación
   */
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);

  const handleDeleteMember = async (member: Member) => {
    setMemberToDelete(member); // Mostrar diálogo de confirmación
  };

  const confirmDelete = async () => {
    if (!memberToDelete) return;

    try {
      await deleteMutation.mutateAsync(memberToDelete.id);
      toast.success("Miembro eliminado correctamente");
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Error al eliminar miembro";
      toast.error(message);
      console.error("Error al eliminar miembro:", err);
    } finally {
      setMemberToDelete(null); // Cerrar diálogo
    }
  };

  function formatMemberForForm(member: Member): MemberFormData {
    return {
      firstName: member.firstName,
      lastName: member.lastName,
      rut: member.rut,
      phone: member.phone || "",
      address: member.address || "",
      email: member.email || "",
      passport: member.passport ?? undefined,
      isMale: member.isMale ?? undefined,
      birthDate: member.birthDate
        ? formatUTCToLocalDateString(member.birthDate)
        : "",
      incorporationDate: member.incorporationDate
        ? formatUTCToLocalDateString(member.incorporationDate)
        : "",
      baptismDate: member.baptismDate
        ? formatUTCToLocalDateString(member.baptismDate)
        : "",
      photoUrl: member.photoUrl || "",
    };
  }

  // Estados de carga y error
  if (isLoading) return <div>Cargando miembros...</div>;
  if (error) return <div>Error cargando miembros.</div>;

  return (
    <div style={{ padding: 16, height: "calc(100vh - 100px)" }}>
      <PageTitle>Gestión de miembros</PageTitle>
      <Button
        variant="contained"
        color="primary"
        onClick={openCreateModal}
        style={{ marginBottom: 16 }}
      >
        Crear miembro
      </Button>

      <MemberTable
        members={members || []}
        onView={openDetailModal}
        onEdit={openEditModal}
        onDelete={handleDeleteMember}
      />

      {/* Modales con animaciones */}
      <AnimatePresence>
        {/* Modal Detalle */}
        {modalType === "detail" && selectedMember && (
          <MemberModal
            key="detail-modal"
            title="Detalle del Miembro"
            isOpen={true}
            onClose={closeModal}
            maxWidth="md"
            actions={
              <Button onClick={closeModal} color="secondary" variant="outlined">
                Cerrar
              </Button>
            }
          >
            <MemberDetail member={selectedMember} onClose={closeModal} />
          </MemberModal>
        )}

        {/* Modal Editar */}
        {modalType === "edit" && selectedMember && (
          <MemberModal
            title="Editar Miembro"
            isOpen={modalType === "edit" && selectedMember !== null}
            onClose={closeModal}
            maxWidth="md"
            actions={
              <>
                <Button
                  onClick={closeModal}
                  color="secondary"
                  variant="outlined"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  form="member-form"
                  color="primary"
                  variant="contained"
                  sx={{ ml: 2 }}
                >
                  Guardar
                </Button>
              </>
            }
          >
            <MemberForm
              initialValues={formatMemberForForm(selectedMember)}
              onSubmit={handleUpdateMember}
              onCancel={closeModal} // Se puede eliminar si ya hay botones aquí
            />
          </MemberModal>
        )}

        {/* Modal Crear */}
        {modalType === "create" && (
          <MemberModal
            key="create-modal"
            title="Crear Miembro"
            isOpen={true}
            onClose={closeModal}
            maxWidth="md"
            actions={
              <>
                <Button
                  onClick={closeModal}
                  variant="outlined"
                  color="secondary"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  form="member-form"
                  variant="contained"
                  color="primary"
                >
                  Guardar
                </Button>
              </>
            }
          >
            <MemberForm onSubmit={handleCreateMember} onCancel={closeModal} />
          </MemberModal>
        )}
      </AnimatePresence>
      <ToastContainer position="top-right" autoClose={3000} />

      <MemberModal
        title="Confirmar Eliminación"
        isOpen={!!memberToDelete}
        onClose={() => setMemberToDelete(null)}
        actions={
          <>
            <Button
              onClick={() => setMemberToDelete(null)}
              variant="outlined"
              color="secondary"
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmDelete}
              variant="contained"
              color="error"
              sx={{ ml: 2 }}
            >
              Confirmar Eliminación
            </Button>
          </>
        }
      >
        <Typography>
          ¿Estás seguro que deseas eliminar a {memberToDelete?.firstName}{" "}
          {memberToDelete?.lastName}?
        </Typography>
        <Typography color="error" sx={{ mt: 1 }}>
          Esta acción no se puede deshacer.
        </Typography>
      </MemberModal>
    </div>
  );
};

export default MemberPage;
