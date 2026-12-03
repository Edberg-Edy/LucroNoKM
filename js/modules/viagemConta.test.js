import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarLancamento, consumoReal, resumoViagem, validarFim, ultimoConsumoReal } from './viagemConta.js';

const quase = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} ~ ${b}`);
const ab = (odometro, litros, valor, cheio = true) => ({ tipo: 'abastecimento', odometro, litros, valor, cheio });

test('consumo real entre dois tanques cheios', () => {
  const v = { odometroInicial: 1000, lancamentos: [ab(1100, 8, 48), ab(1300, 10, 60), ab(1500, 10, 60)] };
  quase(consumoReal(v), 400 / 20); // do cheio em 1100 ao cheio em 1500: 20 L
});
test('começando com tanque cheio usa o início', () => {
  const v = { odometroInicial: 1000, cheioInicio: true, lancamentos: [ab(1200, 10, 60)] };
  quase(consumoReal(v), 20);
});
test('parcial no meio entra na soma', () => {
  const v = { odometroInicial: 0, cheioInicio: true, lancamentos: [ab(150, 5, 30, false), ab(300, 10, 60)] };
  quase(consumoReal(v), 20);
});
test('sem dois pontos cheios não há km/l real', () => {
  assert.equal(consumoReal({ odometroInicial: 0, lancamentos: [ab(100, 5, 30)] }), null);
  assert.equal(consumoReal({ odometroInicial: 0, lancamentos: [] }), null);
});
test('resumo: totais, km e por pessoa', () => {
  const v = { odometroInicial: 1000, odometroFinal: 1600, pessoas: 2, cheioInicio: true,
    lancamentos: [ab(1300, 15, 90), { tipo: 'pedagio', valor: 20 }, { tipo: 'outro', valor: 30, descricao: 'comida' }] };
  const r = resumoViagem(v);
  assert.equal(r.km, 600);
  assert.equal(r.total, 140);
  quase(r.porKm, 140 / 600);
  assert.equal(r.porPessoa, 70);
  quase(r.kmPorLitro, 20);
});
test('resumo sem odômetro final usa o maior conhecido', () => {
  assert.equal(resumoViagem({ odometroInicial: 100, lancamentos: [ab(250, 5, 30)] }).km, 150);
});
test('validações', () => {
  assert.ok(validarLancamento('abastecimento', { odometro: '', litros: '5', valor: '30' }).erro);
  assert.ok(validarLancamento('abastecimento', { odometro: '90', litros: '5', valor: '30' }, { odometroMinimo: 100 }).erro);
  assert.equal(validarLancamento('abastecimento', { odometro: '120', litros: '5,5', valor: '33,50', cheio: true }).lancamento.litros, 5.5);
  assert.ok(validarLancamento('pedagio', { valor: '' }).erro);
  assert.ok(validarLancamento('outro', { valor: '10', descricao: ' ' }).erro);
  assert.equal(validarLancamento('outro', { valor: '10', descricao: 'comida' }).lancamento.descricao, 'comida');
  assert.ok(validarFim({ odometroInicial: 100, lancamentos: [] }, '90').erro);
  assert.equal(validarFim({ odometroInicial: 100, lancamentos: [] }, '500').odometroFinal, 500);
});
test('último consumo real das viagens encerradas', () => {
  const v1 = { aberta: false, data: '2026-01-01', odometroInicial: 0, cheioInicio: true, lancamentos: [ab(200, 10, 60)] };
  const v2 = { aberta: true, data: '2026-02-01', odometroInicial: 0, lancamentos: [] };
  quase(ultimoConsumoReal([v1, v2]), 20);
  assert.equal(ultimoConsumoReal([v2]), null);
});
