import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlComoCalculamos } from './comoCalculamos.js';

test('explica as contas principais e traz o aviso legal', () => {
  const html = htmlComoCalculamos();
  for (const t of ['Lucro do dia', 'Combustível', 'Manutenção', 'Custos fixos', 'Para guardar e repor', 'Limite do MEI', 'Viagem']) assert.match(html, new RegExp(t));
  assert.match(html, /não é consultoria contábil/);
});
