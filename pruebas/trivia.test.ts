import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  ordenarClasificacion,
  Partida,
  siguienteConsecutivo,
  validarAlias,
  type ResultadoPartida,
} from '../src/dominio/index.ts';
import { crearBancoPreguntas } from '../src/datos/banco-preguntas.ts';
import {
  cargarResultados,
  ErrorPersistencia,
  guardarResultado,
} from '../servidor/repositorio-resultados.ts';

describe('Pruebas unitarias mínimas de la lógica de trivia (U1 - U3)', () => {
  it('U1: En una partida nueva, una respuesta correcta aumenta aciertos en 1 y puntaje en 10', () => {
    const banco = crearBancoPreguntas();
    const partida = new Partida('Luna', banco);
    const primera = partida.preguntaActual!;

    const resultado = partida.responder(primera.opcionCorrecta);

    assert.equal(resultado.esCorrecta, true);
    assert.equal(partida.aciertos, 1);
    assert.equal(partida.errores, 0);
    assert.equal(partida.puntaje, 10);
  });

  it('U2: Una respuesta incorrecta no aumenta los aciertos ni el puntaje', () => {
    const banco = crearBancoPreguntas();
    const partida = new Partida('Mateo', banco);
    const primera = partida.preguntaActual!;
    const opcionIncorrecta = (primera.opcionCorrecta + 1) % 4;

    const resultado = partida.responder(opcionIncorrecta);

    assert.equal(resultado.esCorrecta, false);
    assert.equal(partida.aciertos, 0);
    assert.equal(partida.errores, 1);
    assert.equal(partida.puntaje, 0);
  });

  it('U3: Registrar dos veces la misma respuesta correcta mantiene 1 acierto y 10 puntos', () => {
    const banco = crearBancoPreguntas();
    const partida = new Partida('Sofía', banco);
    const primera = partida.preguntaActual!;

    const primerIntento = partida.responder(primera.opcionCorrecta);
    const segundoIntento = partida.responder(primera.opcionCorrecta);

    assert.equal(primerIntento.yaRespondida, false);
    assert.equal(segundoIntento.yaRespondida, true);
    assert.equal(partida.aciertos, 1);
    assert.equal(partida.puntaje, 10);
  });
});

describe('Validación de alias, puntajes extremos y clasificación Top 5', () => {
  it('RF1: Valida alias recortando espacios y rechazando vacíos o fuera de rango', () => {
    assert.equal(validarAlias('').valido, false);
    assert.equal(validarAlias('   ').valido, false);
    assert.equal(validarAlias('A').valido, false);
    assert.equal(validarAlias('A'.repeat(21)).valido, false);

    const ok = validarAlias('  Luna  ');
    assert.equal(ok.valido, true);
    assert.equal(ok.aliasLimpio, 'Luna');
  });

  it('RF4: Calcula correctamente partidas de 0, 70 y 100 puntos', () => {
    const banco = crearBancoPreguntas();

    const pCero = new Partida('Jugador0', banco);
    for (const q of banco) {
      pCero.responder((q.opcionCorrecta + 1) % 4);
      pCero.avanzar();
    }
    assert.equal(pCero.estaTerminada, true);
    assert.equal(pCero.aciertos, 0);
    assert.equal(pCero.errores, 10);
    assert.equal(pCero.puntaje, 0);

    const pLuna = new Partida('Luna', banco);
    banco.forEach((q, idx) => {
      if (idx < 7) {
        pLuna.responder(q.opcionCorrecta);
      } else {
        pLuna.responder((q.opcionCorrecta + 1) % 4);
      }
      pLuna.avanzar();
    });
    assert.equal(pLuna.estaTerminada, true);
    assert.equal(pLuna.aciertos, 7);
    assert.equal(pLuna.errores, 3);
    assert.equal(pLuna.puntaje, 70);

    const pCien = new Partida('Jugador100', banco);
    for (const q of banco) {
      pCien.responder(q.opcionCorrecta);
      pCien.avanzar();
    }
    assert.equal(pCien.estaTerminada, true);
    assert.equal(pCien.aciertos, 10);
    assert.equal(pCien.errores, 0);
    assert.equal(pCien.puntaje, 100);
  });

  it('RF3 / RF5: Impide avanzar sin responder y rechaza registrar partidas incompletas', () => {
    const banco = crearBancoPreguntas();
    const partida = new Partida('Valeria', banco);

    assert.equal(partida.avanzar(), false);
    assert.throws(() => partida.generarRegistro(1));
  });

  it('Navegación hacia atrás: retroceder() permite volver a la pregunta anterior sin duplicar puntaje', () => {
    const banco = crearBancoPreguntas();
    const partida = new Partida('Carlos', banco);
    const primera = partida.preguntaActual!;

    assert.equal(partida.retroceder(), false);
    partida.responder(primera.opcionCorrecta);
    assert.equal(partida.avanzar(), true);
    assert.equal(partida.numeroPreguntaActual, 2);

    assert.equal(partida.retroceder(), true);
    assert.equal(partida.numeroPreguntaActual, 1);
    partida.responder(primera.opcionCorrecta);
    assert.equal(partida.aciertos, 1);
    assert.equal(partida.puntaje, 10);
  });

  it('RF6 / P5: Ordena las 5 mejores partidas de mayor a menor y desempata por registro previo', () => {
    const registros: ResultadoPartida[] = [
      { consecutivo: 1, alias: 'Ana', aciertos: 5, puntaje: 50 },
      { consecutivo: 2, alias: 'Luis', aciertos: 9, puntaje: 90 },
      { consecutivo: 3, alias: 'Carlos', aciertos: 9, puntaje: 90 },
      { consecutivo: 4, alias: 'Elena', aciertos: 2, puntaje: 20 },
      { consecutivo: 5, alias: 'Mario', aciertos: 8, puntaje: 80 },
      { consecutivo: 6, alias: 'Nora', aciertos: 10, puntaje: 100 },
    ];

    const top5 = ordenarClasificacion(registros, 5);
    assert.equal(top5.length, 5);
    assert.deepEqual(
      top5.map((r) => ({ alias: r.alias, puntaje: r.puntaje, consecutivo: r.consecutivo })),
      [
        { alias: 'Nora', puntaje: 100, consecutivo: 6 },
        { alias: 'Luis', puntaje: 90, consecutivo: 2 },
        { alias: 'Carlos', puntaje: 90, consecutivo: 3 },
        { alias: 'Mario', puntaje: 80, consecutivo: 5 },
        { alias: 'Ana', puntaje: 50, consecutivo: 1 },
      ],
    );
    assert.equal(siguienteConsecutivo(registros), 7);
  });
});

