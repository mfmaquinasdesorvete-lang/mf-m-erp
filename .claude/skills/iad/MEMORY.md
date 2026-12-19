# MEMORY — IAD (ERP Line – IA do dia a dia (ideias))
Atualizado em 01/12/2026.

## Estado agora
As cinco frentes de IA nos cadastros e nas vendas estão no ar, e também a fila das ideias da pesquisa (resumo, busca nos
documentos, títulos a pagar, regras da IA analítica, ações com aprovação). Na fila sobrou só o robô do WhatsApp.
Rodada de fechamento (27/10): "feito" só depois do teste com tarefa real. Pelo registro de uso (ia_registros), já foram
usadas de verdade: Anotar por voz, Perguntar à IA e Analisar com IA nos títulos (17 pareceres coerentes em 26/10).
As outras estão no ar e esperando o primeiro uso real.
01/12: pedido "novidades do Claude de novembro" — a usuária escolheu as 4 modernizações (erros em português claro,
custo da IA no ERP, Perguntar à IA em continuação, modelo econômico nas IAs simples); feitas e publicadas no mesmo dia
(migração 20261201211214, 11 funções, site). "Feito" quando o primeiro uso real mostrar o custo na tela. Página visual: https://claude.ai/artifact/3xtzgpkzmKMnRweVHDNMo4

## No ar
- Anotar por voz (🎤 em todas as telas), Anotações, pagamentos anotados na conciliação, ok do giga por voz;
  imagem junto (📎 ou colar): a IA lê o comprovante/nota/foto e a imagem fica anexada no registro escolhido.
- Perguntar à IA: perguntas na hora, dúvida de manutenção ("Virou dica"), ⚡ Pedir uma ação (baixa de conta e mensagem),
  regras: login de quem pergunta, unidade SC/SP, MF × My Frost nas máquinas, sem dado pessoal, até 50 resultados.
- Cadastro de cliente: "Preencher com IA" (conversa do WhatsApp ou foto do cartão, aviso de repetido).
- Orçamento: "Montar com IA" (produtos do catálogo e cliente; preço sempre da tabela do pedido).
- Produto: "Preencher com IA" também com código do fabricante, NCM (nunca marcado) e peso/medidas.
- Responder no WhatsApp: aba "Escrever com IA" (pedidos, contas e OS do cliente).
- Aprovações: "Analisar com IA" (parecer ok/atenção/conferir nas contas a pagar em revisão).
- Documentos: ✨ Resumir com IA (PDF e foto, guardado) e "Achar pelo assunto".
- Controle: Configurações → Inteligência artificial (IA desligada, registro de uso de todas as funções, e desde 01/12
  o custo estimado do mês por IA, o interruptor do modelo econômico e o custo em cada linha do registro).
- Desde 01/12 (no ar): biblioteca da Anthropic 1.9.0 (API 2026-10-21) nas 11 funções; erro da API em
  português claro (cheia, sem crédito, limite do minuto ou do mês, grande demais, sem internet); conversa em fio no
  Perguntar à IA e na Dúvida de manutenção ("e em SP?" continua da resposta anterior, "Começar do zero"); modelo
  econômico Haiku 5.5 nas IAs de ler e preencher (cliente, produto e notas, orçamento, resumir, achar pelo assunto).

## Em andamento
- Rodada de fechamento: as 17 IAs sem uso real estão em "fazendo" no Sobre → Pedidos (gravado pelo SQL Editor em 29/10);
  cada uma vira "feito" quando aparecer o primeiro uso real em ia_registros, com o teste escrito no detalhe.
- Gravar no pedidos_checklist pelo MCP do Supabase pede a confirmação da usuária (desde 27/10); o que precisar gravar em
  lote vai pelo FAZ (SQL Editor).

## Esperando a usuária
- Histórico (01/12): as IAs do ERP estavam paradas desde 27/11 ("chave recusada", 401, em ia_registros). A chave nova foi
  guardada no Supabase com o nome "testes-chats"; o ERP só lê ANTHROPIC_API_KEY. Ela precisa apagar ANTHROPIC_API_KEY e
  criar de novo com a chave nova (Edge Functions → Secrets). Página de passos enviada; avisada no ERP e no celular.
  Depois: o primeiro uso ok em ia_registros fecha o pedido 3fadacdd (FAZ) como "feito".
