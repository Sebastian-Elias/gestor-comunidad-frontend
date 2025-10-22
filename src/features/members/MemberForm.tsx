// src/features/members/MemberForm.tsx

import React from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import {
  formatUTCToLocalDateString,
  formatLocalDateToUTC,
  formatToISO,
} from "../../utils/dateUtils";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  FormHelperText,
  Radio,
} from "@mui/material";
import Avatar from "@mui/material/Avatar";
import IconButton from "@mui/material/IconButton";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import Stack from "@mui/material/Stack";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Member } from "./types";
import { RUTInput } from "../../components/RUTInput";
import AvatarUploader from "../../components/AvatarUploader";

const rutSchema = z
  .string()
  .min(1, "El RUT es requerido")
  .refine((value) => {
    // Limpia el RUT
    const rutClean = value.replace(/[.,-]/g, "").toUpperCase();
    // Validación básica de formato
    return /^\d{7,8}[0-9K]$/.test(rutClean);
  }, "Formato de RUT inválido (ej: 12.345.678-5)")
  .refine((value) => {
    // Aquí podrías llamar a tu función validateRut si quieres validación completa
    // Pero para el frontend con validación básica de formato es suficiente
    return true;
  });

//Función para normalizar fechas para input type="date"
const normalizeDateForInput = (value?: string | null) => {
  return formatUTCToLocalDateString(value);
};

const memberSchema = z.object({
  firstName: z.string().min(1, "El nombre es requerido"),
  lastName: z.string().min(1, "El apellido es requerido"),
  rut: rutSchema,
  phone: z.string().optional(),
  address: z.string().optional(),
  email: z.string().email("Email inválido").or(z.literal("")).optional(),
  passport: z.string().optional(),
  isMale: z.boolean().optional(),
  birthDate: z.string().optional(),
  incorporationDate: z.string().optional(),
  baptismDate: z.string().optional(),
  photoFile: z.any().optional(), // Para el archivo de imagen
  photoUrl: z.string().optional(), // Para la URL de la imagen
});

export type MemberFormData = z.infer<typeof memberSchema> & {
  photoUrl?: string;
  photoFile?: File | null;
};

type Props = {
  initialValues?: MemberFormData;
  onSubmit: (data: MemberFormData | FormData) => Promise<void>;
  onCancel: () => void;
  member?: Member;
};

