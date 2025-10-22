// features/blog/components/BlogModal.tsx
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import type { Blog, CreateBlogData } from "../types/blog.types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  CircularProgress,
  IconButton,
} from "@mui/material";
import { Close } from "@mui/icons-material";

interface Props {
  blog?: Blog | null;
  mode: "view" | "edit" | "create";
  isOpen: boolean;
  onClose: () => void;
  /**
   * onSubmit recibe FormData y opcionalmente el id del blog si es edición
   */
  onSubmit?: (formData: FormData, id?: number) => Promise<void>;
  isLoading?: boolean;
}

export const BlogModal: React.FC<Props> = ({
  blog,
  mode,
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}) => {
  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateBlogData & { imageFile?: File }>({
    defaultValues: blog || {
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      featured: false,
      imageUrl: "",
      authorId: 1,
    },
  });

  const [preview, setPreview] = useState<string | null>(blog?.imageUrl || null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageUrl = watch("imageUrl");

  useEffect(() => {
    reset(blog || {});
    setPreview(blog?.imageUrl || null);
  }, [blog, reset]);

  useEffect(() => {
    if (imageUrl && !preview) setPreview(imageUrl);
  }, [imageUrl, preview]);

  const handleFormSubmit = async (
    data: CreateBlogData & { imageFile?: File }
  ) => {
    if (!onSubmit) return;

    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("slug", data.slug);
    formData.append("content", data.content || "");
    formData.append("excerpt", data.excerpt || "");
    formData.append("featured", String(data.featured || false));
    formData.append("authorId", String(data.authorId));
    if (data.imageFile) formData.append("image", data.imageFile);
    if (data.imageUrl) formData.append("imageUrl", data.imageUrl);

    setIsSubmitting(true);
    try {
      if (isEditMode && blog?.id) {
        await onSubmit(formData, blog.id);
      } else {
        await onSubmit(formData);
      }
      onClose();
    } catch (error) {
      // opcional: manejar errores de forma discreta, p.ej. con un toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setValue("imageFile", file);
    setPreview(URL.createObjectURL(file));
    setValue("imageUrl", "");
  };

  const renderInputField = (
    label: string,
    fieldName: keyof CreateBlogData,
    multiline = false,
    minRows?: number,
    maxRows?: number,
    maxLength?: number,
    required = false
  ) => (
    <TextField
      label={label + (required ? " *" : "")}
      {...register(fieldName, { required })}
      fullWidth
      multiline={multiline}
      minRows={minRows}
      maxRows={maxRows}
      InputProps={{ readOnly: isViewMode }}
      inputProps={{ maxLength }}
      error={!!errors[fieldName]}
      helperText={errors[fieldName] ? `${label} es requerido` : ""}
    />
  );

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">
            {isViewMode
              ? "Ver Post"
              : isEditMode
              ? "Editar Post"
              : "Nuevo Post"}
          </Typography>
          <IconButton onClick={onClose}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            {renderInputField(
              "Título",
              "title",
              false,
              undefined,
              undefined,
              100,
              true
            )}
            {renderInputField(
              "Slug",
              "slug",
              false,
              undefined,
              undefined,
              100,
              true
            )}
            {renderInputField("Extracto", "excerpt", true, 2, 6, 300)}
            {renderInputField("Contenido", "content", true, 4, 15, 5000)}
            {renderInputField(
              "URL de la imagen",
              "imageUrl",
              false,
              undefined,
              undefined,
              1000
            )}

            {!isViewMode && (
              <Box>
                <Button variant="outlined" component="label">
                  {preview ? "Cambiar imagen" : "Subir imagen"}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileChange}
                  />
                </Button>
              </Box>
            )}

            {preview && (
              <img
                src={preview}
                alt="Preview"
                style={{
                  width: "100%",
                  maxHeight: 400,
                  objectFit: "contain",
                  borderRadius: 8,
                  marginTop: 8,
                }}
              />
            )}

            <FormControlLabel
              control={
                <Checkbox {...register("featured")} disabled={isViewMode} />
              }
              label="Destacado"
            />
            <input type="hidden" {...register("authorId")} />
          </Box>
        </DialogContent>

        <DialogActions sx={{ mt: 2 }}>
          {isViewMode ? (
            <Button variant="contained" onClick={onClose}>
              Cerrar
            </Button>
          ) : (
            <>
              <Button
                onClick={onClose}
                variant="outlined"
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={isSubmitting ? <CircularProgress size={16} /> : null}
                disabled={
                  isSubmitting || isLoading || !watch("title") || !watch("slug")
                }
              >
                {isSubmitting
                  ? "Guardando..."
                  : isEditMode
                  ? "Actualizar"
                  : "Publicar"}
              </Button>
            </>
          )}
        </DialogActions>
      </Box>
    </Dialog>
  );
};
