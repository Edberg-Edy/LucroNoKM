// Teste de fumaça da tela do mês: monta o HTML com dados de exemplo e confere os blocos novos. Para rodar: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlMes, htmlCombustivelSemana, htmlGuardarSemana } from './visaoMes.js';
import { resumoDoMes } from './mes.js';
import { painelDoMes, combustivelDoPeriodo } from './combustivel.js';
import { acertoDosFixos, totalFixos } from './fixos.js';

const dia = (data, lucro, fixos, combustivel) => ({
  data,
  calculados: { faturamento: 300, combustivel, manutencao: 17, despesas: 0, fixos, gastos: 100, lucro, guardar: 24, km: 100, corridas: 0, ganhoPorKm: 3 },
  plataformas: [],
});
const dias = [dia('2026-09-01', 150, 7.5, 24), dia('2026-09-02', 150, 7.5, 24)];
const ab = (id, data, odometro, litros, valor) => ({ id, data, odometro, litros, valor, cheio: true });

function montar({ abastecimentos, terminou = true, fixosCfg = [{ valorMensal: 110 }, { valorMensal: 86.05 }] }) {
  const resumo = resumoDoMes(dias, '2026-09');
  return htmlMes({
    ym: '2026-09',
    resumo,
    anterior: resumoDoMes(dias, '2026-08'),
    info: undefined,
    terminou,
    atual: '2026-10',
    progresso: null,
    combustivel: painelDoMes(abastecimentos, '2026-09', { estimado: resumo.totais.combustivel, kmPorLitroAjuste: 25 }),
    fixos: acertoDosFixos({ devido: totalFixos(fixosCfg), descontado: resumo.totais.fixos, terminou }),
  });
}

test('mês com abastecimentos mostra litros, consumo médio e custo por km', () => {
  const html = montar({ abastecimentos: [ab('a', '2026-08-31', 1000, 10, 60), ab('b', '2026-09-02', 1130, 5.6, 33.6)] });
  assert.match(html, /Combustível/);
  assert.match(html, /Usado nas contas/);
  assert.doesNotMatch(html, /Pago na bomba/);
  assert.match(html, /Consumo médio/);
  assert.match(html, /Custo por km/);
  assert.doesNotMatch(html, /Sobrou no combustível|Estimado pelos dias fechados|reserva para imprevistos|Nos Ajustes o consumo/); // sem informações extras
  assert.match(html, /23,2 km\/l/);
});

test('mês sem abastecimento explica onde registrar, sem quebrar', () => {
  const html = montar({ abastecimentos: [] });
  assert.match(html, /Nenhum abastecimento lançado neste mês/);
});

test('custos fixos: mês terminado com poucos dias mostra o que ficou sem desconto', () => {
  const html = montar({ abastecimentos: [] }); // 2 dias × 7,50 = 15 descontados de 196,05 devidos
  assert.match(html, /Custos fixos do mês/);
  assert.match(html, /Separe também os R\$\s181,05 que faltaram/);
  assert.match(html, /Lucro real do mês: R\$\s118,95/); // 300 de lucro - 181,05
});

test('custos fixos: mês em andamento não mostra o cartão de custos fixos', () => {
  const html = montar({ abastecimentos: [], terminou: false });
  assert.doesNotMatch(html, /Custos fixos do mês/);
});

test('a tela continua montando sem os blocos novos (compatível com quem chama sem eles)', () => {
  const resumo = resumoDoMes(dias, '2026-09');
  const html = htmlMes({ ym: '2026-09', resumo, anterior: resumoDoMes(dias, '2026-08'), info: undefined, terminou: true, atual: '2026-10', progresso: null });
  assert.match(html, /Resumo do mês/);
  assert.doesNotMatch(html, /Gasto nos abastecimentos/);
});

test('semana: mostra km, km por litro, litros e valor do combustível, mesmo sem abastecimento lançado', () => {
  const dias = [{ data: '2026-10-26', calculados: { km: 200, combustivel: 48 }, snapshot: { kmPorLitro: 25 } }];
  const html = htmlCombustivelSemana(combustivelDoPeriodo(dias, [], ['2026-10-26']));
  assert.match(html, /Km rodados<\/span><b>200/);
  assert.match(html, /Km por litro<\/span><b>25,0 km\/l/);
  assert.match(html, /Litros usados \(estimado\)<\/span><b>8 L/);
  assert.match(html, /Valor do combustível \(estimado\)<\/span><b>R\$\s48,00/);
  assert.doesNotMatch(html, /Combustível por km/);
});

