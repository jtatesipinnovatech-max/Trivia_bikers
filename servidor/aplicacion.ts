import express from 'express';
import { ordenarClasificacion } from '../src/dominio/index.ts';
import {
  cargarResultados,
  ErrorPersistencia,
  guardarResultado,
} from './repositorio-resultados.ts';

export function crearAplicacionServidor() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/results', async (_req, res) => {
    try {
      const resultados = await cargarResultados();
      res.json({
        resultados,
        clasificacion: ordenarClasificacion(resultados, 5),
        totalPartidas: resultados.length,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado al cargar la clasificación.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/results', async (req, res) => {
    try {
      const { alias, aciertos, puntaje } = req.body ?? {};
      const resultado = await guardarResultado({ alias, aciertos, puntaje });
      res.status(201).json({
        guardado: resultado.guardado,
        resultados: resultado.resultados,
        clasificacion: resultado.clasificacion,
        totalPartidas: resultado.resultados.length,
      });
    } catch (error) {
      if (error instanceof ErrorPersistencia) {
        res.status(500).json({ error: error.message });
        return;
      }
      const message =
        error instanceof Error ? error.message : 'Datos de partida inválidos.';
      res.status(400).json({ error: message });
    }
  });

  return app;
}
