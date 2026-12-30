# LucroNoKM: status do projeto

Atualizado a cada etapa fechada. Contexto completo em [README.md](README.md) e [docs/referencia/SPEC.md](docs/referencia/SPEC.md).

## Fluxo de trabalho

1. Os arquivos de cada etapa chegam **completos** (nunca parciais).
2. Cole no VSCode, rode com o Live Server e confira a lista de testes da etapa.
3. Após aprovação, faça o commit, o merge na `main` e a tag.
4. Só então começa a etapa seguinte.

## Etapas

| Etapa | Descrição | Situação |
|---|---|---|
| 1 | Base com abas e tema | ✅ v0.1 |
| 2 | Login com Google | ✅ v0.2 |
| 3 | Regras do Firestore e Ajustes | ✅ v0.3 |
| 4 | Cálculos com testes | ✅ v0.4 |
| 5 | Abrir o dia e despesas | ✅ v0.5 |
| 6 | Fechar o dia e resultado | ✅ v0.6 |
| 7 | Histórico semanal | ✅ v0.7 |
| 8 | Editar, excluir, limite do MEI e backup | ✅ v0.8 |
| 9 | Fechamento mensal | ✅ |
| 10 | PWA, offline e deploy (GitHub Pages) | ✅ |
| 11 | Ajustes | ✅ |
| 12 | Robustez: números com ponto de milhar, backup mais rigoroso, testes no GitHub Actions | ✅ v0.12 |
| 13 | Combustível (abastecimento no fechamento do dia, consumo real, combustível da semana e do mês, aviso de queda de consumo), custos fixos, lembrete do DAS, sugestões de odômetro e validação | ✅ v0.13 e v0.13.1 |
| 14 | Indicador de sincronização (sem sinal, enviando, tudo salvo) | ✅ v0.14 |
| 15 | Alerta de 80% do limite do MEI e planilha CSV do mês | ✅ v0.15 |
| 16 | Visão do ano e planilha CSV do ano | ✅ v0.16 |
| 17 | Abastecimento com odômetro próprio e opção de tanque cheio ou parcial | ✅ v0.17 |
| 18 | Abastecimento como registro próprio na bomba (sem valor), consumo aproximado e card na aba Hoje | ✅ v0.18 |
| 19 | Dia em três cartões: dinheiro do dia (plataformas), gastou no dia (combustível, despesas, manutenção, fixos) e para guardar (inclui combustível) | ✅ v0.19 |
| 29 | Teste de segurança no navegador: texto malicioso nos campos livres nunca vira HTML (checado também removendo a proteção de propósito) | ✅ v0.29 |
| 30 | Correções da revisão de código: toque duplo, leitura offline/backup, mês fechado no abastecimento, validações | ✅ v0.30 |
| 31 | Ajustes pedidos no uso real: toque na barra da semana abre o dia (com Editar), abastecimento sem dia aberto, valores em R$ sem quebra de linha, textos Ganhos/Gastos padronizados | ✅ v0.31 |
| 32 | Lista de dias em três linhas (Seg · 16/11 · Lucro / Ganhos / Gastos), botão voltar do celular fecha o detalhe do dia, card de abastecimento alinhado | ✅ v0.32 |
| 33 | Cards de combustível mais simples (semana: 4 números; mês: consumo único e explicação recolhida) | ✅ v0.33 |
| 34 | Semana: resumo em linhas (faturamento, gastos por tipo, lucro) e card "Para guardar" separado, igual ao dia | ✅ v0.34 |
| 35 | Custos fixos da semana pelo valor previsto (fixo por dia × dias de trabalho); o que faltar sobe o guardar dos dias restantes | ✅ v0.35 |
| 36 | Custo fixo do dia se ajusta aos dias que restam na semana (como a meta) e as despesas entram no valor a guardar | ✅ v0.36 |
| 37 | O custo fixo que ficou sem cobrir (ex.: domingo sem trabalhar) passa para a semana seguinte, sem sumir na virada | ✅ v0.37 |
| 38 | Cartão de indicadores do dia em pares, tudo em lucro (km, horas, corridas) | ✅ v0.38 |
| 39 | Semana, mês e ano mostram lucro por km e por corrida (não mais ganho), sempre ao lado do faturamento e dos gastos | ✅ v0.39 |
| 40 | Atraso do custo fixo passa só da semana anterior e nunca cria dívida falsa (dias de trabalho sem lançar × fixo por dia) | ✅ v0.40 |
| 41 | Frase do "Guardar" mais curta (sem exemplos e sem repetição) | ✅ v0.41 |
| 42 | Ajustes de tela: textos menores na semana, sem "(rateio)", lucro por km/corrida na semana, ano com gastos detalhados, mês a mês e melhor/pior dia sem estourar, excluir alinhado | ✅ v0.42 |
| 43 | Card de combustível do mês em grade (mais intuitivo) e botão Excluir? dentro do cartão | ✅ v0.43 |
| 44 | Combustível do mês só com o real (abastecido pelos Ajustes, consumo real) e sugestão de ajuste; sem comparação com o estimado | ✅ v0.44 |
| 46 | Cards de combustível em pares (mês: valor/litros/consumo/custo por km; semana: km/km por litro/litros/valor) e pior mês no ano | ✅ v0.46 |
| 47 | Semana sem o limite do MEI e cartões do histórico balanceados no computador; mês com "Seu dinheiro" e "Custos fixos" mais claros; planilha compartilhável no celular; diagnóstico ignora erro de extensão | ✅ v0.47 |
| 48 | Hoje no computador com Abrir o dia e Abastecimento lado a lado; despesas editáveis; tipo de empresa (MEI/ME/EPP/outro) com limite editável no Ano; Combustível do histórico sem "(estimado)" e mais enxuto | ✅ v0.48 |
| 49 | Semana: Meta antes do Resumo, nomes mais claros; total em Por plataforma no mês; Combustível do histórico centralizado | ✅ v0.49 |
| 50 | Categorias de despesa editáveis nos Ajustes (nomes, adicionar e excluir) | ✅ v0.50 |
| 51 | Planilha do ano com uma linha por mês (Janeiro a Dezembro) e total | ✅ v0.51 |
| 52 | Aba Manutenção no Histórico: lançar trocas (item, data, odômetro, valor) e alerta da próxima troca por km (aviso com 10%) | ✅ v0.52 |
| 53 | Celular: botões de período em duas linhas e listas de escolha com o visual dos campos | ✅ v0.53 |
| 54 | Contas no modelo Faturou → Já saiu → Separar → Livre (dia e semana: combustível e despesas fora de "separar"); combustível do mês com Pago na bomba / Usado nas contas; Manutenção com barra de uso e sem valores | ✅ v0.54 |
| 55 | Manutenção mostra km e dias desde a última troca (e quanto durou a anterior); semana e combustível do mês sem frases extras | ✅ v0.55 |
| 56 | Backup e restauração incluem as trocas de manutenção | ✅ v0.56 |
| 57 | Assistente do primeiro uso em 7 passos (moto, meta, custos fixos, manutenção, plataformas, empresa e exemplo do dia com os números da pessoa) | ✅ v0.57 |
| 58 | Ajustes: botão para ver o passo a passo inicial de novo | ✅ v0.58 |
| 59 | Lista de convidados (fase de teste, até 20 pessoas): regras exigem convite em convidados/{e-mail}; tela "Acesso em fase de teste" | ✅ v0.59 |
| 60 | Login com e-mail e senha (qualquer provedor): criar conta, confirmar e-mail, esqueci a senha | ✅ v0.60 |
| 61 | Abertura rápida com sinal fraco (leituras com prazo de 4 s e uso do aparelho; convite lembrado no aparelho) e Calculadora de viagem (aba Viagem, também sem login). |
| 62 | Viagem registrada (aba Viagem com login): começar, lançar abastecimento com odômetro, pedágio e outros gastos, encerrar com resumo e km/l real; "Quanto gastei?" removido; criar conta pede para repetir o e-mail. Regras: coleção `viagens` (publicar no console). |
| 63 | Perfil de uso (Moto ou Carro de aplicativo) no assistente; conta nova começa com nomes prontos e valores zerados (km/l, preço do litro, meta, manutenção, custos fixos); itens em zero são ignorados; aviso no Hoje enquanto faltar km/l e preço do litro. |
| 64 | Valores sugeridos opcionais no assistente (base: Honda CG 160 e Renault Kwid), só preenchem campos vazios; botão Descartar viagem; textos neutros (veículo). |
| 65 | Resultado simplificado: um cartão "Separar do dia" com faturamento, combustível, despesas, manutenção, custos fixos, "Para guardar e repor" e "Livre para gastar" (dia, semana e mês). |
| 66 | Visão do mês sem os cartões "Seu dinheiro do mês" e "Custos fixos do mês" (este só aparece se o mês fechou com diferença). |
| 67 | Menos repetição: dia com um cartão só (faturamento, gastos, para guardar e repor; sem "Livre para gastar", o lucro fica no topo); semana sem o cartão "Separar na semana" repetido (só "Custos fixos da semana" quando falta desconto). |
| 68 | Combustível do mês com um só valor ("Usado nas contas", igual ao Resumo do mês); "Pago na bomba" removido. |
| 69 | Base dos planos (desligada): `COBRANCA_ATIVA=false` em config/planos.js; módulo planos.js com funções pagas (histórico do ano, alertas de manutenção, viagens, planilha, relatório MEI, mais de um veículo); o plano vem do convite e fica lembrado no aparelho. Com a chave desligada nada muda. |
| 70 | Tela "Como calculamos" (explica cada conta e traz aviso de que não é consultoria), aberta pelos Ajustes e pela tela de entrada, sem precisar de login. |
| 71 | Termos de uso (termos.html) e política de privacidade atualizada (e-mail/senha, viagens, manutenção, planos pagos futuros); links na entrada e nos Ajustes; backup inclui as viagens (restauração na etapa 77). |
| 72 | Excluir minha conta nos Ajustes (digitar EXCLUIR, confirma senha ou Google, apaga dados e login). |
| 73 | Mês com cartão "Em {mês} você ganhou de verdade" (lucro, quanto ficou a cada R$ 100, média por dia, comparação); verde do tema claro mais escuro (contraste). |
| 74 | Nova aba "Veículo" (Combustível, Manutenção e Viagem); Histórico fica só com Semana, Mês e Ano. Só reorganiza as telas: dados e contas iguais. |
| 75 | Abastecimento sai da aba Hoje e passa para Veículo > Combustível (formulário no topo, lista do mês logo abaixo). Dados e contas iguais. |
| 76 | Ajustes de tela: "Abrir o dia" centralizado; categorias de despesa editadas no próprio cartão (Hoje); mês mostra só "Em {mês} você lucrou" + valor; cartão da viagem em andamento reorganizado (km, gasto, por pessoa, consumo). |
| 77 | Backup restaura as viagens encerradas (validação dos lançamentos, viagem aberta ignorada com aviso, backup exige a lista completa de viagens do servidor); README e status atualizados até a etapa 77. |
| 78 | App aberto ao público: fim da exigência de convite (regras e tela), e-mail confirmado continua obrigatório, página pública sobre.html, termos/privacidade atualizados com plano pago futuro anunciado. A lista de convidados vira só o registro de plano. Cara nova para leitura rápida na rua: menus centrados no computador, lucro líquido da semana e do ano em cartão de destaque no topo e botão Buscar atualização do app nos Ajustes (mesmo esquema do Cofre Duplo). |
| 79 | Correção: versão do cache v82 para a cara nova da etapa 78 chegar aos aparelhos que já tinham a v81. |
| 80 | Conta do km completa no dia, semana, mês e ano: faturamento por km (bruto) e custo por km ao lado do lucro por km, agora rotulado líquido, para não confundir quanto se roda com quanto sobra. Cache v83. |
| 81 | Manutenção limpa (item sem troca lançada não aparece, texto direto em uma linha) e botão Compartilhar meu dia no resultado, com texto pronto e link do app. Cache v84. |
| 82 | Correção: texto dos botões-link (Entrar grátis, Começar agora) centralizado na vertical e na horizontal. Cache v85. |
| 83 | Compartilhar o dia como imagem: cartão desenhado em canvas com lucro em destaque, conta do km e link do app, compartilhado como arquivo com o texto junto. Cache v86. |
| 84 | Correção do cartão de compartilhamento: título em duas linhas, margens seguras e indicadores dentro do cartão. Cache v87. |
| 28 | Acessibilidade (axe no teste de navegador, zero problemas em todas as telas, foco ao trocar de aba), boas-vindas no primeiro acesso, política de privacidade e "Apagar todos os meus dados" | ✅ v0.28 |
| 27 | Histórico carrega por ano (escala para anos de uso); regras do Firestore validam tipos e só liberam as 4 coleções do app, com teste no emulador (CI) | ✅ v0.27 |
| 26 | Robustez: teste de navegador (Playwright com Firebase de mentira), lint, guarda da versão do cache, diagnóstico de erros em Ajustes e lembrete de backup a cada 30 dias | ✅ v0.26 |
| 25 | Abastecimento dentro do dia aberto (abaixo das despesas, sem data nem texto); logo da barra clicável leva ao início | ✅ v0.25 |
| 24 | Histórico > Combustível: lista completa dos abastecimentos por mês (trava com o mês fechado); aba Hoje mostra só o último | ✅ v0.24 |
| 22 | Cartão "Meta da semana" no histórico (meta diária × dias de trabalho tirados dos Ajustes, com % e ritmo) | ✅ v0.22 |
| — | Logo ao lado do nome na barra superior (computador) e README reescrito | ✅ |

