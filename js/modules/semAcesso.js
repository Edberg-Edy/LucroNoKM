// Tela mostrada a quem entrou com o Google mas ainda não está na lista de convidados.
export function telaSemAcesso(tela, usuario, { aoVerificar, aoSair }) {
  tela.innerHTML = `
    <section class="cartao login">
      <h1>Acesso em fase de teste</h1>
      <p>O LucroNoKM está liberado só para um grupo pequeno de testadores.</p>
      <p class="suave">Para entrar, peça seu convite no grupo de testes do LucroNoKM e envie este e-mail:</p>
      <p class="destaque" id="emailConvite"></p>
      <button type="button" class="botao" id="verificarConvite">Já fui liberado, verificar de novo</button>
      <button type="button" class="botao secundario" id="sairConvite">Sair e usar outra conta</button>
      <p class="suave" id="msgConvite" role="status"></p>
    </section>`;
  tela.querySelector('#emailConvite').textContent = usuario.email; // textContent evita problemas com caracteres especiais
  tela.querySelector('#sairConvite').addEventListener('click', () => aoSair());
  tela.querySelector('#verificarConvite').addEventListener('click', async () => {
    const msg = tela.querySelector('#msgConvite');
    msg.textContent = 'Verificando…';
    const liberado = await aoVerificar();
    if (!liberado) msg.textContent = 'Ainda não encontramos o seu e-mail na lista. Confira se enviou o e-mail certo.';
  });
}
