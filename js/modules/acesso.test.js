import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acessoLiberado } from './acesso.js';

const agora = new Date('2026-12-01T12:00:00Z');

test('sem convite ou com plano desconhecido ou bloqueado: sem acesso', () => {
  assert.equal(acessoLiberado(undefined, agora), false);
  assert.equal(acessoLiberado({}, agora), false);
  assert.equal(acessoLiberado({ plano: 'bloqueado' }, agora), false);
});

test('planos teste, assinante e cortesia liberam; sem validade vale sempre', () => {
  for (const plano of ['teste', 'assinante', 'cortesia']) assert.equal(acessoLiberado({ plano }, agora), true);
});

test('com validade: vale até a data e deixa de valer depois (aceita data do Firestore ou texto)', () => {
  assert.equal(acessoLiberado({ plano: 'teste', validoAte: { toDate: () => new Date('2026-12-31T00:00:00Z') } }, agora), true);
  assert.equal(acessoLiberado({ plano: 'teste', validoAte: { toDate: () => new Date('2026-11-30T00:00:00Z') } }, agora), false);
  assert.equal(acessoLiberado({ plano: 'assinante', validoAte: '2027-01-01' }, agora), true);
  assert.equal(acessoLiberado({ plano: 'assinante', validoAte: 'lixo' }, agora), false);
});
