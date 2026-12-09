# MEMORY — GER (ERP Line – continuação (22/10))
Atualizado em 28/10/2026.

## Estado agora
Vendas, compras, financeiro, assistência e estoque funcionando no ar. O trabalho grande aberto é "menos dependente
do código" (levar regras e mensagens para Configurações), parado esperando a tabela nova no banco.

## No ar
- 07/12 (autorizado em 08/12; vai ao ar junto com a próxima publicação do site de qualquer chat, decisão dela em 09/12, porque a Hostinger deste chat ficou desconectada; ao ver no ar, mudar o item do Sobre → Pedidos para feito; pedido pelo ELO, ela escolheu nos botões): o bloco de condições gerais e o rodapé da proposta (Configurações → Proposta comercial: instalação, prazo, frete, liberação, impostos, INMETRO) só saem na proposta de máquina ainda em orçamento. O PDF do pedido de venda (aprovado em diante) e o orçamento de peças saem sem eles; o link da proposta que o cliente abre também só mostra na de máquina (`p.comercial`). `lib/pdf.ts` (pdfOrcamento e propostaComercial) e `pages/PropostaPublica.tsx`.
- 31/10 (migração 208 no banco; site a publicar): Comissões com "Pagar R$ X" em cada cartão de vendedor (e na seleção). Janela: marca quais, "Já paguei" (dia, conta de onde saiu, forma) ou "Agendar no contas a pagar". `pagar_comissoes` lança a conta (gerar_pagamento_comissoes, aprovada sozinha), dá a baixa (baixar_conta), emite o recibo (MF paga, a pessoa recebe) e avisa a pessoa no sino; ela vê os recibos em Comissões ("Meus recibos de comissão", `meus_recibos_comissao`). Teste no banco (desfeito): as 18 comissões de uma vendedora (R$ 1.917,67) pagas em 30/10 pela InfinitePay SC, recibo, aviso e o recibo visível para ela.
- 31/10 (site a publicar): Contas a receber → Recebidas: cartão "Recebido" com o total do período e uma parte por conta onde entrou (`components/financeiro/RecebidoPorConta.tsx`; tocar numa conta filtra a lista). Nas Recebidas o período é pelo dia do recebimento ("Recebido em"), não pelo vencimento.
- 31/10 (site a publicar): faixa "Resumo" no alto de Vendas (quadro e lista) para mostrar ao sócio: vendas, vendido, recebido, a receber e taxas e tarifas no período, pela data da venda, com os filtros da tela e o total com a outra área (`somaDoPeriodo` em lib/vendasLista.ts, `components/vendas/ResumoDoPeriodo.tsx`). Fora da soma: orçamentos, cancelados, excluídos e venda com todas as parcelas canceladas (#619). Conferido no banco: outubro = 19 vendas, R$ 20.687,54, recebido R$ 20.453,81, a receber R$ 89,27, tarifas R$ 144,46 (igual à conta do ENT). Filtros do alto das telas: pedido dela levado ao DSG (31/10).
- 31/10 (banco, aprovado por ela pelo ENT): 12 pedidos pagos de faturado para entregue (#429, #550, #551, #553, #555, #557, #558, #559, #561, #565, #566, #569); conta nova "Caixa (dinheiro) SC" (tipo caixa, hoje zerada): o #626 (R$ 515) foi parar nela e voltou para a InfinitePay SC quando ela disse que não foi em dinheiro (Pix ou cartão). #619 espera o FIS cancelar a NF 438 para cancelar o pedido (cancelar_pedido_sistema não deixa com NF autorizada). Quadro de Vendas conta a venda pelo dia da venda (orçamento pelo dia em que foi feito): site a publicar.
- 30/10 (migração 203, banco): comissão do cartão também junta a parcela que nasce de uma parcela dela ("Onde o cliente pagou", renegociação) e refaz a base com os valores de agora (sem contar duas vezes nem perder parte paga). #628 acertada com ela: venda em 30/07, vendedor que ela escolheu com 3% (R$ 2.100), parcela 2/2 (R$ 20.002,92) baixada como "Outro" em 30/07 (fornecedor a identificar): R$ 70.000 pagos, nada em aberto, fora da semana.
- 30/10 (migração 202, banco; site a publicar): vendas contam pelo dia da venda (aprovado_em), não do lançamento: Início, Resumo da semana (ResumoDono), Relatórios e Painel de cadastros usam `diaDaVenda` (src/lib/filtroLista.ts); Painel de vendas e metas já usavam a aprovação. "Data da venda" no Editar do pedido aprovado (só administrador, com motivo; p_dados.data_venda em editar_pedido_aprovado; guarda 12h de Brasília). Teste no banco (desfeito): #628 com 30/07 tira R$ 70 mil da semana (76.540,95 → 6.540,95) sem mexer em comissão.
- 30/10 (site 40e3bba): CRM parte 1 (Oportunidades, menu Vendas) publicado; espera ela olhar e dar o ok para a parte 2.
- 30/10 (site ffce547 + migração 199): comissões. Administrador edita qualquer comissão não paga (editar_comissao: vendedor, base, %, valor, descrição, ou "tirar", sempre com motivo em motivo_edicao; a tirada à mão não volta sozinha) e troca o vendedor do pedido pela mesma janela (editar_pedido_aprovado → recalcular_comissoes_pedido). Venda no cartão entra uma vez só: a 1ª parcela do cartão paga lança uma comissão com todas as parcelas do cartão do pedido (cartao_parcelas); #630 (5 parcelas) e #621 (2) viraram uma comissão cada. Pedido #628 ficou sem vendedor (não foi venda da vendedora) e as 4 comissões dele (R$ 1.499,91) saíram. Teste no banco (desfeito): editar 5%, estornar e pagar de novo a parcela 2/5 (continua 1), tirar (não volta), refazer pelo pedido (volta 1).
- 29/10 (migração 195, rodada no SQL Editor pela usuária): 16 máquinas repetidas unificadas (unificar_equipamentos; a que sai fica em equipamentos_unificados e o gatilho trg_equipamento_nao_recriar impede a importação de recriar). Base comum: a tabela config_ajustes já existe (parte 1 do FAZ), mas a Base comum fica para depois da rodada de fechamento.
- 29/10 (migração 197, banco): cobrança automática só para conta cobrável também no aviso diário (3 dias antes / 1 dia depois). Regra conta_receber_cobravel: sem cartão, só contas do ERP novo (desde 28/09, sem id_externo do Tiny), sem "terceiros/fornecedor/a identificar/acordo/permuta/não cobrado" (descrição ou marcador), sem entrada igual pendente no extrato desde a semana do vencimento, OS e pedido não cancelados e pedido com NF de venda autorizada. Teste desfeito: 0 cobranças. religados com o ok dela (29/10).
- 28/10 (site 3505f34, migração 194): nota de compra com "Como chegou: Retirada no local (sem frete)" (marca chegada, `retirada_local`), "À vista no Pix (já pago)" (`nfe_pago_no_pix`: baixa as contas a pagar da nota no Pix na data da nota, sem conta bancária) e nome do produto editável ao cadastrar pela nota + botão Nome. Teste no banco (desfeito) numa nota de compra de 26/10.
- 28/10 (função email-caixa 6fdc8e0, migração 193): caixa de e-mail lê até 10 e-mails/6 MB por rodada e grava o último UID a cada e-mail; acima de 8 MB só o cabeçalho; agendamento chama uma conta por vez. Causa: conta nova do Gmail (Comercial - Fornecedores) estourava a CPU a cada 5 min desde 04h37 UTC e derrubava as outras.
- 28/10 (site 954436f, funções nfe-recebidas-sync/nfe-processar/focus-webhook/email-caixa, migração 191): OC até o estoque sozinha. Item da nota casa com a OC ligada (OCs #247 e #248 casaram no ar, de-para gravado), entrada automática baixa a OC (teste desfeito na #244), nota ligada volta para a fila, "Chegou" dentro da OC, aviso dias úteis 16h43. Falta ela apertar Chegou nas OCs #244, #247 e #248 (treino) para fechar o teste. A transportadora principal das compras não tem rastreio automático (TRA: planilha do portal ou EDI OCOREN).
- 28/10 (migração 190, banco): comissão de parcela que já teve comissão cancelada reabre a cancelada com os valores novos (antes o "on conflict do nothing" travava). #628 parcela 1/2: R$ 300 a pagar. Pedidos antigos do Tiny pagos sem comissão ficaram como estão (de antes do ERP).
- 28/10 (site c791b58 + funções nfe-emitir/nfe-processar): clonar pedido sem erro; transportadora e frete na NF-e (também na tela Conferir a NF-e); extrato à prova de erro ("Vai entrar na conta", trava de número); DRE com "Vendas sem custo" e cruzamento pela descrição limpa. Falta testar no ar. Mais campos no rascunho da nota (valor, volumes/peso, natureza/CFOP, destinatário) passados ao FIS.
- 28/10 (site 62e7017): importação do extrato reconhece a conta pelo número do OFX ou nome do arquivo; sem certeza, conta em branco com aviso. Extratos do cartão de SP que caíram no Inter SC foram movidos (19 lançamentos, 2 importações, 10 contas a pagar).
- 28/10 (site fadea68, migração 182): Conciliação aceita OFX sem lançamento e grava o período do arquivo (DTSTART–DTEND). Saldo inicial Unicred MF SC = 28,09 em 17/10/2026. OLIST encerrada; Pix 426,19 → "transferência para a sócia" (fora da DRE), Pix 195 → correios. Falta ela importar os 5 OFX da Unicred (teste no ar).
- 27/10 (site 63df953): sino só com a equipe, Responder visível, avisos no Ver como, Fluxo sem o Tiny, extrato .ofx pelo iPhone; avisos do Claude e de Segurança só para a master (migração 177). Falta testar no ar.
- Máquinas: o selo "N clientes" do modelo abre a lista de quem tem a máquina, e o cliente abre a ficha (25/10).
- Acompanhamento de compras (Fábrica e estoque): peça pedida → OC → nota → transporte → chegou (973698c,
  função `acompanhamento_compras`).
- Compra só entra no estoque quando chega (CT-e entregue ou botão "Chegou") e pede conferência (migração 129).
- OC retroativa das notas de compra de peças, item sem cadastro e marcador "Comprado por valor divergente" (130).
- Excluir documento levando os ligados (OS ↔ pedido, envios, contas, OC ↔ notas), tudo ou nada (131).
- Boletos pagos no Inter casados com as contas a pagar; gastos de cartão agrupados por dia em Aprovações.
- "Agradecer pagamento" fica em Vendas (não em Cobrança). Painéis: só cobra de quem deve e ignora "não pagar".

## Em andamento
- CRM (pedido de 30/10, em partes; mostrar cada parte antes de seguir). Parte 1 pronta: Oportunidades (/oportunidades, menu Vendas), tabelas oportunidades + oportunidade_eventos (migração 198), quadro por etapas, notas, histórico, marcadores, métricas, ganho automático quando o pedido ligado é aprovado. Parte 2 (automação: respostas rápidas e modelos com o nome do cliente, follow-up agendado com aviso ao responsável, fluxos "proposta 5 dias sem resposta → avisar e mandar o modelo X") espera o ok dela na parte 1. IA nas mensagens e no próximo passo é do IAD.
- Pedido 21a33e7d (FIS coordena): tudo da MF SC desde 28/06/2022. Levantei os extratos que faltam por conta e mês (mandado ao FIS e o passo a passo ao FAZ, 28/10). Depois que ela importar: conferir e ligar contas pagas/recebidas aos extratos.
- PRIORIDADE (ELO, 27/10): plano da virada do Tiny em `.claude/skills/ger/virada-tiny.md` (data proposta 09/11; TIN importa os recebimentos dos pedidos do Tiny sem conta a receber). Rodada de fechamento: função nova só se ela pedir; "feito" só depois de testar no ar.
- Base comum de Configurações (pedido do ELO, a partir de `.claude/configuravel/README.md`):
  catálogo em `supabase/functions/_shared/ajustes.ts` (3 prazos e 12 mensagens de WhatsApp, padrão = texto de hoje)
  e migração `20261101000156_config_ajustes.sql`, já no repositório. Faltam: aplicar no banco, criar as páginas
  "Prazos e padrões" e "Mensagens ao cliente", ligar as telas, o teste ajustes.test.ts e a parte "como ligar um item
  novo" no README. Depois: e-mails automáticos, cobrança de 3 dias antes e 1 dia depois pela régua, nome fantasia no
  lugar do nome escrito à mão, etapas "dinheiro" e "prazos". Avisar o ELO quando a base estiver no ar (TRA e TEC
  entram depois).

## Esperando a usuária
- 30/10: conferir Comissões no ar (#628 fora, #630 e #621 numa linha só, botão Editar); olhar o CRM parte 1 e dar o ok para a parte 2; dizer onde estão as cotações valendo para pôr no CRM (no ERP só há 1 orçamento aberto; propostas do Tiny todas fechadas).
- Pedido #628, parcela 2/2: fica em aberto (não é cobrada pela regra 197) até ela registrar onde o cliente pagou (Pedido → "Onde o cliente pagou"), decisão de 29/10.
- Página de comunicações na Retaguarda (pedido 1af4af3c, 24/10: tudo do sino, avisos dos chats, anotações, avisos para a equipe): ainda quer? Pela rodada de fechamento só entra se ela confirmar.
- Gravar no checklist a situação de 4 itens (46e702cc "precisa de você"; 3a664b6d para "fila" depois da rodada; c4640591 e 9f62820c com a nota "depois da rodada"): a gravação de 28/10 pediu confirmação no Supabase e expirou.
- Nota de peças sem OC (4 de 26/10): quer OC automática para as novas?
- Prestador (a0f29e4a, daa9722f): extrato completo da OLIST de setembro e confirmar os dois empréstimos (estão cancelados no ERP).
- Virada do Tiny: confirmar a data (proposta 09/11), passar as taxas das formas de pagamento e a lista do que a equipe ainda faz no Tiny.
- Rodar no SQL Editor a criação da tabela `config_ajustes` (o MCP pede confirmação e expira). Depois eu crio as funções.
- Apagar a tabela `tmp_oc_plano_2310` no SQL Editor (ela disse que vai apagar, 27/10).
- Fazer a contagem do estoque com o que existe (o estoque foi zerado).
- Pedidos aprovados sem pagamento e sem NF (três): cancelar ou esperar.
- Pagamentos de um prestador esperam a planilha do Tiny (TIN).
- Compras: apertar "Chegou" nas OCs #244, #247 e #248 (treino; fecha o teste da OC até o estoque).
- Nota de compra retirada no local (NF de 26/10, R$ 479,68): marcar Retirada no local e À vista no Pix, renomear os 2 produtos (botão Nome) e Confirmar entrada (fecha o teste).
- Compras sem OC paradas em "item sem produto" (4 notas de 26 a 28/10): ligar o item ao produto ou marcar uso e consumo (Conferir itens das notas).
- Transportadora principal das compras (sem SSW): pedir a ela o EDI OCOREN ou a API de rastreio (TRA), ou importar a planilha de CT-e do portal.

## Decisões da usuária
- 02/12: importações do Tiny (planilhas de contatos, produtos e kits, propostas, XML das notas emitidas, pedidos, Tiny pela API, base da My Frost) só para a conta master, guardadas para implantar o ERP em outras empresas. XML de fornecedor e extrato do banco continuam com quem já podia.
- 31/10: Mercado Pago SP em outubro está certo (#632 Pix R$ 139 e Mercado Livre #613 R$ 89,27); os R$ 5 mil "sem conta" (conta pessoal da sócia, #628) estão certos.
- 30/10 (pelo ELO): venda no Pix que vence no dia da aprovação ganha 1 dia a mais na cobrança: o aviso de vencida sai 2 dias depois (conta_receber_pix_do_dia, migração 204). O resto da cobrança fica igual.
- 30/10: comissão de venda no cartão entra uma vez só (não uma por parcela). O pedido #628 não teve vendedor. Ela edita qualquer comissão (administrador).
- 29/10: o cliente com 3 máquinas da MF e 1 da My Frost tem 4 máquinas diferentes (anotado "não unificar"); máquina de NF de transferência entre unidades não fica na ficha da própria MF (a da NF 27 saiu e está em equipamentos_unificados).
- 28/10: os 3 paquímetros digitais com calibração vencida ficam inativos até segunda ordem (inativados, com o motivo na observação).
- "Produção" fica na área Fábrica e estoque, depois de Produtos e estoque; o quadro antigo de contas a pagar (KanbanPagar) foi apagado (REV, 27/10).
- Tela com período abre em "Esta semana" (27/10, pelo ELO): Gastos separados e Início também. Ficam como estão: Cartão (abre no cartão tocado), Conferir itens das notas (fila do ano), Garantias e Propostas do Tiny (sem período).
- Relatório de vendas para imprimir (botão "Relatório" em Vendas): vendas aprovadas, faturadas e entregues do período, cartões (faturamento, lucro, custo, ticket), gráfico por dia, por vendedor e a lista com total e lucro; lucro = total − frete − custo do cadastro, item sem custo marcado com * (27/10).
- Nota do fornecedor liga sozinha à OC (mesmo fornecedor e valor até 2%); lista de Compras mostra o passo da OC (26/10).
- Marcadores: juntar e excluir escondem o antigo (ativo = false), não apagam (migração 160). Juntados: Comprou Usada, Tiny, Técnicos My (26/10).
- Parcela de acordo de renegociação entra já aprovada (migração 159); 2ª revisão só acima de R$ 1.000 (Configurações, alçada) (26/10).
- Aprovações: o que é de antes da semana e já foi pago ou cancelado sai da fila (só conciliar); conta em aberto antiga fica na fila para ela olhar; cancelada não aparece na fila (26/10).
- Contas a pagar e a receber: lista com 4 cartões no topo (vencidas, hoje, esta semana, para decidir), lista em aberto/pagas/todas com o período, um botão (Nova conta) e o resto no "Mais"; saiu o quadro com colunas (26/10).
- Venda de máquina é "Proposta Comercial": PDF no layout da antiga do Tiny (foto, ficha técnica, preço de lista e desconto, assinatura do vendedor) (26/10).
- Custo do produto só pela compra à vista; a compra a prazo fica no histórico e não muda o custo (25/10).
- Pedido pago sem NF = retirado ou enviado por fora: vira "entregue" e sai da fila da NF-e.
- Pedido sem pagamento vindo do Tiny não aprovado não existiu.
- Compras: entrada no estoque só na entrega; Aprovações mostra boletos e Pix, e o cartão vai num quadro só por dia.
- O valor de hoje vira o padrão em Configurações: nada muda até ela editar.
- O nome padrão de um sócio foi unificado no banco pelo ELO; não escrever nomes no código.

## Onde está
- Telas: `src/pages/` (Pedidos, Producao, Financeiro, Assistencia, AcompanhamentoCompras), `src/components/compras/`,
  `src/components/config/`.
- Banco: pedidos, pedidos_compra, nfe_oc_vinculos, nfe_recebidas, ctes, contas_*, config_ajustes (a criar).
- Funções do Supabase: inter, nfe-recebidas-sync, infinitepay, proposta-enviar.

## Próximos passos
- Depois da rodada de fechamento (ou se ela pedir antes), sugestões do DSG para Fornecedores (auditoria 30/10, B4–B5): aviso "Já existe: … abrir" ao digitar CNPJ repetido, comparando só os números (o índice fornecedores_cnpj_key compara o texto e o erro do banco sai cru), e blocos fechados ou passo a passo no cadastro novo no computador.
- a8d2634a: funções publicadas em 27/10; na próxima nota de fornecedor conferir se `nfe_recebidas.xml` ficou guardado e o à vista / a prazo veio do XML, e marcar feito.
- DANFE no menu das vendas só aparece para nota emitida pelo ERP (as do Tiny não têm danfe_url).
- Teste da rodada de fechamento (CNF, 27/10): 17 testados (14 passaram, 3 voltaram); faltam 122 "feito" sem teste. Daqui o site não abre (rede): testar pelo banco de produção e pelo código no site.zip.
0. Auditoria do REV de 31/10 (.claude/skills/rev/auditoria-2026-10-31.md): feitos o teste de segurança (conta_receber_pix_do_dia virou invoker, migração 205), os índices de oportunidades e máquinas unificadas e o prazoPagar sem uso apagado. Falta: `select:` em clientes (7 telas), produtos (29) e fornecedores (14) com SELECT_LISTA_CLIENTES / SELECT_LISTA_PRODUTOS; `centavos()` única no lugar das 53 cópias de r2. A Auditoria financeira leve passou para o ENT (juntou o AUD).
0a. (baixa, REV 31/10) vigiar_sistema() (monitor do sistema, cron erp-vigiar-sistema de hora em hora) ficou mais lenta: média 3,2 s (era 2,6 s em 27/10), máximo 23 s. Ver o que ela recalcula a cada hora e guardar o que não muda.
0b. Auditoria do REV de 27/10 (.claude/skills/rev/auditoria-2026-10-27.md): Auditoria financeira leve (colunas e período) e `select:` nas listas das telas do GER; depois `centavos()` única; /estoque × /produtos/pecas espera a usuária (com o PRD).
1. Com a tabela criada: funções `config_ajuste_salvar` e `cfg_num`, páginas de Configurações e as telas lendo o catálogo.
2. Pedir "Pode publicar", avisar o ELO, marcar "Feito" em `.claude/configuravel`.
3. E-mails automáticos e a cobrança fora da régua; depois dinheiro e prazos.

## Memória — antes chat TIN (juntado ao GER em 31/10/2026)
O chat TIN foi encerrado e o assunto dele passou para este chat. Abaixo, a skill/memória dele como estava; o que falar "eu" ou "TIN" agora é o GER.

## MEMORY — TIN (ERP Line – Importações do Tiny)
Atualizado em 27/10/2026.

### Estado agora
Quase tudo do Tiny da MF já está no ERP: contatos, produtos, kits, pedidos, propostas, OCs, OS e os backups de 19 e 20/10.
O que falta depende de botões que só a usuária pode clicar (a função do Tiny exige o login dela) ou de planilhas que ela manda.
A base da My Frost (empresa anterior) passou para o MYF em 23/10.

### No ar
- Botões "Atualizar cadastros do Tiny" e "Trazer a data de cadastro" (Importar → Tiny) e a aba "Decidir" das
  recebidas sem dono (`DecidirRecebidasTiny`).
- As tags e os marcadores do Tiny viram marcadores no ERP, com o mesmo nome; a de garantia também ganha "Garantia"
  (migração 20261023012230).
- OCs do Tiny com data, ID e número; itens de OC com custo e a origem anotada.
- Backup de 19/20-10: as tags dos clientes, os campos vazios de contatos e produtos (só onde estava vazio) e os técnicos
  novos.
- A lista "Propostas do Tiny (MF)" abre com todas, sem o filtro da semana (7164b1b).
- O aviso da Implantação conta só os cadastros vivos, sem unificados e arquivados (migração 20261023042645).
- Kits: 33 de 34 com composição; o que falta é só um cálculo interno inativo.
- 43 fornecedores homologados pela categoria Homologado do Tiny; uma empresa que era só cliente virou fornecedor.
- Categoria de cliente "Vendeu a máquina" (`tipos_contato` vendeu_maquina) e marcador "Comprou usada", juntando as
  duas bases.
- Propostas do Tiny em aberto: todas fechadas, como Concluído (virou venda) ou Não aprovado.

- Planilhas finais do Tiny (27/10, com o ok dela): contas a pagar pagas até 28/09 (`id_externo` tiny-planilha:cp:…) e
  recebimentos do caixa do Tiny ligados ao pedido (tiny-planilha:cr:pedido:n), como histórico.
- XML do Tiny (27/10): as notas de saída já estavam todas; entraram as notas de entrada emitidas pela MF, as de uso
  negado, um cancelamento e as cartas de correção que faltavam (referencia importada-<chave>).

### Em andamento
- Pedido "MF SC desde 06/2022" (o FIS coordena, 28/10): mandei ao FIS o levantamento mês a mês. O Tiny da MF só tem
  movimento a partir de 02/2025, e está todo no ERP. Antes disso há só algumas notas, já no ERP; o resto vem da Sefaz,
  do contador ou do banco (FIS/FAZ).
- Virada do Tiny (o GER propõe a data): mandei ao GER a lista do que falta trazer. No ERP, pedidos e NF-e do Tiny vão até o
  fim de setembro, contas a pagar até 20/10 e os recebimentos do Tiny nunca foram buscados.

### Esperando a usuária
- Ver no Tiny a situação de 10 NF de saída sem XML (96, 101, 132, 203, 255, 278, 318, 360, 393, 426; a 255 é o pedido 415 do ERP (418 no Tiny),
  sem NF autorizada). Auditoria de 28/10: os 386 XML de saída de 2023 a 2026 estão todos no ERP. Avisei o FIS, que confere
  também 16 números sem nota (ela acha que não foram inutilizados). Em 28/10 entrou a NF 15 de entrada (estorno da
  NF 14); as outras 13 de entrada já estavam.
- Exportar do Tiny, antes de cancelar: NFS-e emitidas (se houver), os anexos e a NF de entrada de 01/2025 que falta.
- Backup final do Tiny da MF antes de cancelar a assinatura (o Tiny não é usado desde 28/09): antes, rodar os botões
  de recebimentos e cadastros (a API para quando a assinatura acaba); depois baixar contas a pagar e receber (todas as
  situações), XML das NF-e emitidas e de entrada, NFS-e, pedidos com itens, OCs, OS, propostas, produtos com estoque e
  os anexos. Mandar o zip aqui; eu confiro o que ainda não está no ERP.
- Clicar em "Atualizar cadastros do Tiny" e em "Buscar recebimentos do Tiny" (esse último alimenta a aba "Decidir"). Está na lista do FAZ como T1.
- Importar de novo o zip do backup de 2023 ("MF - Crown-1-001.zip") em Importar → Notas de fornecedores, para completar o
  XML das 87 notas de 2023 que estão sem ele (a tela casa pela chave).
- Mandar, se tiver, o XML ou o PDF de 3 notas de compra digitadas no Tiny (nº 1, 115 e 118).
- Planilha de contas a pagar do Tiny filtrada pelos contatos de um instalador de ar-condicionado e da empresa dele, para
  ligar os pagamentos aos fornecedores (pedido do GER).
- Ok para aplicar as contas pagas do Tiny em Aprovações, os extratos das contas que faltam e o XML das NF de entrada.
- Três dúvidas antigas do backup MF: contas a pagar de 2027, compras da SC que não batem com as notas e um RPS sem
  número de NFS-e.

### Decisões da usuária
- Cadastro único: o mesmo cliente da MF e da My Frost é um cadastro só, e a planilha da MF só completa o que está vazio
  no cadastro que veio da My Frost.
- Do backup só entram os contatos ativos que são cliente, transportadora, fornecedor ou técnico. Os que são só "Outro" e
  os contatos com nome de anotação ficam de fora.
- Código de barras inventado pelo Tiny (repetido, sem o prefixo do fabricante) não entra no produto.
- O restaurante das marmitas fica sem o selo de homologado; o contato de protesto não vira fornecedor.
- Proposta do Tiny não é apagada: fecha como Não aprovado ou Concluído e continua no histórico.

### Onde está
- Telas: `src/pages/Importar.tsx`, `src/components/ImportarTiny.tsx`, `ImportarContatos.tsx`, `ImportarProdutos.tsx`,
  `vendas/ImportarPropostasTiny.tsx`, `vendas/PropostasTiny.tsx`, `DecidirRecebidasTiny.tsx`.
- Banco: `importacao_tiny`, `tiny_documentos`, `propostas_tiny`, `importar_contatos`, `importar_produtos`,
  `decidir_recebida_tiny`, `pedidos_compra` (ids do Tiny).
- Funções do Supabase: `tiny-importar`, `tiny-historico` (token só no secret `TINY_API_TOKEN`).

### Próximos passos
0. Na virada: a usuária clica em histórico, recebimentos e cadastros do Tiny; eu confiro as contagens com o Tiny.
1. Quando ela rodar "Buscar recebimentos do Tiny": conferir a aba "Decidir" e cruzar com o ENT.
2. Quando a planilha do instalador chegar: mostrar a lista, ligar aos dois fornecedores com o ok dela e avisar o GER.
3. Se o TRA pedir transportador e forma de envio dos pedidos, gravar esses campos numa próxima busca do pedido.obter.
