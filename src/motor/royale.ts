import type { Estado, Evento, Jugador } from './tipos.ts';
import { resolverRonda } from './vidas.ts';

export const REGLAS = {
  vidas: 2,
  opciones: 4,
  minJugadores: 2,
  maxJugadores: 100,
  /** Tope para que una partida entre expertos no sea eterna. */
  maxRondas: 40,
} as const;

export const estadoInicial: Estado = {
  fase: 'sala', ronda: 0, jugadores: [], respuestas: new Map(), correcta: null, ganadores: [],
};

/** Segundos de música: empieza en 10 y baja uno por ronda hasta 2. */
export const segundosDeFragmento = (ronda: number): number => Math.max(2, 11 - ronda);

const opcionValida = (n: number) => Number.isInteger(n) && n >= 0 && n < REGLAS.opciones;

/**
 * El corazón del juego: estado + evento = estado nuevo.
 * Un evento que no corresponde (tarde, repetido, de un eliminado) devuelve el mismo estado.
 */
export function aplicar(e: Estado, ev: Evento): Estado {
  switch (ev.tipo) {
    case 'entrar': {
      if (e.fase !== 'sala' || e.jugadores.length >= REGLAS.maxJugadores) return e;
      if (e.jugadores.some(j => j.id === ev.id)) return e;
      const nuevo: Jugador = {
        id: ev.id, nombre: ev.nombre, vidas: REGLAS.vidas, aciertos: 0, tiempoMs: 0, eliminadoEn: null,
      };
      return { ...e, jugadores: [...e.jugadores, nuevo] };
    }

    case 'salir':
      // Con la partida empezada no se borra a nadie: quien se desconecta no contesta y pierde vidas.
      if (e.fase !== 'sala' || !e.jugadores.some(j => j.id === ev.id)) return e;
      return { ...e, jugadores: e.jugadores.filter(j => j.id !== ev.id) };

    case 'empezarRonda':
      if (e.fase !== 'sala' && e.fase !== 'revelando') return e;
      if (e.jugadores.length < REGLAS.minJugadores || !opcionValida(ev.correcta)) return e;
      return { ...e, fase: 'escuchando', ronda: e.ronda + 1, correcta: ev.correcta, respuestas: new Map() };

    case 'responder': {
      if (e.fase !== 'escuchando' || e.respuestas.has(ev.id)) return e;
      if (!opcionValida(ev.opcion) || !Number.isFinite(ev.reaccionMs) || ev.reaccionMs < 0) return e;
      const j = e.jugadores.find(x => x.id === ev.id);
      if (!j || j.vidas === 0) return e;
      return {
        ...e, respuestas: new Map(e.respuestas).set(ev.id, { opcion: ev.opcion, reaccionMs: ev.reaccionMs }),
      };
    }

    case 'cerrarRonda': {
      if (e.fase !== 'escuchando' || e.correcta === null) return e;
      const jugadores = resolverRonda(e.jugadores, e.respuestas, e.correcta, e.ronda);
      const ganadores = buscarGanadores(jugadores, e.ronda);
      return { ...e, jugadores, ganadores, fase: ganadores.length ? 'final' : 'revelando' };
    }
  }
}

/** Lista vacía si la partida sigue. */
export function buscarGanadores(jugadores: readonly Jugador[], ronda: number): string[] {
  const vivos = jugadores.filter(j => j.vidas > 0);
  if (vivos.length > 1 && ronda < REGLAS.maxRondas) return [];
  // Si cayeron todos juntos, desempatan los que llegaron hasta esta ronda.
  return desempatar(vivos.length ? vivos : jugadores.filter(j => j.eliminadoEn === ronda));
}

/** Más aciertos; a igual cantidad, menos tiempo de reacción. */
function desempatar(finalistas: readonly Jugador[]): string[] {
  const aciertos = Math.max(...finalistas.map(j => j.aciertos));
  const mejores = finalistas.filter(j => j.aciertos === aciertos);
  const tiempo = Math.min(...mejores.map(j => j.tiempoMs));
  return mejores.filter(j => j.tiempoMs === tiempo).map(j => j.id);
}

/**
 * Lo único que puede viajar al navegador. Se arma campo por campo a propósito:
 * un dato secreto que se agregue mañana a Estado no se filtra solo.
 */
export function vistaPublica(e: Estado) {
  const cerrada = e.fase === 'revelando' || e.fase === 'final';
  return {
    fase: e.fase,
    ronda: e.ronda,
    jugadores: e.jugadores,
    contestaron: [...e.respuestas.keys()],
    correcta: cerrada ? e.correcta : null,
    ganadores: e.ganadores,
  };
}
