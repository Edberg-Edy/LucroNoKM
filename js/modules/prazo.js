// Leitura com prazo: com sinal fraco o servidor demora, então depois de "ms" tenta o que está guardado no aparelho.
// Nada de tela nem de Firebase aqui (as leituras entram como parâmetro).

// servidor: promessa da leitura normal. cache: função que lê do aparelho. aceita: diz se o resultado do aparelho serve.
// Se o aparelho não tiver nada que sirva, continua esperando o servidor.
export async function lerComPrazo(servidor, cache, ms = 4000, aceita = () => true) {
  let timer;
  const prazo = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ demorou: true }), ms);
  });
  try {
    const primeiro = await Promise.race([servidor.then((valor) => ({ valor })), prazo]);
    if (!primeiro.demorou) return primeiro.valor;
  } finally {
    clearTimeout(timer);
  }
  try {
    const local = await cache();
    if (aceita(local)) return local;
  } catch (e) {
    // nada guardado no aparelho: segue esperando o servidor
  }
  return servidor;
}

// Resposta de uma promessa ou, se passar do prazo, um valor reserva.
export function comReserva(promessa, ms, reserva) {
  let timer;
  const espera = new Promise((resolve) => {
    timer = setTimeout(() => resolve(reserva), ms);
  });
  return Promise.race([promessa, espera]).finally(() => clearTimeout(timer));
}