- Conferir com uso real depois de publicar: Configurações → IA mostra o custo do mês e o "reaproveitado" alto (as
  instruções estão na memória); se uma IA de preencher vier pior com o modelo econômico, desligar o interruptor.
- Teste com tarefa real (eu não tenho login no ERP nem a chave da IA para testar sozinho):
  1. Clientes → Novo → Preencher com IA: 2º erro 400 (30/10) corrigido e publicado em 06/11; tela testada na demonstração
     em 08/11 (lê CNPJ, e-mail, WhatsApp, CEP, avisa repetido e preenche o cadastro). Falta o 1º uso real da IA.
  2. Vendas → novo pedido → Montar com IA, com uma conversa de cliente.
  3. Ficha 360 → Responder no WhatsApp → Escrever com IA.
  4. Produtos → Preencher com IA mandando o PDF do fornecedor (NCM, peso e medidas).
  5. Perguntar à IA → 🛠️ Dúvida de manutenção e ⚡ Pedir uma ação (uma baixa de conta).
  6. Documentos → ✨ Resumir um PDF e "Achar pelo assunto".
  7. Ajuda IA → 📎 mandar a foto de um comprovante.
- Robô do WhatsApp (depois da rodada de fechamento): a Meta já deixa o mesmo número fixo no app WhatsApp Business e na
  API ao mesmo tempo ("coexistência", pelo Embedded Signup). Ela decide o caminho: (a) parceiro oficial da Meta
  (360dialog, Infobip, Telnyx…, com mensalidade) ou (b) direto pelo app da MF na Meta (sem confirmação oficial de que dá).
  Depois ela liga o número no painel da Meta (app Business 2.24.17+, ela como administradora do portfólio; a escolha do
  portfólio não tem volta). Mensagens da equipe pelo app seguem grátis; só a API é cobrada.

## Decisões da usuária
- 01/12: das novidades do Claude de novembro, fazer as 4: erros claros, custo no ERP, conversa em continuação e
  modelo econômico nas IAs simples. Fable 5.2 e rotinas de madrugada ficam para depois (só quando o uso real pedir).
- 30/10: registrar a coexistência da Meta como o próximo passo do robô do WhatsApp (sem construir na rodada de fechamento).
- A IA só sugere ou prepara; quem grava é a pessoa, com o Confirmar da tela de sempre.
- Dúvida de manutenção: conhecimento geral + base que cresce com "Virou dica" (técnico ou administrador).
- Cadastro de produto é do PRD; a parte de IA dele é deste chat.
- Publicar só com o botão "Pode publicar", uma linha do que vai ao ar.
- Dados de funcionários e da carteira pessoal nunca vão para a IA.

## Onde está
- Telas: `src/components/PerguntarIA.tsx`, `PedirAcaoIA.tsx`, `DuvidaManutencao.tsx`, `ResumoDocumento.tsx`,
  `BuscaDocumentosIA.tsx`, `clientes/PreencherClienteIA.tsx`, `vendas/MontarOrcamentoIA.tsx`,
  `produtos/AssistenteIA.tsx`, `atendimento/ResponderWhatsApp.tsx`, `voz/AnotarPorVoz.tsx`, `pages/Aprovacoes.tsx`.
- Banco: `anotacoes_voz`, `ia_registros`, `manutencao_dicas`, `ia_pareceres_pagar`, `ia_resumos_documentos`.
- Funções do Supabase: ia-voz, ia-busca, ia-produto, ia-manutencao, ia-cliente, ia-orcamento, ia-texto, ia-titulos,
  ia-resumo, ia-busca-docs, ia-acao (regras em `supabase/functions/_shared/ia-*.ts`, testes em `src/lib/__tests__/ia*.test.ts`);
  peças comuns em `_shared/ia-anthropic.ts` (modelo, erro, fio) e `_shared/ia-custo.ts` (custo); função `ia_custo_mes`.

## Próximos passos
1. Ouvir o retorno da usuária sobre as IAs novas e ajustar.
2. Robô do WhatsApp, quando o número estiver ligado na Meta.
3. Novas ações no ⚡ Pedir uma ação (ex.: marcar coleta, abrir OS), sempre reaproveitando a tela que já tem as regras.
