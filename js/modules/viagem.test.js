import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vouGastar } from './viagem.js';

const quase = (a, b) => assert.ok(Math.abs(a - b) < 0.005, `${a} ~ ${b}`);

test('vouGastar: pedágio e divisão', () => {
  const r = vouGastar({ km: '600', kmPorLitro: '12', preco: '6', pedagio: '40', pessoas: '2' });
  quase(r.litros, 50);
  quase(r.combustivel, 300);
  quase(r.total, 340);
  quase(r.porPessoa, 170);
});
test('vouGastar: faltando dado ou pessoas inválidas', () => {
  assert.equal(vouGastar({ km: '600', kmPorLitro: '', preco: '6' }), null);
  assert.equal(vouGastar({ km: '100', kmPorLitro: '10', preco: '5', pessoas: '0' }).pessoas, 1);
});
