export interface ResultadoPartida {
  consecutivo: number;
  alias: string;
  aciertos: number;
  puntaje: number;
}

export interface ResultadoValidacionAlias {
  valido: boolean;
  aliasLimpio: string;
  error?: string;
}

export const LONGITUD_MIN_ALIAS = 2;
export const LONGITUD_MAX_ALIAS = 20;

export function validarAlias(aliasCrudo: string): ResultadoValidacionAlias {
  if (typeof aliasCrudo !== 'string') {
    return {
      valido: false,
      aliasLimpio: '',
      error: 'Ingresa un alias válido de entre 2 y 20 caracteres.',
    };
  }

  const aliasLimpio = aliasCrudo.trim();

  if (aliasLimpio.length === 0) {
    return {
      valido: false,
      aliasLimpio,
      error: 'El alias no puede estar vacío ni contener solo espacios.',
    };
  }

  if (aliasLimpio.length < LONGITUD_MIN_ALIAS) {
    return {
      valido: false,
      aliasLimpio,
      error: `El alias debe tener al menos ${LONGITUD_MIN_ALIAS} caracteres (sin espacios al inicio o al final).`,
    };
  }

  if (aliasLimpio.length > LONGITUD_MAX_ALIAS) {
    return {
      valido: false,
      aliasLimpio,
      error: `El alias no puede superar los ${LONGITUD_MAX_ALIAS} caracteres.`,
    };
  }

  return {
    valido: true,
    aliasLimpio,
  };
}

export function ordenarClasificacion(
  resultados: readonly ResultadoPartida[],
  limite = 5,
): ResultadoPartida[] {
  return [...resultados]
    .sort((a, b) => {
      if (b.puntaje !== a.puntaje) {
        return b.puntaje - a.puntaje;
      }
      return a.consecutivo - b.consecutivo;
    })
    .slice(0, limite);
}

export function siguienteConsecutivo(resultados: readonly ResultadoPartida[]): number {
  if (resultados.length === 0) {
    return 1;
  }
  let maximo = 0;
  for (const item of resultados) {
    if (Number.isInteger(item.consecutivo) && item.consecutivo > maximo) {
      maximo = item.consecutivo;
    }
  }
  return maximo + 1;
}
