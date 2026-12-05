import { useState, type FormEvent, type RefObject } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Gauge,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { LONGITUD_MAX_ALIAS } from '../../dominio/index.ts';

const PORTADA_IMAGEN = '/assets/aistudio/bikers_f83d8aa9.jpeg';

interface PantallaInicioProps {
  aliasInput: string;
  errorAlias: string | null;
  sonidoActivo: boolean;
  aliasInputRef: RefObject<HTMLInputElement | null>;
  onCambioAlias: (valor: string) => void;
  onAlternarSonido: () => void;
  onIniciarPartida: (e: FormEvent) => void;
}

export function PantallaInicio({
  aliasInput,
  errorAlias,
  sonidoActivo,
  aliasInputRef,
  onCambioAlias,
  onAlternarSonido,
  onIniciarPartida,
}: PantallaInicioProps) {
  const [imagenFallida, setImagenFallida] = useState(false);
  const longitudAliasLimpio = aliasInput.trim().length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="titulo-inicio"
      className="bg-[#161920] border border-[#252A34] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
    >
      {/* Portada fotográfica del club biker */}
      <div className="lg:col-span-6 relative overflow-hidden bg-[#12151B] aspect-[4/3] lg:aspect-auto lg:min-h-[460px] border-b lg:border-b-0 lg:border-r border-[#252A34]">
        {!imagenFallida ? (
          <>
            <img
              src={PORTADA_IMAGEN}
              alt="Grupo de motociclistas alineados con sus motos deportivas y naked durante una rodada nocturna"
              referrerPolicy="no-referrer"
              onError={() => setImagenFallida(true)}
              className="w-full h-full object-cover object-[50%_56%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0E1014]/85 via-transparent to-transparent"
            />
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#94A3B8] p-6">
            <Gauge className="w-10 h-10 text-[#F97316]" aria-hidden="true" />
            <span className="font-display text-2xl font-bold text-[#F4F4F5]">
              Ruta y Cilindro
            </span>
          </div>
        )}

        <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-2">
          <p className="text-xs font-medium text-[#E2E8F0]">
            <span>Motos y Cultura Biker</span>
            <span aria-hidden="true"> · </span>
            <span>10 preguntas</span>
            <span aria-hidden="true"> · </span>
            <span>100 puntos</span>
          </p>
        </div>
      </div>

      {/* Formulario de ingreso de alias */}
      <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center">
        <h1
          id="titulo-inicio"
          className="font-display text-4xl sm:text-[44px] font-bold tracking-tight text-[#F4F4F5] text-balance leading-[1.06]"
        >
          Pon a prueba lo que sabes sobre motos y mecánica
        </h1>

        <p className="mt-3 text-base text-[#CBD5E1] leading-relaxed">
          Responde diez preguntas sobre marcas, cilindrajes, desempeño en ruta y
          cultura biker. Cada acierto vale 10 puntos y el resultado se revela al
          cruzar la meta.
        </p>

        <form onSubmit={onIniciarPartida} noValidate className="mt-6 space-y-4">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label
                htmlFor="alias-input"
                className="block text-sm font-semibold text-[#F4F4F5]"
              >
                Alias del piloto
              </label>
              <span
                className={`font-mono text-xs tabular-nums ${
                  longitudAliasLimpio > LONGITUD_MAX_ALIAS
                    ? 'text-[#F87171]'
                    : longitudAliasLimpio >= 2
                      ? 'text-[#34D399]'
                      : 'text-[#94A3B8]'
                }`}
              >
                {longitudAliasLimpio}/{LONGITUD_MAX_ALIAS} caracteres
              </span>
            </div>

            <input
              ref={aliasInputRef}
              id="alias-input"
              name="alias"
              type="text"
              value={aliasInput}
              onChange={(e) => onCambioAlias(e.target.value)}
              placeholder="Ejemplo: Luna"
              autoComplete="nickname"
              aria-invalid={errorAlias ? 'true' : 'false'}
              aria-describedby={errorAlias ? 'alias-error' : 'alias-ayuda'}
              className="mt-2 w-full min-h-[48px] px-4 py-2.5 text-base bg-[#0E1014] border border-[#2E3442] rounded-xl text-[#F4F4F5] placeholder:text-[#64748B] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/25 transition-colors"
            />

            <p id="alias-ayuda" className="mt-1.5 text-xs text-[#94A3B8]">
              Acepta entre 2 y 20 caracteres sin contar espacios al inicio o al final.
            </p>

            {errorAlias && (
              <div
                id="alias-error"
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-[#EF4444]/50 bg-[#7F1D1D]/30 px-3.5 py-2.5 text-sm text-[#FECACA]"
              >
                <AlertCircle
                  className="w-4 h-4 mt-0.5 shrink-0 text-[#F87171]"
                  aria-hidden="true"
                />
                <span>{errorAlias}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-base font-bold text-[#0E1014] bg-[#F97316] hover:bg-[#FB923C] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
            >
              Iniciar partida
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </motion.button>

            <button
              type="button"
              onClick={onAlternarSonido}
              aria-pressed={sonidoActivo}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:text-[#F4F4F5] rounded-lg border border-[#252A34] bg-[#12151B] hover:bg-[#1D212B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
            >
              {sonidoActivo ? (
                <Volume2 className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
              )}
              <span>{sonidoActivo ? 'Sonido activo' : 'Sonido silenciado'}</span>
            </button>
          </div>
        </form>
      </div>
    </motion.section>
  );
}
