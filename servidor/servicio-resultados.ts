import { ordenarClasificacion, type ResultadoPartida } from '../src/dominio/index.ts';
import { ErrorPersistencia } from './errores-persistencia.ts';
import { cargarResultados, guardarResultado } from './repositorio-resultados.ts';
import {
  cargarResultadosSupabase,
  guardarResultadoSupabase,
  supabaseEstaConfigurado,
} from './repositorio-supabase.ts';

function verificarDisponibilidadAlmacen() {
  if (process.env.VERCEL && !supabaseEstaConfigurado()) {
    throw new ErrorPersistencia(
      'Faltan las variables SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en Vercel para guardar y consultar partidas.',
    );
  }
}

export async function obtenerEstadoClasificacion(): Promise<{
  resultados: ResultadoPartida[];
  clasificacion: ResultadoPartida[];
  totalPartidas: number;
}> {
  verificarDisponibilidadAlmacen();

  const resultados = supabaseEstaConfigurado()
    ? await cargarResultadosSupabase()
    : await cargarResultados();

  return {
    resultados,
    clasificacion: ordenarClasificacion(resultados, 5),
    totalPartidas: resultados.length,
  };
}

export async function registrarResultadoEnAlmacen(entrada: {
  alias: unknown;
  aciertos: unknown;
  puntaje: unknown;
}): Promise<{
  guardado: ResultadoPartida;
  resultados: ResultadoPartida[];
  clasificacion: ResultadoPartida[];
  totalPartidas: number;
}> {
  verificarDisponibilidadAlmacen();

  const resultado = supabaseEstaConfigurado()
    ? await guardarResultadoSupabase(entrada)
    : await guardarResultado({
        alias: entrada.alias as string,
        aciertos: entrada.aciertos as number,
        puntaje: entrada.puntaje as number,
      });

  return {
    guardado: resultado.guardado,
    resultados: resultado.resultados,
    clasificacion: resultado.clasificacion,
    totalPartidas: resultado.resultados.length,
  };
}

export async function verificarSaludAlmacen(): Promise<{
  ok: true;
  almacenamiento: 'supabase' | 'json-local';
}> {
  verificarDisponibilidadAlmacen();

  if (supabaseEstaConfigurado()) {
    await cargarResultadosSupabase();
    return { ok: true, almacenamiento: 'supabase' };
  }

  await cargarResultados();
  return { ok: true, almacenamiento: 'json-local' };
}
