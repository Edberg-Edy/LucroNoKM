// Cartão de resultado do dia. Só monta o HTML (não grava nada), para servir à aba Hoje e, depois, ao Histórico.
import { dataBR, dinheiro, esc } from './formatos.js';

const textoHoras = (h) => `${String(Math.round(h * 100) / 100).replace('.', ',')} h`;
const textoKm = (km) => String(Math.round(km * 10) / 10).replace('.', ',');
const linha = (rotulo, valor, destaque = '') =>
  `<div class="resumo ${destaque}"><span>${rotulo}</span><b>${valor}</b></div>`;

// Texto pronto para compartilhar o fechamento do dia (WhatsApp, grupo, status).
export function textoCompartilhar(dia) {
  const c = dia.calculados;
  const porKm = c.km > 0 ? ` · ${dinheiro(c.faturamento / c.km)}/km` : '';
  return [
    `🏍️ Meu dia no LucroNoKM (${dataBR(dia.data)})`,
    `💰 Lucro líquido: ${dinheiro(c.lucro)}`,
    `📈 Faturamento: ${dinheiro(c.faturamento)}${porKm}`,
    `🛣️ ${textoKm(c.km)} km rodados${c.corridas ? ` · ${c.corridas} corridas` : ''}`,
    `Descubra quanto você lucra de verdade: https://edberg-edy.github.io/LucroNoKM/sobre.html`,
  ].join('\n');
}

// Dados do cartão-imagem de compartilhamento (o desenho fica no app.js, com canvas).
export function dadosCompartilhar(dia) {
  const c = dia.calculados;
  return {
    data: dataBR(dia.data),
    status: c.status,
    titulo: { verde: 'Dia lucrativo: acima da meta', amarelo: 'Lucrou, mas abaixo da meta', vermelho: 'Dia no prejuízo' }[c.status],
    lucro: dinheiro(c.lucro),
    meta: dinheiro(dia.snapshot.meta),
    km: textoKm(c.km),
    faturamento: dinheiro(c.faturamento),
    faturamentoKm: c.km > 0 ? dinheiro(c.faturamento / c.km) : '—',
    custoKm: c.km > 0 ? dinheiro(c.gastos / c.km) : '—',
    lucroKm: c.km > 0 ? dinheiro(c.lucro / c.km) : '—',
    corridas: c.corridas || null,
    texto: textoCompartilhar(dia),
  };
}

// "dia" é um dia já fechado: precisa ter data, horas, plataformas, snapshot e calculados.
export function htmlResultado(dia) {
  const c = dia.calculados;
  const titulo = {
    verde: 'Dia lucrativo: acima da meta',
    amarelo: 'Lucrou, mas ficou abaixo da meta',
    vermelho: 'Dia no prejuízo',
  }[c.status];

  // A conta do km completa, para não confundir: faturamento (bruto) − custo = lucro (líquido) por km.
  const porKm = (v) => (c.km > 0 ? dinheiro(v / c.km) : '—');
  const indicadores = [
    ['Km rodados', textoKm(c.km)],
    ['Faturamento por km', porKm(c.faturamento)],
    ['Custo por km', porKm(c.gastos)],
    ['Lucro por km (líquido)', porKm(c.lucro)],
    ['Horas', dia.horas ? textoHoras(dia.horas) : '—'],
    ['Lucro por hora', c.lucroPorHora === null ? '—' : dinheiro(c.lucroPorHora)],
    ['Corridas', c.corridas || '—'],
    ['Lucro por corrida', c.corridas > 0 ? dinheiro(c.lucro / c.corridas) : '—'],
  ];

  const faltas = [];
  if (c.lucroPorHora === null) faltas.push('as horas trabalhadas');
  if (!c.corridas) faltas.push('as corridas de cada plataforma');
  const aviso = faltas.length
    ? `<p class="suave aviso">Informe ${faltas.join(' e ')} para completar os números acima.</p>`
    : '';

  const prejuizo =
    c.lucro < 0 ? ' O dia não cobriu os custos: parte do que você guardar vai sair do seu bolso.' : '';

  return `
    <h1 class="so-leitor">Resultado do dia</h1>
    <div class="painel resultado-painel">
    <div class="col a">
    <section class="cartao resultado ${c.status}">
      <p class="resultado-titulo">${dataBR(dia.data)} · ${titulo}</p>
      <strong class="resultado-valor">${dinheiro(c.lucro)}</strong>
      <span>lucro líquido · meta ${dinheiro(dia.snapshot.meta)}</span>
      <button type="button" class="botao compartilhar" data-compartilhar-imagem="${esc(JSON.stringify(dadosCompartilhar(dia)))}">📲 Compartilhar meu dia</button>
    </section>

    <section class="cartao indicadores">
      ${indicadores.map(([rotulo, valor]) => `<div><span>${rotulo}</span><b>${valor}</b></div>`).join('')}
    </section>
    ${aviso}
    </div>

    <div class="col b">
    <section class="cartao">
      <h2>Seu dinheiro do dia</h2>
      ${dia.plataformas
        .map((p) =>
          linha(
            esc(p.nome) + (p.corridas ? ` · ${p.corridas} corridas · ${dinheiro(p.valor / p.corridas)}/corrida` : ''),
            dinheiro(p.valor)
          )
        )
        .join('')}
      ${linha('Faturamento', dinheiro(c.faturamento), 'total')}
      ${linha('Combustível', '− ' + dinheiro(c.combustivel))}
      ${linha('Despesas', '− ' + dinheiro(c.despesas))}
      ${linha('Manutenção do veículo', '− ' + dinheiro(c.manutencao))}
      ${linha('Custos fixos', '− ' + dinheiro(c.fixos))}
      ${linha('Para guardar e repor', '− ' + dinheiro(c.gastos), 'total')}
      ${prejuizo ? `<p class="suave" style="margin-top:8px">${prejuizo.trim()}</p>` : ''}
    </section>
    </div>
    </div>`;
}