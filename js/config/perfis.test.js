import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modeloDoPerfil, faltaEssencial, PERFIS } from './perfis.js';
import { padroes } from './padroes.js';

test('perfis começam com valores zerados', () => {
  for (const k of Object.keys(PERFIS)) {
    const m = modeloDoPerfil(k);
    assert.equal(m.perfil, k);
    assert.equal(m.kmPorLitro, 0);
    assert.ok(m.manutencao.length > 0 && m.manutencao.every((x) => x.preco === 0 && x.duracaoKm === 0));
    assert.ok(m.fixos.every((x) => x.valorMensal === 0));
  }
  assert.equal(modeloDoPerfil('inexistente').perfil, 'moto');
});
test('carro de aplicativo usa Uber e 99', () => {
  assert.deepEqual(modeloDoPerfil('carro').plataformas.slice(0, 2), ['Uber', '99']);
});
test('falta essencial', () => {
  assert.equal(faltaEssencial(modeloDoPerfil('moto')), true);
  assert.equal(faltaEssencial(padroes()), false);
});
