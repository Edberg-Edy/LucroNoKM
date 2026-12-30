// Tela de login. Mostra o botão "Entrar com Google" e traduz os erros mais comuns.
import { entrarComGoogle, entrarComEmail, criarContaComEmail, recuperarSenha } from '../services/firebase.js';
import { mensagemDeLogin, erroDoFormulario } from './mensagensLogin.js';
import { configurado } from '../config/firebase-config.js';

export function telaLogin(tela) {
  tela.innerHTML = `
    <section class="cartao login">
      <h1>LucroNoKM</h1>
      <p class="suave">Entre para guardar seus dias na nuvem e acessar de qualquer aparelho.</p>
      <button type="button" class="botao" id="entrar">Entrar com Google</button>
      <p class="suave ou">ou use seu e-mail</p>
      <form id="formEmail" novalidate>
        <label>E-mail<input type="email" id="loginEmail" autocomplete="email" inputmode="email"></label>
        <label id="rotuloEmail2" hidden>Repita o e-mail<input type="email" id="loginEmail2" autocomplete="off" inputmode="email"></label>
        <label>Senha<input type="password" id="loginSenha" autocomplete="current-password"></label>
        <button type="submit" class="botao secundario" id="entrarEmail">Entrar</button>
        <button type="button" class="ghost" id="criarConta">Criar conta com e-mail</button>
        <button type="button" class="ghost" id="esqueci">Esqueci a senha</button>
      </form>
      <p class="erro" id="erro" role="alert"></p>
      <p class="suave" id="infoLogin" role="status"></p>
      <p class="suave"><a href="sobre.html">O que é o LucroNoKM?</a> · <a href="#como-calculamos">Como calculamos</a></p>
      <p class="suave"><a href="#viagem">🧭 Calculadora de viagem (sem entrar)</a></p>
      <p class="suave"><a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a> · <a href="termos.html" target="_blank" rel="noopener">Termos de uso</a></p>
    </section>`;

  const erro = tela.querySelector('#erro');

  if (!configurado) {
    erro.textContent = 'Falta preencher o arquivo js/config/firebase-config.js com a configuração do Firebase.';
  }

  const info = tela.querySelector('#infoLogin');
  const campoEmail = tela.querySelector('#loginEmail');
  const campoSenha = tela.querySelector('#loginSenha');
  const campoEmail2 = tela.querySelector('#loginEmail2');
  let criando = false;

  async function tentar(acao) {
    erro.textContent = '';
    info.textContent = '';
    try {
      await acao();
      // Não precisa fazer mais nada aqui: o app percebe o login sozinho e troca de tela.
    } catch (e) {
      erro.textContent = mensagemDeLogin(e.code);
    }
  }

  tela.querySelector('#entrar').addEventListener('click', () => tentar(() => entrarComGoogle()));

  tela.querySelector('#formEmail').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = { email: campoEmail.value, senha: campoSenha.value, criando, email2: criando ? campoEmail2.value : undefined };
    const problema = erroDoFormulario(dados);
    if (problema) {
      erro.textContent = problema;
      return;
    }
    tentar(() => (criando ? criarContaComEmail(dados.email, dados.senha) : entrarComEmail(dados.email, dados.senha)));
  });

  tela.querySelector('#criarConta').addEventListener('click', (evento) => {
    criando = !criando;
    tela.querySelector('#entrarEmail').textContent = criando ? 'Criar conta' : 'Entrar';
    evento.target.textContent = criando ? 'Já tenho conta' : 'Criar conta com e-mail';
    tela.querySelector('#rotuloEmail2').hidden = !criando;
    campoSenha.autocomplete = criando ? 'new-password' : 'current-password';
    erro.textContent = '';
    info.textContent = criando ? 'Use uma senha com pelo menos 6 caracteres. Vamos enviar um e-mail para confirmar.' : '';
  });

  tela.querySelector('#esqueci').addEventListener('click', async () => {
    erro.textContent = '';
    info.textContent = '';
    const problema = erroDoFormulario({ email: campoEmail.value, senha: 'x', criando: false });
    if (problema) {
      erro.textContent = 'Digite seu e-mail no campo acima e toque em "Esqueci a senha" de novo.';
      return;
    }
    try {
      await recuperarSenha(campoEmail.value);
    } catch (e) {
      if (e.code !== 'auth/user-not-found') {
        erro.textContent = mensagemDeLogin(e.code);
        return;
      }
    }
    info.textContent = 'Se existir uma conta com esse e-mail, enviamos o link para criar uma nova senha. Olhe também o spam.';
  });
}
