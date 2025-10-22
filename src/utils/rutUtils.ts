// src/utils/rutUtils.ts

/**
 * Formatea un RUT chileno con puntos y guión
 * @param rut - RUT a formatear (puede venir con o sin formato)
 * @returns string - RUT formateado (ej: "12.345.678-5")
 */
export const formatRut = (rut: string | undefined | null): string => {
  if (!rut) return "";
  
  // Limpiar RUT: eliminar todo excepto números y K
  const cleanRut = rut.toString().replace(/[^\dkK]/gi, '').toUpperCase();
  
  if (cleanRut.length <= 1) return cleanRut;
  
  // Formatear con puntos y guión
  let result = cleanRut.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (cleanRut.length > 1) {
    result += '-' + cleanRut.slice(-1);
  }
  
  return result;
};

/**
 * Valida un RUT chileno según el algoritmo oficial
 * @param rut - RUT a validar (puede venir con o sin formato)
 * @returns boolean - true si el RUT es válido, false si no lo es
 * 
 * Explicación del algoritmo:
 * 1. Limpieza del RUT (elimina puntos, guiones y normaliza a mayúsculas)
 * 2. Verificación de formato básico (7-8 dígitos + dígito verificador)
 * 3. Cálculo del dígito verificador esperado
 * 4. Comparación con el dígito verificador recibido
 */
export const validateRut = (rut: string): boolean => {
  // Validación 1: RUT no vacío
  if (!rut || rut.trim() === '') return false;

  // Limpieza del RUT
  const rutClean = rut.replace(/[.,-]/g, '').toUpperCase();

  // Validación 2: Formato básico (7-8 dígitos + DV)
  if (!/^\d{7,8}[0-9K]$/.test(rutClean)) return false;

  // Separar cuerpo y dígito verificador
  const cuerpo = rutClean.slice(0, -1);
  const dv = rutClean.slice(-1);

  // Cálculo del dígito verificador esperado
  let suma = 0;
  let multiplicador = 2; // Secuencia: 2, 3, 4, 5, 6, 7, 2, 3,...

  // Recorrer el cuerpo de derecha a izquierda
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo.charAt(i)) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  // Calcular dígito verificador esperado
  const dvEsperado = 11 - (suma % 11);
  const dvCalculado = dvEsperado === 11 ? '0' : 
                     dvEsperado === 10 ? 'K' : 
                     dvEsperado.toString();

  // Comparar con el dígito verificador recibido
  return dvCalculado === dv;
};

/**
 * Versión mejorada de validación que devuelve mensajes de error detallados
 * @param rut - RUT a validar
 * @returns { isValid: boolean, error?: string }
 */
export const validateRutWithDetails = (rut: string): { isValid: boolean, error?: string } => {
  if (!rut || rut.trim() === '') {
    return { isValid: false, error: 'El RUT no puede estar vacío' };
  }

  const rutClean = rut.replace(/[.,-]/g, '').toUpperCase();

  // Validación de formato
  if (!/^\d{7,8}[0-9K]$/.test(rutClean)) {
    const digitos = rutClean.slice(0, -1).length;
    let error = 'Formato de RUT inválido.';
    
    if (digitos < 7 || digitos > 8) {
      error += ` Debe tener 7 u 8 dígitos (tiene ${digitos}).`;
    } else if (!/[0-9K]$/.test(rutClean)) {
      error += ' El dígito verificador debe ser un número o K.';
    }
    
    return { isValid: false, error };
  }

  // Resto de la validación (cálculo DV)
  const cuerpo = rutClean.slice(0, -1);
  const dv = rutClean.slice(-1);

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo.charAt(i)) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const dvEsperado = 11 - (suma % 11);
  const dvCalculado = dvEsperado === 11 ? '0' : 
                     dvEsperado === 10 ? 'K' : 
                     dvEsperado.toString();

  if (dvCalculado !== dv) {
    return {
      isValid: false,
      error: `Dígito verificador incorrecto. Debería ser ${dvCalculado}`
    };
  }

  return { isValid: true };
};

/**
 * Limpia un RUT quitando formato y normalizando
 * @param rut - RUT a limpiar
 * @returns string - RUT sin formato (ej: "123456785")
 */
export const cleanRut = (rut: string): string => {
  return rut.replace(/[.,-]/g, '').toUpperCase();
};