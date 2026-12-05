import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  ordenarClasificacion,
  validarAlias,
  type ResultadoPartida,
} from '../src/dominio/index.ts';
import {
  ErrorPersistencia,
  ErrorValidacionEntrada,
} from './errores-persistencia.ts';

interface FilaResultadoSupabase {
  consecutivo: number;
  alias: string;
  aciertos: number;
  puntaje: number;
}

function limpiarValorEnv(valor: string | undefined): string {
  return (valor ?? '').trim().replace(/^["']+|["']+$/g, '');
}

export function supabaseEstaConfigurado(): boolean {
  const url = limpiarValorEnv(process.env.SUPABASE_URL);
  const key = limpiarValorEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return Boolean(url && key);
}

function crearClienteSupabase(): SupabaseClient {
  const url = limpiarValorEnv(process.env.SUPABASE_URL);
  const key = limpiarValorEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!url || !key) {
    throw new ErrorPersistencia(
      'Falta configurar SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en las variables de entorno del servidor.',
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new ErrorPersistencia('La variable SUPABASE_URL no tiene un formato de URL válido.');
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.hostname !== 'localhost') {
    throw new ErrorPersistencia('La variable SUPABASE_URL debe usar protocolo HTTPS.');
  }

  if (parsedUrl.hostname === 'supabase.com') {
    throw new ErrorPersistencia(
      'SUPABASE_URL apunta al panel web (supabase.com/dashboard), no a la API. Usa la Project URL de Project Settings → Data API / API (formato https://TU_ID.supabase.co).',
    );
  }

  if (parsedUrl.hostname.startsWith('db.') && parsedUrl.hostname.endsWith('.supabase.co')) {
    throw new ErrorPersistencia(
      'SUPABASE_URL apunta al servidor directo de PostgreSQL (db.*). Usa la Project URL de la API (https://TU_ID.supabase.co).',
    );
  }

  const esHostSupabase =
    parsedUrl.hostname.endsWith('.supabase.co') ||
    parsedUrl.hostname.endsWith('.supabase.in');

  if (!esHostSupabase && parsedUrl.pathname !== '/' && parsedUrl.pathname !== '') {
    throw new ErrorPersistencia(
      'SUPABASE_URL no debe incluir rutas adicionales al final; usa únicamente la URL base (https://TU_ID.supabase.co).',
    );
  }

  return createClient(parsedUrl.origin, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function mapearFila(fila: FilaResultadoSupabase): ResultadoPartida {
  return {
    consecutivo: fila.consecutivo,
    alias: fila.alias,
    aciertos: fila.aciertos,
    puntaje: fila.puntaje,
  };
}

export async function cargarResultadosSupabase(): Promise<ResultadoPartida[]> {
  const supabase = crearClienteSupabase();

  const { data, error } = await supabase
    .from('resultados')
    .select('consecutivo, alias, aciertos, puntaje')
    .order('consecutivo', { ascending: true });

  if (error) {
    throw new ErrorPersistencia(
      `No se pudo leer la clasificación desde Supabase (${error.message}).`,
    );
  }

  return (data ?? []).map((fila) => mapearFila(fila as FilaResultadoSupabase));
}

export async function guardarResultadoSupabase(entrada: {
  alias: unknown;
  aciertos: unknown;
  puntaje: unknown;
}): Promise<{
  guardado: ResultadoPartida;
  resultados: ResultadoPartida[];
  clasificacion: ResultadoPartida[];
}> {
  if (typeof entrada.alias !== 'string') {
    throw new ErrorValidacionEntrada('El alias debe ser una cadena de texto válida.');
  }

  const validacion = validarAlias(entrada.alias);
  if (!validacion.valido) {
    throw new ErrorValidacionEntrada(validacion.error ?? 'Alias inválido.');
  }

  if (
    typeof entrada.aciertos !== 'number' ||
    !Number.isInteger(entrada.aciertos) ||
    entrada.aciertos < 0 ||
    entrada.aciertos > 10
  ) {
    throw new ErrorValidacionEntrada('La cantidad de aciertos debe estar entre 0 y 10.');
  }

  const puntajeEsperado = entrada.aciertos * 10;
  if (typeof entrada.puntaje !== 'number' || entrada.puntaje !== puntajeEsperado) {
    throw new ErrorValidacionEntrada('El puntaje no coincide con la cantidad de aciertos.');
  }

  const supabase = crearClienteSupabase();

  const { data: insertado, error: errorInsert } = await supabase
    .from('resultados')
    .insert({
      alias: validacion.aliasLimpio,
      aciertos: entrada.aciertos,
      puntaje: entrada.puntaje,
    })
    .select('consecutivo, alias, aciertos, puntaje')
    .single();

  if (errorInsert || !insertado) {
    throw new ErrorPersistencia(
      `No se pudo guardar el resultado en Supabase (${errorInsert?.message ?? 'sin respuesta'}).`,
    );
  }

  const resultados = await cargarResultadosSupabase();
  return {
    guardado: mapearFila(insertado as FilaResultadoSupabase),
    resultados,
    clasificacion: ordenarClasificacion(resultados, 5),
  };
}
