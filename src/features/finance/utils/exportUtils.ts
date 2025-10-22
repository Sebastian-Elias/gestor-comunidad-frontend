import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { FinanceEntry } from '../types/finance';
import { financeTypeLabels } from './constants';

// Interfaz para extender jsPDF
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

// Exportar a Excel
export const exportToExcel = (data: FinanceEntry[], filename: string = 'finanzas') => {
  const dataFormatted = data.map(item => ({
    'Fecha': new Date(item.date).toLocaleDateString('es-ES'),
    'Descripción': item.description || '-',
    'Monto': item.amount,
    'Moneda': item.currency,
    'Tipo': financeTypeLabels[item.type],
    'Categoría': item.category?.name || '-',
    'Método de Pago': item.paymentMethod,
    'Referencia': item.referenceNumber || '-'
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataFormatted);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Transacciones");
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

// Exportar a PDF
export const exportToPDF = (data: FinanceEntry[], filename: string = 'finanzas') => {
  try {
    const doc = new jsPDF();
    
    // Título
    doc.setFontSize(16);
    doc.text('Reporte de Finanzas', 14, 15);
    
    let yPosition = 25;
    
    // Encabezados
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Fecha', 14, yPosition);
    doc.text('Descripción', 50, yPosition);
    doc.text('Monto', 140, yPosition);
    doc.text('Tipo', 170, yPosition);
    
    yPosition += 10;
    doc.setFont('helvetica', 'normal');
    
    // Datos
    doc.setFontSize(10);
    data.forEach((item, index) => {
      // Agregar nueva página si se llega al final
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      
      // Fecha
      doc.text(new Date(item.date).toLocaleDateString('es-ES'), 14, yPosition);
      
      // Descripción
      const description = item.description || '-';
      doc.text(description, 50, yPosition);
      
      // Monto
      doc.text(item.amount.toString(), 140, yPosition);
      
      // Tipo
      doc.text(item.type === 'INCOME' ? 'INGRESO' : 'EGRESO', 170, yPosition);
      
      yPosition += 7;
    });

    doc.save(`${filename}.pdf`);
    return true;
  } catch (error) {
    console.error('Error al exportar PDF:', error);
    return false;
  }
};

// Función principal de exportación
export const handleFinanceExport = (data: FinanceEntry[], format: 'EXCEL' | 'PDF') => {
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `finanzas_${timestamp}`;

  try {
    if (format === 'EXCEL') {
      exportToExcel(data, filename);
    } else {
      exportToPDF(data, filename);
    }
    return true;
  } catch (error) {
    console.error('Error en exportación:', error);
    return false;
  }
};