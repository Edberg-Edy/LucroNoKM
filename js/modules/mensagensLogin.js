// Textos de erro do login (Google e e-mail com senha). Função pura, testada em mensagensLogin.test.js.
const MENSAGENS = {
  'auth/popup-closed-by-user': 'Login cancelado.',
  'auth/popup-blocked': 'O navegador bloqueou a janela de login. Libere pop-ups para este site.',
  'auth/unauthorized-domain': 'Este endereço não está autorizado no Firebase. Adicione o domínio em Authentication > Settings > Authorized domains.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
  'auth/invalid-email': 'Confira o e-mail: ele parece estar incompleto ou com erro de digitação.',
  'auth/missing-password': 'Digite a senha.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/email-already-in-use': 'Já existe uma conta com este e-mail. Use "Entrar" ou "Esqueci a senha".',
  'auth/weak-password': 'A senha é fraca. Use pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos e tente de novo.',
  'auth/operation-not-allowed': 'O login com e-mail e senha ainda não foi ligado no Firebase (Authentication > Sign-in method).',
  'auth/user-disabled': 'Esta conta foi desativada.',
};

export const mensagemDeLogin = (codigo) => MENSAGENS[codigo] || `Não foi possível concluir (${codigo || 'erro desconhecido'}).`;

// Confere o formulário antes de falar com o Firebase. Devolve uma frase de erro ou ''.
export function erroDoFormulario({ email, senha, criando, email2 }) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) return MENSAGENS['auth/invalid-email'];
  if (criando && email2 !== undefined && String(email2).trim().toLowerCase() !== String(email).trim().toLowerCase()) return 'Os dois e-mails não são iguais. Confira para não criar a conta com o e-mail errado.';
  if (!senha) return MENSAGENS['auth/missing-password'];
  if (criando && String(senha).length < 6) return MENSAGENS['auth/weak-password'];
  return '';
}
