import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, XCircle } from 'lucide-react';
import type { Partida } from '../../dominio/index.ts';

interface ListaRevisionRespuestasProps {
  partida: Partida;
}

export function ListaRevisionRespuestas({ partida }: ListaRevisionRespuestasProps) {
  const [abierto, setAbierto] = useState(false);
  const [filtro, setFiltro] = useState<'todas' | 'aciertos' | 'errores'>('todas');

  const items = partida.preguntas
    .map((pregunta, idx) => {
      const respuesta = partida.obtenerRespuestaDe(pregunta.id);
      return {
        numero: idx + 1,
        pregunta,
        seleccion: respuesta?.seleccion ?? -1,
        esCorrecta: respuesta?.esCorrecta ?? false,
      };
    })
    .filter((item) => {
      if (filtro === 'aciertos') return item.esCorrecta;
      if (filtro === 'errores') return !item.esCorrecta;
      return true;
    });

  return (
    <div className="mt-6 border-t border-[#252A34] pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4F4F5] hover:text-[#F97316] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] rounded"
        >
          {abierto ? (
            <ChevronUp className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
          )}
          <span>
            {abierto ? 'Ocultar revisión de respuestas' : 'Revisar mis 10 respuestas'}
          </span>
        </button>

        {abierto && (
          <div
            role="group"
            aria-label="Filtrar respuestas revisadas"
            className="flex items-center gap-1 p-1 bg-[#0E1014] border border-[#252A34] rounded-lg"
          >
            <button
              type="button"
              onClick={() => setFiltro('todas')}
              aria-pressed={filtro === 'todas'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filtro === 'todas'
                  ? 'bg-[#252A34] text-[#F4F4F5]'
                  : 'text-[#94A3B8] hover:text-[#F4F4F5]'
              }`}
            >
              Todas (10)
            </button>
            <button
              type="button"
              onClick={() => setFiltro('aciertos')}
              aria-pressed={filtro === 'aciertos'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filtro === 'aciertos'
                  ? 'bg-[#064E3B] text-[#D1FAE5]'
                  : 'text-[#94A3B8] hover:text-[#F4F4F5]'
              }`}
            >
              Aciertos ({partida.aciertos})
            </button>
            <button
              type="button"
              onClick={() => setFiltro('errores')}
              aria-pressed={filtro === 'errores'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filtro === 'errores'
                  ? 'bg-[#7F1D1D] text-[#FEE2E2]'
                  : 'text-[#94A3B8] hover:text-[#F4F4F5]'
              }`}
            >
              Errores ({partida.errores})
            </button>
          </div>
        )}
      </div>

      {abierto && (
        <div className="mt-4 space-y-3">
          {items.length === 0 ? (
            <p className="text-sm text-[#94A3B8] py-2">
              No hay preguntas en esta categoría.
            </p>
          ) : (
            items.map(({ numero, pregunta, seleccion, esCorrecta }) => (
              <div
                key={pregunta.id}
                className="rounded-xl border border-[#252A34] bg-[#12151B] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#F4F4F5] leading-snug">
                    <span className="font-mono text-xs text-[#94A3B8] mr-2">
                      {numero}.
                    </span>
                    {pregunta.enunciado}
                  </p>
                  {esCorrecta ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#34D399] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      +10 pts
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F87171] whitespace-nowrap shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      0 pts
                    </span>
                  )}
                </div>

                <div className="text-xs space-y-1 text-[#CBD5E1]">
                  <p>
                    <span className="text-[#94A3B8]">Tu respuesta: </span>
                    <span className={esCorrecta ? 'text-[#34D399]' : 'text-[#FCA5A5]'}>
                      {seleccion >= 0 ? pregunta.opciones[seleccion] : 'Sin responder'}
                    </span>
                  </p>
                  {!esCorrecta && (
                    <p>
                      <span className="text-[#94A3B8]">Respuesta correcta: </span>
                      <span className="text-[#34D399]">
                        {pregunta.opciones[pregunta.opcionCorrecta]}
                      </span>
                    </p>
                  )}
                  {pregunta.datoCurioso && (
                    <p className="text-[#94A3B8] pt-1 leading-relaxed">
                      {pregunta.datoCurioso}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
