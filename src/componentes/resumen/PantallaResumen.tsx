import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import type { Partida, ResultadoPartida } from '../../dominio/index.ts';
import { ListaRevisionRespuestas } from './ListaRevisionRespuestas.tsx';
import { MedidorPuntaje } from './MedidorPuntaje.tsx';

interface PantallaResumenProps {
  partida: Partida;
  guardandoResultado: boolean;
  errorGuardado: string | null;
  registroGuardado: ResultadoPartida | null;
  onReintentarGuardado: () => void;
  onVolverAJugarMismoAlias: () => void;
  onJugarOtroAlias: () => void;
  onVerClasificacion: () => void;
}

export function PantallaResumen({
  partida,
  guardandoResultado,
  errorGuardado,
  registroGuardado,
  onReintentarGuardado,
  onVolverAJugarMismoAlias,
  onJugarOtroAlias,
  onVerClasificacion,
}: PantallaResumenProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="titulo-resumen"
      className="bg-[#161920] border border-[#252A34] rounded-2xl p-6 sm:p-8"
    >
      <p className="text-xs font-medium text-[#94A3B8]">
        <span>Bandera a cuadros</span>
        <span aria-hidden="true"> · </span>
        <span>Piloto: {partida.alias}</span>
      </p>

      <h2
        id="titulo-resumen"
        className="mt-2 font-display text-4xl font-bold text-[#F4F4F5] text-balance tracking-wide"
      >
        Resultado de tu partida
      </h2>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
        <div className="sm:col-span-5">
          <MedidorPuntaje puntaje={partida.puntaje} aciertos={partida.aciertos} />
        </div>

        <div className="sm:col-span-7 grid grid-cols-3 divide-x divide-[#252A34] rounded-xl border border-[#252A34] bg-[#12151B]">
          <div className="p-4 flex flex-col justify-center">
            <div className="text-xs font-medium text-[#94A3B8]">Aciertos</div>
            <div className="mt-1 font-mono tabular-nums text-3xl font-semibold text-[#34D399]">
              {partida.aciertos}
            </div>
          </div>
          <div className="p-4 flex flex-col justify-center">
            <div className="text-xs font-medium text-[#94A3B8]">Errores</div>
            <div className="mt-1 font-mono tabular-nums text-3xl font-semibold text-[#F4F4F5]">
              {partida.errores}
            </div>
          </div>
          <div className="p-4 flex flex-col justify-center">
            <div className="text-xs font-medium text-[#94A3B8]">Puntaje</div>
            <div className="mt-1 font-mono tabular-nums text-3xl font-semibold text-[#F97316]">
              {partida.puntaje}
            </div>
            <div className="text-[11px] font-mono text-[#64748B]">sobre 100</div>
          </div>
        </div>
      </div>

      {/* Estado del guardado persistente */}
      <div className="mt-5">
        {guardandoResultado && (
          <div className="rounded-xl border border-[#252A34] bg-[#12151B] px-4 py-3 text-sm text-[#94A3B8]">
            Guardando resultado en el historial...
          </div>
        )}

        {!guardandoResultado && registroGuardado && !errorGuardado && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-[#10B981]/50 bg-[#064E3B]/35 px-4 py-3 text-sm text-[#D1FAE5]"
          >
            <CheckCircle2
              className="w-4 h-4 mt-0.5 shrink-0 text-[#34D399]"
              aria-hidden="true"
            />
            <span>
              Partida #{registroGuardado.consecutivo} guardada una sola vez para{' '}
              <strong>{registroGuardado.alias}</strong>.
            </span>
          </div>
        )}

        {errorGuardado && (
          <div
            role="alert"
            className="rounded-xl border border-[#EF4444]/50 bg-[#7F1D1D]/30 p-4 text-sm text-[#FECACA]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="w-4 h-4 mt-0.5 shrink-0 text-[#F87171]"
                aria-hidden="true"
              />
              <div className="space-y-2">
                <p className="font-semibold text-[#FEE2E2]">
                  No se pudo guardar el resultado
                </p>
                <p className="text-xs leading-relaxed text-[#FECACA]">
                  {errorGuardado}
                </p>
                <button
                  type="button"
                  onClick={onReintentarGuardado}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#EF4444]/50 bg-[#161920] text-[#FEE2E2] hover:bg-[#1D212B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F87171] transition-colors whitespace-nowrap shrink-0"
                >
                  Reintentar guardado
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Acciones posteriores a la partida */}
      <div className="mt-6 pt-5 border-t border-[#252A34] flex flex-wrap items-center gap-3">
        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onVolverAJugarMismoAlias}
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm sm:text-base font-bold text-[#0E1014] bg-[#F97316] hover:bg-[#FB923C] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Volver a jugar como {partida.alias}
        </motion.button>

        <button
          type="button"
          onClick={onJugarOtroAlias}
          className="min-h-[46px] inline-flex items-center justify-center px-5 py-2.5 text-sm sm:text-base font-medium text-[#E2E8F0] bg-[#12151B] hover:bg-[#1D212B] border border-[#2E3442] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
        >
          Jugar con otro alias
        </button>

        <button
          type="button"
          onClick={onVerClasificacion}
          className="min-h-[46px] inline-flex items-center justify-center px-5 py-2.5 text-sm sm:text-base font-medium text-[#FDBA74] bg-[#12151B] hover:bg-[#1D212B] border border-[#F97316]/40 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
        >
          Ver clasificación
        </button>
      </div>

      <ListaRevisionRespuestas partida={partida} />
    </motion.section>
  );
}
