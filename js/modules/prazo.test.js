import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerComPrazo, comReserva } from './prazo.js';

const depois = (ms, v, erro) => new Promise((res, rej) => setTimeout(() => (erro ? rej(v) : res(v)), ms));

test('servidor rápido: usa o servidor', async () => {
  assert.equal(await lerComPrazo(depois(5, 'srv'), async () => 'cache', 50), 'srv');
});
test('servidor lento: usa o aparelho', async () => {
  assert.equal(await lerComPrazo(depois(200, 'srv'), async () => 'cache', 20), 'cache');
});
test('servidor lento e aparelho sem nada: espera o servidor', async () => {
  assert.equal(await lerComPrazo(depois(60, 'srv'), async () => { throw new Error('x'); }, 10), 'srv');
});
test('aparelho vazio não serve quando aceita recusa', async () => {
  assert.equal(await lerComPrazo(depois(60, 'srv'), async () => '', 10, (v) => v !== ''), 'srv');
});
test('erro do servidor antes do prazo sobe', async () => {
  await assert.rejects(lerComPrazo(depois(5, new Error('off'), true), async () => 'c', 50));
});
test('comReserva devolve reserva quando demora', async () => {
  assert.equal(await comReserva(depois(100, 'a'), 10, 'r'), 'r');
  assert.equal(await comReserva(depois(5, 'a'), 100, 'r'), 'a');
});
