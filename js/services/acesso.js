// Plano da pessoa (base do plano pago futuro). Nada de tela aqui.
// O app é aberto: ninguém precisa de convite para entrar. A coleção convidados
// guarda só quem tem plano especial ('teste' | 'assinante' | 'cortesia'); quem
// não está nela é 'gratis'. Enquanto a cobrança estiver desligada, o plano não
// muda nada no uso (veja config/planos.js).
import { doc, getDoc, getDocFromCache } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import { db } from './firebase.js';
import { planoDoConvite, definirPlano } from '../modules/planos.js';
import { lerComPrazo } from '../modules/prazo.js';

// Lê o plano em segundo plano e guarda neste aparelho. Sem sinal, vale o último conhecido.
export async function carregarPlano(email) {
  const ref = doc(db, 'convidados', String(email).toLowerCase());
  try {
    const convite = await lerComPrazo(getDoc(ref), () => getDocFromCache(ref), 4000);
    const plano = convite.exists() ? planoDoConvite(convite.data()) : 'gratis';
    definirPlano(plano);
    try {
      localStorage.setItem(chave(email), plano);
    } catch (e) {
      // sem armazenamento: só perde a abertura rápida
    }
    return plano;
  } catch (e) {
    return null; // sem sinal e sem cache: segue com o plano conhecido, o app não trava por isso
  }
}

// Último plano conhecido neste aparelho: aplicado na hora, conferido depois em segundo plano.
const chave = (email) => `lucronokm.plano.${String(email).toLowerCase()}`;
export function planoConhecido(email) {
  try {
    const plano = localStorage.getItem(chave(email));
    if (plano) definirPlano(plano);
    return plano;
  } catch (e) {
    return null;
  }
}
