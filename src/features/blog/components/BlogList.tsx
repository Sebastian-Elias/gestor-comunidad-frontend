// features/blog/components/BlogList.tsx
import React, { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import {
  useBlogs,
  useDeleteBlog,
  useCreateBlog,
  useUpdateBlog,
} from "../hooks/useBlogContent";
import { Button } from "@mui/material";
import { BlogTable } from "./BlogTable";
import { BlogModal } from "./BlogModal";
import { BlogDetailModal } from "./BlogDetailModal";
import { DeleteConfirmationDialog } from "./DeleteConfirmationDialog";
import { PageTitle } from "../../../components/PageTitle";
import type { Blog, CreateBlogData, UpdateBlogData } from "../types/blog.types";

export const BlogList: React.FC = () => {
  const { user, token } = useAuth();
  const createBlog = useCreateBlog(token ?? undefined);
  const { data: blogs, isLoading, error } = useBlogs();
  const deleteBlog = useDeleteBlog();
  const updateBlog = useUpdateBlog();

  const [viewModal, setViewModal] = useState<{
    isOpen: boolean;
    blog: Blog | null;
    mode: "view" | "edit";
  }>({ isOpen: false, blog: null, mode: "view" });

  const [createModal, setCreateModal] = useState({ isOpen: false });

  const handleView = (blog: Blog) =>
    setViewModal({ blog, isOpen: true, mode: "view" });

  const handleEdit = (blog: Blog) =>
    setViewModal({ blog, isOpen: true, mode: "edit" });

  const handleCreate = () => setCreateModal({ isOpen: true });

  // -------------------
  // Crear blog
  // -------------------
  const handleCreateSubmit = async (formData: FormData) => {
    await createBlog.mutateAsync({ formData, token: token ?? undefined });
    setCreateModal({ isOpen: false });
  };

  // -------------------
  // Actualizar blog
  // -------------------
  const handleUpdateSubmit = async (formData: FormData) => {
    if (!viewModal.blog) return;
    await updateBlog.mutateAsync({
      id: viewModal.blog.id,
      data: formData,
      token: token ?? undefined,
    });
    setViewModal({ isOpen: false, blog: null, mode: "view" });
  };

  const handleDelete = (blog: Blog) => {
    setDeleteDialog({ isOpen: true, blog });
  };

  //  Estado para el diálogo de eliminacin
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    blog: Blog | null;
  }>({ isOpen: false, blog: null });

  // Función para confirmar eliminación
  const handleConfirmDelete = async () => {
    if (!deleteDialog.blog) return;

    try {
      await deleteBlog.mutateAsync(deleteDialog.blog.id);
      setDeleteDialog({ isOpen: false, blog: null });
    } catch (error) {
      // El error se maneja en el hook de mutación
      console.error("Error al eliminar el blog:", error);
    }
  };

  const closeViewModal = () =>
    setViewModal({ isOpen: false, blog: null, mode: "view" });
  const closeCreateModal = () => setCreateModal({ isOpen: false });

  // Función para cerrar el diálogo de eliminación
  const closeDeleteDialog = () =>
    setDeleteDialog({ isOpen: false, blog: null });

  if (error) return <div>Error al cargar blogs</div>;

  return (
    <div style={{ padding: 16, minHeight: "calc(100vh - 100px)" }}>
      {/* Título al estilo PageTitle */}
      <PageTitle>Gestión de Blogs</PageTitle>

      {/* Botón de crear nuevo blog al estilo Material UI */}
      <Button
        variant="contained"
        color="primary"
        onClick={handleCreate}
        style={{ marginBottom: 16 }}
      >
        Nuevo Blog
      </Button>

      {isLoading && <div>Cargando...</div>}

      <BlogTable
        blogs={blogs}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />

      {/* Modal de creación */}
      {createModal.isOpen && (
        <BlogModal
          blog={null}
          mode="create"
          isOpen={true}
          onClose={closeCreateModal}
          onSubmit={handleCreateSubmit} // recibe FormData internamente
          isLoading={createBlog.isPending}
        />
      )}

      {/* Modal de vista/edición */}
      {viewModal.isOpen &&
        viewModal.blog &&
        (viewModal.mode === "view" ? (
          <BlogDetailModal
            blog={viewModal.blog}
            isOpen={true}
            onClose={closeViewModal}
          />
        ) : (
          <BlogModal
            blog={viewModal.blog}
            mode="edit"
            isOpen={true}
            onClose={closeViewModal}
            onSubmit={handleUpdateSubmit} // recibe FormData internamente
            isLoading={updateBlog.isPending}
          />
        ))}

      {/*  Diálogo de confirmación de eliminación */}
      <DeleteConfirmationDialog
        open={deleteDialog.isOpen}
        onClose={closeDeleteDialog}
        onConfirm={handleConfirmDelete}
        blogTitle={deleteDialog.blog?.title || ""}
        isLoading={deleteBlog.isPending}
      />
    </div>
  );
};