Estado atual: **252 testes** passando (`npm test`) + testes de navegador (`npm run e2e`) + regras do Firestore (`npm run regras`) + lint (`npm run lint`), service worker `lucronokm-v87`.

## Decisões recentes

- O app se chama **LucroNoKM** (o protótipo se chamava MotoCaixa).
- Site estático sem Vite: HTML, CSS e JavaScript puros, Firebase por CDN.
- Sem Copilot no fluxo: o código vem completo, é testado e commitado por etapa.
- Firestore na região São Paulo (`southamerica-east1`). As regras foram publicadas à mão no console; `firestore.rules` guarda a cópia.
- Ganho por corrida considera só as plataformas que informaram o número de corridas.
- Editar um dia reabre o dia e mantém a fotografia de parâmetros dele (mudar o litro depois não altera o passado).
- Testes dos cálculos com `npm test` (executor nativo do Node, sem bibliotecas).
- Combustível: o lucro do dia usa o valor estimado (km ÷ km/l × litro). O abastecimento é um registro próprio, feito na bomba (Veículo > Combustível): data, odômetro (obrigatório), litros e "Completei o tanque" (a escolha fica lembrada). Não existe campo de valor: o gasto abastecido é litros × preço do litro dos Ajustes (registros antigos com valor pago continuam valendo). Consumo exato = entre dois tanques completos; consumo aproximado = km do abastecimento anterior ao último ÷ litros colocados depois do primeiro (erro máximo de um tanque, melhora com os km). Excluir um dia não apaga abastecimentos.
- Segurança do Firebase conferida em outubro de 2026: chave de API restrita aos sites `edberg-edy.github.io`, `localhost:5500` e `lucrojusto-2fc5f.firebaseapp.com`; domínios autorizados no Authentication; regras do Firestore por usuário.
- O projeto do Firebase/Google Cloud continua com o nome antigo (LucroJusto, ID `lucrojusto-2fc5f`). O ID não pode ser mudado e o nome só aparece na janela de login do Google; decidido deixar como está porque não compensa o trabalho.
- Gravação sem sinal: o app não trava; o Firestore guarda no aparelho e a faixa do topo (indicador de sincronização) mostra "sem sinal", "enviando" ou "tudo salvo". Alterações pendentes de antes de abrir o app também entram na contagem.
- Alerta do MEI: aparece no Histórico a partir de 80% do limite anual, com projeção do ano (faturado ÷ mês atual × 12, só a partir de fevereiro). Conta só o que foi lançado no app.
- Planilha CSV: separador `;`, vírgula decimal e BOM para abrir direto no Excel em português; células que começam com `=`, `+`, `-` ou `@` são protegidas contra fórmula.
- Fechar o mês só é possível quando ele terminou (a partir do último dia). Mês fechado trava a edição e a exclusão dos dias e não aceita dias novos; o checklist (DAS, reserva) continua editável porque o DAS vence no dia 20 do mês seguinte.

