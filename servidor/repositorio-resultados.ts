import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ordenarClasificacion,
  siguienteConsecutivo,
  validarAlias,
  type ResultadoPartida,
} from '../src/dominio/index.ts';

export class ErrorPersistencia extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ErrorPersistencia';
  }
}

export function resolverRutaResultados(rutaPersonalizada?: string): string {
  if (rutaPersonalizada) {
    return path.resolve(rutaPersonalizada);
  }
  if (process.env.TRIVIA_DATA_FILE) {
    return path.resolve(process.env.TRIVIA_DATA_FILE);
  }
  return path.resolve(process.cwd(), 'datos', 'resultados.json');
}

function esRegistroValido(item: unknown): item is ResultadoPartida {
  if (typeof item !== 'object' || item === null) return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.consecutivo === 'number' &&
    Number.isInteger(r.consecutivo) &&
    r.consecutivo > 0 &&
    typeof r.alias === 'string' &&
    r.alias.trim().length >= 2 &&
    typeof r.aciertos === 'number' &&
    Number.isInteger(r.aciertos) &&
    r.aciertos >= 0 &&
    r.aciertos <= 10 &&
    typeof r.puntaje === 'number' &&
    Number.isInteger(r.puntaje) &&
    r.puntaje >= 0 &&
    r.puntaje <= 100
  );
}

export async function cargarResultados(
  rutaPersonalizada?: string,
): Promise<ResultadoPartida[]> {
  const ruta = resolverRutaResultados(rutaPersonalizada);

  let contenido: string;
  try {
    contenido = await fs.readFile(ruta, 'utf-8');
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === 'ENOENT') {
      return [];
    }
    throw new ErrorPersistencia(
      `No se pudo leer el archivo de resultados (${err.code ?? 'error de lectura'}). No se modificaron los datos existentes.`,
    );
  }

  if (contenido.trim().length === 0) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(contenido);
  } catch {
    throw new ErrorPersistencia(
      'El archivo de resultados está dañado o no contiene JSON válido. No se sobrescribió el historial.',
    );
  }

  if (!Array.isArray(parsed) || !parsed.every(esRegistroValido)) {
    throw new ErrorPersistencia(
      'El formato del historial de resultados es inválido. Verifica el archivo de datos antes de continuar.',
    );
  }

  return parsed;
}

export async function guardarResultado(
  entrada: { alias: string; aciertos: number; puntaje: number },
  rutaPersonalizada?: string,
): Promise<{
  guardado: ResultadoPartida;
  resultados: ResultadoPartida[];
  clasificacion: ResultadoPartida[];
}> {
  const validacion = validarAlias(entrada.alias);
  if (!validacion.valido) {
    throw new Error(validacion.error ?? 'Alias inválido.');
  }

  if (
    !Number.isInteger(entrada.aciertos) ||
    entrada.aciertos < 0 ||
    entrada.aciertos > 10
  ) {
    throw new Error('La cantidad de aciertos debe estar entre 0 y 10.');
  }

  const puntajeEsperado = entrada.aciertos * 10;
  if (entrada.puntaje !== puntajeEsperado) {
    throw new Error('El puntaje no coincide con la cantidad de aciertos.');
  }

  const ruta = resolverRutaResultados(rutaPersonalizada);

  // Siempre leemos primero: si el archivo existente está corrupto o ilegible,
  // lanzamos error y evitamos reemplazarlo con un historial vacío.
  const existentes = await cargarResultados(ruta);
  const consecutivo = siguienteConsecutivo(existentes);
  const nuevoRegistro: ResultadoPartida = {
    consecutivo,
    alias: validacion.aliasLimpio,
    aciertos: entrada.aciertos,
    puntaje: entrada.puntaje,
  };

  const actualizados = [...existentes, nuevoRegistro];

  try {
    await fs.mkdir(path.dirname(ruta), { recursive: true });
    const json = JSON.stringify(actualizados, null, 2) + '\n';
    await fs.writeFile(ruta, json, 'utf-8');
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    throw new ErrorPersistencia(
      `No se pudo guardar el resultado de la partida (${err.code ?? 'error de escritura'}). Los datos anteriores permanecen intactos.`,
    );
  }

  return {
    guardado: nuevoRegistro,
    resultados: actualizados,
    clasificacion: ordenarClasificacion(actualizados, 5),
  };
}
