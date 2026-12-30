// Testes do cartão de resultado do dia (só confere o HTML montado). Para rodar: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlResultado, textoCompartilhar, dadosCompartilhar } from './resultado.js';

const dia = {
  data: '2026-11-03',
  horas: 8,
  plataformas: [{ nome: 'Keeta', valor: 211.19, corridas: 10 }],
  snapshot: { meta: 150 },
  calculados: {
    km: 120, faturamento: 211.19, combustivel: 20, despesas: 5.68, manutencao: 15.3, fixos: 7.54, gastos: 48.52,
    lucro: 162.67, guardar: 22.84, livre: 162.67, ganhoPorKm: 1.76, lucroPorHora: 20.33, corridas: 10, ganhoPorCorrida: 21.12, status: 'verde',
  },
};

test('o dia mostra os gastos e o total a guardar e repor no mesmo cartão do faturamento: combustível, despesas, manutenção e custos fixos', () => {
  const html = htmlResultado(dia);
  const card = html.slice(html.indexOf('Seu dinheiro do dia'));
  assert.match(card, /Faturamento<\/span><b>R\$\s211,19/);
  assert.match(card, /Combustível<\/span><b>− R\$\s20,00/);
  assert.match(card, /Despesas<\/span><b>− R\$\s5,68/);
  assert.match(card, /Manutenção do veículo<\/span><b>− R\$\s15,30/);
  assert.match(card, /Custos fixos<\/span><b>− R\$\s7,54/);
  assert.match(card, /Para guardar e repor<\/span><b>− R\$\s48,52/);
  assert.doesNotMatch(card, /Livre para gastar/); // o lucro líquido do topo é o mesmo valor
  assert.equal((html.match(/Faturamento<\/span>/g) || []).length, 1);
  assert.doesNotMatch(html, /Já saiu|Gastou no dia/);
});

test('dia no prejuízo ainda avisa que o guardado sai do bolso', () => {
  const ruim = { ...dia, calculados: { ...dia.calculados, lucro: -10, livre: -10, status: 'vermelho' } };
  assert.match(htmlResultado(ruim), /não cobriu os custos/);
});

test('indicadores do dia mostram a conta do km completa: faturamento − custo = lucro por km', () => {
  const html = htmlResultado(dia);
  assert.match(html, /Km rodados<\/span><b>120<\/b><\/div><div><span>Faturamento por km<\/span><b>R\$\s1,76/);
  assert.match(html, /Custo por km<\/span><b>R\$\s0,40<\/b><\/div><div><span>Lucro por km \(líquido\)<\/span><b>R\$\s1,36/);
  assert.match(html, /Horas<\/span><b>[^<]+<\/b><\/div><div><span>Lucro por hora<\/span><b>R\$\s20,33/);
  assert.match(html, /Corridas<\/span><b>10<\/b><\/div><div><span>Lucro por corrida<\/span><b>R\$\s16,27/);
  assert.doesNotMatch(html, /Ganho por km|Ganho por corrida/);
});

test('texto de compartilhar traz lucro, faturamento por km e o link do app', () => {
  const texto = textoCompartilhar(dia);
  assert.match(texto, /Lucro líquido: R\$ 162,67/);
  assert.match(texto, /Faturamento: R\$ 211,19 · R\$ 1,76\/km/);
  assert.match(texto, /120 km rodados · 10 corridas/);
  assert.match(texto, /LucroNoKM\/sobre\.html/);
  assert.match(htmlResultado(dia), /data-compartilhar-imagem=/);
  const dados = dadosCompartilhar(dia);
  assert.equal(dados.lucro, 'R$ 162,67');
  assert.equal(dados.faturamentoKm, 'R$ 1,76');
  assert.equal(dados.lucroKm, 'R$ 1,36');
});
