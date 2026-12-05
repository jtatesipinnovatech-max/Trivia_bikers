-- Ejecuta este script en el SQL Editor de tu proyecto en Supabase
-- Crea la tabla de resultados para la trivia Ruta y Cilindro

CREATE TABLE IF NOT EXISTS public.resultados (
  consecutivo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  alias TEXT NOT NULL CHECK (char_length(btrim(alias)) BETWEEN 2 AND 20),
  aciertos INTEGER NOT NULL CHECK (aciertos BETWEEN 0 AND 10),
  puntaje INTEGER NOT NULL CHECK (puntaje BETWEEN 0 AND 100 AND puntaje = aciertos * 10),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resultados_clasificacion
  ON public.resultados (puntaje DESC, consecutivo ASC);

-- Activamos Row Level Security sin políticas públicas:
-- Solo el servidor (Vercel / Express con SUPABASE_SERVICE_ROLE_KEY) puede leer y escribir.
ALTER TABLE public.resultados ENABLE ROW LEVEL SECURITY;
