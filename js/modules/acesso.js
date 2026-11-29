// Lista de convidados (fase de teste, e base do plano pago depois). Função pura, testada em acesso.test.js.
// Cada convidado é um documento em convidados/{e-mail em minúsculas} com: plano ('teste' | 'assinante' | 'cortesia')
// e, opcionalmente, validoAte (data). As regras do Firestore fazem a mesma conta, então esta é só a parte da tela.
export const PLANOS_LIBERADOS = ['teste', 'assinante', 'cortesia'];

export function acessoLiberado(convite, agora = new Date()) {
  if (!convite || !PLANOS_LIBERADOS.includes(convite.plano)) return false;
  const v = convite.validoAte;
  if (v === undefined || v === null) return true;
  const data = typeof v.toDate === 'function' ? v.toDate() : new Date(v);
  return data > agora;
}
