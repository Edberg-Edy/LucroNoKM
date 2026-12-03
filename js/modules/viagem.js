// Contas da calculadora de viagem. Funções puras: nada de tela nem de banco.
import { lerNumero } from './formatos.js';

const positivo = (t) => {
  const n = lerNumero(t);
  return n !== null && n > 0 ? n : null;
};

// "Quanto gastei?": km rodados e litros abastecidos (preço do litro é opcional).
export function gastei({ km, litros, preco }) {
  const k = positivo(km);
  const l = positivo(litros);
  if (!k || !l) return null;
  const p = positivo(preco);
  const r = { kmPorLitro: k / l, litrosPor100km: (l / k) * 100 };
  if (p) {
    r.total = l * p;
    r.porKm = (l * p) / k;
  }
  return r;
}

// "Quanto vou gastar?": km planejados, km/l e preço do litro; pedágio e pessoas são opcionais.
export function vouGastar({ km, kmPorLitro, preco, pedagio, pessoas }) {
  const k = positivo(km);
  const c = positivo(kmPorLitro);
  const p = positivo(preco);
  if (!k || !c || !p) return null;
  const litros = k / c;
  const combustivel = litros * p;
  const extra = Math.max(0, lerNumero(pedagio) ?? 0);
  const total = combustivel + extra;
  const n = Math.max(1, Math.floor(lerNumero(pessoas) ?? 1));
  return { litros, combustivel, pedagio: extra, total, porPessoa: total / n, pessoas: n, porKm: total / k };
}
