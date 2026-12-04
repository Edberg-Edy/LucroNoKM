// Tela "Como calculamos": explica cada conta do app em palavras simples + aviso de que não é consultoria.
// Não usa banco nem login: abre também antes de entrar.
const BLOCOS = [
  ['Lucro do dia', 'Faturamento do dia menos tudo que o veículo e o trabalho custaram: combustível, despesas, manutenção e custos fixos. O que sobra é o lucro líquido, o mesmo valor que está livre para você gastar.'],
  ['Combustível', 'Km rodados ÷ km por litro × preço do litro. É uma estimativa: quanto mais certo o seu km/l, mais certa a conta. O consumo real aparece quando você registra abastecimentos com o tanque cheio.'],
  ['Manutenção', 'O preço de cada item ÷ quantos km ele dura = quanto separar por km rodado. Assim o dinheiro da troca já está guardado quando chegar a hora. Item em branco não entra na conta e não gera alerta.'],
  ['Custos fixos', 'Parcela, seguro, imposto, celular… O valor do mês é dividido pelos dias de trabalho previstos. Se você trabalhar menos dias, a parte que faltou aparece e é redistribuída: custo fixo não diminui.'],
  ['Para guardar e repor', 'Combustível + despesas + manutenção + custos fixos. É o que precisa voltar ao seu caixa para o veículo e o trabalho continuarem rodando.'],
  ['Meta, lucro por km, por hora e por corrida', 'O lucro do dia dividido pelos km, horas e corridas. Servem para comparar dias e plataformas, não para prever o futuro.'],
  ['Limite do MEI', 'Soma o faturamento do ano e compara com o limite do tipo de empresa escolhido nos Ajustes. Confira o valor do limite atual no site do governo.'],
  ['Viagem', 'Em viagens registradas, o consumo real vem dos abastecimentos com odômetro: km entre dois tanques cheios ÷ litros colocados. A viagem não entra no lucro dos dias.'],
];

export function htmlComoCalculamos() {
  return `
    <section class="cartao compacto como-calculamos">
      <h1>Como calculamos</h1>
      <p class="suave">Cada número do app vem de uma conta simples. Veja como.</p>
      ${BLOCOS.map(([titulo, texto]) => `<h2>${titulo}</h2><p>${texto}</p>`).join('')}
      <h2>Importante</h2>
      <p class="suave">O LucroNoKM ajuda a organizar e entender seus números, mas não é consultoria contábil, financeira ou jurídica. Os resultados dependem dos valores que você informa e são estimativas. Para decisões sobre impostos ou o seu MEI, consulte um contador.</p>
      <button type="button" class="ghost" id="voltarComo">← Voltar</button>
    </section>`;
}

export function telaComoCalculamos(tela, { aoVoltar }) {
  tela.innerHTML = htmlComoCalculamos();
  tela.querySelector('#voltarComo').addEventListener('click', aoVoltar);
}
