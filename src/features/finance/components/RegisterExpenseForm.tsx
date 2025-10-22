// src/features/finance/components/RegisterExpenseForm.tsx
import React from "react";
import { RegisterFinanceForm } from "./RegisterFinanceForm";
import { FinanceType } from "../types/finance";

interface Props {
  onClose: () => void;
}

/**
 * Componente de formulario para registrar un Egreso.
 * Solo envía el tipo EXPENSE al formulario genérico.
 */
const RegisterExpenseForm: React.FC<Props> = ({ onClose }) => {
  return <RegisterFinanceForm type={FinanceType.EXPENSE} onClose={onClose} />;
};

export default RegisterExpenseForm;
