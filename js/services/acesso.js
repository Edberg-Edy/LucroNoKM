// Confere se o e-mail de quem entrou está na lista de convidados. Nada de tela aqui.
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import { db } from './firebase.js';
import { acessoLiberado } from '../modules/acesso.js';

// Devolve 'ok', 'negado' ou 'erro' (sem sinal e sem cache: segue em frente, as regras do servidor continuam valendo).
export async function verificarConvite(email) {
  try {
    const convite = await getDoc(doc(db, 'convidados', String(email).toLowerCase()));
    return convite.exists() && acessoLiberado(convite.data()) ? 'ok' : 'negado';
  } catch (e) {
    return e && e.code === 'permission-denied' ? 'negado' : 'erro';
  }
}
