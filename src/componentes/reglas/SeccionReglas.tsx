import { ArrowRight, Keyboard } from 'lucide-react';
import { motion } from 'motion/react';
import { TEMAS_TRIVIA } from '../../datos/banco-preguntas.ts';

interface SeccionReglasProps {
  enJuego: boolean;
  onIrAJugar: () => void;
}

export function SeccionReglas({ enJuego, onIrAJugar }: SeccionReglasProps) {
  return (
    <motion.section
      key="tab-reglas"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      id="reglas"
      aria-labelledby="titulo-reglas"
      className="max-w-[880px] mx-auto bg-[#161920] border border-[#252A34] rounded-2xl p-6 sm:p-8 space-y-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#252A34]">
        <div>
          <h2
            id="titulo-reglas"
            className="font-display text-3xl font-bold tracking-wide text-[#F4F4F5]"
          >
            Reglas y guía de pista
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Cómo puntuar, usar el teclado y qué temas cubre la trivia
          </p>
        </div>

        <button
          type="button"
          onClick={onIrAJugar}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-[#0E1014] bg-[#F97316] hover:bg-[#FB923C] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
        >
          {enJuego ? 'Volver a la partida' : 'Ir a jugar'}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <h3 className="font-display text-xl font-bold text-[#F4F4F5]">
            Reglas del juego
          </h3>
          <ol className="space-y-2.5 text-sm text-[#CBD5E1] leading-relaxed list-decimal list-inside">
            <li>Escribe un alias válido entre 2 y 20 caracteres.</li>
            <li>Responde diez preguntas sobre motos, una por una.</li>
            <li>Cada acierto suma 10 puntos y cada error suma 0.</li>
            <li>El puntaje final sobre 100 se revela al terminar las diez preguntas.</li>
            <li>
              Solo se guardan partidas completas. En empates aparece primero quien
              registró su resultado antes.
            </li>
          </ol>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-[#F4F4F5]">
                Atajos de teclado
              </h3>
            </div>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1] rounded-xl border border-[#252A34] bg-[#12151B] p-4">
              <li className="flex items-center justify-between gap-3">
                <span>Elegir opción A, B, C o D</span>
                <span className="font-mono text-xs text-[#F4F4F5]">Teclas 1 – 4</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Moverse entre opciones</span>
                <span className="font-mono text-xs text-[#F4F4F5]">
                  Flechas ↑ / ↓
                </span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Iniciar o avanzar</span>
                <span className="font-mono text-xs text-[#F4F4F5]">Enter</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-xl font-bold text-[#F4F4F5]">
              Temas incluidos
            </h3>
            <ul className="space-y-2 text-sm text-[#CBD5E1] leading-relaxed list-disc list-inside">
              {TEMAS_TRIVIA.map((tema) => (
                <li key={tema}>{tema}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
