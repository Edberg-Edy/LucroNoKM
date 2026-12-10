// Aba Viagem: planejar quanto vai gastar (funciona sem login) e registrar a viagem de verdade (com login):
// abastecimentos com odômetro, pedágios e outros gastos. Não mexe nos dias nem no lucro do dia.
import { vouGastar } from './viagem.js';
import { validarLancamento, resumoViagem, validarFim, ultimoConsumoReal, TIPOS } from './viagemConta.js';
import { dinheiro, dataBR, hojeISO, esc, lerNumero } from './formatos.js';
import { podeUsar, htmlBloqueado } from './planos.js';
import { listarViagens, novoIdDeViagem, salvarViagem, excluirViagem } from '../services/viagens.js';

const n2 = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n1 = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
let seq = 0;
const novoIdLanc = () => `${Date.now().toString(36)}${(seq++).toString(36)}`;

export function telaViagem(tela, { aoVoltar, usuario } = {}) {
  tela.innerHTML = `
    <section class="cartao compacto viagem">
      <h1>Viagem</h1>
      <p class="suave">Serve para moto, carro ou caminhão. Não entra no lucro dos seus dias.</p>
      ${aoVoltar ? '<button type="button" class="ghost" id="voltar">← Voltar</button>' : ''}
    </section>
    ${usuario ? '<div id="minhaViagem"></div>' : '<section class="cartao compacto viagem"><p class="suave">Entre na sua conta para registrar uma viagem de verdade (abastecimentos, pedágios e gastos).</p></section>'}
    <section class="cartao compacto viagem">
      <h2>Quanto vou gastar?</h2>
      <p class="suave" id="dicaConsumo"></p>
      <label>Km da viagem<input id="vKm" inputmode="decimal"></label>
      <label>Km por litro do veículo<input id="vCons" inputmode="decimal"></label>
      <label>Preço do litro<input id="vPreco" inputmode="decimal"></label>
      <label>Pedágio total (opcional)<input id="vPed" inputmode="decimal"></label>
      <label>Dividir por quantas pessoas? (opcional)<input id="vPes" inputmode="numeric"></label>
      <p id="vSaida" role="status" aria-live="polite" class="suave">Preencha km, km por litro e preço.</p>
    </section>`;

  const v = (id) => tela.querySelector(id).value;

  function calcularVou() {
    const r = vouGastar({ km: v('#vKm'), kmPorLitro: v('#vCons'), preco: v('#vPreco'), pedagio: v('#vPed'), pessoas: v('#vPes') });
    const s = tela.querySelector('#vSaida');
    if (!r) return void (s.textContent = 'Preencha km, km por litro e preço.');
    s.innerHTML =
      `Vai gastar <strong>${n2(r.litros)} litros</strong>: combustível ${dinheiro(r.combustivel)}` +
      (r.pedagio ? ` + pedágio ${dinheiro(r.pedagio)}` : '') +
      `<br>Total: <strong>${dinheiro(r.total)}</strong> · ${dinheiro(r.porKm)} por km` +
      (r.pessoas > 1 ? `<br>Por pessoa (${r.pessoas}): <strong>${dinheiro(r.porPessoa)}</strong>` : '');
  }
  ['#vKm', '#vCons', '#vPreco', '#vPed', '#vPes'].forEach((id) => tela.querySelector(id).addEventListener('input', calcularVou));
  const voltar = tela.querySelector('#voltar');
  if (voltar) voltar.addEventListener('click', aoVoltar);

  if (usuario && !podeUsar('viagens')) tela.querySelector('#minhaViagem').innerHTML = htmlBloqueado('viagens');
  else if (usuario) minhaViagem(tela.querySelector('#minhaViagem'), usuario, (kmL) => {
    if (!kmL) return;
    tela.querySelector('#dicaConsumo').innerHTML =
      `Seu km/l real na estrada (última viagem): <strong>${n1(kmL)}</strong> <button type="button" class="ghost" id="usarKmL">Usar</button>`;
    tela.querySelector('#usarKmL').addEventListener('click', () => {
      tela.querySelector('#vCons').value = n1(kmL).replace('.', ',');
      calcularVou();
    });
  });
}

