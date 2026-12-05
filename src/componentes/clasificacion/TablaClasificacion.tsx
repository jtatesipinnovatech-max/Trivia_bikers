import { useState } from 'react';
import { AlertCircle, ArrowRight, Flag, RefreshCw, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import type { ResultadoPartida } from '../../dominio/index.ts';

interface TablaClasificacionProps {
  clasificacion: ResultadoPartida[];
  todosResultados: ResultadoPartida[];
  totalPartidas: number;
  cargando: boolean;
  error: string | null;
  consecutivoReciente: number | null;
  enJuego: boolean;
  onReintentar: () => void;
  onIrAJugar: () => void;
}

export function TablaClasificacion({
  clasificacion,
  todosResultados,
  totalPartidas,
  cargando,
  error,
  consecutivoReciente,
  enJuego,
  onReintentar,
  onIrAJugar,
}: TablaClasificacionProps) {
  const [vista, setVista] = useState<'top5' | 'todas'>('top5');

  const ordenCompleta = [...todosResultados].sort((a, b) => {
    if (b.puntaje !== a.puntaje) return b.puntaje - a.puntaje;
    return a.consecutivo - b.consecutivo;
  });

  const filasVisibles =
    vista === 'todas' && ordenCompleta.length > 0 ? ordenCompleta : clasificacion;

  return (
    <motion.div
      key="tab-clasificacion"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-[820px] mx-auto space-y-6"
    >
      <section
        id="clasificacion"
        aria-labelledby="titulo-clasificacion"
        className="bg-[#161920] border border-[#252A34] rounded-2xl p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#252A34]">
          <div>
            <h2
              id="titulo-clasificacion"
              className="font-display text-3xl font-bold tracking-wide text-[#F4F4F5]"
            >
              Clasificación
            </h2>
            <p className="text-xs text-[#94A3B8] mt-1">
              <span>{vista === 'top5' ? '5 mejores partidas' : 'Historial completo'}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">
                {totalPartidas}{' '}
                {totalPartidas === 1 ? 'partida registrada' : 'partidas registradas'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {totalPartidas > 5 && (
              <div
                role="group"
                aria-label="Filtrar clasificación"
                className="flex items-center gap-1 p-1 bg-[#0E1014] border border-[#252A34] rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => setVista('top5')}
                  aria-pressed={vista === 'top5'}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    vista === 'top5'
                      ? 'bg-[#252A34] text-[#F4F4F5]'
                      : 'text-[#94A3B8] hover:text-[#F4F4F5]'
                  }`}
                >
                  Top 5
                </button>
                <button
                  type="button"
                  onClick={() => setVista('todas')}
                  aria-pressed={vista === 'todas'}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    vista === 'todas'
                      ? 'bg-[#252A34] text-[#F4F4F5]'
                      : 'text-[#94A3B8] hover:text-[#F4F4F5]'
                  }`}
                >
                  Todas
                </button>
              </div>
            )}
            <Trophy className="w-5 h-5 text-[#F97316] shrink-0" aria-hidden="true" />
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#EF4444]/50 bg-[#7F1D1D]/30 p-4 text-sm text-[#FECACA]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="w-4 h-4 mt-0.5 shrink-0 text-[#F87171]"
                aria-hidden="true"
              />
              <div className="space-y-2">
                <p className="font-semibold text-[#FEE2E2]">
                  Error al consultar el historial
                </p>
                <p className="text-xs leading-relaxed text-[#FECACA]">{error}</p>
                <button
                  type="button"
                  onClick={onReintentar}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#EF4444]/50 bg-[#161920] text-[#FEE2E2] hover:bg-[#1D212B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F87171] transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reintentar lectura
                </button>
              </div>
            </div>
          </div>
        ) : cargando ? (
          <div className="py-8 text-sm text-[#94A3B8]">Cargando clasificación...</div>
        ) : filasVisibles.length === 0 ? (
          <div className="py-8 flex flex-col items-start gap-2 text-sm text-[#94A3B8] leading-relaxed">
            <div className="flex items-center gap-2 text-[#CBD5E1] font-medium">
              <Flag className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
              <span>Parrilla vacía</span>
            </div>
            <p>
              Todavía no hay partidas guardadas. Completa las 10 preguntas para
              registrar el primer puntaje.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#252A34] text-xs font-medium text-[#94A3B8]">
                  <th scope="col" className="py-2.5 pr-2">
                    Pos.
                  </th>
                  <th scope="col" className="py-2.5 px-2">
                    Partida
                  </th>
                  <th scope="col" className="py-2.5 px-2">
                    Piloto
                  </th>
                  <th scope="col" className="py-2.5 px-2 text-right">
                    Aciertos
                  </th>
                  <th scope="col" className="py-2.5 pl-2 text-right">
                    Puntaje
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#20242E] text-sm">
                {filasVisibles.map((item, idx) => {
                  const esReciente =
                    consecutivoReciente !== null &&
                    item.consecutivo === consecutivoReciente;
                  return (
                    <tr
                      key={item.consecutivo}
                      className={
                        esReciente
                          ? 'bg-[#F97316]/12 text-[#F4F4F5]'
                          : 'text-[#E2E8F0] hover:bg-[#1D212B]/60 transition-colors'
                      }
                    >
                      <td className="py-3 pr-2 font-mono tabular-nums font-semibold">
                        <span
                          className={
                            idx === 0
                              ? 'text-[#F97316]'
                              : idx === 1
                                ? 'text-[#E2E8F0]'
                                : idx === 2
                                  ? 'text-[#CBD5E1]'
                                  : 'text-[#94A3B8]'
                          }
                        >
                          {idx + 1}°
                        </span>
                      </td>
                      <td className="py-3 px-2 font-mono tabular-nums text-xs text-[#94A3B8]">
                        #{item.consecutivo}
                      </td>
                      <td className="py-3 px-2 font-medium max-w-[160px] truncate">
                        <span>{item.alias}</span>
                        {esReciente && (
                          <span className="ml-2 text-xs font-normal text-[#FDBA74]">
                            · Reciente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-right font-mono tabular-nums text-[#94A3B8]">
                        {item.aciertos}/10
                      </td>
                      <td className="py-3 pl-2 text-right font-mono tabular-nums font-semibold text-[#34D399]">
                        {item.puntaje}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onIrAJugar}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-[#0E1014] bg-[#F97316] hover:bg-[#FB923C] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
        >
          {enJuego ? 'Continuar partida' : 'Ir a jugar'}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}
