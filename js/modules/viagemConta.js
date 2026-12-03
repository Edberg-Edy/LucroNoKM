// Contas da viagem registrada (abastecimentos com odômetro, pedágios e outros gastos). Funções puras.
// Viagem: { data, destino, odometroInicial, odometroFinal, cheioInicio, pessoas, aberta, lancamentos: [...] }
// Lançamento: { id, tipo: 'abastecimento'|'pedagio'|'outro', valor, odometro?, litros?, cheio?, descricao? }
import { lerNumero } from './formatos.js';

export const TIPOS = { abastecimento: 'Abastecimento', pedagio: 'Pedágio', outro: 'Outro gasto' };

const pos = (t) => {
  const n = lerNumero(t);
  return n !== null && n > 0 ? n : null;
};

// Confere o que a pessoa digitou. Devolve { erro } ou { lancamento } (sem id).
export function validarLancamento(tipo, campos, { odometroMinimo = 0 } = {}) {
  const valor = lerNumero(campos.valor);
  if (tipo === 'abastecimento') {
    const odometro = pos(campos.odometro);
    const litros = pos(campos.litros);
    if (!odometro) return { erro: 'Digite o odômetro (km) do abastecimento.' };
    if (odometro < odometroMinimo) return { erro: `O odômetro não pode ser menor que ${odometroMinimo} km.` };
    if (!litros || litros > 200) return { erro: 'Digite os litros abastecidos (até 200).' };
    if (valor === null || valor > 100000) return { erro: 'Digite o valor pago no abastecimento.' };
    return { lancamento: { tipo, odometro, litros, valor, cheio: Boolean(campos.cheio) } };
  }
  if (valor === null || valor <= 0 || valor > 100000) return { erro: 'Digite o valor.' };
  if (tipo === 'outro') {
    const descricao = String(campos.descricao || '').trim().slice(0, 60);
    if (!descricao) return { erro: 'Diga com o que foi o gasto (ex.: comida, estacionamento).' };
    return { lancamento: { tipo, valor, descricao } };
  }
  return { lancamento: { tipo: 'pedagio', valor } };
}

// km/l real: só com pontos de tanque cheio. Soma os litros colocados depois do primeiro ponto cheio até o último.
export function consumoReal(viagem) {
  const abast = (viagem.lancamentos || [])
    .filter((l) => l.tipo === 'abastecimento' && Number.isFinite(l.odometro) && l.litros > 0)
    .sort((a, b) => a.odometro - b.odometro);
  let litrosDesde = 0;
  let primeiro = null;
  let ultimo = null;
  let litrosTotal = 0;
  abast.forEach((a) => {
    if (primeiro) litrosDesde += a.litros;
    if (a.cheio) {
      if (!primeiro) primeiro = a;
      else {
        ultimo = a;
        litrosTotal = litrosDesde;
      }
    }
  });
  if (viagem.cheioInicio && abast.some((a) => a.cheio)) {
    // o ponto inicial vale como "cheio": soma os litros de todos os abastecimentos até o último cheio
    const ate = [...abast].reverse().find((a) => a.cheio);
    const litros = abast.filter((a) => a.odometro <= ate.odometro).reduce((s, a) => s + a.litros, 0);
    const km = ate.odometro - viagem.odometroInicial;
    return km > 0 && litros > 0 ? km / litros : null;
  }
  if (!primeiro || !ultimo || litrosTotal <= 0) return null;
  const km = ultimo.odometro - primeiro.odometro;
  return km > 0 ? km / litrosTotal : null;
}

export function resumoViagem(viagem) {
  const l = viagem.lancamentos || [];
  const soma = (tipo) => l.filter((x) => x.tipo === tipo).reduce((s, x) => s + (x.valor || 0), 0);
  const odometros = l.filter((x) => Number.isFinite(x.odometro)).map((x) => x.odometro);
  const fim = Number.isFinite(viagem.odometroFinal) ? viagem.odometroFinal : Math.max(viagem.odometroInicial, ...odometros);
  const km = Math.max(0, fim - viagem.odometroInicial);
  const combustivel = soma('abastecimento');
  const pedagio = soma('pedagio');
  const outros = soma('outro');
  const total = combustivel + pedagio + outros;
  const pessoas = Math.max(1, Math.floor(viagem.pessoas || 1));
  return { km, combustivel, pedagio, outros, total, porKm: km > 0 ? total / km : null, porPessoa: total / pessoas, pessoas, kmPorLitro: consumoReal(viagem) };
}

// Odômetro final precisa ser maior que o inicial e que qualquer abastecimento.
export function validarFim(viagem, texto) {
  const n = pos(texto);
  const maior = Math.max(viagem.odometroInicial, ...(viagem.lancamentos || []).map((x) => x.odometro || 0));
  if (!n || n < maior) return { erro: `Digite o odômetro final (pelo menos ${maior} km).` };
  return { odometroFinal: n };
}

// Último km/l real de viagens encerradas (para sugerir no planejamento).
export function ultimoConsumoReal(viagens) {
  const feitas = viagens.filter((v) => v.aberta === false).sort((a, b) => String(b.data).localeCompare(String(a.data)));
  for (const v of feitas) {
    const c = consumoReal(v);
    if (c) return c;
  }
  return null;
}
