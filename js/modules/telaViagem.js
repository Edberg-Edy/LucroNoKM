// Calculadora de viagem: funciona sem login e sem internet. Não mexe nos dias nem nas contas do app.
import { gastei, vouGastar } from './viagem.js';
import { dinheiro } from './formatos.js';

const n2 = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function telaViagem(tela, { aoVoltar } = {}) {
  tela.innerHTML = `
    <section class="cartao compacto viagem">
      <h1>Calculadora de viagem</h1>
      <p class="suave">Serve para moto, carro ou caminhão. Não usa seus dias nem salva nada.</p>
      ${aoVoltar ? '<button type="button" class="ghost" id="voltar">← Voltar</button>' : ''}
    </section>
    <section class="cartao compacto viagem">
      <h2>Quanto gastei?</h2>
      <label>Km rodados<input id="gKm" inputmode="decimal"></label>
      <label>Litros abastecidos<input id="gLitros" inputmode="decimal"></label>
      <label>Preço do litro (opcional)<input id="gPreco" inputmode="decimal"></label>
      <p id="gSaida" role="status" aria-live="polite" class="suave">Preencha km e litros.</p>
    </section>
    <section class="cartao compacto viagem">
      <h2>Quanto vou gastar?</h2>
      <label>Km da viagem<input id="vKm" inputmode="decimal"></label>
      <label>Km por litro do veículo<input id="vCons" inputmode="decimal"></label>
      <label>Preço do litro<input id="vPreco" inputmode="decimal"></label>
      <label>Pedágio total (opcional)<input id="vPed" inputmode="decimal"></label>
      <label>Dividir por quantas pessoas? (opcional)<input id="vPes" inputmode="numeric"></label>
      <p id="vSaida" role="status" aria-live="polite" class="suave">Preencha km, km por litro e preço.</p>
    </section>`;

  const v = (id) => tela.querySelector(id).value;

  function calcularGastei() {
    const r = gastei({ km: v('#gKm'), litros: v('#gLitros'), preco: v('#gPreco') });
    const s = tela.querySelector('#gSaida');
    if (!r) return void (s.textContent = 'Preencha km e litros.');
    s.innerHTML =
      `<strong>${n2(r.kmPorLitro)} km por litro</strong> (${n2(r.litrosPor100km)} litros a cada 100 km)` +
      (r.total ? `<br>Total: <strong>${dinheiro(r.total)}</strong> · ${dinheiro(r.porKm)} por km` : '');
  }

  function calcularVou() {
    const r = vouGastar({ km: v('#vKm'), kmPorLitro: v('#vCons'), preco: v('#vPreco'), pedagio: v('#vPed'), pessoas: v('#vPes') });
    const s = tela.querySelector('#vSaida');
    if (!r) return void (s.textContent = 'Preencha km, km por litro e preço.');
    s.innerHTML =
      `Vai gastar <strong>${n2(r.litros)} litros</strong>: combustível ${dinheiro(r.combustivel)}` +
      (r.pedagio ? ` + pedágio ${dinheiro(r.pedagio)}` : '') +
      `<br>Total: <strong>${dinheiro(r.total)}</strong> · ${dinheiro(r.porKm)} por km` +
      (r.pessoas > 1 ? `<br>Por pessoa (${r.pessoas}): <strong>${dinheiro(r.porPessoa)}</strong>` : '');
  }

  ['#gKm', '#gLitros', '#gPreco'].forEach((id) => tela.querySelector(id).addEventListener('input', calcularGastei));
  ['#vKm', '#vCons', '#vPreco', '#vPed', '#vPes'].forEach((id) => tela.querySelector(id).addEventListener('input', calcularVou));
  const voltar = tela.querySelector('#voltar');
  if (voltar) voltar.addEventListener('click', aoVoltar);
}
