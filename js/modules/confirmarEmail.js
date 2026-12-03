// Tela para quem criou conta com e-mail e senha e ainda não confirmou o e-mail (as regras do Firestore exigem e-mail confirmado).
export function telaConfirmarEmail(tela, usuario, { aoReenviar, aoVerificar, aoSair }) {
  tela.innerHTML = `
    <section class="cartao login">
      <h1>Confirme seu e-mail</h1>
      <p class="suave">Enviamos uma mensagem com um link de confirmação para:</p>
      <p class="destaque" id="emailConfirmar"></p>
      <p class="suave">Abra o e-mail, toque no link e volte aqui. Se não achar, olhe também a caixa de spam.</p>
      <p class="suave">E-mail errado? Toque em "Sair e usar outra conta" e crie a conta de novo com o e-mail certo. Nada se perde.</p>
      <button type="button" class="botao" id="jaConfirmei">Já confirmei</button>
      <button type="button" class="botao secundario" id="reenviar">Reenviar e-mail</button>
      <button type="button" class="ghost" id="sairConfirmar">Sair e usar outra conta</button>
      <p class="suave" id="msgConfirmar" role="status"></p>
    </section>`;
  tela.querySelector('#emailConfirmar').textContent = usuario.email; // textContent evita problemas com caracteres especiais
  const msg = tela.querySelector('#msgConfirmar');
  tela.querySelector('#sairConfirmar').addEventListener('click', () => aoSair());
  tela.querySelector('#reenviar').addEventListener('click', async () => {
    msg.textContent = 'Enviando…';
    msg.textContent = await aoReenviar();
  });
  tela.querySelector('#jaConfirmei').addEventListener('click', async () => {
    msg.textContent = 'Verificando…';
    const confirmado = await aoVerificar();
    if (!confirmado) msg.textContent = 'Ainda não aparece como confirmado. Toque no link do e-mail e tente de novo.';
  });
}
