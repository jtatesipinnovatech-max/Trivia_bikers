import {
  validarAlias,
  type ResultadoPartida,
} from './clasificacion.servicio.ts';
import { Pregunta } from './pregunta.entidad.ts';

export interface ResultadoRespuesta {
  yaRespondida: boolean;
  seleccion: number;
  esCorrecta: boolean;
  opcionCorrecta: number;
  aciertos: number;
  errores: number;
  puntaje: number;
}

export const PUNTOS_POR_ACIERTO = 10;

export class Partida {
  readonly alias: string;
  readonly preguntas: readonly Pregunta[];
  private indiceActual = 0;
  private readonly respuestas = new Map<number, { seleccion: number; esCorrecta: boolean }>();
  private aciertosInternos = 0;
  private puntajeInterno = 0;
  private guardada = false;

  constructor(aliasCrudo: string, bancoPreguntas: readonly Pregunta[]) {
    const validacion = validarAlias(aliasCrudo);
    if (!validacion.valido) {
      throw new Error(validacion.error ?? 'Alias inválido.');
    }
    if (!Array.isArray(bancoPreguntas) || bancoPreguntas.length === 0) {
      throw new Error('La partida requiere al menos una pregunta.');
    }

    this.alias = validacion.aliasLimpio;
    this.preguntas = [...bancoPreguntas];
  }

  get totalPreguntas(): number {
    return this.preguntas.length;
  }

  get indicePreguntaActual(): number {
    return this.indiceActual;
  }

  get numeroPreguntaActual(): number {
    return Math.min(this.indiceActual + 1, this.preguntas.length);
  }

  get preguntaActual(): Pregunta | null {
    if (this.indiceActual >= this.preguntas.length) {
      return null;
    }
    return this.preguntas[this.indiceActual];
  }

  get aciertos(): number {
    return this.aciertosInternos;
  }

  get errores(): number {
    return this.respuestas.size - this.aciertosInternos;
  }

  get respondidas(): number {
    return this.respuestas.size;
  }

  get puntaje(): number {
    return this.puntajeInterno;
  }

  get puntajeMaximo(): number {
    return this.preguntas.length * PUNTOS_POR_ACIERTO;
  }

  get estaTerminada(): boolean {
    return this.respuestas.size === this.preguntas.length;
  }

  get yaGuardada(): boolean {
    return this.guardada;
  }

  obtenerRespuestaDe(preguntaId: number): { seleccion: number; esCorrecta: boolean } | undefined {
    return this.respuestas.get(preguntaId);
  }

  preguntaActualRespondida(): boolean {
    const actual = this.preguntaActual;
    if (!actual) return false;
    return this.respuestas.has(actual.id);
  }

  responder(indiceSeleccionado: number, preguntaId?: number): ResultadoRespuesta {
    const objetivo =
      preguntaId !== undefined
        ? this.preguntas.find((p) => p.id === preguntaId) ?? null
        : this.preguntaActual;

    if (!objetivo) {
      throw new Error('No hay una pregunta activa para responder.');
    }

    if (!Number.isInteger(indiceSeleccionado) || indiceSeleccionado < 0 || indiceSeleccionado > 3) {
      throw new Error('Debes seleccionar una opción válida (entre 0 y 3).');
    }

    const previa = this.respuestas.get(objetivo.id);
    if (previa) {
      return {
        yaRespondida: true,
        seleccion: previa.seleccion,
        esCorrecta: previa.esCorrecta,
        opcionCorrecta: objetivo.opcionCorrecta,
        aciertos: this.aciertosInternos,
        errores: this.errores,
        puntaje: this.puntajeInterno,
      };
    }

    const esCorrecta = objetivo.esCorrecta(indiceSeleccionado);
    this.respuestas.set(objetivo.id, {
      seleccion: indiceSeleccionado,
      esCorrecta,
    });

    if (esCorrecta) {
      this.aciertosInternos += 1;
      this.puntajeInterno += PUNTOS_POR_ACIERTO;
    }

    return {
      yaRespondida: false,
      seleccion: indiceSeleccionado,
      esCorrecta,
      opcionCorrecta: objetivo.opcionCorrecta,
      aciertos: this.aciertosInternos,
      errores: this.errores,
      puntaje: this.puntajeInterno,
    };
  }

  avanzar(): boolean {
    const actual = this.preguntaActual;
    if (!actual) {
      return false;
    }
    if (!this.respuestas.has(actual.id)) {
      return false;
    }
    this.indiceActual += 1;
    return true;
  }

  retroceder(): boolean {
    if (this.indiceActual <= 0) {
      return false;
    }
    this.indiceActual -= 1;
    return true;
  }

  generarRegistro(consecutivo: number): ResultadoPartida {
    if (!this.estaTerminada) {
      throw new Error('No se puede registrar una partida incompleta.');
    }
    if (!Number.isInteger(consecutivo) || consecutivo <= 0) {
      throw new Error('El número consecutivo debe ser un entero positivo.');
    }
    return {
      consecutivo,
      alias: this.alias,
      aciertos: this.aciertosInternos,
      puntaje: this.puntajeInterno,
    };
  }

  marcarComoGuardada(): void {
    if (!this.estaTerminada) {
      throw new Error('No se puede marcar como guardada una partida incompleta.');
    }
    this.guardada = true;
  }
}
