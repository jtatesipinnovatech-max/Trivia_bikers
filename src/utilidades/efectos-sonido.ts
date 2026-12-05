let audioCtx: AudioContext | null = null;

function obtenerContexto(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function reproducirTono(
  frecuencia: number,
  duracionSeg: number,
  tipo: OscillatorType = 'triangle',
  volumen = 0.06,
  retrasoSeg = 0,
): void {
  const ctx = obtenerContexto();
  if (!ctx) return;

  const inicio = ctx.currentTime + retrasoSeg;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = tipo;
  osc.frequency.setValueAtTime(frecuencia, inicio);

  gain.gain.setValueAtTime(0.0001, inicio);
  gain.gain.exponentialRampToValueAtTime(volumen, inicio + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, inicio + duracionSeg);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(inicio);
  osc.stop(inicio + duracionSeg + 0.02);
}

export function sonarSeleccion(habilitado: boolean): void {
  if (!habilitado) return;
  reproducirTono(320, 0.06, 'sine', 0.04);
}

export function sonarAcierto(habilitado: boolean): void {
  if (!habilitado) return;
  reproducirTono(523.25, 0.11, 'triangle', 0.065, 0);
  reproducirTono(659.25, 0.17, 'triangle', 0.075, 0.08);
}

export function sonarError(habilitado: boolean): void {
  if (!habilitado) return;
  reproducirTono(210, 0.14, 'sawtooth', 0.04, 0);
  reproducirTono(155, 0.2, 'sawtooth', 0.035, 0.1);
}

export function sonarMeta(habilitado: boolean): void {
  if (!habilitado) return;
  reproducirTono(523.25, 0.1, 'triangle', 0.05, 0.24);
  reproducirTono(659.25, 0.1, 'triangle', 0.06, 0.33);
  reproducirTono(783.99, 0.22, 'triangle', 0.07, 0.42);
}
