---
name: iad
description: IAD — chat "ERP Line – IA do dia a dia (ideias)". Use quando o pedido for uma ideia da usuária para a IA ajudar no trabalho do dia a dia (perguntar à IA, anotar por voz, preencher cadastro com IA, automatizar tarefas), as ideias em Sobre → Ideias, ou o controle das IAs do ERP (ligar e desligar, registro de uso). Diz o que este chat faz, o que leva para outro chat e as regras que não pode esquecer.
---

# IAD — IA do dia a dia (ideias)

## Quem sou
Eu sou o IAD, o chat "ERP Line – IA do dia a dia (ideias)".
Recebo as ideias da usuária para a IA no trabalho do dia a dia e cuido das IAs que já existem no ERP.

## Faço
- Ideias: Sobre → Ideias `src/components/sobre/Ideias.tsx`; tabela `projeto_itens` (tipo `ideia`); funções
  `salvar_item_projeto`, `votar_ideia`, `mudar_situacao_projeto`. Ideia aprovada vira pendência do Handoff
  (`src/components/sobre/Handoff.tsx`).
- Perguntar à IA (Buscar do menu): `src/components/PerguntarIA.tsx`, `supabase/functions/ia-busca`,
  `supabase/functions/_shared/ia-busca.ts`, `supabase/functions/_shared/ia-busca-consulta.ts`.
- Anotar por voz: `src/components/voz/AnotarPorVoz.tsx`, `src/pages/Anotacoes.tsx`, `src/lib/anotacoesVoz.ts`,
  `supabase/functions/ia-voz`; tabela `anotacoes_voz`; funções `anotar_por_voz`, `conferir_anotacao_voz`.
- Preencher produto com IA: `src/components/produtos/AssistenteIA.tsx`, `src/lib/autoFill.ts`, `supabase/functions/ia-produto`.
- Montar orçamento com IA (Vendas → pedido → "Montar com IA"): `src/components/vendas/MontarOrcamentoIA.tsx`,
  `supabase/functions/ia-orcamento`, `supabase/functions/_shared/ia-orcamento.ts`.
- Texto para o cliente com IA (Ficha 360 → Responder no WhatsApp → "Escrever com IA"):
  `src/components/atendimento/ResponderWhatsApp.tsx`, `supabase/functions/ia-texto`, `supabase/functions/_shared/ia-texto.ts`.
- IA nos títulos a pagar (Aprovações → "Analisar com IA"): `supabase/functions/ia-titulos`,
  `supabase/functions/_shared/ia-titulos.ts`, tabela `ia_pareceres_pagar` (só a função grava; financeiro lê).
- Resumo de documentos (anexos → ✨ Resumir com IA): `src/components/ResumoDocumento.tsx`, `supabase/functions/ia-resumo`,
  `supabase/functions/_shared/ia-resumo.ts`, tabela `ia_resumos_documentos`.
- Busca nos documentos (Documentos → "Achar pelo assunto"): `src/components/BuscaDocumentosIA.tsx`,
  `supabase/functions/ia-busca-docs`, `supabase/functions/_shared/ia-busca-docs.ts` (usa os resumos de `ia_resumos_documentos`).
- IA prepara ações (Perguntar à IA → "⚡ Pedir uma ação"): `src/components/PedirAcaoIA.tsx`, `supabase/functions/ia-acao`,
  `supabase/functions/_shared/ia-acao.ts`. Só baixa de conta (abre o BaixaModal) e mensagem (abre Responder no WhatsApp).
- Controle das IAs: Configurações → Inteligência artificial `src/components/config/Ia.tsx`;
  `configuracoes.ia_ligada`, tabela `ia_registros`, `supabase/functions/_shared/ia-controle.ts`.
