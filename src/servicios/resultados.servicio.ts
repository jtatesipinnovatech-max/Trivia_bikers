import type { ResultadoPartida } from '../dominio/index.ts';

export interface RespuestaHistorial {
  resultados: ResultadoPartida[];
  clasificacion: ResultadoPartida[];
  totalPartidas: number;
}

export interface RespuestaGuardado extends RespuestaHistorial {
  guardado: ResultadoPartida;
}

export async function obtenerClasificacion(): Promise<RespuestaHistorial> {
  const resp = await fetch('/api/results');
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(
      data?.error ?? 'No se pudo cargar la clasificación desde el servidor.',
    );
  }
  return {
    resultados: Array.isArray(data.resultados) ? data.resultados : [],
    clasificacion: Array.isArray(data.clasificacion) ? data.clasificacion : [],
    totalPartidas: typeof data.totalPartidas === 'number' ? data.totalPartidas : 0,
  };
}

export async function registrarResultadoPartida(entrada: {
  alias: string;
  aciertos: number;
  puntaje: number;
}): Promise<RespuestaGuardado> {
  const resp = await fetch('/api/results', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entrada),
  });
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(
      data?.error ?? 'No se pudo guardar el resultado de la partida.',
    );
  }
  return {
    guardado: data.guardado,
    resultados: Array.isArray(data.resultados) ? data.resultados : [],
    clasificacion: Array.isArray(data.clasificacion) ? data.clasificacion : [],
    totalPartidas: typeof data.totalPartidas === 'number' ? data.totalPartidas : 0,
  };
}
