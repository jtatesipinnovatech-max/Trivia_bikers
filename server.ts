import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearAplicacionServidor } from './servidor/aplicacion.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function iniciarServidor() {
  const app = crearAplicacionServidor();
  const puerto = Number(process.env.PORT ?? 3000);
  const esProduccion = process.env.NODE_ENV === 'production';

  if (!esProduccion) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const carpetaDist = path.resolve(__dirname, 'dist');
    if (fs.existsSync(carpetaDist)) {
      app.use(express.static(carpetaDist));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(carpetaDist, 'index.html'));
      });
    }
  }

  app.listen(puerto, '0.0.0.0', () => {
    console.log(`Servidor de Ruta y Cilindro escuchando en http://0.0.0.0:${puerto}`);
  });
}

if (process.argv[1] === __filename) {
  iniciarServidor().catch((err) => {
    console.error('Error al iniciar el servidor:', err);
    process.exit(1);
  });
}
