// LucroNoKM: ponto de entrada. Login com Google, navegação entre as 3 abas e as telas Hoje, Histórico e Ajustes.
import { observarLogin, sair, aguardarEnvio, reenviarVerificacao, atualizarVerificacao } from './services/firebase.js';
import { telaConfirmarEmail } from './modules/confirmarEmail.js';
import { acompanhar } from './modules/gravacao.js';
import { iniciarSincronia } from './modules/sincronia.js';
import { telaLogin } from './modules/login.js';
import { telaHoje } from './modules/hoje.js';
import { telaHistorico } from './modules/historico.js';
import { telaAjustes } from './modules/ajustes.js';
import { instalarCapturaDeErros } from './modules/erros.js';
import { verificarConvite, conviteConhecido } from './services/acesso.js';
import { telaViagem } from './modules/telaViagem.js';
import { telaVeiculo, pedirVisaoDoVeiculo } from './modules/veiculo.js';
import { telaComoCalculamos } from './modules/comoCalculamos.js';
import { telaSemAcesso } from './modules/semAcesso.js';

// Abas do app. O conteúdo real de cada uma será criado nas próximas etapas.
const abas = [
  { id: 'hoje', nome: 'Hoje', icone: '🏍️', texto: 'Aqui você vai abrir e fechar o dia.' },
  { id: 'historico', nome: 'Histórico', icone: '📊', texto: 'Aqui ficarão os gráficos de lucro e de gastos.' },
  { id: 'veiculo', nome: 'Veículo', icone: '🛠️', texto: '' },
  { id: 'ajustes', nome: 'Ajustes', icone: '⚙️', texto: 'Aqui ficarão a meta, o km por litro e os custos.' },
];

instalarCapturaDeErros(window); // erros não tratados ficam guardados no aparelho (Ajustes > Diagnóstico)

const tela = document.getElementById('tela');
const menu = document.getElementById('abas');

let usuario = null; // null = ninguém logado
let emailPendente = false; // conta com e-mail e senha que ainda não confirmou o e-mail
let acesso = 'ok'; // 'verificando' enquanto confere a lista de convidados; 'negado' se o e-mail não foi liberado
let carregando = true; // true até o Firebase responder se já existe alguém logado

// A aba atual fica na URL (#hoje, #historico, #ajustes), então recarregar a página não perde o lugar.
function abaAtual() {
  let id = location.hash.replace('#', '');
  if (id === 'viagem') {
    pedirVisaoDoVeiculo('viagem'); // link antigo (#viagem) abre a aba Veículo na visão Viagem
    id = 'veiculo';
  }
  return abas.find((a) => a.id === id) || abas[0];
}

