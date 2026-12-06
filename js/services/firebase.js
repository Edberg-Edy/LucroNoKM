// Conexão com o Firebase: login com Google e banco de dados (Firestore).
// O Firebase vem direto da internet (CDN), por isso não precisa instalar nada com npm.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  deleteUser,
  reauthenticateWithPopup,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  waitForPendingWrites,
} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import { firebaseConfig } from '../config/firebase-config.js';

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Cache offline: o app abre e grava sem internet e sincroniza quando o sinal volta.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

export const entrarComGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());
export const sair = () => signOut(auth);

// Entrar com e-mail e senha (qualquer provedor de e-mail, não só Gmail).
export const entrarComEmail = (email, senha) => signInWithEmailAndPassword(auth, email.trim(), senha);
export async function criarContaComEmail(email, senha) {
  const r = await createUserWithEmailAndPassword(auth, email.trim(), senha);
  await sendEmailVerification(r.user).catch(() => {}); // se o envio falhar, a pessoa pode pedir de novo na tela de confirmação
  return r;
}
export const recuperarSenha = (email) => sendPasswordResetEmail(auth, email.trim());
export const reenviarVerificacao = () => sendEmailVerification(auth.currentUser);

// Depois de confirmar o e-mail: atualiza o usuário e o token (as regras leem email_verified do token).
export async function atualizarVerificacao() {
  await auth.currentUser.reload();
  await auth.currentUser.getIdToken(true);
  return auth.currentUser.emailVerified;
}

// Chama a função recebida agora e a cada vez que alguém entra ou sai.
// Confirma de novo quem é (o Firebase exige para apagar a conta): com senha, ou pela janela do Google.
export async function confirmarIdentidade(senha) {
  const u = auth.currentUser;
  if (u.providerData.some((p) => p.providerId === 'password')) {
    return reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, senha));
  }
  return reauthenticateWithPopup(u, new GoogleAuthProvider());
}
// Apaga o login da pessoa. Chamar só depois de apagar os dados (as regras do banco exigem estar logado).
export const apagarLogin = () => deleteUser(auth.currentUser);

export const observarLogin = (aoMudar) => onAuthStateChanged(auth, aoMudar);

// Resolve quando o servidor confirmou tudo que estava guardado no aparelho (alterações feitas sem sinal).
export const aguardarEnvio = () => waitForPendingWrites(db);
