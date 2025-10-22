// src/features/finance/components/RegisterFinanceForm.tsx
import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { TextField, Button, MenuItem, Stack } from "@mui/material";
import {
  Currency,
  PaymentMethod,
  type FinanceCategory,
  type FinanceEntryInput, // ✅ Importar el tipo correcto
} from "../types/finance";
import { FinanceType } from "../types/finance";
import { useFinanceEntries } from "../hooks/useFinanceEntries";
import { financeApi } from "../api/financeApi";
import { useAuth } from "../../../context/AuthContext";

interface Props {
  type: FinanceType;
  onClose: () => void;
}

type FinanceFormValues = Omit<FinanceEntryInput, "amount"> & {
  amount: string | number;
};

export const RegisterFinanceForm: React.FC<Props> = ({ type, onClose }) => {
  const { user } = useAuth();
  const { createEntry } = useFinanceEntries();
  const [categories, setCategories] = useState<FinanceCategory[]>([]);

  // Cargar categorías desde la API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await financeApi.getCategories();
        setCategories(data);
      } catch (err) {
        console.error("Error al cargar categorías:", err);
      }
    };
    fetchCategories();
  }, []);

  const { handleSubmit, control, reset, setValue } = useForm<FinanceFormValues>(
    {
      defaultValues: {
        type,
        amount: "",
        currency: Currency.CLP,
        date: new Date().toISOString().slice(0, 10),
        description: "",
        paymentMethod: PaymentMethod.CASH,
        referenceNumber: "",
        donorName: "",
        beneficiary: "",
        accountNumber: "",
        bankName: "",
        invoiceNumber: "",
        subItem: "",
        comments: "",
        categoryId: 0, // ✅ categoryId en lugar de category
      },
    }
  );

  // Actualizar categoryId por defecto cuando se carguen las categorías
  useEffect(() => {
    if (categories.length) {
      setValue("categoryId", categories[0].id);
    }
  }, [categories, setValue]);

  const onSubmit = (data: FinanceFormValues) => {
    // Validación de categoría
    if (!data.categoryId || data.categoryId === 0) {
      alert("Selecciona una categoría válida");
      return;
    }

    // Convertir amount a número y asegurar categoryId
    const formData: FinanceEntryInput = {
      type,
      amount: Number(data.amount),
      currency: data.currency, // CLP, USD, EUR → backend acepta igual
      date: data.date,
      description: data.description || "",
      paymentMethod: data.paymentMethod,
      categoryId: Number(data.categoryId),
      referenceNumber: data.referenceNumber || undefined,
      donorName: data.donorName || undefined,
      donorContact: data.donorContact || undefined,
      beneficiary: data.beneficiary || undefined,
      accountNumber: data.accountNumber || undefined,
      bankName: data.bankName || undefined,
      invoiceNumber: data.invoiceNumber || undefined,
      subItem: data.subItem || undefined,
      comments: data.comments || undefined,
    };

    if (!user?.id) {
      alert("No se pudo identificar el usuario autenticado");
      return;
    }

    createEntry.mutate(
      {
        userId: user.id,
        data: formData,
      },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
        onError: (err) => {
          console.error("Error al guardar:", err);
          alert("No se pudo guardar el registro. Revisa la consola.");
        },
      }
    );
  };

  // Mapa de métodos de pago en español
  const paymentMethodLabels: Record<PaymentMethod, string> = {
    CASH: "Efectivo",
    TRANSFER: "Transferencia",
    CHECK: "Cheque",
    CARD: "Tarjeta",
    OTHER: "Otro",
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        {/* Fecha */}
        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Fecha"
              type="date"
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          )}
        />

        {/* Monto */}
        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Monto"
              type="number"
              size="small"
              onChange={(e) => {
                const value = e.target.value;
                field.onChange(value === "" ? "" : Number(value));
              }}
            />
          )}
        />

        {/* Moneda */}
        <Controller
          name="currency"
          control={control}
          render={({ field }) => (
            <TextField {...field} label="Moneda" select size="small">
              {Object.values(Currency).map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        {/* Método de pago */}
        <Controller
          name="paymentMethod"
          control={control}
          render={({ field }) => (
            <TextField {...field} label="Método de pago" select size="small">
              {Object.values(PaymentMethod).map((m) => (
                <MenuItem key={m} value={m}>
                  {paymentMethodLabels[m]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        {/* Categoría */}
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Categoría"
              select
              required
              size="small"
            >
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        {/* Descripción */}
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Descripción"
              multiline
              rows={2}
              size="small"
            />
          )}
        />

        {/* Botones */}
        <Stack
          direction="row"
          spacing={1.5}
          justifyContent="flex-end"
          sx={{ mt: 2 }}
        >
          <Button
            onClick={onClose}
            sx={{
              backgroundColor: "#f5f5f5",
              color: "black",
              textTransform: "none",
              fontSize: "0.875rem",
              borderRadius: 1.5,
              height: 36,
              minWidth: 100,
              "&:hover": { backgroundColor: "#f44336", color: "white" },
              boxShadow: "none",
            }}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            sx={{
              backgroundColor: "#f5f5f5",
              color: "black",
              textTransform: "none",
              fontSize: "0.875rem",
              borderRadius: 1.5,
              height: 36,
              minWidth: 100,
              "&:hover": { backgroundColor: "#4caf50", color: "white" },
              boxShadow: "none",
            }}
          >
            Guardar
          </Button>
        </Stack>
      </Stack>
    </form>
  );
};
