// Perfis de uso: cada perfil traz os NOMES (itens de manutenção, custos fixos, plataformas, categorias).
// Os VALORES começam zerados de propósito: quem usa o app preenche os seus e assim conhece cada parte.
// Itens deixados em zero (preço, duração ou valor) são ignorados nas contas e nos alertas.
export const PERFIS = {
  moto: {
    nome: 'Moto (entregas)',
    veiculo: 'moto',
    refKmPorLitro: 'Moto 150 cc faz em média 35 km/l.',
    categoriasDespesa: ['Comida', 'Manutenção', 'Estacionamento', 'Multa', 'Outros'],
    plataformas: ['iFood', 'Rappi', '99', 'Loggi', 'Particular'],
    manutencao: ['Óleo e filtro', 'Pneu traseiro', 'Pneu dianteiro', 'Kit relação', 'Freios', 'Revisões e imprevistos'],
    fixos: ['Internet e celular (uso no trabalho)', 'DAS-MEI'],
    referencias: { 'Óleo e filtro': 1000, 'Pneu traseiro': 10000, 'Pneu dianteiro': 15000, 'Kit relação': 20000, 'Freios': 10000, 'Revisões e imprevistos': 10000 },
  },
  carro: {
    nome: 'Carro de aplicativo',
    veiculo: 'carro',
    refKmPorLitro: 'Carro popular faz em média 10 a 14 km/l na cidade.',
    categoriasDespesa: ['Comida', 'Manutenção', 'Estacionamento', 'Pedágio', 'Lavagem', 'Multa', 'Outros'],
    plataformas: ['Uber', '99', 'inDrive', 'Particular'],
    manutencao: ['Óleo e filtros', 'Pneus (jogo de 4)', 'Pastilhas e freios', 'Alinhamento e balanceamento', 'Correia e velas', 'Revisões e imprevistos'],
    fixos: ['Aluguel ou parcela do carro', 'Seguro', 'IPVA e licenciamento', 'Internet e celular (uso no trabalho)', 'DAS-MEI'],
    referencias: { 'Óleo e filtros': 10000, 'Pneus (jogo de 4)': 40000, 'Pastilhas e freios': 30000, 'Alinhamento e balanceamento': 10000, 'Correia e velas': 40000, 'Revisões e imprevistos': 10000 },
  },
};

// Valores sugeridos (opcionais), tomando como base um modelo comum de cada perfil. São ESTIMATIVAS médias:
// preço de peça varia por região e marca. A pessoa vê, confere e ajusta. O preço do litro não entra (muda todo dia).
// Moto (CG 160): consumo ~40 a 45 km/l, óleo a cada ~3.000 km no uso urbano, kit relação 20 a 25 mil km, revisão a cada 6.000 km.
// Carro (Kwid): revisão a cada 10.000 km (~R$ 500); pneus, freios e demais itens são estimativas.
export const SUGESTOES = {
  moto: {
    base: 'Honda CG 160',
    kmPorLitro: 40,
    itens: {
      'Óleo e filtro': { preco: 60, duracaoKm: 3000 },
      'Pneu traseiro': { preco: 230, duracaoKm: 10000 },
      'Pneu dianteiro': { preco: 185, duracaoKm: 15000 },
      'Kit relação': { preco: 250, duracaoKm: 20000 },
      Freios: { preco: 110, duracaoKm: 10000 },
      'Revisões e imprevistos': { preco: 250, duracaoKm: 6000 },
    },
  },
  carro: {
    base: 'Renault Kwid',
    kmPorLitro: 12,
    itens: {
      'Óleo e filtros': { preco: 250, duracaoKm: 10000 },
      'Pneus (jogo de 4)': { preco: 1200, duracaoKm: 40000 },
      'Pastilhas e freios': { preco: 250, duracaoKm: 30000 },
      'Alinhamento e balanceamento': { preco: 120, duracaoKm: 10000 },
      'Correia e velas': { preco: 400, duracaoKm: 40000 },
      'Revisões e imprevistos': { preco: 300, duracaoKm: 10000 },
    },
  },
};

// Ajustes de um perfil, com valores zerados. Usado na conta nova e ao trocar de perfil no assistente.
export function modeloDoPerfil(perfil) {
  const p = PERFIS[perfil] || PERFIS.moto;
  return {
    perfil: PERFIS[perfil] ? perfil : 'moto',
    kmPorLitro: 0,
    precoLitro: 0,
    meta: 0,
    categoriasDespesa: [...p.categoriasDespesa],
    plataformas: [...p.plataformas],
    manutencao: p.manutencao.map((item) => ({ item, preco: 0, duracaoKm: 0 })),
    fixos: p.fixos.map((item) => ({ item, valorMensal: 0 })),
  };
}

// Falta informar o essencial? Sem km/l e preço do litro o combustível sairia zero e o lucro, inflado.
export const faltaEssencial = (config) => !(config.kmPorLitro > 0) || !(config.precoLitro > 0);
