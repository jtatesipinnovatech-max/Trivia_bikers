export type PestanaPrincipal = 'jugar' | 'clasificacion' | 'reglas';

interface EncabezadoNavegacionProps {
  tabActiva: PestanaPrincipal;
  onCambiarTab: (tab: PestanaPrincipal) => void;
  onNuevaPartida: () => void;
}

export function EncabezadoNavegacion({
  tabActiva,
  onCambiarTab,
  onNuevaPartida,
}: EncabezadoNavegacionProps) {
  return (
    <header className="border-b border-[#252A34] bg-[#0E1014]/95 backdrop-blur-sm">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onNuevaPartida}
          className="font-display text-2xl font-bold tracking-wide text-[#F4F4F5] hover:text-[#F97316] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] rounded"
        >
          Ruta y Cilindro
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onCambiarTab('jugar')}
            aria-current={tabActiva === 'jugar' ? 'page' : undefined}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] ${
              tabActiva === 'jugar'
                ? 'border-[#F97316] text-[#F4F4F5]'
                : 'border-transparent text-[#94A3B8] hover:text-[#F4F4F5]'
            }`}
          >
            Jugar
          </button>
          <button
            type="button"
            onClick={() => onCambiarTab('clasificacion')}
            aria-current={tabActiva === 'clasificacion' ? 'page' : undefined}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] ${
              tabActiva === 'clasificacion'
                ? 'border-[#F97316] text-[#F4F4F5]'
                : 'border-transparent text-[#94A3B8] hover:text-[#F4F4F5]'
            }`}
          >
            Clasificación
          </button>
          <button
            type="button"
            onClick={() => onCambiarTab('reglas')}
            aria-current={tabActiva === 'reglas' ? 'page' : undefined}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] ${
              tabActiva === 'reglas'
                ? 'border-[#F97316] text-[#F4F4F5]'
                : 'border-transparent text-[#94A3B8] hover:text-[#F4F4F5]'
            }`}
          >
            Reglas
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNuevaPartida}
            className="px-4 py-2 text-sm font-semibold text-[#0E1014] bg-[#F97316] hover:bg-[#FB923C] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
          >
            Nueva partida
          </button>
        </div>
      </div>

      {/* Navegación móvil en una sola línea */}
      <div className="md:hidden border-t border-[#252A34] px-4 py-2 flex items-center justify-around gap-2">
        <button
          type="button"
          onClick={() => onCambiarTab('jugar')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            tabActiva === 'jugar'
              ? 'bg-[#252A34] text-[#F4F4F5]'
              : 'text-[#94A3B8] hover:text-[#F4F4F5]'
          }`}
        >
          Jugar
        </button>
        <button
          type="button"
          onClick={() => onCambiarTab('clasificacion')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            tabActiva === 'clasificacion'
              ? 'bg-[#252A34] text-[#F4F4F5]'
              : 'text-[#94A3B8] hover:text-[#F4F4F5]'
          }`}
        >
          Clasificación
        </button>
        <button
          type="button"
          onClick={() => onCambiarTab('reglas')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            tabActiva === 'reglas'
              ? 'bg-[#252A34] text-[#F4F4F5]'
              : 'text-[#94A3B8] hover:text-[#F4F4F5]'
          }`}
        >
          Reglas
        </button>
      </div>
    </header>
  );
}
