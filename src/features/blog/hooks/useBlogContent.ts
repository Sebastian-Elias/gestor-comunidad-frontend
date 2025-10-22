// features/blog/hooks/useBlogContent.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { blogApi } from "../api/blogApi";
import type { CreateBlogData, UpdateBlogData, Blog } from "../types/blog.types";

// Obtener todos los blogs
export const useBlogs = () => {
  return useQuery({
    queryKey: ["blogs"],
    queryFn: () => blogApi.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};

// Obtener un blog por id
export const useBlog = (id: number) => {
  return useQuery({
    queryKey: ["blog", id],
    queryFn: () => blogApi.getById(id),
    enabled: !!id,
  });
};

// Crear blog (recibe FormData)
export const useCreateBlog = (token?: string) => {
  const queryClient = useQueryClient();
  return useMutation<Blog, Error, { formData: FormData; token?: string }>({
    mutationFn: ({ formData, token }) => blogApi.createFormData(formData, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
  });
};



// Actualizar blog (ahora acepta FormData)
export const useUpdateBlog = (token?: string) => {
  const queryClient = useQueryClient();
  return useMutation<
    Blog,
    Error,
    { id: number; data: FormData; token?: string }
  >({
    mutationFn: ({ id, data, token }) => {
  console.log("🔄 Llamando API updateFormData", { id, data, token });
  return blogApi.updateFormData(id, data, token);
},

    onSuccess: (updatedBlog) => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
      queryClient.setQueryData(["blog", updatedBlog.id], updatedBlog);
    },
  });
};


// Eliminar blog
export const useDeleteBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: blogApi.remove,
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
      queryClient.removeQueries({ queryKey: ["blog", deletedId] });
    },
    onError: (error) => {
      console.error("Error deleting blog:", error);
    },
  });
};
