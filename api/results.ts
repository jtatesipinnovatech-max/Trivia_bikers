import {
  ErrorPersistencia,
  ErrorValidacionEntrada,
} from '../servidor/errores-persistencia.ts';
import {
  obtenerEstadoClasificacion,
  registrarResultadoEnAlmacen,
} from '../servidor/servicio-resultados.ts';

interface VercelReq {
  method?: string;
  body?: unknown;
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => {
    json: (body: unknown) => void;
  };
}

function leerCuerpoJson(rawBody: unknown): Record<string, unknown> {
  if (rawBody === undefined || rawBody === null) {
    return {};
  }
  if (typeof rawBody === 'string') {
    if (!rawBody.trim()) return {};
    const parsed = JSON.parse(rawBody) as unknown;
    return typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>)
      : {};
  }
  if (typeof rawBody === 'object') {
    return rawBody as Record<string, unknown>;
  }
  return {};
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    try {
      const estado = await obtenerEstadoClasificacion();
      res.status(200).json(estado);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado al cargar la clasificación.';
      res.status(500).json({ error: message });
    }
    return;
  }

  if (req.method === 'POST') {
    let cuerpo: Record<string, unknown>;
    try {
      cuerpo = leerCuerpoJson(req.body);
    } catch {
      res.status(400).json({ error: 'El cuerpo de la solicitud no es JSON válido.' });
      return;
    }

    try {
      const resultado = await registrarResultadoEnAlmacen({
        alias: cuerpo.alias,
        aciertos: cuerpo.aciertos,
        puntaje: cuerpo.puntaje,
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
    return;
  }

  res.setHeader('Allow', 'GET, POST');
  res.status(405).json({ error: 'Método no permitido.' });
}
