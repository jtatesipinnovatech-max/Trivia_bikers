export interface PreguntaDefinicion {
  id: number;
  enunciado: string;
  opciones: readonly [string, string, string, string];
  opcionCorrecta: number;
  datoCurioso?: string;
}

export class Pregunta {
  readonly id: number;
  readonly enunciado: string;
  readonly opciones: readonly [string, string, string, string];
  readonly opcionCorrecta: number;
  readonly datoCurioso?: string;

  constructor(def: PreguntaDefinicion) {
    if (!Number.isInteger(def.id) || def.id <= 0) {
      throw new Error(`Identificador de pregunta inválido: ${def.id}`);
    }
    if (!def.enunciado || def.enunciado.trim().length === 0) {
      throw new Error(`La pregunta ${def.id} debe tener un enunciado.`);
    }
    if (!Array.isArray(def.opciones) || def.opciones.length !== 4) {
      throw new Error(`La pregunta ${def.id} debe tener exactamente 4 opciones.`);
    }
    if (
      !Number.isInteger(def.opcionCorrecta) ||
      def.opcionCorrecta < 0 ||
      def.opcionCorrecta > 3
    ) {
      throw new Error(`La opción correcta de la pregunta ${def.id} debe estar entre 0 y 3.`);
    }

    this.id = def.id;
    this.enunciado = def.enunciado;
    this.opciones = [...def.opciones] as [string, string, string, string];
    this.opcionCorrecta = def.opcionCorrecta;
    this.datoCurioso = def.datoCurioso;
  }

  esCorrecta(indiceSeleccionado: number): boolean {
    return Number.isInteger(indiceSeleccionado) && indiceSeleccionado === this.opcionCorrecta;
  }
}
