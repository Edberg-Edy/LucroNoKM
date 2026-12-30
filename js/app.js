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
import { carregarPlano, planoConhecido } from './services/acesso.js';
import { telaViagem } from './modules/telaViagem.js';
import { telaVeiculo, pedirVisaoDoVeiculo } from './modules/veiculo.js';
import { telaComoCalculamos } from './modules/comoCalculamos.js';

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
        prepararPlano(usuario);
        desenhar();
        return true;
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

// Compartilhar o resultado do dia como imagem bonita (cartão desenhado em canvas),
// com o texto e o link junto. Sem suporte a compartilhar arquivo, baixa a imagem.
function desenharCartaoDia(d) {
  const cores = {
    verde: { fundo: '#0d2b1a', destaque: '#3ddc84' },
    amarelo: { fundo: '#2b240d', destaque: '#ffd23d' },
    vermelho: { fundo: '#2b0d0d', destaque: '#ff6b6b' },
  }[d.status] || { fundo: '#0d2b1a', destaque: '#3ddc84' };
  const telaCanvas = document.createElement('canvas');
  telaCanvas.width = 1080;
  telaCanvas.height = 1350;
  const x = telaCanvas.getContext('2d');
  const fonte = (peso, tamanho) => `${peso} ${tamanho}px system-ui, sans-serif`;
  const arredondado = (a, b, largura, altura, raio, cor) => {
    x.fillStyle = cor;
    x.beginPath();
    x.roundRect(a, b, largura, altura, raio);
    x.fill();
  };
  arredondado(0, 0, 1080, 1350, 0, '#0f1b2d');
  arredondado(70, 60, 940, 640, 48, cores.fundo);
  x.textAlign = 'center';
  x.fillStyle = cores.destaque;
  x.font = fonte(700, 42);
  x.fillText(d.data, 540, 150, 840);
  x.font = fonte(700, 46);
  x.fillText(d.titulo, 540, 215, 840);
  x.font = fonte(900, 140);
  x.fillText(d.lucro, 540, 385, 860);
  x.font = fonte(600, 44);
  x.fillText(`lucro líquido · meta ${d.meta}`, 540, 465, 840);
  x.fillStyle = '#ffffff';
  x.font = fonte(700, 48);
  x.fillText(`Faturamento ${d.faturamento}`, 540, 565, 840);
  x.font = fonte(600, 44);
  x.fillStyle = '#b8c4d4';
  x.fillText(`${d.faturamentoKm}/km · ${d.km} km rodados${d.corridas ? ` · ${d.corridas} corridas` : ''}`, 540, 635, 840);
  arredondado(70, 740, 940, 340, 48, '#18273d');
  const itens = [['Km rodados', d.km], ['Faturamento por km', d.faturamentoKm], ['Custo por km', d.custoKm], ['Lucro por km (líquido)', d.lucroKm]];
  itens.forEach(([rotulo, valor], i) => {
    const cx = i % 2 === 0 ? 305 : 775;
    const cy = i < 2 ? 825 : 975;
    x.fillStyle = '#9aa9bb';
    x.font = fonte(600, 36);
    x.fillText(rotulo, cx, cy, 420);
    x.fillStyle = '#ffffff';
    x.font = fonte(900, 60);
    x.fillText(valor, cx, cy + 68, 420);
  });
  x.fillStyle = '#ffffff';
  x.font = fonte(900, 56);
  x.fillText('🏍️ LucroNoKM', 540, 1175, 840);
  x.fillStyle = '#6ea0ff';
  x.font = fonte(600, 38);
  x.fillText('Descubra quanto você lucra de verdade:', 540, 1235, 840);
  x.font = fonte(700, 38);
  x.fillText('edberg-edy.github.io/LucroNoKM', 540, 1295, 840);
  return telaCanvas;
}

document.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-compartilhar-imagem]');
  if (!botao) return;
  const original = botao.textContent;
  botao.textContent = 'Gerando imagem…';
  try {
    const dados = JSON.parse(botao.dataset.compartilharImagem);
    const blob = await new Promise((ok) => desenharCartaoDia(dados).toBlob(ok, 'image/png'));
    const arquivo = new File([blob], 'meu-dia-lucronokm.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      await navigator.share({ files: [arquivo], text: dados.texto });
    } else {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'meu-dia-lucronokm.png';
      link.click();
      URL.revokeObjectURL(url);
      try { await navigator.clipboard.writeText(dados.texto); } catch (e) { /* sem área de transferência */ }
      botao.textContent = '✅ Imagem baixada e texto copiado';
      setTimeout(() => { botao.textContent = original; }, 3000);
      return;
    }
  } catch (e) {
    // pessoa fechou a folha de compartilhar: nada a fazer
  }
  botao.textContent = original;
});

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

// App aberto: ninguém espera liberação para entrar. O plano (base do plano pago
// futuro) é aplicado do aparelho na hora e conferido em segundo plano, sem travar a tela.
function prepararPlano(u) {
  planoConhecido(u.email);
  carregarPlano(u.email);
}

// O Firebase avisa quando o app abre (já logado ou não) e a cada entrada ou saída.
observarLogin((u) => {
  usuario = u;
  emailPendente = Boolean(u) && u.emailVerified === false; // só e-mail e senha chega aqui sem confirmação (o Google já vem confirmado)
  if (u && !emailPendente) prepararPlano(u);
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
