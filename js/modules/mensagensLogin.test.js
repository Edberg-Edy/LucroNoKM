import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mensagemDeLogin, erroDoFormulario } from './mensagensLogin.js';

test('criar conta: e-mails diferentes dão erro', () => {
  assert.match(erroDoFormulario({ email: 'a@b.com', email2: 'a@c.com', senha: '123456', criando: true }), /não são iguais/);
  assert.equal(erroDoFormulario({ email: 'A@b.com', email2: 'a@b.com ', senha: '123456', criando: true }), '');
});

test('erros conhecidos viram frases em português; desconhecidos mostram o código', () => {
  assert.match(mensagemDeLogin('auth/invalid-credential'), /E-mail ou senha incorretos/);
  assert.match(mensagemDeLogin('auth/email-already-in-use'), /Já existe uma conta/);
  assert.match(mensagemDeLogin('auth/algo-novo'), /auth\/algo-novo/);
  assert.match(mensagemDeLogin(undefined), /erro desconhecido/);
});

test('formulário: e-mail inválido, senha vazia e senha curta ao criar conta', () => {
  assert.match(erroDoFormulario({ email: 'abc', senha: '123456', criando: false }), /Confira o e-mail/);
  assert.match(erroDoFormulario({ email: 'a@b.com', senha: '', criando: false }), /Digite a senha/);
  assert.match(erroDoFormulario({ email: 'a@b.com', senha: '123', criando: true }), /pelo menos 6/);
  assert.equal(erroDoFormulario({ email: ' a@b.com ', senha: '123', criando: false }), ''); // entrar não exige tamanho
  assert.equal(erroDoFormulario({ email: 'a@b.com', senha: '123456', criando: true }), '');
});
