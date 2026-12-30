// Testes do backup. Para rodar: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarBackup, validarBackup, prepararRestauracao } from './backup.js';

test('backup traz identificação, config e dias em ordem de data', () => {
  const b = montarBackup({ meta: 200 }, [{ data: '2026-10-08' }, { data: '2026-10-01' }], new Date('2026-10-08T12:00:00Z'));
  assert.equal(b.app, 'LucroNoKM');
  assert.equal(b.versao, 1);
  assert.equal(b.exportadoEm, '2026-10-08T12:00:00.000Z');
  assert.equal(b.config.meta, 200);
  assert.deepEqual(b.dias.map((d) => d.data), ['2026-10-01', '2026-10-08']);
});

test('montar o backup não altera a lista original', () => {
  const dias = [{ data: '2026-10-08' }, { data: '2026-10-01' }];
  montarBackup({}, dias);
  assert.equal(dias[0].data, '2026-10-08');
});

// ---------- validação e restauração ----------

// Dia fechado completo, igual ao que o app grava
const diaOk = (id, data) => ({
  id, data, aberto: false, odometroInicial: 100, odometroFinal: 200, horas: 8,
  plataformas: [{ nome: 'iFood', valor: 120, corridas: 7 }, { nome: 'Particular', valor: 50, corridas: 0 }],
  despesas: [{ categoria: 'Comida', valor: 20 }],
  snapshot: { meta: 150, kmPorLitro: 25, precoLitro: 6, manutencaoPorKm: 0.173, fixoPorDia: 7.5 },
  calculados: {
    km: 100, faturamento: 170, combustivel: 24, manutencao: 17.3, despesas: 20, fixos: 7.5, gastos: 68.8,
    lucro: 101.2, guardar: 24.8, livre: 101.2, ganhoPorKm: 1.7, lucroPorHora: 12.65, corridas: 7, ganhoPorCorrida: 17.14,
    status: 'amarelo',
  },
  criadoEm: { seconds: 1 }, fechadoEm: { seconds: 2 },
});
const backupOk = () => ({
  app: 'LucroNoKM', versao: 1,
  config: {
    meta: 150, kmPorLitro: 25, precoLitro: 6, diasPorMes: 26, limiteMei: 81000, contasMes: 7000,
    plataformas: ['iFood', 'Particular'],
    manutencao: [{ item: 'Óleo e filtro', preco: 50, duracaoKm: 1000 }],
    fixos: [{ item: 'DAS-MEI', valorMensal: 86.05 }],
  },
  dias: [diaOk('a', '2026-10-02'), diaOk('b', '2026-10-01'), { id: 'c', data: '2026-10-03', aberto: true, odometroInicial: 5 }],
  meses: { '2026-09': { fechado: true, fechadoEm: { seconds: 3 }, checklist: { dasPago: true }, observacao: 'ok' } },
  abastecimentos: [
    { id: 'x1', data: '2026-10-02', odometro: 12540, litros: 3.9, valor: 23.4, cheio: true, criadoEm: { seconds: 4 } },
    { id: 'x2', data: '2026-10-01', odometro: null, litros: 2, valor: 12, cheio: false },
  ],
  viagens: [
    {
      id: 'v1', data: '2026-09-20', destino: 'Praia', odometroInicial: 1000, odometroFinal: 1400,
      aberta: false, cheioInicio: true, pessoas: 2,
      lancamentos: [
        { id: 'l1', tipo: 'abastecimento', odometro: 1200, litros: 10, valor: 60, cheio: true },
        { id: 'l2', tipo: 'pedagio', valor: 12.5 },
        { id: 'l3', tipo: 'outro', valor: 30, descricao: 'comida' },
      ],
    },
    { id: 'v2', data: '2026-10-03', odometroInicial: 1500, aberta: true, lancamentos: [] },
  ],
});

// Aplica uma alteração em uma cópia do backup e confere que ele passa a ser recusado
const recusa = (altera, mensagem) => {
  const b = backupOk();
  altera(b);
  const r = validarBackup(b);
  assert.equal(r.ok, false, mensagem);
};

test('backup válido é aceito e resumido', () => {
  const r = validarBackup(backupOk());
  assert.equal(r.ok, true);
  assert.deepEqual(r.resumo, { dias: 2, abertos: 1, meses: 1, abastecimentos: 2, manutencoes: 0, viagens: 1, viagensAbertas: 1, de: '2026-10-01', ate: '2026-10-02' });
});

test('backup baixado antes, com o nome antigo do app, continua válido', () => {
  const b = backupOk();
  b.app = 'LucroJusto';
  assert.equal(validarBackup(b).ok, true);
});

test('backup antigo sem "meses", sem "abastecimentos" e sem "contasMes" continua válido', () => {
  const b = backupOk();
  delete b.meses;
  delete b.abastecimentos;
  delete b.config.contasMes;
  assert.equal(validarBackup(b).ok, true);
});

