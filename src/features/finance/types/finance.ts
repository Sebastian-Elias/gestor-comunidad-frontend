// src/features/finance/types/finance.ts

import type { User } from '../../users/types';

export const FinanceType = {
  INCOME: 'INCOME',
  EXPENSE: 'EXPENSE',
} as const;
export type FinanceType = (typeof FinanceType)[keyof typeof FinanceType];

export const PaymentMethod = { 
  CASH: 'CASH',
  TRANSFER: 'TRANSFER',
  CHECK: 'CHECK',
  CARD: 'CARD',
  OTHER: 'OTHER', 
} as const; export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];


export const Currency = {
  CLP: 'CLP',
  USD: 'USD',
  EUR: 'EUR',
} as const;
export type Currency = (typeof Currency)[keyof typeof Currency];

export interface FinanceCategory {
  id: number;
  name: string;
}

export interface FinanceEntry {
  id: string;
  type: FinanceType;
  amount: number;
  currency: Currency;
  date: string;
  description: string;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  donorName?: string;
  donorContact?: string;
  beneficiary?: string;
  accountNumber?: string;
  bankName?: string;
  invoiceNumber?: string;
  subItem?: string;
  comments?: string;
  categoryId: number;
  category?: FinanceCategory;
  createdBy?: User;
  updatedBy?: User;
}

// Tipo para crear/actualizar entradas (lo que la API espera)
export type FinanceEntryInput = Omit<FinanceEntry, 'id' | 'category' | 'createdBy' | 'updatedBy'> & {
  categoryId?: number;
};

// Tipo para la respuesta de la API (lo que la API devuelve)
export type FinanceEntryResponse = FinanceEntry & {
  category?: FinanceCategory;
};
