// Aba Histórico: visão da semana (gráficos, resumo, lista de dias com editar e excluir, limite do MEI no alerta do topo) e visão do mês (fechamento mensal).
import { pedirVisaoDoVeiculo } from './veiculo.js';
import { podeUsar, htmlBloqueado } from './planos.js';
import { listarDiasFechadosDoAno, buscarDiaAberto, reabrirDia, excluirDia } from '../services/dias.js';
import { carregarConfig } from '../services/dados.js';
import { listarAbastecimentos, excluirAbastecimento } from '../services/abastecimentos.js';
import { listarManutencoes, novaManutencao, excluirManutencao } from '../services/manutencoes.js';
import { kmAtualDe, situacaoDosItens } from './manutencao.js';
import { htmlManutencao } from './visaoManutencao.js';
import { listarMeses, salvarMes, fecharMes, reabrirMes } from '../services/meses.js';
import { faturadoNoAno, alertaMei, nomeDoLimite } from './mei.js';
import { csvDoMes, csvDoAno, baixarCSV } from './exportar.js';
import { resumoDoAno } from './ano.js';
import { htmlAno } from './visaoAno.js';
import { resumoDaSemana, inicioDaSemana, datasDaSemana, somarDias, variacao, metaDaSemana, fixosDaSemana, atrasoDosFixos } from './semana.js';
import { fixoPorDia } from './calculos.js';
import { mesDe, somarMeses, mesJaTerminou, resumoDoMes, progressoDoMes } from './mes.js';
import { htmlMes, htmlCombustivelSemana, htmlMetaSemana, htmlGuardarSemana } from './visaoMes.js';
import { painelDoMes, combustivelDoPeriodo } from './combustivel.js';
import { acertoDosFixos, totalFixos } from './fixos.js';
import { htmlCombustivelMes } from './visaoCombustivel.js';
import { htmlGraficoLucro, htmlGraficoGastos, maiorValor } from './graficos.js';
import { htmlResultado } from './resultado.js';
import { hojeISO, dataBR, dinheiro, esc, lerNumero } from './formatos.js';

const linha = (rotulo, valor, destaque = '') => `<div class="resumo ${destaque}"><span>${rotulo}</span><b>${valor}</b></div>`;
const selo = { verde: 'Meta', amarelo: 'Abaixo', vermelho: 'Prejuízo' };
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const nomeDoDia = (data) => SEMANA[new Date(data + 'T12:00:00').getDay()];

// O botão "voltar" do celular deve sair do detalhe do dia (e não do Histórico): cada detalhe aberto vira uma entrada do navegador.
let aoVoltarDoNavegador = null;

