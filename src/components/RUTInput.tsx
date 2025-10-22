// src/components/RUTInput.tsx
import TextField from "@mui/material/TextField";
import { Controller, useFormContext } from "react-hook-form";
import type { Control, FieldValues, Path } from "react-hook-form";

const formatRut = (value: string) => {
  if (!value) return "";
  const cleanValue = value.replace(/[^\dkK]/gi, "").toUpperCase();
  if (cleanValue.length <= 1) return cleanValue;
  let result = cleanValue.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (cleanValue.length > 1) result += "-" + cleanValue.slice(-1);
  return result;
};

interface RUTInputProps<T extends FieldValues = FieldValues> {
  name: Path<T>;
  label?: string;
  required?: boolean;
  control?: Control<T>;
}

export const RUTInput = <T extends FieldValues = FieldValues>({
  name,
  label = "RUT",
  required = true,
  control,
}: RUTInputProps<T>) => {
  const methods = useFormContext<T>();
  const { control: contextControl } = methods || {};
  const finalControl = control || contextControl;

  if (!finalControl) {
    console.error(
      "RUTInput debe estar dentro de un FormProvider o recibir la prop control"
    );
    return null;
  }

  return (
    <Controller
      name={name}
      control={finalControl}
      render={({
        field: { onChange, value, ...field },
        fieldState: { error },
      }) => (
        <TextField
          {...field}
          value={value ? formatRut(String(value)) : ""}
          onChange={(e) => {
            const rawValue = e.target.value
              .replace(/[^\dkK]/gi, "")
              .toUpperCase();
            onChange(rawValue);
          }}
          label={label}
          variant="outlined"
          error={!!error}
          helperText={error?.message}
          fullWidth
          required={required}
          inputProps={{
            maxLength: 12,
          }}
        />
      )}
    />
  );
};
