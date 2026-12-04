import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planoDoConvite, podeUsarFuncao, FUNCOES_PAGAS, htmlBloqueado } from './planos.js';
import { COBRANCA_ATIVA } from '../config/planos.js';

test('a cobrança está desligada: nada muda para quem já usa o app', () => {
  assert.equal(COBRANCA_ATIVA, false);
  for (const f of Object.keys(FUNCOES_PAGAS)) assert.equal(podeUsarFuncao(f, 'gratis'), true);
});
test('com a cobrança ligada: grátis não usa funções pagas, os outros planos usam', () => {
  for (const f of Object.keys(FUNCOES_PAGAS)) {
    assert.equal(podeUsarFuncao(f, 'gratis', true), false);
    assert.equal(podeUsarFuncao(f, 'assinante', true), true);
    assert.equal(podeUsarFuncao(f, 'teste', true), true);
    assert.equal(podeUsarFuncao(f, 'cortesia', true), true);
  }
  assert.equal(podeUsarFuncao('dia', 'gratis', true), true); // função que não é paga
});
test('plano do convite respeita a validade', () => {
  const agora = new Date('2026-12-04');
  assert.equal(planoDoConvite({ plano: 'assinante' }, agora), 'assinante');
  assert.equal(planoDoConvite({ plano: 'assinante', validoAte: '2026-11-01' }, agora), 'gratis');
  assert.equal(planoDoConvite(null, agora), 'gratis');
  assert.equal(planoDoConvite({ plano: 'xyz' }, agora), 'gratis');
});
test('cartão de função bloqueada usa o nome da função', () => {
  assert.match(htmlBloqueado('viagens'), /Viagens registradas/);
});