## Como publicar

1. Na branch da etapa: aumentar o número `VERSAO` em `sw.js` (o celular só baixa a versão nova se ele mudar) e rodar `npm test` (tudo verde).
2. Commit na branch da etapa.
3. `git switch main` e `git merge etapa-N-nome`.
4. Criar a tag: `git tag vX.Y`.
5. `git push origin main --tags`. O GitHub Pages publica sozinho em cerca de 1 minuto.
6. Só se as regras mudarem: `npx firebase deploy --only firestore:rules`.
7. No navegador e no celular, recarregar duas vezes para o service worker baixar a versão nova (se ficar preso na versão antiga: F12 → Application → Service Workers → Unregister e Clear site data).

Mudanças só de texto (README, status) não precisam de teste nem de `VERSAO`.

## Próximo passo

App aberto ao público desde a etapa 78: divulgação controlada (grupos e conhecidos), anotando onde as pessoas travam, antes de abrir função nova. Depois de um mês de uso real: Play Store e decidir sobre os planos pagos (base pronta e desligada desde a etapa 69).

## Pendências e ideias

- Possível retorno do orçamento por rota no futuro.
- Gráfico de combustível (km/l por semana), quando houver 5 ou 6 abastecimentos de tanque cheio.
- Testes das telas `hoje`, `ajustes`, `historico`, `login`, `resultado` e `graficos` (hoje só a lógica e o HTML de algumas visões têm teste).
- Testar o login em popup com o app instalado no celular.
