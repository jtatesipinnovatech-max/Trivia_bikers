import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Flag,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Partida, Pregunta } from '../../dominio/index.ts';

const LETRAS_OPCION = ['A', 'B', 'C', 'D'] as const;

interface PantallaJuegoProps {
  partida: Partida;
  preguntaActual: Pregunta;
  opcionSeleccionada: number | null;
  yaRespondida: boolean;
  errorSeleccion: string | null;
  sonidoActivo: boolean;
  onSeleccionarOpcion: (indice: number) => void;
  onAlternarSonido: () => void;
  onRetroceder: () => void;
  onConfirmarYAvanzar: () => void;
}

export function PantallaJuego({
  partida,
  preguntaActual,
  opcionSeleccionada,
  yaRespondida,
  errorSeleccion,
  sonidoActivo,
  onSeleccionarOpcion,
  onAlternarSonido,
  onRetroceder,
  onConfirmarYAvanzar,
}: PantallaJuegoProps) {
  const puedeRetroceder = partida.indicePreguntaActual > 0;
  const listaParaAvanzar = opcionSeleccionada !== null || yaRespondida;

  return (
    <section
      aria-labelledby="enunciado-pregunta"
      className="bg-[#161920] border border-[#252A34] rounded-2xl p-6 sm:p-8 overflow-hidden"
    >
      {/* Barra superior de vuelta y piloto */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#252A34]">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F4F4F5] tabular-nums">
          <Flag className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
          <span>
            Pregunta {partida.numeroPreguntaActual} de {partida.totalPreguntas}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#94A3B8] tabular-nums">
          <span>
            Piloto: <strong className="text-[#F4F4F5]">{partida.alias}</strong>
          </span>
          <button
            type="button"
            onClick={onAlternarSonido}
            aria-label={sonidoActivo ? 'Silenciar sonidos' : 'Activar sonidos'}
            className="p-1.5 rounded-md border border-[#252A34] bg-[#12151B] text-[#94A3B8] hover:text-[#F4F4F5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
          >
            {sonidoActivo ? (
              <Volume2 className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Pista interactiva de 10 tramos */}
      <div className="mt-4 grid grid-cols-10 gap-1.5" aria-hidden="true">
        {partida.preguntas.map((q, idx) => {
          const respondida = Boolean(partida.obtenerRespuestaDe(q.id));
          const esActual = idx === partida.indicePreguntaActual;
          let colorSegmento = 'bg-[#252A34]';
          if (esActual) {
            colorSegmento = 'bg-[#F97316]';
          } else if (respondida) {
            colorSegmento = 'bg-[#64748B]';
          }
          return (
            <div
              key={q.id}
              className={`h-2 rounded-sm transition-colors duration-150 ${colorSegmento}`}
            />
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={preguntaActual.id}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Enunciado */}
          <h2
            id="enunciado-pregunta"
            className="mt-6 font-display text-3xl sm:text-[32px] font-bold leading-tight text-[#F4F4F5] text-balance tracking-wide"
          >
            {preguntaActual.enunciado}
          </h2>

          {/* 4 Opciones interactivas */}
          <div
            role="radiogroup"
            aria-labelledby="enunciado-pregunta"
            className="mt-6 space-y-3"
          >
            {preguntaActual.opciones.map((textoOpcion, idx) => {
              const estaSeleccionada = opcionSeleccionada === idx;
              const esCorrecta = idx === preguntaActual.opcionCorrecta;

              let estilo =
                'border-[#2A303D] bg-[#12151B] text-[#E2E8F0] hover:border-[#F97316]/60 hover:bg-[#1D212B] hover:-translate-y-0.5';
              if (estaSeleccionada) {
                estilo =
                  'border-[#F97316] bg-[#F97316]/14 text-[#F4F4F5] ring-1 ring-[#F97316]';
              } else if (yaRespondida) {
                estilo =
                  'border-[#20242E] bg-[#12151B] text-[#94A3B8] opacity-75';
              }

              return (
                <motion.button
                  key={idx}
                  whileTap={yaRespondida ? undefined : { scale: 0.99 }}
                  type="button"
                  role="radio"
                  aria-checked={estaSeleccionada}
                  disabled={yaRespondida}
                  onClick={() => onSeleccionarOpcion(idx)}
                  className={`w-full min-h-[54px] text-left px-4 py-3.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] disabled:cursor-default ${estilo}`}
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`font-mono text-xs font-semibold w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        estaSeleccionada
                          ? 'border-[#F97316] bg-[#F97316] text-[#0E1014]'
                          : 'border-current/25 text-[#94A3B8]'
                      }`}
                    >
                      {LETRAS_OPCION[idx]}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {textoOpcion}
                    </span>
                  </span>

                  <span className="flex items-center gap-2 shrink-0">
                    {esCorrecta && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-[#10B981]/80"
                      />
                    )}
                    {!yaRespondida && (
                      <span className="hidden sm:inline font-mono text-[11px] text-[#64748B]">
                        {idx + 1}
                      </span>
                    )}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Error si intenta continuar sin seleccionar */}
      {errorSeleccion && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-[#EF4444]/50 bg-[#7F1D1D]/30 px-3.5 py-2.5 text-sm text-[#FECACA]"
        >
          <AlertCircle
            className="w-4 h-4 mt-0.5 shrink-0 text-[#F87171]"
            aria-hidden="true"
          />
          <span>{errorSeleccion}</span>
        </div>
      )}

      {/* Controles inferiores con Anterior pregunta y Siguiente pregunta */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#252A34]">
        <button
          type="button"
          onClick={onRetroceder}
          disabled={!puedeRetroceder}
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-[#2E3442] bg-[#12151B] text-[#E2E8F0] hover:bg-[#1D212B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#12151B]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Anterior pregunta
        </button>

        <span className="hidden sm:inline text-xs text-[#94A3B8]">
          {yaRespondida
            ? 'Respuesta ya registrada'
            : opcionSeleccionada !== null
              ? `Opción ${LETRAS_OPCION[opcionSeleccionada]} seleccionada`
              : 'Elige una opción (1–4)'}
        </span>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onConfirmarYAvanzar}
          className={`min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm sm:text-base font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] ${
            listaParaAvanzar
              ? 'text-[#0E1014] bg-[#F97316] hover:bg-[#FB923C]'
              : 'text-[#CBD5E1] bg-[#1D212B] hover:bg-[#252A34] border border-[#2E3442]'
          }`}
        >
          {partida.numeroPreguntaActual < partida.totalPreguntas
            ? 'Siguiente pregunta'
            : 'Ver resultado final'}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </motion.button>
      </div>
    </section>
  );
}