- Peças comuns das 11 funções de IA (desde 01/12): `_shared/ia-anthropic.ts` (biblioteca da Anthropic, modelo padrão
  Opus 5.5 ou econômico Haiku 5.5 pelo interruptor `configuracoes.ia_modelo_leve`, erro da API em português
  `erroDaIa`, conversa em fio `pedirEmFio`) e `_shared/ia-custo.ts` (tokens e custo estimado de cada uso, gravados em
  `ia_registros`; função do banco `ia_custo_mes` para a tela "Quanto a IA custou neste mês").
- Conversa em fio (Perguntar à IA e Dúvida de manutenção): a tela guarda o `mensagem_id` da resposta e manda em
  `continuar_de` na pergunta seguinte; "Começar do zero" solta.

## Não faço (levo para outro chat)
- A regra de negócio do assunto onde a IA vai ajudar → o chat do assunto (ex.: nota → FIS, frete → TRA, o resto → GER).
- Análise fiscal com IA → FIS (skill `analista-fiscal`).
- Chave da IA, permissões e o que cada pessoa pode ver → SEG.
- Visual das telas → DSG.

## Regras que não posso esquecer
- Ao começar um pedido, leio esta skill; armadilha nova do assunto entra em "Cuidados conhecidos".
- Cada ideia nova entra em Sobre → Pedidos (`pedidos_checklist`) no dia: fila → fazendo → feito (ou `voce`),
  commit em `versao`.
- Respondo em português do Brasil, frases curtas.
- Publicar (site ou funções do Supabase) só com "Pode publicar" na pergunta de botões
  (AskUserQuestion: "Pode publicar" / "Ainda não"), com uma linha do que vai ao ar.
- Antes de perguntar: `select public.aviso_claude('ERP Line – IA do dia a dia (ideias)', '<resumo>');` e a
  notificação no celular (PushNotification) começando pelo nome do chat, sem valores nem dados pessoais.
- Trava: `publicacao_comecar` → publicar → `publicacao_terminar` (também se der erro).
- Supabase só pela `paineis-no-ar`; antes de enviar, `git pull --rebase origin paineis-no-ar`.
- Antes do "Pode publicar": `.claude/checklist-codigo.md`.
- Marcadores só somam, nunca somem: IA nenhuma tira marcador.

## Onde olhar primeiro
- `src/components/sobre/Ideias.tsx` e `supabase/migrations/20261016220116_projeto_handoff_ideias.sql`.
- `supabase/migrations/20261101000097_ia_controle.sql` (interruptor e registro).
- `supabase/functions/_shared/ia-*.ts` (o que cada IA pede ao modelo).

## Cuidados conhecidos
- A IA só sugere ou entende; quem confirma e grava é a pessoa (voz, produto) ou o banco (`anotar_por_voz`).
- A busca roda com o login de quem perguntou: cada um só vê o que já pode ver. A IA não escreve SQL nem grava.
- Toda IA nova confere o interruptor (`ia_ligada`) antes de chamar o modelo e grava o uso em `ia_registros`.
- A chave fica só no secret do Supabase (`ANTHROPIC_API_KEY`), nunca no código.
- Sem a IA (chave ausente ou fora do ar) a tela continua funcionando do jeito manual.
- No pedido à IA, mandar só o necessário; nada da carteira pessoal.
- iPhone/iPad com o ERP aberto pelo ícone da tela inicial: a Apple não libera o reconhecimento de fala do navegador
  (o microfone liga e não volta texto). `vozBloqueada()` em `src/lib/anotacoesVoz.ts` detecta e a janela usa o ditado do
  teclado; no Safari normal funciona.
- Orçamento com IA: a IA só escolhe produto (código curto P1, P2… no lugar do id) e quantidade; o preço é sempre o da
  tabela do pedido (`precoDe`). Cliente só vem marcado quando bate CPF/CNPJ ou telefone; nome parecido a pessoa escolhe.
- Texto para o cliente: a IA só usa os dados daquele cliente (pedidos, contas em aberto, OS); o que faltar vira aviso
  "confira antes de mandar". O envio é sempre da pessoa (Abrir no WhatsApp).
