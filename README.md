# Ruta y Cilindro — Trivia de Motos y Cultura Biker

Aplicación web local de trivia sobre **motociclismo, mecánica y cultura biker** construida para la feria de minijuegos del curso. Presenta diez preguntas de selección única, calcula el puntaje sobre 100, guarda cada partida terminada en un archivo JSON local y muestra la clasificación de las cinco mejores partidas.

## Equipo y temática

- **Nombre del juego:** Ruta y Cilindro
- **Temática:** Motociclismo y cultura biker (marcas, cilindrajes, desempeño, conceptos de mecánica y seguridad/cultura en ruta)
- **Lenguaje y plataforma:** TypeScript en todo el proyecto (interfaz web en React + servidor local Express + pruebas unitarias con `node:test`)
- **Integrantes y aportes:** *(Completar con los nombres del equipo antes de entregar)*
  - Integrante 1: Banco de preguntas, modelo de dominio (`Pregunta`, `Partida`) y pruebas unitarias.
  - Integrante 2: Interfaz web modular accesible por teclado y pestañas de navegación.
  - Integrante 3: Persistencia en JSON, manejo de errores de lectura/escritura y documentación.

## Instalación, ejecución y pruebas

Requisitos previos: Node.js 20+ y npm.

```bash
# 1. Instalar dependencias (no se incluyen en el ZIP)
npm install

# 2. Iniciar la aplicación en modo desarrollo (http://localhost:3000)
npm run dev

# 3. Ejecutar las pruebas unitarias automáticas (sin abrir interfaz)
npm test
```

## Estructura modular y convención de nombres

El proyecto sigue una arquitectura modular en español con separación estricta entre **Interfaz**, **Lógica de dominio** y **Datos**:

- **Carpetas en minúsculas / `kebab-case`** según responsabilidad:
  - `src/dominio/` — Lógica pura sin dependencias de interfaz (`pregunta.entidad.ts`, `partida.entidad.ts`, `clasificacion.servicio.ts`, `index.ts`).
  - `src/datos/` — Banco estático de preguntas y temas (`banco-preguntas.ts`).
  - `src/servicios/` — Cliente HTTP hacia el servidor (`resultados.servicio.ts`).
  - `src/utilidades/` — Utilidades auxiliares (`efectos-sonido.ts`).
  - `src/componentes/` — Componentes React en `PascalCase.tsx` agrupados por dominio visual (`comunes/EncabezadoNavegacion.tsx`, `inicio/PantallaInicio.tsx`, `juego/PantallaJuego.tsx`, `resumen/PantallaResumen.tsx`, `resumen/MedidorPuntaje.tsx`, `resumen/ListaRevisionRespuestas.tsx`, `clasificacion/TablaClasificacion.tsx`, `reglas/SeccionReglas.tsx`).
  - `servidor/` — Servidor Express y persistencia en JSON (`aplicacion.ts`, `repositorio-resultados.ts`).
  - `pruebas/` — Pruebas unitarias automáticas con sufijo `.test.ts` (`trivia.test.ts`).
  - *(Los archivos `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `src/main.tsx`, `src/App.tsx` y `server.ts` conservan su nombre estándar exigido por Vite y Node.js).*

### Estructuras de datos y paradigma

- **Paradigma:** Programación Orientada a Objetos en las entidades `Pregunta` y `Partida`, combinada con funciones puras para validación y ordenamiento.
- **Estructuras utilizadas:** Arreglo tipado de diez objetos `Pregunta`; `Map<number, { seleccion, esCorrecta }>` indexado por `pregunta.id` dentro de `Partida` para impedir puntajes duplicados; y arreglo JSON de `ResultadoPartida` (`{ consecutivo, alias, aciertos, puntaje }`).

### Ubicación y recuperación de los datos

Los resultados se almacenan en el archivo local **`datos/resultados.json`** en la raíz del proyecto.

- Si el archivo no existe todavía (copia limpia), la aplicación inicia vacía sin errores y crea `datos/resultados.json` al terminar la primera partida.
- Al cerrar y volver a abrir la aplicación, el servidor lee `datos/resultados.json` mediante `GET /api/results` y reconstruye la clasificación ordenada por `puntaje` descendente y `consecutivo` ascendente en empates.
- Si el archivo está dañado o falla la escritura, la aplicación informa el error al usuario sin anunciar guardado exitoso ni sobrescribir los datos existentes.

## Resultados de pruebas

### Pruebas manuales (P1 – P7)

| ID | Acción o entrada | Resultado esperado | Estado |
| --- | --- | --- | --- |
| P1 | Intentar iniciar con alias vacío o solo espacios | La partida no inicia y pide un alias de 2 a 20 caracteres | Cumplido |
| P2 | Pulsar Siguiente sin elegir opción; luego elegir y pulsar varias veces | No avanza sin selección; suma solo 10 puntos por pregunta | Cumplido |
| P3 | Terminar partida con 7 aciertos y 3 errores | Muestra 7 aciertos, 3 errores y 70/100; guarda 1 registro | Cumplido |
| P4 | Volver a jugar y responder todo incorrecto | Reinicia desde cero, termina en 0 puntos y conserva la anterior | Cumplido |
| P5 | Con historial vacío, registrar 50, 90, 90, 20, 80 y 100 puntos; reiniciar | Muestra 100, 90 (antes), 90 (después), 80 y 50 | Cumplido |
| P6 | Abrir copia limpia sin `datos/resultados.json` | Abre sin error y guarda la primera partida al completarla | Cumplido |
| P7 | Dañar `datos/resultados.json` o impedir escritura | Muestra mensaje de error claro y no sobrescribe el archivo | Cumplido |

### Pruebas unitarias automáticas (`pruebas/trivia.test.ts`)

Se ejecutan con `npm test` (usa `tsx --test` sobre `node:test`, sin abrir ventanas):

- **U1:** En una partida nueva, una respuesta correcta incrementa `aciertos` en 1 y `puntaje` en 10.
- **U2:** Una respuesta incorrecta mantiene `aciertos` en 0 y `puntaje` en 0.
- **U3:** Registrar dos veces la misma respuesta correcta mantiene 1 acierto y 10 puntos.
- Adicionales: validación de alias, bloqueo de avance sin responder, partidas completas de 0/70/100 puntos, ordenamiento Top 5 con desempate y protección de persistencia ante archivos faltantes o corruptos.
