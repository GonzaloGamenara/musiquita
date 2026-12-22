import type { Jugador, Respuestas } from './tipos.ts';

/**
 * Aplica el resultado de una ronda a cada jugador.
 *
 * - Quien ya estaba eliminado queda igual.
 * - Quien acertó suma un acierto y su tiempo de reacción.
 * - Quien falló, o no contestó, pierde una vida.
 * - Quien se queda sin vidas queda eliminado en esta ronda.
 *
 * Devuelve una lista nueva, en el mismo orden, sin modificar la que recibe.
 */
export function resolverRonda(
  jugadores: readonly Jugador[],
  respuestas: Respuestas,
  correcta: number,
  ronda: number,
): Jugador[] {
  // Esta la escribís vos. Los tests están en vidas.test.ts.
  throw new Error('resolverRonda: falta escribirla');
}
