import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Estado, Evento, Jugador } from './tipos.ts';
import { aplicar, buscarGanadores, estadoInicial, REGLAS, segundosDeFragmento, vistaPublica } from './royale.ts';

const jugar = (...evs: Evento[]): Estado => evs.reduce(aplicar, estadoInicial);
const entrar = (id: string): Evento => ({ tipo: 'entrar', id, nombre: id });
const responder = (id: string, opcion: number, reaccionMs = 500): Evento => ({ tipo: 'responder', id, opcion, reaccionMs });
const enRonda = () => jugar(entrar('ana'), entrar('beto'), { tipo: 'empezarRonda', correcta: 2 });
const jugador = (id: string, x: Partial<Jugador> = {}): Jugador =>
  ({ id, nombre: id, vidas: 2, aciertos: 0, tiempoMs: 0, eliminadoEn: null, ...x });

test('se entra una sola vez y con dos vidas', () => {
  const e = jugar(entrar('ana'), entrar('ana'));
  assert.equal(e.jugadores.length, 1);
  assert.equal(e.jugadores[0]?.vidas, 2);
});

test('la sala tiene un máximo', () => {
  const e = jugar(...Array.from({ length: REGLAS.maxJugadores + 5 }, (_, i) => entrar('j' + i)));
  assert.equal(e.jugadores.length, REGLAS.maxJugadores);
});

test('no empieza con una sola persona', () => {
  assert.equal(jugar(entrar('ana'), { tipo: 'empezarRonda', correcta: 0 }).fase, 'sala');
});

test('nadie entra ni sale de una partida empezada', () => {
  const e = enRonda();
  assert.equal(aplicar(e, entrar('caro')), e);
  assert.equal(aplicar(e, { tipo: 'salir', id: 'ana' }), e);
});

test('vale la primera respuesta: no se puede cambiar', () => {
  const e = [responder('ana', 1), responder('ana', 2)].reduce(aplicar, enRonda());
  assert.equal(e.respuestas.get('ana')?.opcion, 1);
});

test('ignora respuestas inválidas o de desconocidos', () => {
  const e = enRonda();
  for (const ev of [responder('nadie', 2), responder('ana', 9), responder('ana', 1.5), responder('ana', 2, -1), responder('ana', 2, NaN)]) {
    assert.equal(aplicar(e, ev), e);
  }
});

test('un eliminado no puede responder', () => {
  const e: Estado = { ...enRonda(), jugadores: [jugador('ana', { vidas: 0, eliminadoEn: 1 }), jugador('beto')] };
  assert.equal(aplicar(e, responder('ana', 2)), e);
});

test('la respuesta correcta no sale del servidor durante la ronda', () => {
  const e = aplicar(enRonda(), responder('ana', 1));
  const vista = vistaPublica(e);
  assert.equal(vista.correcta, null);
  assert.deepEqual(vista.contestaron, ['ana']);
  assert.ok(!('respuestas' in vista));
  assert.equal(vistaPublica({ ...e, fase: 'revelando' }).correcta, 2);
});

test('gana el último en pie', () => {
  assert.deepEqual(buscarGanadores([jugador('ana', { vidas: 1 }), jugador('beto', { vidas: 0, eliminadoEn: 3, aciertos: 9 })], 3), ['ana']);
  assert.deepEqual(buscarGanadores([jugador('ana'), jugador('beto')], 3), []);
});

test('si caen todos juntos: más aciertos, después más rápido', () => {
  const caido = (id: string, aciertos: number, tiempoMs: number, eliminadoEn = 7) => jugador(id, { vidas: 0, aciertos, tiempoMs, eliminadoEn });
  assert.deepEqual(buscarGanadores([caido('ana', 5, 100), caido('beto', 6, 900)], 7), ['beto']);
  assert.deepEqual(buscarGanadores([caido('ana', 6, 800), caido('beto', 6, 900)], 7), ['ana']);
  assert.deepEqual(buscarGanadores([caido('ana', 6, 900), caido('beto', 6, 900)], 7), ['ana', 'beto']);
  assert.deepEqual(buscarGanadores([caido('ana', 1, 900), caido('viejo', 6, 1, 4)], 7), ['ana']);
});

test('al llegar al tope de rondas se define por desempate', () => {
  assert.deepEqual(buscarGanadores([jugador('ana', { aciertos: 39 }), jugador('beto', { aciertos: 40 })], REGLAS.maxRondas), ['beto']);
});

test('el fragmento se acorta hasta 2 segundos', () => {
  assert.deepEqual([1, 5, 9, 30].map(segundosDeFragmento), [10, 6, 2, 2]);
});