const MemberForm: React.FC<Props> = ({ initialValues, onSubmit, onCancel }) => {
  // FIX: Prepara valores iniciales con fechas normalizadas para input date
  const defaultValuesWithDatesNormalized: MemberFormData = {
    firstName: initialValues?.firstName ?? "",
    lastName: initialValues?.lastName ?? "",
    rut: initialValues?.rut ?? "",
    phone: initialValues?.phone ?? "",
    address: initialValues?.address ?? "",
    email: initialValues?.email ?? "",
    passport: initialValues?.passport ?? "",
    isMale: initialValues?.isMale,
    photoUrl: initialValues?.photoUrl ?? "",
    photoFile: initialValues?.photoFile ?? null,
    birthDate: normalizeDateForInput(initialValues?.birthDate),
    incorporationDate: normalizeDateForInput(initialValues?.incorporationDate),
    baptismDate: normalizeDateForInput(initialValues?.baptismDate),
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
    setValue,
  } = useForm<MemberFormData>({
    defaultValues: defaultValuesWithDatesNormalized || {
      firstName: "",
      lastName: "",
      rut: "",
      passport: "",
      isMale: undefined,
      phone: "",
      address: "",
      email: "",
      birthDate: "",
      incorporationDate: "",
      baptismDate: "",
      photoUrl: "",
    },
    resolver: zodResolver(memberSchema),
  });

  const handleFormSubmit = async (formData: MemberFormData) => {
    try {
      // Validar tamaño de imagen
      if (formData.photoFile && formData.photoFile.size > 5 * 1024 * 1024) {
        setError("photoFile", {
          type: "manual",
          message: "La imagen no debe exceder los 5MB",
        });
        return;
      }

      let submissionData: FormData | MemberFormData;

      // Si incluye imagen, usa FormData
      if (formData.photoFile) {
        const multipartFormData = new FormData();
        const fields: Array<keyof MemberFormData> = [
          "firstName",
          "lastName",
          "rut",
          "phone",
          "address",
          "email",
          "passport",
          "isMale",
          "birthDate",
          "incorporationDate",
          "baptismDate",
          "photoUrl",
        ];

        fields.forEach((field) => {
          const value = formData[field];

          if (value !== undefined && value !== null && value !== "") {
            if (typeof value === "boolean") {
              multipartFormData.append(field, value ? "true" : "false");
            } else if (
              (field === "birthDate" ||
                field === "incorporationDate" ||
                field === "baptismDate") &&
              value
            ) {
              // USAMOS formatToISO importado
              const isoDate = formatToISO(value);
              if (isoDate) {
                multipartFormData.append(field, isoDate);
              }
            } else {
              multipartFormData.append(field, String(value));
            }
          }
        });

        multipartFormData.append("photo", formData.photoFile);
        multipartFormData.set(
          "rut",
          formData.rut.replace(/[.,-]/g, "").toUpperCase()
        );

        submissionData = multipartFormData;
      } else {
        // FIX: Normalizar fechas en el objeto plano también
        const cleanedData: any = {
          ...formData,
          rut: formData.rut.replace(/[.,-]/g, "").toUpperCase(),
          birthDate: formData.birthDate
            ? new Date(formData.birthDate).toISOString()
            : undefined,
          incorporationDate: formData.incorporationDate
            ? new Date(formData.incorporationDate).toISOString()
            : undefined,
          baptismDate: formData.baptismDate
            ? new Date(formData.baptismDate).toISOString()
            : undefined,
        };

        Object.keys(cleanedData).forEach((key) => {
          if (
            cleanedData[key] === null ||
            cleanedData[key] === "" ||
            typeof cleanedData[key] === "undefined"
          ) {
            delete cleanedData[key];
          }
        });

        submissionData = cleanedData;
      }

      try {
        await onSubmit(submissionData as MemberFormData & FormData);
      } catch (error) {
        console.error("❌ Error capturado en onSubmit:", error);
        throw error;
      }
    } catch (error: any) {
      console.error("❌ Error en handleFormSubmit:", error);

      const response = error?.response;

      // Imagen demasiado grande
      if (response?.status === 413) {
        setError("photoFile", {
          type: "manual",
          message: "La imagen es demasiado grande. Máximo 5MB permitidos.",
        });
        return;
      }

      // Errores de validación del backend (class-validator)
      if (response?.data?.message && Array.isArray(response.data.message)) {
        response.data.message.forEach((validationMsg: string) => {
          const match = validationMsg.match(/(\w+)\s+(.*)/); // ej: "email must be a valid email"
          if (match) {
            const field = match[1] as keyof MemberFormData;
            const message = match[2];
            if (field in formData) {
              setError(field, {
                type: "server",
                message,
              });
            }
          }
        });
      }

      // Error de conflicto (RUT duplicado, etc.)
      else if (response?.status === 409 && response.data?.message) {
        setError("rut", {
          type: "server",
          message: response.data.message,
        });
      }

      // Error general con mensaje claro del backend
      else if (response?.data?.message) {
        setError("root", {
          type: "server",
          message: response.data.message,
        });
      }

      // Fallback: error desconocido
      else {
        setError("root", {
          type: "manual",
          message: "Ocurrió un error al guardar. Por favor intenta nuevamente.",
        });
      }
    }
  };

  /* Estado Local para mostrar avatar */
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(
    initialValues?.photoUrl ?? null
  );

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      id="member-form"
    >
      {/* Avatar */}
      <AvatarUploader
        initialUrl={initialValues?.photoUrl || null}
        onChange={(file, imageUrl) => {
          // Actualiza ambos campos en el formulario
          setValue("photoUrl", imageUrl);
          setValue("photoFile", file);
          setPreviewUrl(imageUrl);
        }}
        size={100}
      />

      {/* Nombre + Apellido */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} component="div">
          <Controller
            name="firstName"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Nombre"
                variant="outlined"
                error={!!errors.firstName}
                helperText={errors.firstName?.message}
                fullWidth
                required
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="lastName"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Apellido"
                variant="outlined"
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
                fullWidth
                required
              />
            )}
          />
        </Grid>
      </Grid>

      {/* RUT + Teléfono */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <RUTInput name="rut" control={control} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Teléfono"
                variant="outlined"
                fullWidth
              />
            )}
          />
        </Grid>
      </Grid>

      {/* Pasaporte + Género en una sola fila */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Controller
            name="passport"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Pasaporte (si no tiene RUT)"
                fullWidth
                error={!!errors.passport}
                helperText={errors.passport?.message}
              />
            )}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Controller
            name="isMale"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.isMale}>
                <FormLabel component="legend">Género</FormLabel>
                <RadioGroup
                  row
                  {...field}
                  value={field.value === undefined ? "" : String(field.value)}
                  onChange={(e) => field.onChange(e.target.value === "true")}
                >
                  <FormControlLabel
                    value="true"
                    control={<Radio />}
                    label="Masculino"
                  />
                  <FormControlLabel
                    value="false"
                    control={<Radio />}
                    label="Femenino"
                  />
                </RadioGroup>
                {errors.isMale && (
                  <FormHelperText error>{errors.isMale.message}</FormHelperText>
                )}
              </FormControl>
            )}
          />
        </Grid>
      </Grid>

      {/* Dirección + Email en la misma fila */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Controller
            name="address"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Dirección"
                variant="outlined"
                fullWidth
              />
            )}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Correo electrónico"
                variant="outlined"
                error={!!errors.email}
                helperText={errors.email?.message}
                fullWidth
              />
            )}
          />
        </Grid>
      </Grid>

      {/* Fechas: Nacimiento + Incorporación + Bautismo */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <Controller
            name="birthDate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Fecha de nacimiento"
                type="date"
                variant="outlined"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value)}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Controller
            name="incorporationDate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Fecha de incorporación"
                type="date"
                variant="outlined"
                error={!!errors.incorporationDate}
                helperText={errors.incorporationDate?.message}
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value)}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Controller
            name="baptismDate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Fecha de bautismo"
                type="date"
                variant="outlined"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value)}
              />
            )}
          />
        </Grid>
      </Grid>

      {/* componente para mostrar errores generales del formulario */}
      {errors.root && (
        <Box
          sx={{
            color: "error.main",
            backgroundColor: "error.light",
            p: 2,
            borderRadius: 1,
            textAlign: "center",
          }}
        >
          {errors.root.message}
        </Box>
      )}
    </Box>
  );
};

export default MemberForm;
