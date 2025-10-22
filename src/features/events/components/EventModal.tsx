import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { Event, CreateEventData } from "../types/event.types";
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
import { DatePicker, TimePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

interface Props {
  event?: Event | null;
  mode: "view" | "edit" | "create";
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (formData: FormData, id?: number) => Promise<void>;
  isLoading?: boolean;
}

export const EventModal: React.FC<Props> = ({
  event,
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
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CreateEventData & { imageFile?: File }>({
    defaultValues: event || {
      title: "",
      slug: "",
      description: "",
      featured: false,
      location: "",
      date: "",
      imageUrl: "",
      organizerId: 1,
    },
  });

  const [preview, setPreview] = useState<string | null>(
    event?.imageUrl || null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs | null>(
    event?.date ? dayjs(event.date) : null
  );

  const imageUrl = watch("imageUrl");
  const formRef = useRef<HTMLFormElement | null>(null);

  // Reset del formulario cuando cambian event o mode
  useEffect(() => {
    if (event) {
      reset(event);
      setPreview(event.imageUrl || null);
      setSelectedDate(event.date ? dayjs(event.date) : null);
    } else {
      reset({
        title: "",
        slug: "",
        description: "",
        featured: false,
        location: "",
        date: "",
        imageUrl: "",
        organizerId: 1,
      });
      setPreview(null);
      setSelectedDate(null);
    }
  }, [event, reset, mode]);

  useEffect(() => {
    if (imageUrl && !preview) setPreview(imageUrl);
  }, [imageUrl, preview]);

  // 👇 scroll al primer campo con error automáticamente - CORREGIDO
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0];

      // Buscar el elemento por name, id, o data-field
      let element = document.querySelector(`[name="${firstErrorField}"]`);

      if (!element) {
        // Buscar por data-field como fallback
        element = document.querySelector(`[data-field="${firstErrorField}"]`);
      }

      if (!element) {
        // Buscar por el texto del label como último recurso
        const labels = document.querySelectorAll("label");
        const label = Array.from(labels).find((l) =>
          l.textContent?.toLowerCase().includes(firstErrorField.toLowerCase())
        );
        if (label) {
          // En MUI, el input está usualmente después del label
          element = label.nextElementSibling as HTMLElement;
        }
      }

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        // CORRECCIÓN: Type assertion para focus
        const focusableElement = element as HTMLElement;
        if (focusableElement && typeof focusableElement.focus === "function") {
          focusableElement.focus();
        }
      } else {
        // Fallback: scroll al top del formulario
        formRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  }, [errors]);

  const handleFormSubmit = async (
    data: CreateEventData & { imageFile?: File }
  ) => {
    if (!onSubmit) return;

    if (!selectedDate) {
      setError("date" as any, { message: "La fecha del evento es requerida" });
      return;
    }

    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("slug", data.slug);
    formData.append("description", data.description || "");
    formData.append("featured", String(data.featured || false));
    formData.append("location", data.location || "");
    formData.append("date", selectedDate.toISOString());
    if (data.imageFile) formData.append("image", data.imageFile);
    if (data.imageUrl) formData.append("imageUrl", data.imageUrl);

    setIsSubmitting(true);

    try {
      if (isEditMode && event?.id) {
        await onSubmit(formData, event.id);
      } else {
        await onSubmit(formData);
      }
      onClose();
    } catch (error) {
      console.error("❌ EventModal - Error en submit:", error);
      alert(
        "Ocurrió un error al guardar el evento. Verifica los campos e inténtalo nuevamente."
      );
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
    fieldName: keyof CreateEventData,
    multiline = false,
    minRows?: number,
    maxRows?: number,
    maxLength?: number,
    required = false
  ) => (
    <TextField
      label={label + (required ? " *" : "")}
      {...register(fieldName, {
        required: required ? `${label} es requerido` : false,
      })}
      fullWidth
      multiline={multiline}
      minRows={minRows}
      maxRows={maxRows}
      InputProps={{
        readOnly: isViewMode,
        // 👇 SOLUCIÓN: Usar inputProps para data-field
        inputProps: {
          "data-field": fieldName,
          maxLength: maxLength,
        },
      }}
      error={!!errors[fieldName]}
      helperText={errors[fieldName]?.message as string}
      sx={{ mb: 1 }}
    />
  );

  const ImageIcon = () => (
    <Box component="span" sx={{ mr: 1 }}>
      📷
    </Box>
  );

  const handleDateChange = (newValue: dayjs.Dayjs | null) => {
    const updated = newValue
      ? selectedDate
        ? newValue.hour(selectedDate.hour()).minute(selectedDate.minute())
        : newValue
      : null;
    setSelectedDate(updated);

    // Limpiar error de fecha cuando se selecciona una
    if (newValue) {
      clearErrors("date" as any);
    }
  };

  const handleTimeChange = (newValue: dayjs.Dayjs | null) => {
    const updated = newValue
      ? selectedDate
        ? selectedDate.hour(newValue.hour()).minute(newValue.minute())
        : dayjs().hour(newValue.hour()).minute(newValue.minute())
      : null;
    setSelectedDate(updated);

    // Limpiar error de fecha cuando se selecciona una hora
    if (newValue) {
      clearErrors("date" as any);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog open={isOpen} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h5">
              {isViewMode
                ? "Ver Evento"
                : isEditMode
                ? "Editar Evento"
                : "Nuevo Evento"}
            </Typography>
            <IconButton onClick={onClose}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>

        <Box
          component="form"
          ref={formRef}
          onSubmit={handleSubmit(handleFormSubmit)}
        >
          <DialogContent>
            {Object.keys(errors).length > 0 && (
              <Box
                sx={{
                  p: 2,
                  backgroundColor: "#fff3cd",
                  border: "1px solid #ffeeba",
                  borderRadius: 2,
                  color: "#856404",
                  mb: 2,
                }}
              >
                <Typography variant="body2">
                  ⚠️ Por favor completa todos los campos obligatorios antes de
                  guardar.
                </Typography>
              </Box>
            )}

            <Box display="flex" flexDirection="column" gap={2} mt={1}>
              {renderInputField(
                "Título del Evento",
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
              {renderInputField("Descripción", "description", true, 3, 8, 1000)}
              {renderInputField(
                "Ubicación",
                "location",
                false,
                undefined,
                undefined,
                200
              )}

              {!isViewMode ? (
                <Box display="flex" gap={2} flexWrap="wrap">
                  <DatePicker
                    label="Fecha del Evento *"
                    value={selectedDate}
                    onChange={handleDateChange}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: "outlined",
                        helperText: errors.date
                          ? (errors.date as any).message
                          : "Selecciona la fecha del evento",
                        error: !!errors.date,
                        // 👇 SOLUCIÓN: Usar inputProps para data-field
                        inputProps: {
                          "data-field": "date",
                        },
                      },
                    }}
                    sx={{ flex: 1 }}
                    minDate={dayjs()}
                    format="DD/MM/YYYY"
                  />

                  <TimePicker
                    label="Hora del Evento *"
                    value={selectedDate}
                    onChange={handleTimeChange}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: "outlined",
                        helperText: errors.date
                          ? (errors.date as any).message
                          : "Selecciona la hora del evento",
                        error: !!errors.date,
                        // 👇 SOLUCIÓN: Usar inputProps para data-field
                        inputProps: {
                          "data-field": "date",
                        },
                      },
                    }}
                    sx={{ flex: 1 }}
                  />
                </Box>
              ) : (
                <TextField
                  label="Fecha y Hora del Evento"
                  value={
                    selectedDate
                      ? selectedDate.format("DD/MM/YYYY HH:mm")
                      : "No especificada"
                  }
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    startAdornment: (
                      <Box sx={{ mr: 1, color: "text.secondary" }}>📅</Box>
                    ),
                  }}
                  sx={{ mb: 1 }}
                />
              )}

              {renderInputField(
                "URL de la imagen",
                "imageUrl",
                false,
                undefined,
                undefined,
                1000
              )}

              {!isViewMode && (
                <Box sx={{ mb: 1 }}>
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<ImageIcon />}
                    sx={{ borderRadius: 2 }}
                  >
                    {preview ? "Cambiar imagen" : "Subir imagen"}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleFileChange}
                    />
                  </Button>
                  <Typography
                    variant="caption"
                    display="block"
                    sx={{ mt: 1, color: "text.secondary" }}
                  >
                    {preview
                      ? "Imagen seleccionada - Haz clic para cambiar"
                      : "Formatos: JPG, PNG, WEBP (Max. 5MB)"}
                  </Typography>
                </Box>
              )}

              {preview && (
                <Box sx={{ mb: 1 }}>
                  <img
                    src={preview}
                    alt="Vista previa"
                    style={{
                      width: "100%",
                      maxHeight: 300,
                      objectFit: "cover",
                      borderRadius: 12,
                      border: "1px solid #e0e0e0",
                    }}
                  />
                  <Typography
                    variant="caption"
                    display="block"
                    sx={{ mt: 1, textAlign: "center", color: "text.secondary" }}
                  >
                    Vista previa de la imagen
                  </Typography>
                </Box>
              )}

              <FormControlLabel
                control={
                  <Checkbox
                    {...register("featured")}
                    disabled={isViewMode}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body1">
                    <strong>Evento Destacado</strong>
                    <Typography
                      variant="caption"
                      display="block"
                      color="text.secondary"
                    >
                      Aparecerá en la sección principal
                    </Typography>
                  </Typography>
                }
                sx={{
                  mb: 1,
                  "& .MuiCheckbox-root": { transform: "scale(1.2)" },
                }}
              />
            </Box>
          </DialogContent>

          <DialogActions sx={{ mt: 2, p: 3, gap: 1 }}>
            {isViewMode ? (
              <Button
                variant="contained"
                onClick={onClose}
                sx={{ borderRadius: 2, px: 3 }}
              >
                Cerrar
              </Button>
            ) : (
              <>
                <Button
                  onClick={onClose}
                  variant="outlined"
                  disabled={isSubmitting}
                  sx={{ borderRadius: 2, px: 3 }}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={
                    isSubmitting ? (
                      <CircularProgress size={16} sx={{ color: "#fff" }} />
                    ) : null
                  }
                  disabled={
                    isSubmitting ||
                    isLoading ||
                    !watch("title") ||
                    !watch("slug")
                  }
                  sx={{
                    borderRadius: 2,
                    px: 3,
                    color: "#fff",
                    background: "linear-gradient(45deg, #1976d2, #2196f3)",
                    "&:hover": {
                      background: "linear-gradient(45deg, #1565c0, #1976d2)",
                    },
                  }}
                >
                  {isSubmitting
                    ? "Guardando..."
                    : isEditMode
                    ? "Actualizar Evento"
                    : "Crear Evento"}
                </Button>
              </>
            )}
          </DialogActions>
        </Box>
      </Dialog>
    </LocalizationProvider>
  );
};
