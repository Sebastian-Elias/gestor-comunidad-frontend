// utils/dateUtils.ts
/**
 * Convierte una fecha ISO UTC a formato YYYY-MM-DD en zona horaria local
 * para mostrarla en inputs type="date"
 */
export function formatUTCToLocalDateString(isoDate?: string | null): string {
  if (!isoDate) return "";
  
  try {
    const date = new Date(isoDate);
    if (isNaN(date.getTime())) return "";
    
    // Ajustamos la fecha considerando el offset de la zona horaria local
    const offset = date.getTimezoneOffset() * 60000;
    const localDate = new Date(date.getTime() + offset);
    
    const year = localDate.getFullYear();
    const month = String(localDate.getMonth() + 1).padStart(2, "0");
    const day = String(localDate.getDate()).padStart(2, "0");
    
    return `${year}-${month}-${day}`;
  } catch {
    return "";
  }
}

/**
 * Convierte una fecha local (YYYY-MM-DD) a ISO string en UTC
 * para enviar al backend
 */
export function formatLocalDateToUTC(dateString?: string): string | undefined {
  if (!dateString) return undefined;
  
  try {
    // Creamos la fecha en la zona horaria local
    const localDate = new Date(dateString);
    if (isNaN(localDate.getTime())) return undefined;
    
    // Convertimos a UTC
    const utcDate = new Date(
      Date.UTC(
        localDate.getFullYear(),
        localDate.getMonth(),
        localDate.getDate(),
        0, 0, 0, 0
      )
    );
    
    return utcDate.toISOString();
  } catch {
    return undefined;
  }
}

/**
 * Función versátil para convertir cualquier formato de fecha a ISO UTC
 */
export function formatToISO(dateStr?: string): string | undefined {
  if (!dateStr) return undefined;
  
  // Si ya viene en formato ISO (desde el backend)
  if (dateStr.includes('T') && dateStr.endsWith('Z')) {
    return dateStr;
  }
  
  // Para formatos YYYY-MM-DD (desde input date)
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return formatLocalDateToUTC(dateStr);
  }
  
  // Para formatos DD/MM/YYYY (si los manejas)
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('/');
    return formatLocalDateToUTC(`${year}-${month}-${day}`);
  }
  
  return undefined;
}