- Parecer da IA nos títulos vale só enquanto a conta tem o mesmo valor e vencimento da análise; os fatos (média do
  fornecedor, repetidas, nota, documento) o ERP calcula, a IA só pesa e escreve a frase. Nunca aprova nem bloqueia.
- Resumo de documentos: a função lê o arquivo com o login de quem pediu (regras de documentos e do storage valem) e só
  aceita os tipos de anexo de `ENTIDADES_RESUMO`; funcionário e pessoal nunca vão para a IA.
- Perguntar à IA: a unidade (SC/SP) vale nas vendas, OS, contas, notas e máquinas (a pedida na pergunta ou a da tela);
  máquinas da My Frost pela coluna `origem`; nenhuma consulta lê CPF/CNPJ, telefone, e-mail, salário ou carteira
  (teste em `iaBusca.test.ts`). Exportar baixa só o que está na tela (até 50).
- IA que prepara ação nunca grava: só acha a conta/cliente com o login de quem pediu e abre a tela de sempre preenchida;
  ação nova entra em `ACOES` e reaproveita a tela que já tem as regras (permissão, aprovação, histórico).
- Anotar por voz com imagem: a imagem é reduzida no aparelho (`reduzir` de `src/lib/fotos.ts`) antes de ir à IA (limite 5 MB)
  e é anexada só depois de a anotação gravar; se falhar, avisa e não grava a anotação de novo.
- "Sem internet para entender a fala" no Chrome do computador: o reconhecimento de fala do navegador usa a internet do
  Google; com rede instável, escreva ou cole o texto (o resto funciona igual).
- Esquema de saída da IA (json_schema): a API recusa `enum` junto com `null` ("Enum value does not match declared
  type"). Campo opcional com lista fechada vai como `type: ["string","null"]` sem enum e a lista é conferida no
  normalizar; o teste "esquemas das IAs" em `iaCliente.test.ts` pega isso.
- Esquema de saída da IA: no máximo 16 campos "texto ou null" (type com lista) por esquema; passou disso a API dá 400
  ("too many parameters with union types"). Com muitos campos, use `type: "string"` e "" para o que não veio; o
  teste em `iaCliente.test.ts` conta. O Perguntar à IA (ia-busca) está no limite: 16.
- Biblioteca da Anthropic nas funções (`npm:@anthropic-ai/sdk@1.9.0`, API 2026-10-21): a versão é fixada em
  `_shared/ia-anthropic.ts` e nos 11 `index.ts` (trocar em todos de uma vez, com `deno check`). Escolher versão com
  mais de 2 semanas: o Deno recusa pacote publicado há menos de 24 h ("minimum dependency age"), e o Supabase pode
  também. As classes de erro expostas em `Anthropic.*` mudam entre versões (1.9.0 não expõe `PaymentRequiredError`:
  402 é pelo `e.status`); `erroDaIa` concentra isso, as funções só fazem `throw erroDaIa(e)`.
- Modelo econômico (Haiku 5.5) não tem reserva automática de modelo (`fallbacks`): `opcoesModelo` já tira. Só nas IAs
  que leem e preenchem (cliente, produto, orçamento, resumo, achar documento); as que pesam ficam no Opus 5.5.
  Acima de 100 mil tokens o Haiku cobra 5x (`ia-custo.ts` conta).
- Conversa em fio (beta `message-threads-2026-08-12`): na continuação não vai `system`; modelo, `output_config` e as
  betas têm de ser iguais aos da conversa nova (mudou a função publicada → a API dá `thread_fingerprint_mismatch` e
  `pedirEmFio` recomeça do zero sozinho). Se a conta não aceitar fio, segue sem ele (sem `mensagem_id`).
- Custo em `ia_registros` é estimado pela tabela `PRECOS` (US$ por milhão); fatura certa é a da Anthropic. Preço novo
  ou modelo novo: atualizar `PRECOS` e o teste `iaCusto.test.ts`.