describe('Persistencia local en JSON (P6 y P7)', () => {
  it('P6 y P7: Inicia vacío si no existe el archivo y protege los datos si el JSON está dañado', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'trivia-test-'));
    const archivo = path.join(dir, 'resultados.json');

    try {
      const inicial = await cargarResultados(archivo);
      assert.deepEqual(inicial, []);

      const g1 = await guardarResultado({ alias: 'Luna', aciertos: 7, puntaje: 70 }, archivo);
      assert.equal(g1.guardado.consecutivo, 1);

      const g2 = await guardarResultado({ alias: 'Mateo', aciertos: 9, puntaje: 90 }, archivo);
      assert.equal(g2.guardado.consecutivo, 2);

      const leidos = await cargarResultados(archivo);
      assert.equal(leidos.length, 2);

      await fs.writeFile(archivo, '{json-corrupto', 'utf-8');
      await assert.rejects(() => cargarResultados(archivo), ErrorPersistencia);
      await assert.rejects(
        () => guardarResultado({ alias: 'Nora', aciertos: 10, puntaje: 100 }, archivo),
        ErrorPersistencia,
      );

      const contenidoIntacto = await fs.readFile(archivo, 'utf-8');
      assert.equal(contenidoIntacto, '{json-corrupto');

      // P5: Historial limpio con 50, 90, 90, 20, 80 y 100 al reiniciar
      const archivoP5 = path.join(dir, 'p5-resultados.json');
      await guardarResultado({ alias: 'P50', aciertos: 5, puntaje: 50 }, archivoP5);
      await guardarResultado({ alias: 'P90A', aciertos: 9, puntaje: 90 }, archivoP5);
      await guardarResultado({ alias: 'P90B', aciertos: 9, puntaje: 90 }, archivoP5);
      await guardarResultado({ alias: 'P20', aciertos: 2, puntaje: 20 }, archivoP5);
      await guardarResultado({ alias: 'P80', aciertos: 8, puntaje: 80 }, archivoP5);
      await guardarResultado({ alias: 'P100', aciertos: 10, puntaje: 100 }, archivoP5);

      const recargado = await cargarResultados(archivoP5);
      const top5 = ordenarClasificacion(recargado, 5);
      assert.deepEqual(
        top5.map((r) => r.alias),
        ['P100', 'P90A', 'P90B', 'P80', 'P50'],
      );

      // P7 fallo de escritura: ruta imposible (dentro de un archivo normal) lanza ErrorPersistencia
      const archivoBloqueo = path.join(dir, 'archivo-normal.txt');
      await fs.writeFile(archivoBloqueo, 'bloqueo', 'utf-8');
      const rutaImposible = path.join(archivoBloqueo, 'resultados.json');
      await assert.rejects(
        () => guardarResultado({ alias: 'Luna', aciertos: 7, puntaje: 70 }, rutaImposible),
        ErrorPersistencia,
      );
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('Vercel sin Supabase: rechaza con ErrorPersistencia claro sin tocar el disco', async () => {
    const { obtenerEstadoClasificacion } = await import('../servidor/servicio-resultados.ts');
    const prevVercel = process.env.VERCEL;
    const prevUrl = process.env.SUPABASE_URL;
    const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    try {
      process.env.VERCEL = '1';
      delete process.env.SUPABASE_URL;
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;
      await assert.rejects(() => obtenerEstadoClasificacion(), ErrorPersistencia);
    } finally {
      if (prevVercel === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prevVercel;
      if (prevUrl === undefined) delete process.env.SUPABASE_URL;
      else process.env.SUPABASE_URL = prevUrl;
      if (prevKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
      else process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
    }
  });
});