test('arquivos que não são backup ou estão quebrados são recusados', () => {
  assert.equal(validarBackup(null).ok, false);
  assert.equal(validarBackup({ app: 'Outro' }).ok, false);
  assert.equal(validarBackup({ ...backupOk(), versao: 2 }).ok, false);
  assert.equal(validarBackup({ ...backupOk(), config: { meta: 'x' } }).ok, false);
  recusa((b) => (b.dias[0].data = '02/10/2026'), 'data fora do padrão');
  recusa((b) => (b.dias[0].id = 'a/b'), 'barra mudaria o caminho no banco');
  recusa((b) => (b.dias[0].odometroFinal = 50), 'odômetro final menor');
  recusa((b) => (b.meses = { outubro: {} }), 'mês fora do padrão');
});

test('códigos de dia que o Firestore não aceita são recusados', () => {
  recusa((b) => (b.dias[0].id = '..'), 'ponto ponto');
  recusa((b) => (b.dias[0].id = '.'), 'ponto');
  recusa((b) => (b.dias[0].id = '__reservado__'), 'reservado');
  recusa((b) => (b.dias[0].id = ''), 'vazio');
});

test('dia fechado incompleto ou com valores fora do tipo é recusado', () => {
  recusa((b) => delete b.dias[0].calculados.faturamento, 'sem faturamento');
  recusa((b) => (b.dias[0].calculados.status = 'azul'), 'status inexistente');
  recusa((b) => delete b.dias[0].calculados.lucroPorHora, 'sem lucroPorHora');
  recusa((b) => delete b.dias[0].snapshot.kmPorLitro, 'snapshot sem kmPorLitro');
  recusa((b) => (b.dias[0].plataformas = [{ nome: 'iFood', valor: '120' }]), 'valor como texto');
  recusa((b) => (b.dias[0].despesas = [{ categoria: 'Comida' }]), 'despesa sem valor');
  recusa((b) => (b.dias[0].horas = 'oito'), 'horas como texto');
});

test('lucroPorHora e ganhoPorCorrida podem ser null (dia sem horas e sem corridas)', () => {
  const b = backupOk();
  b.dias[0].horas = null;
  b.dias[0].calculados.lucroPorHora = null;
  b.dias[0].calculados.ganhoPorCorrida = null;
  assert.equal(validarBackup(b).ok, true);
});

test('ajustes fora do tipo ou fora do normal são recusados', () => {
  recusa((b) => (b.config.kmPorLitro = 0), 'km por litro zero');
  recusa((b) => (b.config.diasPorMes = 0), 'zero dias por mês');
  recusa((b) => (b.config.contasMes = 'muito'), 'contasMes como texto');
  recusa((b) => (b.config.manutencao = [{ item: 'Pneu', preco: '250', duracaoKm: 10000 }]), 'preço como texto');
  recusa((b) => (b.config.fixos = [{ item: 'DAS', valorMensal: null }]), 'fixo sem valor');
  recusa((b) => (b.config.plataformas = ['iFood', 42]), 'plataforma que não é texto');
  recusa((b) => (b.config.plataformas = 'iFood'), 'lista que não é lista');
});

test('meses com campos fora do tipo são recusados', () => {
  recusa((b) => (b.meses['2026-09'].fechado = 'sim'), 'fechado como texto');
  recusa((b) => (b.meses['2026-09'].observacao = 5), 'observação como número');
  recusa((b) => (b.meses['2026-09'].checklist = 'x'), 'checklist como texto');
});

test('preparar a restauração ignora dia aberto e tira código e carimbos', () => {
  const p = prepararRestauracao(backupOk());
  assert.deepEqual(p.dias.map((d) => d.id), ['a', 'b']);
  assert.equal('id' in p.dias[0].campos, false);
  assert.equal('criadoEm' in p.dias[0].campos, false);
  assert.equal('fechadoEm' in p.dias[0].campos, false);
  assert.equal(p.dias[0].campos.data, '2026-10-02');
  assert.deepEqual(p.meses, [{ ym: '2026-09', campos: { fechado: true, checklist: { dasPago: true }, observacao: 'ok' } }]);
  assert.equal(p.config.meta, 150);
});

test('backup traz os abastecimentos em ordem de data (e continua funcionando sem eles)', () => {
  const b = montarBackup({}, [], new Date(), {}, [{ data: '2026-10-08' }, { data: '2026-10-01' }]);
  assert.deepEqual(b.abastecimentos.map((a) => a.data), ['2026-10-01', '2026-10-08']);
  assert.deepEqual(montarBackup({}, []).abastecimentos, []);
});

test('abastecimentos inválidos no backup são recusados', () => {
  recusa((b) => (b.abastecimentos = 'x'), 'não é lista');
  recusa((b) => (b.abastecimentos[0].id = 'a/b'), 'código com barra');
  recusa((b) => (b.abastecimentos[0].data = '02/10/2026'), 'data fora do padrão');
  recusa((b) => (b.abastecimentos[0].litros = 0), 'litros zero');
  recusa((b) => (b.abastecimentos[0].litros = '3,9'), 'litros como texto');
  recusa((b) => (b.abastecimentos[0].valor = -1), 'valor negativo');
  recusa((b) => (b.abastecimentos[0].odometro = 'x'), 'odômetro como texto');
  recusa((b) => (b.abastecimentos[0].cheio = 'sim'), 'cheio como texto');
});

