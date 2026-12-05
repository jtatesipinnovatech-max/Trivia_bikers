import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  EncabezadoNavegacion,
  type PestanaPrincipal,
} from './componentes/comunes/EncabezadoNavegacion.tsx';
import { TablaClasificacion } from './componentes/clasificacion/TablaClasificacion.tsx';
import { PantallaInicio } from './componentes/inicio/PantallaInicio.tsx';
import { PantallaJuego } from './componentes/juego/PantallaJuego.tsx';
import { SeccionReglas } from './componentes/reglas/SeccionReglas.tsx';
import { PantallaResumen } from './componentes/resumen/PantallaResumen.tsx';
import { crearBancoPreguntas } from './datos/banco-preguntas.ts';
import {
  Partida,
  validarAlias,
  type ResultadoPartida,
} from './dominio/index.ts';
import {
  obtenerClasificacion,
  registrarResultadoPartida,
} from './servicios/resultados.servicio.ts';
import {
  sonarAcierto,
  sonarError,
  sonarMeta,
  sonarSeleccion,
} from './utilidades/efectos-sonido.ts';

type EstadoPantalla = 'INICIO' | 'JUGANDO' | 'RESUMEN';

export default function App() {
  const [tabActiva, setTabActiva] = useState<PestanaPrincipal>('jugar');
  const [pantalla, setPantalla] = useState<EstadoPantalla>('INICIO');
  const [aliasInput, setAliasInput] = useState('');
  const [errorAlias, setErrorAlias] = useState<string | null>(null);
  const [sonidoActivo, setSonidoActivo] = useState(true);

  const [partida, setPartida] = useState<Partida | null>(null);
  const [, setVersionPartida] = useState(0);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<number | null>(null);
  const [errorSeleccion, setErrorSeleccion] = useState<string | null>(null);

  const [clasificacion, setClasificacion] = useState<ResultadoPartida[]>([]);
  const [todosResultados, setTodosResultados] = useState<ResultadoPartida[]>([]);
  const [totalPartidas, setTotalPartidas] = useState(0);
  const [cargandoClasificacion, setCargandoClasificacion] = useState(true);
  const [errorClasificacion, setErrorClasificacion] = useState<string | null>(null);

  const [guardandoResultado, setGuardandoResultado] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  const [registroGuardado, setRegistroGuardado] = useState<ResultadoPartida | null>(null);

  const aliasInputRef = useRef<HTMLInputElement>(null);
  const bloqueoTransicionRef = useRef(false);
  const envioEnCursoRef = useRef(false);

  const cargarClasificacion = useCallback(async () => {
    setCargandoClasificacion(true);
    setErrorClasificacion(null);
    try {
      const data = await obtenerClasificacion();
      setClasificacion(data.clasificacion);
      setTodosResultados(data.resultados);
      setTotalPartidas(data.totalPartidas);
    } catch (err) {
      setErrorClasificacion(
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con el archivo de resultados.',
      );
    } finally {
      setCargandoClasificacion(false);
    }
  }, []);

  useEffect(() => {
    void cargarClasificacion();
  }, [cargarClasificacion]);

  const iniciarPartidaConAlias = useCallback((aliasCrudo: string) => {
    const validacion = validarAlias(aliasCrudo);
    if (!validacion.valido) {
      setErrorAlias(validacion.error ?? 'Alias inválido.');
      aliasInputRef.current?.focus();
      return;
    }

    const nuevaPartida = new Partida(validacion.aliasLimpio, crearBancoPreguntas());
    setAliasInput(validacion.aliasLimpio);
    setErrorAlias(null);
    setPartida(nuevaPartida);
    setVersionPartida((v) => v + 1);
    setOpcionSeleccionada(null);
    setErrorSeleccion(null);
    setGuardandoResultado(false);
    setErrorGuardado(null);
    setRegistroGuardado(null);
    bloqueoTransicionRef.current = false;
    envioEnCursoRef.current = false;
    setTabActiva('jugar');
    setPantalla('JUGANDO');
  }, []);

  const manejarSubmitInicio = (e: FormEvent) => {
    e.preventDefault();
    iniciarPartidaConAlias(aliasInput);
  };

  const guardarPartidaTerminada = useCallback(async (partidaActual: Partida) => {
    if (!partidaActual.estaTerminada || partidaActual.yaGuardada || envioEnCursoRef.current) {
      return;
    }

    envioEnCursoRef.current = true;
    setGuardandoResultado(true);
    setErrorGuardado(null);

    try {
      const data = await registrarResultadoPartida({
        alias: partidaActual.alias,
        aciertos: partidaActual.aciertos,
        puntaje: partidaActual.puntaje,
      });

      partidaActual.marcarComoGuardada();
      setVersionPartida((v) => v + 1);
      setRegistroGuardado(data.guardado);
      setClasificacion(data.clasificacion);
      setTodosResultados(data.resultados);
      setTotalPartidas(data.totalPartidas);
      setErrorClasificacion(null);
    } catch (err) {
      setErrorGuardado(
        err instanceof Error
          ? err.message
          : 'Error al guardar el resultado. El historial existente no fue modificado.',
      );
    } finally {
      envioEnCursoRef.current = false;
      setGuardandoResultado(false);
    }
  }, []);

  const indicePreguntaActual = partida?.indicePreguntaActual ?? -1;

  useEffect(() => {
    bloqueoTransicionRef.current = false;
  }, [indicePreguntaActual, pantalla]);

  const manejarRetroceder = useCallback(() => {
    if (!partida || bloqueoTransicionRef.current) return;
    if (partida.retroceder()) {
      bloqueoTransicionRef.current = true;
      setOpcionSeleccionada(null);
      setErrorSeleccion(null);
      setVersionPartida((v) => v + 1);
      sonarSeleccion(sonidoActivo);
    }
  }, [partida, sonidoActivo]);

  const manejarConfirmarYAvanzar = useCallback(() => {
    const actual = partida?.preguntaActual;
    if (!partida || !actual || bloqueoTransicionRef.current) return;

    // Si el usuario retrocedió a una pregunta ya respondida, simplemente avanza sin re-evaluar ni sonar de nuevo
    if (partida.preguntaActualRespondida()) {
      bloqueoTransicionRef.current = true;
      partida.avanzar();
      setOpcionSeleccionada(null);
      setErrorSeleccion(null);
      setVersionPartida((v) => v + 1);

      if (partida.estaTerminada && !partida.preguntaActual) {
        sonarMeta(sonidoActivo);
        setPantalla('RESUMEN');
        void guardarPartidaTerminada(partida);
      } else {
        sonarSeleccion(sonidoActivo);
      }
      return;
    }

    if (opcionSeleccionada === null) {
      setErrorSeleccion('Selecciona una de las cuatro opciones antes de continuar.');
      return;
    }

    bloqueoTransicionRef.current = true;
    const resultado = partida.responder(opcionSeleccionada, actual.id);
    if (resultado.esCorrecta) {
      sonarAcierto(sonidoActivo);
    } else {
      sonarError(sonidoActivo);
    }

    partida.avanzar();
    setOpcionSeleccionada(null);
    setErrorSeleccion(null);
    setVersionPartida((v) => v + 1);

    if (partida.estaTerminada && !partida.preguntaActual) {
      sonarMeta(sonidoActivo);
      setPantalla('RESUMEN');
      void guardarPartidaTerminada(partida);
    }
  }, [guardarPartidaTerminada, opcionSeleccionada, partida, sonidoActivo]);

  useEffect(() => {
    if (tabActiva !== 'jugar' || pantalla !== 'JUGANDO' || !partida?.preguntaActual) {
      return;
    }

    const manejarTecla = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      const bloqueada = partida.preguntaActualRespondida();

      if (!bloqueada && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        setOpcionSeleccionada(Number(e.key) - 1);
        setErrorSeleccion(null);
        sonarSeleccion(sonidoActivo);
        return;
      }

      if (!bloqueada && e.key === 'ArrowDown') {
        e.preventDefault();
        setOpcionSeleccionada((prev) => (prev === null ? 0 : (prev + 1) % 4));
        setErrorSeleccion(null);
        sonarSeleccion(sonidoActivo);
        return;
      }

      if (!bloqueada && e.key === 'ArrowUp') {
        e.preventDefault();
        setOpcionSeleccionada((prev) => (prev === null ? 3 : (prev + 3) % 4));
        setErrorSeleccion(null);
        sonarSeleccion(sonidoActivo);
        return;
      }

      if (e.key === 'Enter' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        manejarConfirmarYAvanzar();
      }
    };

    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [manejarConfirmarYAvanzar, pantalla, partida, sonidoActivo, tabActiva]);

  const volverAlInicio = () => {
    setTabActiva('jugar');
    setPantalla('INICIO');
    setPartida(null);
    setOpcionSeleccionada(null);
    setErrorSeleccion(null);
    setErrorAlias(null);
    setErrorGuardado(null);
    setRegistroGuardado(null);
    bloqueoTransicionRef.current = false;
    window.setTimeout(() => {
      aliasInputRef.current?.focus();
    }, 30);
  };

  const alternarSonido = () => {
    const proximo = !sonidoActivo;
    setSonidoActivo(proximo);
    sonarSeleccion(proximo);
  };

  const preguntaActual = partida?.preguntaActual ?? null;
  const respuestaPreviaActual =
    partida && preguntaActual
      ? partida.obtenerRespuestaDe(preguntaActual.id)
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#0E1014] text-[#F4F4F5]">
      <EncabezadoNavegacion
        tabActiva={tabActiva}
        onCambiarTab={setTabActiva}
        onNuevaPartida={volverAlInicio}
      />

      <main className="flex-1 max-w-[1060px] w-full mx-auto px-4 sm:px-6 py-8">
        {tabActiva === 'jugar' && (
          <div id="zona-juego" className="space-y-6">
            {pantalla === 'INICIO' && (
              <PantallaInicio
                aliasInput={aliasInput}
                errorAlias={errorAlias}
                sonidoActivo={sonidoActivo}
                aliasInputRef={aliasInputRef}
                onCambioAlias={(valor) => {
                  setAliasInput(valor);
                  if (errorAlias) setErrorAlias(null);
                }}
                onAlternarSonido={alternarSonido}
                onIniciarPartida={manejarSubmitInicio}
              />
            )}

            {pantalla === 'JUGANDO' && partida && preguntaActual && (
              <PantallaJuego
                partida={partida}
                preguntaActual={preguntaActual}
                opcionSeleccionada={
                  respuestaPreviaActual
                    ? respuestaPreviaActual.seleccion
                    : opcionSeleccionada
                }
                yaRespondida={Boolean(respuestaPreviaActual)}
                errorSeleccion={errorSeleccion}
                sonidoActivo={sonidoActivo}
                onSeleccionarOpcion={(indice) => {
                  if (respuestaPreviaActual) return;
                  setOpcionSeleccionada(indice);
                  if (errorSeleccion) setErrorSeleccion(null);
                  sonarSeleccion(sonidoActivo);
                }}
                onAlternarSonido={alternarSonido}
                onRetroceder={manejarRetroceder}
                onConfirmarYAvanzar={manejarConfirmarYAvanzar}
              />
            )}

            {pantalla === 'RESUMEN' && partida && (
              <PantallaResumen
                partida={partida}
                guardandoResultado={guardandoResultado}
                errorGuardado={errorGuardado}
                registroGuardado={registroGuardado}
                onReintentarGuardado={() => void guardarPartidaTerminada(partida)}
                onVolverAJugarMismoAlias={() => iniciarPartidaConAlias(partida.alias)}
                onJugarOtroAlias={volverAlInicio}
                onVerClasificacion={() => setTabActiva('clasificacion')}
              />
            )}
          </div>
        )}

        {tabActiva === 'clasificacion' && (
          <TablaClasificacion
            clasificacion={clasificacion}
            todosResultados={todosResultados}
            totalPartidas={totalPartidas}
            cargando={cargandoClasificacion}
            error={errorClasificacion}
            consecutivoReciente={registroGuardado?.consecutivo ?? null}
            enJuego={pantalla === 'JUGANDO'}
            onReintentar={() => void cargarClasificacion()}
            onIrAJugar={() => setTabActiva('jugar')}
          />
        )}

        {tabActiva === 'reglas' && (
          <SeccionReglas
            enJuego={pantalla === 'JUGANDO'}
            onIrAJugar={() => setTabActiva('jugar')}
          />
        )}
      </main>
    </div>
  );
}
