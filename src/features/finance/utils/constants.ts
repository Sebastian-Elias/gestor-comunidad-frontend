import { FinanceType, PaymentMethod } from '../types/finance';

export const financeTypeLabels: Record<FinanceType, string> = {
  [FinanceType.INCOME]: "INGRESO",
  [FinanceType.EXPENSE]: "EGRESO",
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CASH: "Efectivo",
  TRANSFER: "Transferencia",
  CHECK: "Cheque",
  CARD: "Tarjeta",
  OTHER: "Otro",
};