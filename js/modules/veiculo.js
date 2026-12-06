// Aba Veículo: tudo que tem a ver com a moto ou o carro, em três visões: Combustível, Manutenção e Viagem.
// Só organiza a tela: cada visão usa as mesmas telas e os mesmos dados de antes.
import { telaHistorico } from './historico.js';
import { telaViagem } from './telaViagem.js';

const VISOES = [
  ['combustivel', 'Combustível'],
  ['manutencao', 'Manutenção'],
  ['viagem', 'Viagem'],
];
const CHAVE = 'lucronokm.veiculoModo';

// Outras telas pedem uma visão antes de abrir a aba (ex.: "Ver todos os abastecimentos")
export function pedirVisaoDoVeiculo(visao) {
  try {
    sessionStorage.setItem(CHAVE, visao);
  } catch (e) {
    // sem sessionStorage: abre em Combustível
  }
}

function visaoPedida() {
  try {
    const v = sessionStorage.getItem(CHAVE);
    sessionStorage.removeItem(CHAVE);
    return VISOES.some(([id]) => id === v) ? v : 'combustivel';
  } catch (e) {
    return 'combustivel';
  }
}

export function telaVeiculo(tela, usuario) {
  let visao = visaoPedida();
  tela.innerHTML = '<h1 class="so-leitor">Veículo</h1><div id="veiculoSeletor"></div><div id="veiculoArea"></div>';
  const seletor = tela.querySelector('#veiculoSeletor');
  const area = tela.querySelector('#veiculoArea');

  function desenhar() {
    seletor.innerHTML = `<div class="modo" role="group" aria-label="Visão do veículo">${VISOES.map(
      ([id, nome]) => `<button type="button" data-modo="${id}" aria-pressed="${id === visao}">${nome}</button>`
    ).join('')}</div>`;
    // Cada visão ganha um espaço novo: se a anterior ainda estiver carregando, o que ela terminar de desenhar vai para um espaço que já saiu da tela
    const conteudo = document.createElement('div');
    conteudo.id = 'conteudo';
    area.replaceChildren(conteudo);
    if (visao === 'viagem') telaViagem(conteudo, { usuario });
    else telaHistorico(conteudo, usuario, { grupo: 'veiculo', modo: visao });
  }

  seletor.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button[data-modo]');
    if (!botao || botao.dataset.modo === visao) return;
    visao = botao.dataset.modo;
    desenhar();
  });
  desenhar();
}
