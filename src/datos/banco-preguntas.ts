import { Pregunta, type PreguntaDefinicion } from '../dominio/index.ts';

export const TEMAS_TRIVIA: readonly string[] = [
  'Marcas históricas (Ducati, Honda, Yamaha, Suzuki, Kawasaki)',
  'Cilindrajes y arquitectura de motores',
  'Torque, potencia y desempeño en ruta',
  'Mecánica básica, frenos ABS y transmisión',
  'Cultura biker, equipamiento ATGATT y señales en carretera',
];

export const DEFINICIONES_PREGUNTAS: readonly PreguntaDefinicion[] = [
  {
    id: 1,
    enunciado:
      '¿De qué país es originaria la histórica marca de motocicletas Ducati, reconocida por su distribución desmodrómica y su color rojo?',
    opciones: ['Italia', 'Alemania', 'Japón', 'Reino Unido'],
    opcionCorrecta: 0,
    datoCurioso:
      'Ducati nació en Bolonia, Italia, en 1926 y se consolidó como referente mundial en motos deportivas y superbikes.',
  },
  {
    id: 2,
    enunciado:
      '¿Qué mide exactamente el cilindraje (expresado en centímetros cúbicos o cc) de una motocicleta?',
    opciones: [
      'La capacidad máxima del tanque de combustible',
      'El peso total del bloque del motor en seco',
      'El volumen total desplazado por los pistones dentro de los cilindros',
      'La presión de aire recomendada en las llantas',
    ],
    opcionCorrecta: 2,
    datoCurioso:
      'Por ejemplo, una moto bicilíndrica de 650 cc tiene aproximadamente 325 cc de desplazamiento en cada cilindro.',
  },
  {
    id: 3,
    enunciado:
      'En la ficha técnica de una moto, ¿qué diferencia principal existe entre el torque (par motor) y la potencia (HP o CV)?',
    opciones: [
      'El torque solo se mide en motos eléctricas y la potencia en gasolina',
      'El torque impulsa la fuerza y aceleración inicial; la potencia sostiene la velocidad máxima',
      'Ambos términos representan exactamente la misma magnitud física',
      'La potencia indica el consumo promedio de combustible por kilómetro',
    ],
    opcionCorrecta: 1,
    datoCurioso:
      'Un motor con buen torque en bajas revoluciones responde con fuerza al salir de curvas o subir pendientes sin exigir tanto cambio.',
  },
  {
    id: 4,
    enunciado:
      'En un motor de cuatro tiempos, ¿cuál es el orden correcto de las fases de funcionamiento?',
    opciones: [
      'Compresión, admisión, escape y combustión',
      'Admisión, escape, compresión y lubricación',
      'Combustión, admisión, compresión y refrigeración',
      'Admisión, compresión, combustión (expansión) y escape',
    ],
    opcionCorrecta: 3,
    datoCurioso:
      'Durante estas cuatro carreras del pistón, el cigüeñal completa dos vueltas completas para producir un ciclo de trabajo.',
  },
  {
    id: 5,
    enunciado:
      '¿Cuál es la función principal del sistema de frenos ABS en una motocicleta?',
    opciones: [
      'Evitar que las ruedas se bloqueen en una frenada brusca y conservar la estabilidad',
      'Incrementar la velocidad punta en autopista',
      'Reemplazar el uso del freno trasero en todo momento',
      'Reducir la temperatura del aceite dentro del cárter',
    ],
    opcionCorrecta: 0,
    datoCurioso:
      'El ABS modula la presión hidráulica varias veces por segundo para impedir el deslizamiento de la llanta sobre asfalto seco o mojado.',
  },
  {
    id: 6,
    enunciado:
      '¿Qué elemento de la transmisión final requiere revisión periódica de tensión (holgura) y lubricación en la mayoría de motos naked y deportivas?',
    opciones: [
      'El eje cardánico sellado',
      'El alternador trifásico',
      'La cadena de transmisión',
      'El radiador de aluminio',
    ],
    opcionCorrecta: 2,
    datoCurioso:
      'Una cadena demasiado tensa desgasta los piñones y rodamientos; demasiado floja puede salirse o golpear el basculante.',
  },
  {
    id: 7,
    enunciado:
      '¿Qué grupo reúne únicamente a los cuatro fabricantes japoneses más reconocidos de motocicletas?',
    opciones: [
      'Honda, Yamaha, Triumph y Kawasaki',
      'Honda, Yamaha, Suzuki y Kawasaki',
      'Yamaha, Suzuki, KTM y Honda',
      'Kawasaki, BMW, Honda y Suzuki',
    ],
    opcionCorrecta: 1,
    datoCurioso:
      'En el mundo del motociclismo se les conoce históricamente como los "Cuatro Grandes" de Japón por su dominio en producción y competición.',
  },
  {
    id: 8,
    enunciado:
      '¿Qué consecuencia provoca rodar con la presión de las llantas muy por debajo de lo indicado por el fabricante?',
    opciones: [
      'Aumenta la altura libre del asiento en cinco centímetros',
      'Mejora automáticamente el drenaje de agua bajo lluvia intensa',
      'Bloquea la caja de velocidades en marchas altas',
      'Genera desgaste irregular, inestabilidad en curva y riesgo de dañar el rin',
    ],
    opcionCorrecta: 3,
    datoCurioso:
      'Revisar la presión en frío antes de salir a rodar alarga la vida del neumático y mantiene precisa la respuesta de la dirección.',
  },
  {
    id: 9,
    enunciado: 'En la cultura biker, ¿qué significa la sigla en inglés ATGATT?',
    opciones: [
      'Usar todo el equipo de protección en todo momento (All The Gear, All The Time)',
      'Acelerar a fondo en todas las rectas del recorrido',
      'Rodar únicamente en caravana durante los fines de semana',
      'Cambiar el sistema de escape antes de cada viaje largo',
    ],
    opcionCorrecta: 0,
    datoCurioso:
      'Promueve llevar siempre casco certificado, chaqueta con protecciones, guantes, pantalón resistente y botas, incluso en trayectos cortos.',
  },
  {
    id: 10,
    enunciado:
      'Cuando dos motociclistas se cruzan en carretera y uno extiende dos dedos hacia el suelo con la mano izquierda, ¿qué expresa ese gesto?',
    opciones: [
      'Ordena detenerse de inmediato en el próximo retorno',
      'Advierte que la moto contraria tiene una falla eléctrica',
      'Es un saludo biker deseando que ambas llantas sigan seguras sobre el asfalto',
      'Solicita paso obligatorio por el carril derecho',
    ],
    opcionCorrecta: 2,
    datoCurioso:
      'El clásico saludo de los dos dedos hacia abajo simboliza las dos ruedas en tierra y la hermandad entre viajeros.',
  },
];

export function crearBancoPreguntas(): Pregunta[] {
  return DEFINICIONES_PREGUNTAS.map((def) => new Pregunta(def));
}
