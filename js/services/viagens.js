// Leitura e gravação das viagens no Firestore. Nada de tela aqui.
// Cada viagem é um documento: users/{uid}/viagens/{id}, com a lista de lançamentos dentro (abastecimento, pedágio, outros).
// O código nasce no aparelho e a gravação não trava sem sinal (veja gravacao.js).
import { collection, doc, getDocs, setDoc, deleteDoc } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import { db } from './firebase.js';
import { gravar } from '../modules/gravacao.js';
import { exigirServidor } from './leitura.js';
import { emLotes } from './dias.js';

const colecao = (uid) => collection(db, 'users', uid, 'viagens');

// completo = true (backup): só vale a lista inteira vinda do servidor, como nas outras coleções.
export async function listarViagens(uid, { completo = false } = {}) {
  const bruto = await getDocs(colecao(uid));
  const resultado = completo ? exigirServidor(bruto) : bruto; // vazio é normal para quem nunca viajou
  return resultado.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export const novoIdDeViagem = (uid) => doc(colecao(uid)).id;

// Grava a viagem inteira (o documento é pequeno). Devolve { sincronizado }.
export function salvarViagem(uid, viagem) {
  const { id, ...campos } = viagem;
  return gravar(setDoc(doc(db, 'users', uid, 'viagens', id), campos));
}

export const excluirViagem = (uid, id) => gravar(deleteDoc(doc(db, 'users', uid, 'viagens', id)));

// lista = [{ id, campos }]: grava cada viagem inteira (usado na restauração de backup). Mesmo código = sobrescreve.
export const restaurarViagens = (uid, lista) =>
  emLotes(lista, (lote, { id, campos }) => lote.set(doc(db, 'users', uid, 'viagens', id), campos));
