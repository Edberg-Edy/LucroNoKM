// Planos e funções pagas. Funções puras + o plano da pessoa que está usando agora.
// Com COBRANCA_ATIVA desligada, tudo é liberado e nada muda para quem já usa o app.
import { COBRANCA_ATIVA } from '../config/planos.js';
import { acessoLiberado } from './acesso.js';

// Funções que ficam só no plano pago quando a cobrança ligar (grátis: o dia, o resultado, a calculadora e o histórico recente).
export const FUNCOES_PAGAS = {
  historicoAno: 'Histórico do ano',
  alertasManutencao: 'Alertas de manutenção',
  viagens: 'Viagens registradas',
  planilha: 'Exportar planilha',
  relatorioMei: 'Relatório do MEI',
  maisDeUmVeiculo: 'Mais de um veículo',
};

// 'teste' | 'assinante' | 'cortesia' enquanto o convite valer; 'gratis' em qualquer outro caso.
export function planoDoConvite(convite, agora = new Date()) {
  return acessoLiberado(convite, agora) ? convite.plano : 'gratis';
}

// Todos os planos liberados (teste, assinante, cortesia) usam as funções pagas; o grátis, não.
export function podeUsarFuncao(funcao, plano, cobrancaAtiva = COBRANCA_ATIVA) {
  if (!cobrancaAtiva) return true;
  if (!(funcao in FUNCOES_PAGAS)) return true;
  return plano !== 'gratis' && plano !== undefined && plano !== null;
}

let planoAtual = 'teste';
export const definirPlano = (plano) => {
  planoAtual = plano || 'gratis';
};
export const podeUsar = (funcao) => podeUsarFuncao(funcao, planoAtual);

// Cartão mostrado no lugar de uma função paga bloqueada.
export function htmlBloqueado(funcao) {
  const nome = FUNCOES_PAGAS[funcao] || 'Esta função';
  return `<section class="cartao compacto"><h2>${nome}</h2><p class="suave">Esta função faz parte do plano completo do LucroNoKM.</p></section>`;
}