test('semana: com abastecimento aparecem gasto, litros, preço médio e consumo medido', () => {
  const dias = [{ data: '2026-10-27', calculados: { km: 130, combustivel: 31.2 }, snapshot: { kmPorLitro: 25 } }];
  const lista = [ab('a', '2026-10-26', 1000, 10, 60), ab('b', '2026-10-27', 1130, 5.6, 33.6)];
  const html = htmlCombustivelSemana(combustivelDoPeriodo(dias, lista, ['2026-10-26', '2026-10-27']));
  assert.match(html, /Valor do combustível<\/span><b>R\$\s93,60/);
  assert.match(html, /23,2 km\/l/);
});

test('mês com abastecimentos sem valor pago mostra o gasto estimado e o consumo aproximado', () => {
  const sem = (id, data, odometro, litros) => ({ id, data, odometro, litros, cheio: false });
  const html = montar({ abastecimentos: [sem('a', '2026-08-31', 1000, 3), sem('b', '2026-09-02', 1130, 5.6)] });
  assert.match(html, /Usado nas contas/);
  assert.doesNotMatch(html, /Pago na bomba/);
  assert.match(html, /Consumo médio \(aproximado\)/);
  assert.match(html, /23,2 km\/l/);
  assert.doesNotMatch(html, /Preço médio do litro/);
});

test('semana sem valor pago: consumo aproximado aparece no lugar do medido', () => {
  const dias = [{ data: '2026-10-27', calculados: { km: 130, combustivel: 31.2 }, snapshot: { kmPorLitro: 25 } }];
  const lista = [{ id: 'a', data: '2026-10-26', odometro: 1000, litros: 3, cheio: false }, { id: 'b', data: '2026-10-27', odometro: 1130, litros: 5.6, cheio: false }];
  const html = htmlCombustivelSemana(combustivelDoPeriodo(dias, lista, ['2026-10-26', '2026-10-27'], 6));
  assert.match(html, /Valor do combustível/);
  assert.doesNotMatch(html, /preço dos Ajustes/);
  assert.match(html, /23,2 km\/l/);
});

test('semana: "guardar" usa os custos fixos previstos da semana inteira e avisa o que falta nos dias restantes', () => {
  const t = { combustivel: 177.36, manutencao: 131.4, despesas: 10, fixos: 39.24 };
  const f = { dias: 6, previsto: 54.48, descontado: 39.24, falta: 15.24, semanaAtual: true, diasRestantes: 1, extraPorDia: 15.24 };
  const html = htmlGuardarSemana(t, f);
  assert.match(html, /Previsto \(6 dias de trabalho\)/);
  assert.match(html, /R\$\s54,48/);
  assert.match(html, /Custos fixos da semana/);
  assert.match(html, /Faltam R\$\s15,24 de custos fixos\. Restam 1 dia de trabalho: R\$\s15,24 por dia/);
  assert.equal(htmlGuardarSemana(t, null), ''); // sem diferença nos custos fixos, o cartão não aparece
});

test('mês: sem o cartão "Seu dinheiro do mês" (o Resumo do mês já tem tudo)', () => {
  const html = montar({ abastecimentos: [] });
  assert.doesNotMatch(html, /Seu dinheiro do mês/);
  assert.match(html, /ganhou de verdade/);
});

test('mês: "ganhou de verdade" mostra o lucro, o que ficou a cada R$ 100 e a média por dia', () => {
  const html = montar({ abastecimentos: [] });
  assert.match(html, /Em setembro você ganhou de verdade/);
  assert.match(html, /A cada R\$ 100 faturados, <b>R\$ 50<\/b> ficaram com você/); // lucro 300 / faturamento 600
  assert.match(html, /por dia trabalhado \(2 dias\)/);
  assert.equal((html.match(/Lucro líquido/g) || []).length, 0);
});

test('mês sem dias não mostra o cartão "ganhou de verdade"', () => {
  const resumo = resumoDoMes(dias, '2026-01');
  const html = htmlMes({ ym: '2026-01', resumo, anterior: resumoDoMes(dias, '2025-12'), info: undefined, terminou: true, atual: '2026-10', progresso: null });
  assert.doesNotMatch(html, /ganhou de verdade/);
});
