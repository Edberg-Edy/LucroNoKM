import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gastei, vouGastar } from './viagem.js';

const quase = (a, b) => assert.ok(Math.abs(a - b) < 0.005, `${a} ~ ${b}`);

test('gastei: km/l e custo', () => {
  const r = gastei({ km: '300', litros: '20', preco: '6,00' });
  quase(r.kmPorLitro, 15);
  quase(r.total, 120);
  quase(r.porKm, 0.4);
  quase(r.litrosPor100km, 6.67);
});
test('gastei: sem preço só mostra consumo; dados ruins dão null', () => {
  assert.equal(gastei({ km: '300', litros: '20' }).total, undefined);
  assert.equal(gastei({ km: '', litros: '20' }), null);
  assert.equal(gastei({ km: '300', litros: '0' }), null);
});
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
