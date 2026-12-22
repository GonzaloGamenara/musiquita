import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Evento, Jugador, Respuesta } from './tipos.ts';
import { aplicar, estadoInicial } from './royale.ts';
import { resolverRonda } from './vidas.ts';

const CORRECTA = 2, RONDA = 5;
const jugador = (id: string, x: Partial<Jugador> = {}): Jugador =>
  ({ id, nombre: id, vidas: 2, aciertos: 0, tiempoMs: 0, eliminadoEn: null, ...x });
const resolver = (js: Jugador[], rs: Record<string, Respuesta>) =>
  resolverRonda(js, new Map(Object.entries(rs)), CORRECTA, RONDA);

test('1. acertar suma un acierto y el tiempo, sin tocar las vidas', () => {
  const [ana] = resolver([jugador('ana', { aciertos: 3, tiempoMs: 1000 })], { ana: { opcion: CORRECTA, reaccionMs: 400 } });
  assert.deepEqual(ana, jugador('ana', { aciertos: 4, tiempoMs: 1400 }));
});

test('2. fallar resta una vida y no suma tiempo', () => {
  const [ana] = resolver([jugador('ana')], { ana: { opcion: 0, reaccionMs: 400 } });
  assert.deepEqual(ana, jugador('ana', { vidas: 1 }));
});

test('3. no contestar es fallar', () => {
  const [ana] = resolver([jugador('ana')], {});
  assert.deepEqual(ana, jugador('ana', { vidas: 1 }));
});

test('4. al perder la última vida queda anotada la ronda', () => {
  const [ana] = resolver([jugador('ana', { vidas: 1 })], {});
  assert.deepEqual(ana, jugador('ana', { vidas: 0, eliminadoEn: RONDA }));
});

test('5. un eliminado no cambia más', () => {
  const caido = jugador('ana', { vidas: 0, eliminadoEn: 3 });
  assert.deepEqual(resolver([caido], {}), [caido]);
});

test('6. no modifica lo que recibe y respeta el orden', () => {
  const antes = [jugador('ana'), jugador('beto')];
  antes.forEach(Object.freeze);
  Object.freeze(antes);
  const despues = resolver(antes, { beto: { opcion: CORRECTA, reaccionMs: 100 } });
  assert.deepEqual(despues.map(j => [j.id, j.vidas]), [['ana', 1], ['beto', 2]]);
});

test('7. partida completa: Ana acierta siempre y Beto nunca', () => {
  const ronda: Evento[] = [
    { tipo: 'empezarRonda', correcta: 1 },
    { tipo: 'responder', id: 'ana', opcion: 1, reaccionMs: 300 },
    { tipo: 'cerrarRonda' },
  ];
  const entran: Evento[] = ['ana', 'beto'].map(id => ({ tipo: 'entrar', id, nombre: id }));
  const mitad = [...entran, ...ronda].reduce(aplicar, estadoInicial);
  assert.equal(mitad.fase, 'revelando');
  const fin = ronda.reduce(aplicar, mitad);
  assert.equal(fin.fase, 'final');
  assert.deepEqual(fin.ganadores, ['ana']);
});
