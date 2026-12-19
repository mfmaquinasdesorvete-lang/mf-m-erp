# MEMORY — ELO (ERP Line – chat principal)
Atualizado em 27/10/2026.

## Estado agora
São 22 chats ativos (REV, ENT e FAZ, os mais novos, em 27/10), cada um com sigla, skill e memória. Desde 24/10 a fila de publicação confere a Hostinger
antes de dizer "publicado". O trabalho grande em curso é deixar o ERP menos dependente do código.

## No ar
- Siglas e skills de todos os chats. PRD e FUN são os mais novos. Migração `20261101000118_chats_sigla`.
- Regra "só dizer publicado depois de conferir o index.html da Hostinger" no CLAUDE.md (9f0df12).
- Levantamento do que só muda pelo código, com 254 itens e a ordem de trabalho, em `.claude/configuravel/` (08d3f08).
- Aba Sobre → Conhecer o ERP → Páginas (só admin): as páginas que os chats fizeram, com o botão para abrir. Os links
  ficam na tabela `paginas_claude` (o repositório é público). Migração `20261101000173_paginas_claude`.
- Testes dos chats (24/11): `src/lib/agentes/test_dataset.json` (18 chats × níveis 1, 2 e 3 = 54 casos, 3 repetições,
  nota 0 ou 1) e o carregador `src/lib/agentes/testesAgentes.ts` (confere o modelo, planeja as repetições, pontua o
  nível 1 por conferências fixas + IA juíza, o 2 pela ferramenta escolhida e o 3 pela trajetória, e junta em pass^3).
  Teste em `src/lib/__tests__/testesAgentes.test.ts`. Quem roda os chats: `scripts/agentes/rodar-testes.ts` (Claude API,
  CLAUDE.md + skill do chat, ferramentas simuladas, juíza no nível 1; `--seco` mostra o plano e o custo). Precisa da
  chave ANTHROPIC_API_KEY, que fica no GitHub (segredo do repositório). Roda pelo botão "Testes dos chats" do Actions
  (o arquivo também está na main, porque o GitHub só mostra botões do ramo principal). 1 chat por rodada para ir em paralelo.
  Rodadas de 01/12: 14/54 com o banco vazio e 20/54 com dados de exemplo (simulated_data em cada caso). As duas custaram ≈ US$ 77.
  Achados para os donos: botão "Pode gravar agora" (ENT, SOR, CAR, SEG), tokens e 8 itens (DSG), onde fazer no resumo (FAZ),
  separação na lista do advogado (MYF), git pull antes de enviar (FIS). Notas no painel do Escritório (doc estado/testes).
- Escritório virtual (02/12): pessoas realistas e variadas (v26), MUT na lista do robô, e o cartão "v37 · Atualizado
  data · hora" embaixo do relógio (constante `PAGINA_VERSAO`). Regra no CLAUDE.md: quem republica atualiza o cartão.
  Decisão da usuária (02/12): só o Robô publica a página; cada chat grava a sua situação na coleção "status";
  robô de hora em hora vira reserva a cada 3 h.
- Chat SFT (02/12): Soft Premium, ERP enxuto de outra empresa; skill, memória, Sobre → Chats (ordem 23) e Pedidos.
  Pedido ao Robô para pôr o SFT no Escritório.
- Memória geral em `MEMORY.md` e modelo em `.claude/memoria-modelo.md`. Os 19 chats já têm a sua `MEMORY.md` (25/10).

## Em andamento
- Menos dependente do código. Ordem que a usuária escolheu:
  1. base em Configurações (GER): Prazos e padrões + Mensagens ao cliente;
  2. mensagens ao cliente (GER, TRA, TEC);
  3. o que mexe com dinheiro;
  4. prazos dos alertas;
  5. o resto.
  O GER já gravou o catálogo e a tabela `config_ajustes` (881c944). A tabela só pode ser criada pela usuária no SQL Editor.
  O TRA e o TEC entram quando a base estiver no ar.

## Esperando a usuária
- 28/10: rodar o SQL único do FAZ (cria config_ajustes e paginas_claude); depois o ELO grava as 16 páginas e muda o pedido a5b511b7 ("menos dependente do código") para "precisa de você" (a gravação pediu aprovação e expirou em 29/10).
- 28/10: caixa de e-mail da contabilidade antiga (Dossiê MF SC) ficou "Depois"; está no FAZ como E1.
- ELO: `paginas_claude` está no SQL único do FAZ (item 1). Quando a tabela existir, gravar as 16 páginas
  (inserts em paginas-claude.sql do scratchpad: refazer a partir da lista do Raio-X/artifacts). Site da aba já publicado.
- GER: rodar no SQL Editor a criação da tabela `config_ajustes`, base de Prazos e padrões.
- PRD: aprovar no chat do PRD a gravação da migração das variações de produto.
- MKT: estoque na SC e dados de 5 peças para os anúncios novos.
- IAD: "Pode publicar" do Resumir com IA dos documentos.

## Decisões da usuária
- 31/10: no máximo 20 chats; ficaram 18 (CNF→FAZ, AUD→ENT, TIN→GER, DOC→REV; chats_claude conferido: 18 ativos). Tudo o que precisar dela vem com botões (82ff394). Gravação no banco continua pedindo aprovação, com aviso antes (1bf9d5a).
- 28/10: auditor financeiro roda sozinho todo dia (ENT, 07:03, no ar); Dossiê da MF SC desde a abertura (FIS coordena, pedido 21a33e7d); extrato nunca cai em conta por padrão (GER consertou e publicou).
- 27/10 (pelo GER): títulos das sessões numerados "NN ícone SIGLA · Nome — o que faz" (01 ELO … 22 REV), mesma
  ordem em `chats_claude.ordem`; o `nome` não muda. Chat novo usa o próximo número.
- Auditor Financeiro IA (27/10): chat ENT, só leitura, começando pela MF; sorveterias depois, com o SOR.
- Um chat por assunto. Chats e skills curtos, sem dados da empresa no repositório.
- O ELO pode publicar o site pelos outros chats quando a Hostinger deles cair, sempre com o "Pode publicar".
- Nome das pessoas: o do cadastro do ERP. O texto original do banco e da nota fica como veio.
- WordPress não serve para o ERP.

## Onde está
- `.claude/agents/elo.md` (siglas e formato da skill), `.claude/skills/<sigla>/` (SKILL.md e MEMORY.md).
- Tabelas: `chats_claude`, `pedidos_checklist`, `publicacoes`.
- Telas: `src/components/sobre/Chats.tsx`, `CentralChats.tsx` e `PaginasClaude.tsx`.
- Página nova feita para a usuária (artifact do ERP): acrescentar uma linha em `paginas_claude`.

## Próximos passos
- Esperando respostas: FIS, GER, CAR e SOR sobre telas com período abrindo em "Esta semana" (27/10).
1. De tempos em tempos, conferir se as memórias continuam sem dados da empresa e trazer para a raiz o que vale para todos.
2. Cobrar o GER pela base em Configurações e avisar o TRA e o TEC quando ela estiver no ar.
