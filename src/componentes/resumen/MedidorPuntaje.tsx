import { motion } from 'motion/react';

interface MedidorPuntajeProps {
  puntaje: number;
  aciertos: number;
}

const CX = 130;
const CY = 114;
const RADIO_ARCO = 88;
const ANGULO_INICIO = 150;
const BARRIDO_TOTAL = 240;

function aRadianes(grados: number): number {
  return (grados * Math.PI) / 180;
}

function puntoEnCirculo(radio: number, anguloGrados: number) {
  const rad = aRadianes(anguloGrados);
  return {
    x: CX + radio * Math.cos(rad),
    y: CY + radio * Math.sin(rad),
  };
}

function describirArco(radio: number, inicioGrados: number, finGrados: number): string {
  const inicio = puntoEnCirculo(radio, inicioGrados);
  const fin = puntoEnCirculo(radio, finGrados);
  const arcoGrande = finGrados - inicioGrados > 180 ? 1 : 0;
  return `M ${inicio.x.toFixed(2)} ${inicio.y.toFixed(2)} A ${radio} ${radio} 0 ${arcoGrande} 1 ${fin.x.toFixed(2)} ${fin.y.toFixed(2)}`;
}

const MARCAS = Array.from({ length: 21 }, (_, idx) => {
  const valor = idx * 5;
  const esMayor = valor % 10 === 0;
  const angulo = ANGULO_INICIO + (valor / 100) * BARRIDO_TOTAL;
  return { valor, esMayor, angulo };
});

export function MedidorPuntaje({ puntaje, aciertos }: MedidorPuntajeProps) {
  const porcentaje = Math.max(0, Math.min(100, puntaje));
  const anguloFin = ANGULO_INICIO + (porcentaje / 100) * BARRIDO_TOTAL;
  const rotacionAguja = -120 + (porcentaje / 100) * BARRIDO_TOTAL;

  const nivel =
    porcentaje >= 90
      ? 'Piloto de pista'
      : porcentaje >= 70
        ? 'Buen ritmo en ruta'
        : porcentaje >= 40
          ? 'Mecánica en progreso'
          : 'Primera rodada';

  const colorActivo =
    porcentaje >= 70 ? '#10B981' : porcentaje >= 40 ? '#F97316' : '#EF4444';

  const rutaFondo = describirArco(RADIO_ARCO, ANGULO_INICIO, ANGULO_INICIO + BARRIDO_TOTAL);
  const rutaProgreso =
    porcentaje > 0 ? describirArco(RADIO_ARCO, ANGULO_INICIO, anguloFin) : '';

  return (
    <div className="h-full flex flex-col items-center justify-center rounded-xl border border-[#252A34] bg-[#12151B] px-4 py-5">
      <svg
        viewBox="0 0 260 228"
        className="w-full max-w-[250px] h-auto"
        role="img"
        aria-label={`Velocímetro de puntaje final: ${puntaje} de 100 puntos (${aciertos} aciertos de 10)`}
      >
        {/* Bisel exterior del velocímetro */}
        <circle
          cx={CX}
          cy={CY}
          r={104}
          fill="#0E1014"
          stroke="#252A34"
          strokeWidth="2"
        />
        <circle
          cx={CX}
          cy={CY}
          r={98}
          fill="none"
          stroke="#1C212B"
          strokeWidth="1"
        />

        {/* Pista base de 240 grados */}
        <path
          d={rutaFondo}
          fill="none"
          stroke="#222733"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Arco de recorrido alcanzado */}
        {rutaProgreso && (
          <motion.path
            d={rutaProgreso}
            fill="none"
            stroke={colorActivo}
            strokeWidth="10"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        )}

        {/* Marcas y números de escala (0 a 100 puntos) */}
        {MARCAS.map((marca) => {
          const pExterno = puntoEnCirculo(78, marca.angulo);
          const pInterno = puntoEnCirculo(marca.esMayor ? 69 : 73, marca.angulo);
          const pTexto = puntoEnCirculo(57, marca.angulo);
          const alcanzada = marca.valor <= porcentaje;

          return (
            <g key={marca.valor}>
              <line
                x1={pExterno.x}
                y1={pExterno.y}
                x2={pInterno.x}
                y2={pInterno.y}
                stroke={
                  marca.esMayor
                    ? alcanzada
                      ? '#E2E8F0'
                      : '#64748B'
                    : '#334155'
                }
                strokeWidth={marca.esMayor ? 2 : 1.25}
                strokeLinecap="round"
              />
              {marca.esMayor && (
                <text
                  x={pTexto.x}
                  y={pTexto.y + 3.5}
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-semibold ${
                    alcanzada ? 'fill-[#E2E8F0]' : 'fill-[#64748B]'
                  }`}
                >
                  {marca.valor}
                </text>
              )}
            </g>
          );
        })}

        {/* Visor digital inferior con el puntaje total */}
        <rect
          x={CX - 44}
          y={144}
          width={88}
          height={44}
          rx={8}
          fill="#161920"
          stroke="#2A303D"
          strokeWidth="1.25"
        />
        <text
          x={CX}
          y={169}
          textAnchor="middle"
          className="fill-[#F4F4F5] font-mono text-[24px] font-bold"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {puntaje}
        </text>
        <text
          x={CX}
          y={182}
          textAnchor="middle"
          className="fill-[#94A3B8] font-mono text-[9.5px] tracking-wider uppercase"
        >
          de 100 pts
        </text>

        {/* Aguja del velocímetro pivotando en (CX, CY) */}
        <g transform={`translate(${CX}, ${CY})`}>
          <motion.g
            initial={{ rotate: -120 }}
            animate={{ rotate: rotacionAguja }}
            transition={{ type: 'spring', stiffness: 75, damping: 14, mass: 0.9 }}
          >
            {/* Contrapeso trasero de la aguja */}
            <polygon points="-3.5,0 3.5,0 2,16 -2,16" fill="#334155" />
            {/* Cuerpo principal de la aguja */}
            <polygon points="-3.2,0 3.2,0 0.9,-73 -0.9,-73" fill="#F97316" />
            <line
              x1="0"
              y1="-4"
              x2="0"
              y2="-71"
              stroke="#FED7AA"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </motion.g>

          {/* Eje central metálico */}
          <circle cx="0" cy="0" r="9.5" fill="#1E232E" stroke="#475569" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="4" fill="#F97316" />
        </g>
      </svg>

      <p className="mt-2 text-sm font-semibold text-[#F4F4F5]">{nivel}</p>
      <p className="text-xs text-[#94A3B8] tabular-nums">
        {aciertos} de 10 respuestas correctas
      </p>
    </div>
  );
}
