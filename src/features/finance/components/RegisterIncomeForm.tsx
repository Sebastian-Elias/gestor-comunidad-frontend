// src/features/finance/components/RegisterIncomeForm.tsx
import React from "react";
import { RegisterFinanceForm } from "./RegisterFinanceForm";
import { FinanceType } from "../types/finance";

interface Props {
  onClose: () => void;
}

/**
 * Componente de formulario para registrar un Ingreso.
 * Solo envía el tipo INCOME al formulario genérico.
 */
const RegisterIncomeForm: React.FC<Props> = ({ onClose }) => {
  return <RegisterFinanceForm type={FinanceType.INCOME} onClose={onClose} />;
};

export default RegisterIncomeForm;
