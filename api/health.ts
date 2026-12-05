import { verificarSaludAlmacen } from '../servidor/servicio-resultados.ts';

interface VercelReq {
  method?: string;
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => {
    json: (body: unknown) => void;
  };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Método no permitido.' });
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  try {
    const salud = await verificarSaludAlmacen();
    res.status(200).json(salud);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'No se pudo conectar con el almacenamiento de resultados.';
    res.status(500).json({ ok: false, error: message });
  }
}
