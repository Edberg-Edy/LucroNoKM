// Confere se o e-mail de quem entrou está na lista de convidados. Nada de tela aqui.
import { doc, getDoc, getDocFromCache } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import { db } from './firebase.js';
import { acessoLiberado } from '../modules/acesso.js';
import { lerComPrazo } from '../modules/prazo.js';

// Devolve 'ok', 'negado' ou 'erro' (sem sinal e sem cache: segue em frente, as regras do servidor continuam valendo).
export async function verificarConvite(email) {
  const ref = doc(db, 'convidados', String(email).toLowerCase());
  try {
    const convite = await lerComPrazo(getDoc(ref), () => getDocFromCache(ref), 4000);
    const resultado = convite.exists() && acessoLiberado(convite.data()) ? 'ok' : 'negado';
    guardarResultado(email, resultado);
    return resultado;
  } catch (e) {
    return e && e.code === 'permission-denied' ? 'negado' : 'erro';
  }
}

// Último resultado conhecido neste aparelho: deixa o app abrir na hora com sinal fraco (o servidor confere depois).
const chave = (email) => `lucronokm.convite.${String(email).toLowerCase()}`;
export function conviteConhecido(email) {
  try {
    return localStorage.getItem(chave(email)) === 'ok';
  } catch (e) {
    return false;
  }
}
function guardarResultado(email, resultado) {
  try {
    if (resultado === 'ok') localStorage.setItem(chave(email), 'ok');
    else localStorage.removeItem(chave(email));
  } catch (e) {
    // sem armazenamento: só perde a abertura rápida
  }
}