test('preparar a restauração leva os abastecimentos, sem código e sem carimbo de hora', () => {
  const p = prepararRestauracao(backupOk());
  assert.deepEqual(p.abastecimentos.map((a) => a.id), ['x1', 'x2']);
  assert.equal('id' in p.abastecimentos[0].campos, false);
  assert.equal('criadoEm' in p.abastecimentos[0].campos, false);
  assert.equal(p.abastecimentos[0].campos.litros, 3.9);
  const antigo = backupOk();
  delete antigo.abastecimentos;
  assert.deepEqual(prepararRestauracao(antigo).abastecimentos, []);
});

test('abastecimento sem valor pago (formato novo) é aceito; valor inválido continua recusado', () => {
  const b = backupOk();
  b.abastecimentos = [{ id: 'x1', data: '2026-11-03', odometro: 1000, litros: 5, cheio: true }];
  assert.equal(validarBackup(b).ok, true);
  b.abastecimentos = [{ id: 'x1', data: '2026-11-03', odometro: 1000, litros: 5, cheio: true, valor: 'abc' }];
  assert.equal(validarBackup(b).ok, false);
});

test('backup com valores fora dos limites das regras e dos Ajustes é recusado', () => {
  recusa((b) => { b.config.precoLitro = 0; }, 'preço do litro zero zeraria o combustível');
  recusa((b) => { b.config.meta = -1; }, 'meta negativa');
  recusa((b) => { b.config.diasPorMes = 400; }, 'dias por mês acima de 31');
  recusa((b) => { b.config.diasPorMes = 12.5; }, 'dias por mês fracionado');
  recusa((b) => { b.config.kmPorLitro = 9999; }, 'km por litro absurdo');
  recusa((b) => { b.config.manutencao[0].duracaoKm = -5; }, 'duração negativa');
  recusa((b) => { b.abastecimentos[0].litros = 250; }, 'litros acima de 200 (as regras recusariam)');
  recusa((b) => { b.abastecimentos[0].odometro = 10000000; }, 'odômetro fora do normal');
  recusa((b) => { b.meses['2026-09'].observacao = 'x'.repeat(2001); }, 'observação grande demais');
  recusa((b) => { b.meses['2026-09'].totais = 'texto'; }, 'totais que não é objeto');
});

test('backup traz as trocas de manutenção e recusa troca inválida', () => {
  const troca = { id: 'm1', item: 'Óleo e filtro', data: '2026-11-01', odometro: 4851 };
  const b = montarBackup({}, [], new Date(), {}, [], [troca]);
  assert.deepEqual(b.manutencoes, [troca]);
  assert.deepEqual(montarBackup({}, []).manutencoes, []);
  assert.deepEqual(prepararRestauracao({ ...b, dias: [], config: {} }).manutencoes, [{ id: 'm1', campos: { item: 'Óleo e filtro', data: '2026-11-01', odometro: 4851 } }]);
  assert.equal(validarBackup({ ...backupOk(), manutencoes: [troca] }).ok, true);
  recusa((x) => (x.manutencoes = [{ ...troca, odometro: -5 }]), 'odômetro negativo');
  recusa((x) => (x.manutencoes = [{ ...troca, item: '' }]), 'item vazio');
  recusa((x) => (x.manutencoes = 'x'), 'não é lista');
});

test('preparar a restauração leva as viagens encerradas e ignora a aberta', () => {
  const p = prepararRestauracao(backupOk());
  assert.deepEqual(p.viagens.map((v) => v.id), ['v1']);
  assert.equal('id' in p.viagens[0].campos, false);
  assert.equal(p.viagens[0].campos.destino, 'Praia');
  assert.equal(p.viagens[0].campos.lancamentos.length, 3);
  const antigo = backupOk();
  delete antigo.viagens;
  assert.equal(validarBackup(antigo).ok, true);
  assert.deepEqual(prepararRestauracao(antigo).viagens, []);
});

test('viagens inválidas no backup são recusadas', () => {
  recusa((b) => (b.viagens = 'x'), 'não é lista');
  recusa((b) => (b.viagens[0].id = 'a/b'), 'código com barra');
  recusa((b) => (b.viagens[0].data = '20/09/2026'), 'data fora do padrão');
  recusa((b) => (b.viagens[0].odometroFinal = 900), 'odômetro final menor que o inicial');
  recusa((b) => (b.viagens[0].pessoas = 0), 'zero pessoas');
  recusa((b) => (b.viagens[0].lancamentos[0].litros = 250), 'litros acima de 200');
  recusa((b) => (b.viagens[0].lancamentos[0].odometro = 900), 'abastecimento antes da saída');
  recusa((b) => (b.viagens[0].lancamentos[1].valor = 0), 'pedágio sem valor');
  recusa((b) => (b.viagens[0].lancamentos[2].descricao = ' '), 'outro gasto sem descrição');
  recusa((b) => (b.viagens[0].lancamentos[0].tipo = 'multa'), 'tipo inexistente');
});
