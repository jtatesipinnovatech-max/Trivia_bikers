import express from 'express';
import {
  ErrorPersistencia,
  ErrorValidacionEntrada,
} from './errores-persistencia.ts';
import {
  obtenerEstadoClasificacion,
  registrarResultadoEnAlmacen,
  verificarSaludAlmacen,
} from './servicio-resultados.ts';

export function crearAplicacionServidor() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const salud = await verificarSaludAlmacen();
      res.json(salud);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No se pudo conectar con el almacenamiento de resultados.';
      res.status(500).json({ ok: false, error: message });
    }
  });

  app.get('/api/results', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const estado = await obtenerEstadoClasificacion();
      res.json(estado);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado al cargar la clasificación.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/results', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const { alias, aciertos, puntaje } = req.body ?? {};
      const resultado = await registrarResultadoEnAlmacen({
        alias,
        aciertos,
        puntaje,
      });
      res.status(201).json(resultado);
    } catch (error) {
      if (error instanceof ErrorPersistencia) {
        res.status(500).json({ error: error.message });
        return;
      }
      if (error instanceof ErrorValidacionEntrada) {
        res.status(400).json({ error: error.message });
        return;
      }
      const message =
        error instanceof Error ? error.message : 'Datos de partida inválidos.';
      res.status(400).json({ error: message });
    }
  });

  return app;
}