// "caixa" é o espaço da tela onde a aba aparece; "usuario" é quem está logado.
// opcoes.grupo: 'tempo' (Semana, Mês, Ano: padrão) ou 'veiculo' (Combustível e Manutenção, dentro da aba Veículo; o seletor fica na aba).
export async function telaHistorico(caixa, usuario, opcoes = {}) {
  const grupo = opcoes.grupo || 'tempo';
  caixa.innerHTML = '<p class="suave">Carregando histórico…</p>';
  if (aoVoltarDoNavegador) window.removeEventListener('popstate', aoVoltarDoNavegador);
  let verEmpilhado = false; // o detalhe aberto tem uma entrada própria no histórico do navegador

  let dias; // só os anos já carregados (veja garantirDaTela)
  let config;
  let meses; // meses já gravados (fechamento e checklist), por 'aaaa-mm'
  let diaAberto; // dia que está aberto ou em edição (não entra nos totais até ser salvo), ou null
  let manutencoes = []; // trocas de manutenção lançadas (se não carregarem, o resto do histórico continua)
  let abastecimentos; // abastecimentos de combustível (se não carregarem, o resto do histórico continua funcionando)
  try {
    [dias, config, meses, diaAberto, abastecimentos, manutencoes] = await Promise.all([
      // Sem sinal e sem cópia do ano no aparelho: abre mesmo assim, avisando (e tenta de novo ao navegar)
      listarDiasFechadosDoAno(usuario.uid, hojeISO().slice(0, 4)).catch((e) => (e.code === 'sem-servidor' ? null : Promise.reject(e))),
      carregarConfig(usuario.uid),
      listarMeses(usuario.uid),
      buscarDiaAberto(usuario.uid),
      listarAbastecimentos(usuario.uid).catch(() => []),
      listarManutencoes(usuario.uid).catch(() => []),
    ]);
  } catch (e) {
    caixa.innerHTML = `<section class="cartao"><h1>Histórico</h1>
      <p class="erro">Não foi possível carregar o histórico (${esc(e.code || 'erro')}). Confira a internet.</p></section>`;
    return;
  }

  const semanaAtual = inicioDaSemana(hojeISO());
  let inicio = semanaAtual; // segunda-feira da semana que está na tela
  let selecionado = null; // dia tocado no gráfico (filtra a lista)
  let verDia = null; // dia aberto em detalhe
  const abrirDetalhe = (d) => {
    verDia = d;
    if (!verEmpilhado) {
      try {
        history.pushState({ detalheDoDia: true }, '');
        verEmpilhado = true;
      } catch (e) {
        // sem histórico: o botão Voltar do app continua funcionando
      }
    }
  };
  aoVoltarDoNavegador = () => {
    verEmpilhado = false;
    if (verDia) {
      verDia = null;
      desenhar();
    }
  };
  window.addEventListener('popstate', aoVoltarDoNavegador);
  let aviso = ''; // mensagem curta (ex.: dia excluído)
  if (dias === null) {
    dias = [];
    aviso = 'Sem sinal: ainda não deu para carregar os dias deste ano. Os números abaixo podem estar incompletos.';
  }
  let confirmarExcluir = null; // id do dia que aguarda o segundo toque em ✕
  let modo = grupo === 'veiculo' ? opcoes.modo || 'combustivel' : 'semana'; // 'semana', 'mes', 'ano', 'combustivel' ou 'manutencao'
  let apagandoMan = null; // troca de manutenção que aguarda o segundo toque em ✕
  let apagandoAb = null; // abastecimento que aguarda o segundo toque em ✕
  let anoTela = hojeISO().slice(0, 4); // ano que está na tela (visão do ano)
  let ym = mesDe(hojeISO()); // mês que está na tela (aaaa-mm)

  // O histórico carrega por ano (começa pelo ano de hoje). Ao navegar para um período de outro ano, busca esse ano na hora.
  const anosCarregados = new Set(aviso ? [] : [hojeISO().slice(0, 4)]);
  const anosDaTela = () => {
    if (modo === 'ano') return [anoTela];
    if (modo === 'mes') return [ym.slice(0, 4), somarMeses(ym, -1).slice(0, 4)]; // o mês anterior entra na comparação
    if (modo === 'semana') return [inicio, somarDias(inicio, 6), somarDias(inicio, -7)].map((d) => d.slice(0, 4));
    return [];
  };
  async function garantirDaTela() {
    const faltam = [...new Set(anosDaTela())].filter((a) => !anosCarregados.has(a));
    if (!faltam.length) return true;
    try {
      const listas = await Promise.all(faltam.map((a) => listarDiasFechadosDoAno(usuario.uid, a)));
      dias = dias.concat(...listas);
      faltam.forEach((a) => anosCarregados.add(a));
      return true;
    } catch (e) {
      return false;
    }
  }
  // Muda o período na tela; se o ano novo não carregar (sem internet), volta para onde estava em vez de mostrar zeros falsos.
  async function navegar(mudar) {
    const antes = { modo, ym, anoTela, inicio, selecionado };
    mudar();
    if (!(await garantirDaTela())) {
      ({ modo, ym, anoTela, inicio, selecionado } = antes);
      aviso = 'Não foi possível carregar esse período. Confira a internet e tente de novo.';
    }
    desenhar();
  }

  // Dia de um mês fechado fica travado: não pode ser editado nem excluído.
  const travado = (d) => meses[mesDe(d.data)]?.fechado === true;

  function desenhar() {
    if (verDia) {
      const podeEditar = !travado(verDia);
      caixa.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><button type="button" class="ghost" data-acao="voltar">← Voltar</button>${
        podeEditar ? `<button type="button" class="ghost" data-editar="${verDia.id}">✎ Editar este dia</button>` : '<span class="suave">🔒 Mês fechado</span>'
      }</div><p class="erro" role="alert">${esc(aviso)}</p>${htmlResultado(verDia)}`;
      return;
    }

    // Dia aberto/em edição fica fora dos totais: avisa e dá um atalho para a aba Hoje
    const avisoAberto = diaAberto
      ? `<p class="aviso-topo" role="status">${
          diaAberto.odometroFinal !== undefined
            ? `O dia ${dataBR(diaAberto.data)} está em edição e fora dos totais até você salvar.`
            : `O dia ${dataBR(diaAberto.data)} está aberto e ainda não entra nos totais.`
        } <button type="button" class="ghost" data-acao="irHoje">Ir para Hoje</button></p>`
      : '';
    // Alerta do limite do MEI (a partir de 80%), no ano corrente, em qualquer visão
    const anoAtual = hojeISO().slice(0, 4);
    const m = alertaMei({ faturado: faturadoNoAno(dias, anoAtual), limite: config.limiteMei, hoje: hojeISO() });
    const avisoMei =
      m.nivel === 'ok'
        ? ''
        : `<p class="aviso-topo" role="status">${
            m.nivel === 'estourou'
              ? `Atenção: você já faturou ${dinheiro(faturadoNoAno(dias, anoAtual))} em ${anoAtual}, acima do limite${nomeDoLimite(config.tipoEmpresa) === 'limite' ? '' : ' do ' + nomeDoLimite(config.tipoEmpresa)} (${dinheiro(config.limiteMei)}). Procure um contador.`
              : `Atenção: você já usou ${Math.round(m.percentual)}% do limite${nomeDoLimite(config.tipoEmpresa) === 'limite' ? '' : ' do ' + nomeDoLimite(config.tipoEmpresa)} em ${anoAtual}. Restam ${dinheiro(m.restante)}.` +
                (m.projecao ? ` No ritmo atual o ano fecha perto de ${dinheiro(m.projecao)}${m.projecao > config.limiteMei ? ', acima do limite' : ''}.` : '')
          } Conta só o que foi lançado no app.</p>`;
    const situacaoMan = situacaoDosItens({
      itens: config.manutencao || [],
      lista: manutencoes,
      kmAtual: kmAtualDe({ dias, diaAberto, abastecimentos, manutencoes }),
      hoje: hojeISO(),
    });
    const alertasMan = situacaoMan.filter((s) => s.nivel === 'chegando' || s.nivel === 'vencido');
    const avisoManutencao = alertasMan.length
      ? `<p class="aviso-topo" role="status">${alertasMan
          .map((s) => (s.nivel === 'vencido' ? `${esc(s.item)}: passou ${Math.round(-s.faltam)} km da troca.` : `${esc(s.item)}: faltam ${Math.round(s.faltam)} km para a troca.`))
          .join(' ')} <button type="button" class="ghost" data-modo="manutencao">Ver manutenção</button></p>`
      : '';
    const avisoSemSinal = aviso ? `<p class="aviso-topo" role="status">${esc(aviso)}</p>` : '';
    const avisoHtml =
      grupo === 'veiculo'
        ? avisoSemSinal // na aba Veículo só importa o aviso de sinal; MEI, dia aberto e alerta de manutenção ficam no Histórico
        : '<h1 class="so-leitor">Histórico</h1>' + avisoMei + avisoManutencao + avisoSemSinal + avisoAberto;
    const seletor =
      grupo === 'veiculo'
        ? ''
        : `<div class="modo" role="group" aria-label="Período">
      <button type="button" data-modo="semana" aria-pressed="${modo === 'semana'}">Semana</button>
      <button type="button" data-modo="mes" aria-pressed="${modo === 'mes'}">Mês</button>
      <button type="button" data-modo="ano" aria-pressed="${modo === 'ano'}">Ano</button>
    </div>`;

    if (modo === 'ano' && !podeUsar('historicoAno')) {
      caixa.innerHTML = avisoHtml + seletor + htmlBloqueado('historicoAno');
      return;
    }
    if (modo === 'ano') {
      caixa.innerHTML =
        avisoHtml +
        seletor +
        htmlAno({ ano: anoTela, resumo: resumoDoAno(dias, anoTela), limite: config.limiteMei, tipo: config.tipoEmpresa, anoAtual: hojeISO().slice(0, 4) });
      return;
    }

    if (modo === 'manutencao' && !podeUsar('alertasManutencao')) {
      caixa.innerHTML = avisoHtml + seletor + htmlBloqueado('alertasManutencao');
      return;
    }
    if (modo === 'manutencao') {
      caixa.innerHTML =
        avisoHtml +
        seletor +
        htmlManutencao({
          itens: situacaoMan,
          lista: manutencoes,
          sugestaoKm: kmAtualDe({ dias, diaAberto, abastecimentos, manutencoes }),
          apagandoId: apagandoMan,
        });
      return;
    }

    if (modo === 'combustivel') {
      caixa.innerHTML =
        avisoHtml +
        seletor +
        htmlCombustivelMes({
          ym,
          atual: mesDe(hojeISO()),
          lista: abastecimentos,
          fechado: meses[ym]?.fechado === true,
          precoLitro: config.precoLitro,
          apagandoId: apagandoAb,
        });
      return;
    }

    if (modo === 'mes') {
      const resumoAtual = resumoDoMes(dias, ym);
      const terminou = mesJaTerminou(ym, hojeISO());
      caixa.innerHTML =
        avisoHtml +
        seletor +
        htmlMes({
          ym,
          resumo: resumoAtual,
          anterior: resumoDoMes(dias, somarMeses(ym, -1)),
          info: meses[ym],
          terminou,
          atual: mesDe(hojeISO()),
          progresso: progressoDoMes({
            ym,
            hoje: hojeISO(),
            lucro: resumoAtual.totais.lucro,
            contas: config.contasMes,
            diasPorMes: config.diasPorMes,
            hojeFechado: dias.some((d) => d.data === hojeISO()),
          }),
          combustivel: painelDoMes(abastecimentos, ym, {
            estimado: resumoAtual.totais.combustivel,
            kmPorLitroAjuste: config.kmPorLitro,
            precoLitro: config.precoLitro,
          }),
          fixos: acertoDosFixos({ devido: totalFixos(config.fixos), descontado: resumoAtual.totais.fixos, terminou }),
        });
      return;
    }

    const datas = datasDaSemana(inicio);
    const semana = resumoDaSemana(dias, datas);
    const anterior = resumoDaSemana(dias, datasDaSemana(somarDias(inicio, -7)));
    const t = semana.totais;
    const combustivel = combustivelDoPeriodo(dias.filter((d) => datas.includes(d.data)), abastecimentos, datas, config.precoLitro);
    const maximo = maiorValor(semana.porDia);

    const v = variacao(t.lucro, anterior.totais.lucro);
    const textoVariacao = v === null ? '—' : `${v > 0 ? '+' : ''}${Math.round(v)}%`;

    const lista = dias
      .filter((d) => datas.includes(d.data) && (!selecionado || d.data === selecionado))
      .sort((a, b) => (a.data < b.data ? 1 : -1));

    caixa.innerHTML = `
      ${avisoHtml}
      ${seletor}
      <div class="painel tres">
      <div class="col a">
      <section class="cartao resultado ${t.lucro > 0 ? 'verde' : 'vermelho'}">
        <p class="resultado-titulo">Lucro líquido da semana</p>
        <strong class="resultado-valor">${dinheiro(t.lucro)}</strong>
        <p class="hero-sub">Faturamento ${dinheiro(t.faturamento)} · Para guardar ${dinheiro(t.gastos)}</p>
      </section>
      <section class="cartao">
        <div class="nav-semana">
          <button type="button" class="ghost" data-semana="anterior">‹ Anterior</button>
          <b>${dataBR(datas[0]).slice(0, 5)} a ${dataBR(datas[6]).slice(0, 5)}</b>
          <button type="button" class="ghost" data-semana="proxima" ${inicio >= semanaAtual ? 'disabled' : ''}>Próxima ›</button>
        </div>
        <h2 style="margin-top:8px">Lucro do dia</h2>
        ${htmlGraficoLucro(semana.porDia, maximo, selecionado)}
        <p class="suave legenda"><span class="verde">Verde</span>: bateu a meta · <span class="amarelo">Amarelo</span>: lucro abaixo da meta · <span class="vermelho">Vermelho</span>: prejuízo</p>
      </section>

      <section class="cartao">
        <h2>Gastos do dia</h2>
        ${htmlGraficoGastos(semana.porDia, maximo, selecionado)}
        <p class="suave legenda">Combustível, manutenção, despesas e custos fixos, na mesma escala do gráfico de lucro.</p>
      </section>
      </div>

      <div class="col b">
      ${htmlMetaSemana(
        metaDaSemana({
          lucro: t.lucro,
          meta: config.meta,
          diasPorMes: config.diasPorMes,
          datas,
          hoje: hojeISO(),
          hojeFechado: dias.some((d) => d.data === hojeISO()),
          diasTrabalhados: t.diasTrabalhados,
        })
      )}

      ${htmlGuardarSemana(
        t,
        fixosDaSemana({
          descontado: t.fixos,
          fixoPorDia: fixoPorDia(config.fixos, config.diasPorMes),
          diasPorMes: config.diasPorMes,
          datas,
          hoje: hojeISO(),
          hojeFechado: dias.some((d) => d.data === hojeISO()),
          diasTrabalhados: t.diasTrabalhados,
          atraso: atrasoDosFixos({
            inicioDaSemanaNova: datas[0],
            anteriores: dias.filter((d) => d.data < datas[0]),
            fixoPorDia: fixoPorDia(config.fixos, config.diasPorMes),
            diasPorMes: config.diasPorMes,
            primeiraData: dias.reduce((menor, d) => (menor === null || d.data < menor ? d.data : menor), null),
          }),
        })
      )}

      <section class="cartao indicadores">
        <div><span>Dias de trabalho</span><b>${t.diasTrabalhados}</b></div>
        <div><span>Lucro médio por dia</span><b>${t.mediaPorDia === null ? '—' : dinheiro(t.mediaPorDia)}</b></div>
        <div><span>Km rodados</span><b>${Math.round(t.km)}</b></div>
        <div><span>Faturamento por km</span><b>${t.km > 0 ? dinheiro(t.faturamento / t.km) : '—'}</b></div>
        <div><span>Custo por km</span><b>${t.km > 0 ? dinheiro(t.gastos / t.km) : '—'}</b></div>
        <div><span>Lucro por km (líquido)</span><b>${t.lucroPorKm === null ? '—' : dinheiro(t.lucroPorKm)}</b></div>
        <div><span>Corridas</span><b>${t.corridas || '—'}</b></div>
        <div><span>Lucro por corrida</span><b>${t.lucroPorCorrida === null ? '—' : dinheiro(t.lucroPorCorrida)}</b></div>
        <div><span>Vs. semana anterior</span><b>${textoVariacao}</b></div>
      </section>
      ${t.diasTrabalhados ? htmlCombustivelSemana(combustivel) : ''}
      <section class="cartao">
        <h2>Resultado da semana</h2>
        ${linha('Faturamento', dinheiro(t.faturamento))}
        ${linha('Combustível', '− ' + dinheiro(t.combustivel))}
        ${linha('Despesas', '− ' + dinheiro(t.despesas))}
        ${linha('Manutenção do veículo', '− ' + dinheiro(t.manutencao))}
        ${linha('Custos fixos', '− ' + dinheiro(t.fixos))}
        ${linha('Para guardar e repor', '− ' + dinheiro(t.gastos), 'total')}
        ${linha('Lucro líquido', dinheiro(t.lucro), 'total')}
      </section>

      ${
        semana.plataformas.length
          ? `<section class="cartao"><h2>Por plataforma</h2>${semana.plataformas
              .map((p) =>
                linha(
                  esc(p.nome) +
                    (p.corridas ? ` · ${p.corridas} corridas · ${dinheiro(p.valorComCorridas / p.corridas)}/corrida` : ''),
                  dinheiro(p.valor)
                )
              )
              .join('')}</section>`
          : ''
      }
      </div>

      <div class="col c">
      <section class="cartao">
        <h2>${selecionado ? 'Dia ' + dataBR(selecionado).slice(0, 5) : 'Dias da semana'}</h2>
        ${
          lista.length
            ? lista
                .map(
                  (d) => `
          <div class="item-dia ${confirmarExcluir === d.id ? 'confirmando' : ''}">
            <button type="button" class="ver titulo" data-ver="${d.id}">
              <b>${nomeDoDia(d.data)} · ${dataBR(d.data).slice(0, 5)}</b> · Lucro <span class="nq">${dinheiro(d.calculados.lucro)}</span>
            </button>
            <button type="button" class="ver detalhe" data-ver="${d.id}">
              <small>Ganhos <span class="nq">${dinheiro(d.calculados.faturamento)}</span></small>
              <small>Gastos <span class="nq">${dinheiro(d.calculados.gastos)}</span></small>
            </button>
            <div class="acoes">
              <span class="selo ${d.calculados.status}">${selo[d.calculados.status]}</span>
              ${
                travado(d)
                  ? '<span class="cadeado" role="img" aria-label="Mês fechado">🔒</span>'
                  : `<button type="button" class="x ed" data-editar="${d.id}" aria-label="Editar dia">✎</button>
              <button type="button" class="x ${confirmarExcluir === d.id ? 'cfm' : ''}" data-excluir="${d.id}" aria-label="Excluir dia">${confirmarExcluir === d.id ? 'Excluir?' : '✕'}</button>`
              }
            </div>
          </div>`
                )
                .join('')
            : '<p class="suave">Nenhum dia fechado aqui.</p>'
        }
      </section>
      </div>

      </div>`;
  }

  // Edição: reabre o dia e leva para a aba Hoje. Só um dia pode estar aberto por vez.
  async function editar(id) {
    const alvo = dias.find((d) => d.id === id);
    if (alvo && travado(alvo)) {
      aviso = 'Este mês está fechado. Reabra o mês para editar ou excluir dias.';
      return desenhar();
    }
    try {
      if (await buscarDiaAberto(usuario.uid)) {
        aviso = 'Já existe um dia aberto. Feche ou descarte esse dia na aba Hoje antes de editar outro.';
        return desenhar();
      }
      await reabrirDia(usuario.uid, id);
      location.hash = 'hoje';
    } catch (e) {
      aviso = 'Não foi possível abrir o dia para edição. Confira a internet.';
      desenhar();
    }
  }

  // Exclusão: o primeiro toque pede confirmação, o segundo exclui.
  async function excluir(id) {
    const alvo = dias.find((d) => d.id === id);
    if (alvo && travado(alvo)) {
      aviso = 'Este mês está fechado. Reabra o mês para editar ou excluir dias.';
      return desenhar();
    }
    if (confirmarExcluir !== id) {
      confirmarExcluir = id;
      desenhar();
      setTimeout(() => {
        if (confirmarExcluir === id) {
          confirmarExcluir = null;
          desenhar();
        }
      }, 4000);
      return;
    }
    try {
      await excluirDia(usuario.uid, id);
      dias = dias.filter((d) => d.id !== id);
      aviso = 'Dia excluído.';
      selecionado = null;
    } catch (e) {
      aviso = 'Não foi possível excluir. Confira a internet.';
    }
    confirmarExcluir = null;
    desenhar();
  }

  // Exclusão de abastecimento: o primeiro toque pede confirmação, o segundo exclui.
  async function excluirAb(id) {
    if (meses[ym]?.fechado === true) return;
    if (apagandoAb !== id) {
      apagandoAb = id;
      desenhar();
      setTimeout(() => {
        if (apagandoAb === id) {
          apagandoAb = null;
          desenhar();
        }
      }, 4000);
      return;
    }
    try {
      await excluirAbastecimento(usuario.uid, id);
      abastecimentos = abastecimentos.filter((a) => a.id !== id);
      aviso = 'Abastecimento excluído.';
    } catch (e) {
      aviso = 'Não foi possível excluir. Confira a internet.';
    }
    apagandoAb = null;
    desenhar();
  }

  // Lançar uma troca: confere os campos e grava. Só a aba Manutenção tem este formulário.
  async function lancarManutencao() {
    const aviso2 = caixa.querySelector('#manAviso');
    const item = caixa.querySelector('#manItem').value;
    const data = caixa.querySelector('#manData').value;
    const odometro = lerNumero(caixa.querySelector('#manKm').value);
    let erro = '';
    if (!item) erro = 'Escolha o item.';
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || data > hojeISO()) erro = 'Confira a data (não pode ser futura).';
    else if (odometro === null || odometro <= 0 || odometro >= 10000000) erro = 'Informe o odômetro da troca em km.';
    if (erro) {
      aviso2.textContent = erro;
      return;
    }
    try {
      const r = await novaManutencao(usuario.uid, { item, data, odometro });
      manutencoes = [...manutencoes, { id: r.id, item, data, odometro }];
      aviso = r.sincronizado ? 'Troca lançada.' : 'Troca salva no aparelho. Sincroniza quando voltar o sinal.';
    } catch (e) {
      aviso = 'Não foi possível lançar. Tente de novo.';
    }
    desenhar();
  }

  // Exclusão de troca: o primeiro toque pede confirmação, o segundo exclui.
  async function excluirMan(id) {
    if (apagandoMan !== id) {
      apagandoMan = id;
      desenhar();
      setTimeout(() => {
        if (apagandoMan === id) {
          apagandoMan = null;
          desenhar();
        }
      }, 4000);
      return;
    }
    try {
      await excluirManutencao(usuario.uid, id);
      manutencoes = manutencoes.filter((m) => m.id !== id);
      aviso = 'Troca excluída.';
    } catch (e) {
      aviso = 'Não foi possível excluir. Confira a internet.';
    }
    apagandoMan = null;
    desenhar();
  }

  // Fechar o mês: grava os totais e trava os dias dele.
  async function fecharOMes() {
    const resumo = resumoDoMes(dias, ym);
    if (!mesJaTerminou(ym, hojeISO()) || resumo.totais.diasTrabalhados === 0) return;
    try {
      const aberto = await buscarDiaAberto(usuario.uid);
      if (aberto && mesDe(aberto.data) === ym) {
        aviso = 'Há um dia aberto neste mês. Feche ou descarte esse dia na aba Hoje antes de fechar o mês.';
        return desenhar();
      }
      await fecharMes(usuario.uid, ym, resumo.totais);
      meses[ym] = { ...(meses[ym] || {}), fechado: true, totais: resumo.totais };
      aviso = 'Mês fechado. Os dias dele não podem mais ser editados nem excluídos.';
    } catch (e) {
      aviso = 'Não foi possível fechar o mês. Confira a internet e tente de novo.';
    }
    desenhar();
  }

  async function reabrirOMes() {
    try {
      await reabrirMes(usuario.uid, ym);
      meses[ym] = { ...(meses[ym] || {}), fechado: false };
      aviso = 'Mês reaberto.';
    } catch (e) {
      aviso = 'Não foi possível reabrir o mês. Confira a internet e tente de novo.';
    }
    desenhar();
  }

  // Checklist e observação: gravados na hora, mesmo com o mês fechado (o DAS só vence no mês seguinte).
  caixa.addEventListener('change', async (evento) => {
    const campo = evento.target;
    const marca = campo.dataset.check;
    if (!marca && !campo.hasAttribute('data-obs')) return;

    const atual = meses[ym] || {};
    const novo = marca
      ? { checklist: { ...(atual.checklist || {}), [marca]: campo.checked } }
      : { observacao: campo.value.trim() };
    // Atualiza a tela antes de gravar: dois cliques seguidos partem do estado já atualizado (nenhuma marca se perde)
    meses[ym] = { ...atual, ...novo };
    try {
      await salvarMes(usuario.uid, ym, novo);
    } catch (e) {
      meses[ym] = atual;
      aviso = 'Não foi possível salvar. Confira a internet e tente de novo.';
    }
    desenhar();
  });

  caixa.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button');
    if (!botao || botao.disabled) return;
    aviso = '';

    if (botao.dataset.modo === 'manutencao' && grupo === 'tempo') {
      // "Ver manutenção" do alerta: a manutenção agora mora na aba Veículo
      pedirVisaoDoVeiculo('manutencao');
      location.hash = 'veiculo';
      return;
    }
    if (botao.dataset.modo) {
      return navegar(() => {
        modo = botao.dataset.modo;
        selecionado = null;
      });
    }
    if (botao.dataset.mes) {
      return navegar(() => {
        ym = somarMeses(ym, botao.dataset.mes === 'anterior' ? -1 : 1);
      });
    }
    if (botao.dataset.ano) {
      return navegar(() => {
        anoTela = String(Number(anoTela) + (botao.dataset.ano === 'anterior' ? -1 : 1));
      });
    }
    if ((botao.dataset.acao === 'csvAno' || botao.dataset.acao === 'csv') && !podeUsar('planilha')) return;
    if (botao.dataset.acao === 'csvAno') {
      baixarCSV(anoTela, csvDoAno(dias, anoTela));
      return;
    }
    if (botao.dataset.acao === 'irHoje') {
      location.hash = 'hoje';
      return;
    }
    if (botao.dataset.acao === 'csv') {
      baixarCSV(ym, csvDoMes(dias, ym));
      return;
    }
    if (botao.dataset.abEditar) {
      // O formulário de abastecer fica na aba Veículo: a própria aba refaz a visão com o formulário preenchido
      caixa.dispatchEvent(new CustomEvent('lucronokm:editarAbastecimento', { bubbles: true, detail: botao.dataset.abEditar }));
      return;
    }
    if (botao.dataset.abExcluir) return excluirAb(botao.dataset.abExcluir);
    if (botao.dataset.manExcluir) return excluirMan(botao.dataset.manExcluir);
    if (botao.dataset.acao === 'lancarManutencao') return lancarManutencao();
    if (botao.dataset.acao === 'fecharMes') return fecharOMes();
    if (botao.dataset.acao === 'reabrirMes') return reabrirOMes();

    if (botao.dataset.editar) return editar(botao.dataset.editar);
    if (botao.dataset.excluir) return excluir(botao.dataset.excluir);

    if (botao.dataset.semana) {
      return navegar(() => {
        inicio = somarDias(inicio, botao.dataset.semana === 'anterior' ? -7 : 7);
        selecionado = null;
      });
    } else if (botao.dataset.dia) {
      // Toque na barra: abre o dia fechado dessa data (se não houver, só marca o dia na lista)
      const doDia = dias.find((d) => d.data === botao.dataset.dia);
      if (doDia) abrirDetalhe(doDia);
      else selecionado = selecionado === botao.dataset.dia ? null : botao.dataset.dia;
    } else if (botao.dataset.ver) {
      abrirDetalhe(dias.find((d) => d.id === botao.dataset.ver));
    } else if (botao.dataset.acao === 'voltar') {
      if (verEmpilhado) return history.back(); // o popstate fecha o detalhe
      verDia = null;
    } else return;

    desenhar();
  });

  await garantirDaTela(); // a semana de hoje pode começar no ano anterior
  desenhar();
}