function desenhar() {
  // 1) Esperando o Firebase responder
  if (carregando) {
    menu.hidden = true;
    tela.innerHTML = '<p class="suave">Carregando…</p>';
    return;
  }

  // Tela "Como calculamos": abre com ou sem login (link nos Ajustes e na tela de entrada)
  if (location.hash === '#como-calculamos') {
    menu.hidden = true;
    telaComoCalculamos(tela, { aoVoltar: () => { location.hash = usuario ? 'ajustes' : ''; } });
    return;
  }

  // 2) Ninguém logado: só a tela de login, sem abas
  if (!usuario) {
    menu.hidden = true;
    menu.innerHTML = '';
    if (location.hash === '#viagem') {
      telaViagem(tela, { aoVoltar: () => { location.hash = ''; } }); // calculadora aberta sem login
      return;
    }
    telaLogin(tela);
    return;
  }

  // 2a) Conta com e-mail e senha ainda sem confirmação: as regras do servidor exigem e-mail confirmado
  if (emailPendente) {
    menu.hidden = true;
    menu.innerHTML = '';
    telaConfirmarEmail(tela, usuario, {
      aoSair: () => sair(),
      aoReenviar: async () => {
        try {
          await reenviarVerificacao();
          return 'E-mail enviado de novo. Olhe também o spam.';
        } catch (e) {
          return e.code === 'auth/too-many-requests' ? 'Muitos envios seguidos. Espere alguns minutos.' : 'Não foi possível enviar agora. Tente de novo.';
        }
      },
      aoVerificar: async () => {
        try {
          if (!(await atualizarVerificacao())) return false;
        } catch (e) {
          return false;
        }
        emailPendente = false;
        conferirConvite(usuario);
        desenhar();
        return true;
      },
    });
    return;
  }

  // 2b) Logado, mas esperando (ou sem) liberação da lista de convidados
  if (acesso === 'verificando') {
    menu.hidden = true;
    tela.innerHTML = '<p class="suave">Carregando…</p>';
    return;
  }
  if (acesso === 'negado') {
    menu.hidden = true;
    menu.innerHTML = '';
    telaSemAcesso(tela, usuario, {
      aoSair: () => sair(),
      aoVerificar: async () => {
        acesso = (await verificarConvite(usuario.email)) === 'negado' ? 'negado' : 'ok';
        if (acesso === 'ok') desenhar();
        return acesso === 'ok';
      },
    });
    return;
  }

  // 3) Logado: abas normais
  const atual = abaAtual();

  if (atual.id === 'ajustes') {
    // Os Ajustes carregam do banco aos poucos, por isso ficam numa caixa própria (#conteudo)
    tela.innerHTML = `
      <div id="conteudo"></div>
      <section class="cartao conta">
        <h2>Conta</h2>
        <p class="suave" id="email"></p>
        <button type="button" class="botao secundario" id="sair">Sair</button>
      </section>`;
    telaAjustes(document.getElementById('conteudo'), usuario);
    document.getElementById('email').textContent = usuario.email; // textContent evita problemas com caracteres especiais
    document.getElementById('sair').addEventListener('click', () => sair());
  } else if (atual.id === 'veiculo') {
    telaVeiculo(tela, usuario);
  } else if (atual.id === 'hoje') {
    tela.innerHTML = '<div id="conteudo"></div>';
    telaHoje(document.getElementById('conteudo'), usuario);
  } else if (atual.id === 'historico') {
    tela.innerHTML = '<div id="conteudo"></div>';
    telaHistorico(document.getElementById('conteudo'), usuario);
  } else {
    tela.innerHTML = `
      <section class="cartao">
        <h1>${atual.nome}</h1>
        <p class="suave">${atual.texto}</p>
      </section>`;
  }

  menu.hidden = false;
  menu.innerHTML =
    '<button type="button" class="logo" data-aba="hoje" aria-label="LucroNoKM: ir para o início">LucroNoKM</button>' +
    abas
    .map(
      (a) => `
      <button type="button" data-aba="${a.id}" ${a.id === atual.id ? 'aria-current="page"' : ''}>
        <span class="icone" aria-hidden="true">${a.icone}</span>
        <span>${a.nome}</span>
      </button>`
    )
    .join('');
}

menu.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-aba]');
  if (!botao) return;
  const mesmaAba = location.hash.replace('#', '') === botao.dataset.aba;
  location.hash = botao.dataset.aba;
  if (mesmaAba && botao.classList.contains('logo')) desenhar(); // já está no início: redesenha para voltar ao começo da aba
});

// Ao trocar de aba, leva o foco para o conteúdo (leitor de tela e teclado começam do topo da aba nova)
window.addEventListener('hashchange', () => {
  desenhar();
  tela.focus({ preventScroll: true });
});

// Confere se o e-mail está na lista de convidados e redesenha com o resultado.
// Se este aparelho já foi liberado antes, abre na hora e confere em segundo plano (o servidor continua mandando).
function conferirConvite(u) {
  const rapido = conviteConhecido(u.email);
  acesso = rapido ? 'ok' : 'verificando';
  verificarConvite(u.email).then((resultado) => {
    if (usuario !== u) return; // saiu ou trocou de conta enquanto conferia
    const novo = resultado === 'negado' ? 'negado' : 'ok';
    if (novo === acesso && rapido) return; // nada mudou: não redesenha a tela por cima do que a pessoa está fazendo
    acesso = novo;
    desenhar();
  });
}

// O Firebase avisa quando o app abre (já logado ou não) e a cada entrada ou saída.
observarLogin((u) => {
  usuario = u;
  emailPendente = Boolean(u) && u.emailVerified === false; // só e-mail e senha chega aqui sem confirmação (o Google já vem confirmado)
  acesso = u ? 'verificando' : 'ok';
  if (u && !emailPendente) conferirConvite(u);
  // Alterações feitas sem sinal e ainda não enviadas (de antes de abrir o app) também entram no indicador.
  if (u) acompanhar(aguardarEnvio()).catch(() => {});
  carregando = false;
  desenhar();
});

desenhar();
iniciarSincronia(document.getElementById('sincronia'));

// PWA: registra o service worker (guarda o app para abrir sem internet).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
