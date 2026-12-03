// Leitura e gravação das viagens no Firestore. Nada de tela aqui.
// Cada viagem é um documento: users/{uid}/viagens/{id}, com a lista de lançamentos dentro (abastecimento, pedágio, outros).
// O código nasce no aparelho e a gravação não trava sem sinal (veja gravacao.js).
import { collection, doc, getDocs, setDoc, deleteDoc } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import { db } from './firebase.js';
import { gravar } from '../modules/gravacao.js';

const colecao = (uid) => collection(db, 'users', uid, 'viagens');

export async function listarViagens(uid) {
  const r = await getDocs(colecao(uid));
  return r.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export const novoIdDeViagem = (uid) => doc(colecao(uid)).id;

// Grava a viagem inteira (o documento é pequeno). Devolve { sincronizado }.
export function salvarViagem(uid, viagem) {
  const { id, ...campos } = viagem;
  return gravar(setDoc(doc(db, 'users', uid, 'viagens', id), campos));
}

export const excluirViagem = (uid, id) => gravar(deleteDoc(doc(db, 'users', uid, 'viagens', id)));
