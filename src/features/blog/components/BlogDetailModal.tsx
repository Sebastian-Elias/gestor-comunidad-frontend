// src/features/blog/components/BlogDetailModal.tsx
import React, { useState } from "react";
import { BlogModal } from "./BlogModal";
import { useUpdateBlog, useCreateBlog } from "../hooks/useBlogContent";
import { useAuth } from "../../../context/AuthContext";
import type { Blog } from "../types/blog.types";

interface Props {
  blog: Blog;
  isOpen: boolean;
  onClose: () => void;
  onEditRequest?: () => void;
}

export const BlogDetailModal: React.FC<Props> = ({
  blog,
  isOpen,
  onClose,
  onEditRequest,
}) => {
  const [mode, setMode] = useState<"view" | "edit">("view");
  const { token } = useAuth();

  const updateBlog = useUpdateBlog(token || undefined);
  const createBlog = useCreateBlog(token || undefined);

  const handleClose = () => {
    setMode("view");
    onClose();
  };

  const handleEdit = () => {
    if (onEditRequest) {
      onEditRequest();
    } else {
      setMode("edit");
    }
  };

  return (
    <BlogModal
      blog={blog}
      mode={mode}
      isOpen={isOpen}
      onClose={handleClose}
      onSubmit={async (formData, id) => {
        try {
          if (mode === "edit" && id) {
            await updateBlog.mutateAsync({
              id,
              data: formData,
              token: token || undefined,
            });
          } else {
            await createBlog.mutateAsync({
              formData,
              token: token || undefined,
            });
          }
          setMode("view");
          onClose();
        } catch (error) {
          throw error;
        }
      }}
      isLoading={updateBlog.isPending || createBlog.isPending}
    />
  );
};

export default BlogDetailModal;