async function minhaViagem(caixa, usuario, aoSaberConsumo) {
  caixa.innerHTML = '<section class="cartao compacto viagem"><p class="suave">Carregando…</p></section>';
  let viagens;
  try {
    viagens = await listarViagens(usuario.uid);
  } catch (e) {
    caixa.innerHTML = `<section class="cartao compacto viagem"><p class="erro">Não foi possível carregar suas viagens (${esc(e.code || 'erro')}). Confira a internet.</p></section>`;
    return;
  }
  aoSaberConsumo(ultimoConsumoReal(viagens));

  let aberta = viagens.find((x) => x.aberta === true) || null;
  let msg = '';
  let msgErro = false;
  let tipo = 'abastecimento';
  let confirmando = null;
  let encerrando = false;

  const gravarViagem = async (viagem) => {
    try {
      const r = await salvarViagem(usuario.uid, viagem);
      return r;
    } catch (e) {
      msg = `Não foi possível salvar (${e.code || 'erro'}).`;
      msgErro = true;
      return null;
    }
  };

  function linhaResumo(x) {
    const r = resumoViagem(x);
    return `${r.km} km · ${dinheiro(r.total)}${r.kmPorLitro ? ` · ${n1(r.kmPorLitro)} km/l` : ''}${r.porKm ? ` · ${dinheiro(r.porKm)}/km` : ''}`;
  }

  function descLanc(l) {
    if (l.tipo === 'abastecimento') return `⛽ ${l.odometro} km · ${n2(l.litros)} L${l.cheio ? ' · cheio' : ''} · ${dinheiro(l.valor)}`;
    if (l.tipo === 'pedagio') return `🛣️ Pedágio · ${dinheiro(l.valor)}`;
    return `🧾 ${esc(l.descricao)} · ${dinheiro(l.valor)}`;
  }

  function desenhar() {
    const erroHtml = `<p class="${msgErro ? 'erro' : 'suave'}" role="alert">${esc(msg)}</p>`;
    let html;
    if (!aberta) {
      const feitas = viagens.filter((x) => x.aberta === false).sort((a, b) => String(b.data).localeCompare(String(a.data)));
      html = `<section class="cartao compacto viagem">
        <h2>Começar viagem</h2>
        <label>Para onde? (opcional)<input data-f="destino" maxlength="80"></label>
        <label>Odômetro agora (km)<input data-f="odo" inputmode="decimal"></label>
        <label>Quantas pessoas dividem? (opcional)<input data-f="pessoas" inputmode="numeric"></label>
        <label class="marca"><input type="checkbox" data-f="cheioInicio"> Saí com o tanque cheio</label>
        ${erroHtml}
        <button type="button" class="botao" data-acao="comecar">Começar viagem</button>
      </section>
      ${feitas.length ? `<section class="cartao compacto viagem"><h2>Viagens anteriores</h2>${feitas.map((x) => `
        <div class="item"><span>${dataBR(x.data)} · ${esc(x.destino || 'Viagem')}<br><span class="suave">${linhaResumo(x)}</span></span>
        <button type="button" class="x" data-excluir-viagem="${esc(x.id)}" aria-label="Excluir viagem">${confirmando === 'v' + x.id ? 'Excluir?' : '✕'}</button></div>`).join('')}</section>` : ''}`;
    } else {
      const r = resumoViagem(aberta);
      const lanc = aberta.lancamentos || [];
      html = `<section class="cartao compacto viagem">
        <h2>Viagem em andamento</h2>
        <p class="suave">${aberta.destino ? `Destino: <strong>${esc(aberta.destino)}</strong> · ` : ''}saiu em ${dataBR(aberta.data)} com ${aberta.odometroInicial} km no odômetro</p>
        <div class="indicadores sem-caixa">
          <div><span>Km rodados</span><b>${r.km}</b></div>
          <div><span>Gasto total</span><b>${dinheiro(r.total)}</b></div>
          ${r.pessoas > 1 ? `<div><span>Por pessoa (${r.pessoas})</span><b>${dinheiro(r.porPessoa)}</b></div>` : ''}
          ${r.porKm ? `<div><span>Custo por km</span><b>${dinheiro(r.porKm)}</b></div>` : ''}
          <div class="larga"><span>Consumo real</span>${r.kmPorLitro ? `<b>${n1(r.kmPorLitro)} km/l</b>` : '<span>Aparece depois de 2 abastecimentos com tanque cheio.</span>'}</div>
        </div>
        <div class="resumo"><span>Combustível</span><b>${dinheiro(r.combustivel)}</b></div>
        <div class="resumo"><span>Pedágio</span><b>${dinheiro(r.pedagio)}</b></div>
        <div class="resumo"><span>Outros gastos</span><b>${dinheiro(r.outros)}</b></div>
        <p class="suave">Tudo que você lançar abaixo soma aqui. Esta conta é separada do lucro dos seus dias.</p>
      </section>
      <section class="cartao compacto viagem">
        <h2>Novo lançamento</h2>
        <label>O que foi?<select data-f="tipo">${Object.entries(TIPOS).map(([k, nome]) => `<option value="${k}" ${k === tipo ? 'selected' : ''}>${nome}</option>`).join('')}</select></label>
        ${tipo === 'abastecimento' ? `
          <label>Odômetro agora (km)<input data-f="odometro" inputmode="decimal"></label>
          <label>Litros<input data-f="litros" inputmode="decimal"></label>
          <label>Valor pago (R$)<input data-f="valor" inputmode="decimal"></label>
          <label class="marca"><input type="checkbox" data-f="cheio"> Completei o tanque</label>` : ''}
        ${tipo === 'pedagio' ? '<label>Valor (R$)<input data-f="valor" inputmode="decimal"></label>' : ''}
        ${tipo === 'outro' ? '<label>Com o quê? (comida, hospedagem…)<input data-f="descricao" maxlength="60"></label><label>Valor (R$)<input data-f="valor" inputmode="decimal"></label>' : ''}
        ${erroHtml}
        <button type="button" class="botao" data-acao="lancar">Lançar</button>
      </section>
      ${lanc.length ? `<section class="cartao compacto viagem"><h2>Lançamentos</h2>${[...lanc].reverse().map((l) => `
        <div class="item"><span>${descLanc(l)}</span>
        <button type="button" class="x" data-excluir-lanc="${esc(l.id)}" aria-label="Excluir lançamento">${confirmando === 'l' + l.id ? 'Excluir?' : '✕'}</button></div>`).join('')}</section>` : ''}
      <section class="cartao compacto viagem">
        ${encerrando ? `<label>Odômetro final (km)<input data-f="odoFinal" inputmode="decimal"></label>
          <button type="button" class="botao" data-acao="encerrar">Confirmar fim da viagem</button>
          <button type="button" class="ghost" data-acao="cancelarFim">Cancelar</button>`
        : '<button type="button" class="botao secundario" data-acao="pedirFim">Encerrar viagem</button>'}
        <button type="button" class="ghost" data-acao="descartar">${confirmando === 'descartar' ? 'Toque de novo para descartar esta viagem' : 'Descartar esta viagem'}</button>
      </section>`;
    }
    caixa.innerHTML = html;
  }

  const campo = (nome) => caixa.querySelector(`[data-f="${nome}"]`);
  const lido = (nome) => (campo(nome) ? campo(nome).value : '');

  caixa.addEventListener('change', (e) => {
    if (e.target.dataset.f === 'tipo') {
      tipo = e.target.value;
      msg = '';
      desenhar();
    }
  });

  let ocupado = false;
  caixa.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || ocupado) return;
    msg = '';
    msgErro = false;
    if (!b.dataset.excluirLanc && !b.dataset.excluirViagem && b.dataset.acao !== 'descartar') confirmando = null; // outro toque cancela a confirmação
    ocupado = true;
    try {
      const acao = b.dataset.acao;
      if (acao === 'comecar') {
        const odo = lerNumero(lido('odo'));
        if (odo === null || odo <= 0) {
          msg = 'Digite o odômetro de saída (km).';
          msgErro = true;
        } else {
          const pessoas = Math.max(1, Math.floor(lerNumero(lido('pessoas')) || 1));
          const nova = { id: novoIdDeViagem(usuario.uid), data: hojeISO(), odometroInicial: odo, aberta: true, cheioInicio: campo('cheioInicio').checked, pessoas, lancamentos: [] };
          const destino = lido('destino').trim().slice(0, 80);
          if (destino) nova.destino = destino;
          if (await gravarViagem(nova)) {
            viagens.push(nova);
            aberta = nova;
          }
        }
      } else if (acao === 'lancar') {
        const campos = { odometro: lido('odometro'), litros: lido('litros'), valor: lido('valor'), descricao: lido('descricao'), cheio: campo('cheio') && campo('cheio').checked };
        const r = validarLancamento(tipo, campos, { odometroMinimo: aberta.odometroInicial });
        if (r.erro) {
          msg = r.erro;
          msgErro = true;
        } else {
          const atualizada = { ...aberta, lancamentos: [...(aberta.lancamentos || []), { id: novoIdLanc(), ...r.lancamento }] };
          if (await gravarViagem(atualizada)) {
            viagens[viagens.indexOf(aberta)] = atualizada;
            aberta = atualizada;
            msg = 'Lançado ✓';
          }
        }
      } else if (acao === 'descartar') {
        if (confirmando !== 'descartar') confirmando = 'descartar';
        else {
          confirmando = null;
          try {
            await excluirViagem(usuario.uid, aberta.id);
            viagens = viagens.filter((x) => x.id !== aberta.id);
            aberta = null;
            encerrando = false;
          } catch (err) {
            msg = `Não foi possível descartar (${err.code || 'erro'}).`;
            msgErro = true;
          }
        }
      } else if (acao === 'pedirFim') {
        encerrando = true;
      } else if (acao === 'cancelarFim') {
        encerrando = false;
      } else if (acao === 'encerrar') {
        const r = validarFim(aberta, lido('odoFinal'));
        if (r.erro) {
          msg = r.erro;
          msgErro = true;
        } else {
          const fim = { ...aberta, odometroFinal: r.odometroFinal, aberta: false };
          if (await gravarViagem(fim)) {
            viagens[viagens.indexOf(aberta)] = fim;
            aberta = null;
            encerrando = false;
            aoSaberConsumo(ultimoConsumoReal(viagens));
          }
        }
      } else if (b.dataset.excluirLanc) {
        const chave = 'l' + b.dataset.excluirLanc;
        if (confirmando !== chave) confirmando = chave;
        else {
          const atualizada = { ...aberta, lancamentos: aberta.lancamentos.filter((l) => l.id !== b.dataset.excluirLanc) };
          confirmando = null;
          if (await gravarViagem(atualizada)) {
            viagens[viagens.indexOf(aberta)] = atualizada;
            aberta = atualizada;
          }
        }
      } else if (b.dataset.excluirViagem) {
        const chave = 'v' + b.dataset.excluirViagem;
        if (confirmando !== chave) confirmando = chave;
        else {
          confirmando = null;
          try {
            await excluirViagem(usuario.uid, b.dataset.excluirViagem);
            viagens = viagens.filter((x) => x.id !== b.dataset.excluirViagem);
          } catch (err) {
            msg = `Não foi possível excluir (${err.code || 'erro'}).`;
            msgErro = true;
          }
        }
      } else {
        return;
      }
      desenhar();
    } finally {
      ocupado = false;
    }
  });

  desenhar();
}
