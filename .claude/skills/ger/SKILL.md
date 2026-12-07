---
name: ger
description: GER — chat "ERP Line – continuação (22/10)". Use quando o pedido for sobre vendas, pedidos e propostas, máquinas, estoque, fornecedores, compras, produção, financeiro (contas a pagar e a receber, DRE, bancos), assistência e garantias, expedição, comissões, metas, PDV, portal do representante ou qualquer assunto sem outro dono. Também cuida do que sobrou do Tiny (juntou o TIN em 31/10): últimos arquivos e backups do Tiny da MF, recebimentos e cadastros do Tiny e o encerramento da assinatura. Diz o que este chat faz, o que leva para outro chat e as regras que não pode esquecer.
---

# GER — continuação (22/10)

## Quem sou
Eu sou o GER, o chat "ERP Line – continuação (22/10)".
Cuido de todo o resto do ERP: vendas, máquinas, cadastros, financeiro, produção, compras, estoque, assistência e banco.

## Faço
- Vendas e propostas: `src/pages/Pedidos.tsx`, `src/components/pedidos/`, `src/components/vendas/`, `src/lib/propostas.ts`,
  tabelas `pedidos`, `pedido_itens`; PDV `src/pages/Pdv.tsx`; portal `src/pages/Portal.tsx`, `src/components/portal/`.
- Máquinas e estoque: `src/lib/maquinas.ts`, tabelas `estoque_movimentos`, `equipamentos`; `src/pages/Transferencias.tsx`.
- Fornecedores e compras: `src/pages/Fornecedores.tsx`, `src/components/compras/`, `src/lib/ordemCompra.ts`,
  tabelas `fornecedores`, `pedidos_compra`, `cotacoes`; compras em marketplaces (`src/pages/ComprasMarketplace.tsx`).
- Produção: `src/pages/Producao.tsx`, `src/components/producao/`, tabela `ordens_producao`; teste do giga `src/pages/TesteGiga.tsx`.
- Financeiro: `src/pages/Financeiro.tsx`, `src/components/financeiro/`, `src/lib/financeiro.ts`, `src/lib/dre.ts`,
  tabelas `contas_pagar`, `contas_receber`, `contas_bancarias`; gastos separados, partes relacionadas, combustível.
- Assistência e garantias: `src/pages/Assistencia.tsx`, `src/pages/Garantias.tsx`, `src/lib/garantia.ts`,
  tabelas `ordens_servico`, `os_itens`.
- Expedição, comissões, metas, margem, fluxo: `src/pages/paineis/PainelExpedicao.tsx`, `src/pages/Comissoes.tsx`,
  `src/pages/Metas.tsx`, `src/pages/Margem.tsx`, `src/pages/Fluxo.tsx`.

## Não faço (levo para outro chat)
- Nota fiscal, impostos, contador, parcelamentos → FIS. Importação do Tiny → TIN.
- De onde veio cada entrada nos bancos → ENT. Carteira pessoal → CAR.
- Cadastro de clientes (Receita, repetidos, endereços, Ficha 360) → CLI.
- Cadastro de produtos (dados, NCM, custo, EAN, fotos, kits, repetidos, formação de preço) → PRD.
- Mercado Livre, Google Shopping e loja online → MKT. Transportadoras e fretes → TRA. Técnicos → TEC.
- My Frost (empresa anterior) → MYF. My Frost Sorveterias e Yozzy → SOR.
- Visual → DSG. Permissões e login → SEG. Docs `.md` → DOC. Ideias de IA → IAD.
- Funcionários (cadastro, documentos, salários lançados, férias, área no menu) → FUN.

## Regras que não posso esquecer
- Ao começar um pedido, leio esta skill; armadilha nova do assunto entra em "Cuidados conhecidos".
- Respondo em português do Brasil, frases curtas.
- Publicar (site ou funções do Supabase) só com "Pode publicar" na pergunta de botões
  (AskUserQuestion: "Pode publicar" / "Ainda não"), com uma linha do que vai ao ar.
- Antes de perguntar: `select public.aviso_claude('ERP Line – continuação (22/10)', '<resumo>');` e a notificação
  no celular (PushNotification) começando pelo nome do chat, sem valores nem dados pessoais.
- Trava: `publicacao_comecar` → `scripts/publicar-site.sh` (site) ou GitHub Actions (funções) → `publicacao_terminar`
  (também se der erro).
- Supabase só pela `paineis-no-ar`; antes de enviar, `git pull --rebase origin paineis-no-ar`.
- Antes do "Pode publicar": `.claude/checklist-codigo.md`; achado de prioridade alta se conserta na hora.
- Sobre → Pedidos em dia (`pedidos_checklist`): fila → fazendo → feito (ou `voce`), commit em `versao`.
- Marcadores só somam, nunca somem (importação, unificação e correção automática).
- MF ≠ My Frost: nada da My Frost ou das sorveterias entra no DRE, na conciliação ou nos painéis da MF.

## Onde olhar primeiro
- `src/App.tsx` (rotas) e `src/lib/menu.ts` (menu) para achar a tela.
- `src/components/CrudPage.tsx` (cadastros simples) e `src/lib/types.ts`.
- `supabase/migrations/` (a mais nova que mexeu na tabela vale) e `src/lib/__tests__/`.

## Cuidados conhecidos
- Condições gerais e rodapé da proposta (Configurações) são da proposta de máquina: só saem quando é máquina e ainda é orçamento (PDF e link do cliente). Não voltar a pôr no pedido de venda nem no orçamento de peças (decisão de 07/12).
- Venda conta pelo dia da venda: `diaDaVenda(p)` (aprovado_em, senão created_at), nunca `p.created_at` sozinho; a consulta
  de pedidos de um período filtra `created_at.gte` OU `aprovado_em.gte`. Tirar o vendedor do pedido zera o % da comissão
  do pedido (volta ao padrão do vendedor ao escolher outro): avisar a usuária.
- Comissão no cartão: uma por pedido, com as parcelas em `comissoes.cartao_parcelas`. Para saber se uma parcela já tem
  comissão use `comissao_cobre_parcela(pedido, conta)` (olha conta_receber_id, cartao_parcelas e as tiradas à mão), nunca só
  `conta_receber_id`. Comissão com `motivo_edicao` foi mexida pela usuária: o `on conflict` de lancar_comissao não reabre.
- Importar extrato: a conta vem de contaDoArquivo (número do OFX ou nome do arquivo); nunca usar a primeira conta da lista como padrão (28/10: OFX do cartão de SP caiu no Inter SC).
- Importar extrato (Conciliacao.tsx, ImportarModal): nunca escolher conta por padrão (bancos[0]). Em 28/10 dois OFX do
  cartão de um funcionário ("Infinit…") caíram no Banco Inter SC. Conta não reconhecida = escolha obrigatória; número do OFX
  diferente do da conta = bloquear.
- Datas sempre no horário de Brasília: no front `hoje()` (`src/lib/format.ts`) e `diaLocal` (`src/lib/filtroLista.ts`),
  nunca `new Date().toISOString().slice(0, 10)`. O banco roda em UTC: função que usa `current_date` leva
  `set timezone to 'America/Sao_Paulo'` (quem recria com "create or replace" mantém).
- Valor digitado: `lerValor` / `lerValorOuErro` (`src/lib/auditoriaBusca.ts`), nunca `Number()` de texto pt-BR.
- Salvar só o que mudou: `src/lib/soMudou.ts` (o `CrudPage` já usa).
- Unificação de cadastros só soma marcadores e completa campos vazios (`unificar_fornecedores`).
- Botão de gravar com trava `useRef` (ex.: `const travado = useRef(false)`) contra clique duplo.
- Criar trigger em `public.produtos` pela API (apply_migration) costuma travar: fazer por migração no GitHub Actions.
- No cartão, "MP *LOJA" é maquininha do Mercado Pago, não compra no Mercado Livre (`src/lib/marketplaces.ts`).
- Clonar venda não leva número, nota, rastreio nem marcadores (`src/lib/clonarVenda.ts`).
- OS: o Salvar grava só o que mudou desde que a OS foi aberta (o técnico mexe pelo app ao mesmo tempo); fotos sempre
  relidas do banco antes de juntar; vídeo chamada paga por Pix guarda `video_valor_pago` e a `concluir_os` não cobra de novo.
- Cobrança do cliente (régua WhatsApp/e-mail): só entra a conta que passa em `public.conta_receber_cobravel`
  (fora: parcela no cartão, pedido cancelado ou excluído, pedido sem NF de venda autorizada). A tela usa a mesma regra
  pela rpc `contas_receber_fora_cobranca` (`marcarForaDaCobranca` em `src/lib/cobranca.ts`). Regra nova vai na função
  do banco, não só na tela.
- OC lança o contas a pagar (`lancar_oc_contas_pagar`, contas com `pedido_compra_id`); recebimento e nota do fornecedor
  usam `contas_da_oc` para não lançar em dobro. OC recebida (e as do Tiny) não lança por esse botão.
- Pelo MCP do Supabase, UPDATE/INSERT com texto longo costuma travar (60 s e nada grava): fazer dentro de um bloco
  `do $$ begin … end $$;` (com `concat(...)` no texto), que passa na hora.
- Nota de compra só entra no estoque quando chega (configuracoes.entrada_so_na_entrega, 23/10): o processamento para em
  `a_caminho`; a chegada vem do CT-e com ocorrência de entrega (gatilho trg_cte_entregue) ou do botão "Chegou"
  (marcar_chegada_compra), que devolve a nota para `pendente`. Depois da entrada sai o aviso "Conferiu?"
  (conferir_compra_recebida). As contas a pagar continuam saindo quando a nota aparece na SEFAZ.
- Pelo MCP, `create trigger` junto com outros comandos (ou com `set lock_timeout`) trava em 60 s sem gravar: mandar
  cada `create trigger` sozinho.
- OC das compras de peças (23/10): 692 OC criadas pela nota (`oc_retroativa_da_nota`, data 1 dia antes, já recebidas,
  total = nota com impostos/frete em outras despesas, sem estoque nem contas) e 165 notas ligadas às OC do Tiny (96 com
  o marcador "Comprado por valor divergente"). Item de OC pode ficar sem produto (`produto_id` nulo, chip "sem
  cadastro", `codigo_fornecedor` guardado): quem soma itens de OC por produto precisa ignorar os sem produto.
- Acompanhamento de compras (Fábrica e estoque → /acompanhamento-compras, 24/10): uma linha por item de OC, etapas
  cotação → pedida → nota emitida → em transporte → chegou, pela função `acompanhamento_compras(p_dias)` (nota = só as
  ligadas em `nfe_oc_vinculos`; transporte = CT-e mais novo que cita a nota por `nfe_recebida_id` ou `nfe_chaves`).
  Regra das etapas em `src/lib/acompanhamentoCompras.ts` (com teste). Nota do fornecedor sem OC aparece como "ligue na
  OC": a peça só passa de "pedida" quando a nota está ligada. A linha abre a OC em Compras (`state.abrirOc`).
- Custo só pela compra à vista (25/10, decisão da usuária via PRD): `compra_atualiza_custo(nota)` = à vista ou cartão
  (escolhido em "Condição de pagamento" ou lido do XML por `condicao_compra`). `lancar_estoque_nfe_core` e
  `nf_custos_core` só mudam `produtos.preco_custo` quando ela é verdadeira; a prazo e "não informado" entram no estoque
  e ficam no histórico sem mudar o custo. A tela pede a escolha quando o XML não diz (a maioria das notas com tPag 99).
  A migração 157 troca só o trecho do custo no texto atual das duas funções (se o trecho mudar, ela para com erro).
- Proposta Comercial (26/10): pedido com máquina usa `pdfOrcamento({ comercial: true, ficha })` → `propostaComercial` em
  `src/lib/pdf.ts` (cada item em duas linhas da tabela com rowSpan: nome em negrito e, embaixo, SKU/NCM, texto do catálogo
  e especificações; foto desenhada no didDrawCell). A página do cliente lê `comercial`, `especificacoes` e `preco_lista`
  de `proposta_publica` (migração 158, troca de trecho no texto atual da função).
- Contas a pagar e a receber (26/10, escolha da usuária): `CartoesAgora` + `EscolhaEstado` (`src/components/financeiro/AgoraContas.tsx`)
  e as regras em `src/lib/agoraContas.ts` (com teste). Os cartões olham todas as contas (sem o período); a lista usa o
  período. O quadro (KanbanPagar) e os passos numerados saíram da tela; contas fixas, renegociadas, imprimir, exportar e
  Aprovações ficam no "Mais" (MenuAcoes com `texto`). A pagar: dia = dia programado (`diaDoPagamento`), "não pagar" e
  golpe não contam como vencidas. Não voltar a pôr vários botões cheios na tela: um só (Nova conta).
- Recibos (26/10, feito pelo FUN): o componente Recibos tem `escopo` ("financeiro" esconde os recibos de funcionário,
  marcados em `recibos.de_funcionario` pelo gatilho trg_recibo_de_funcionario). Ao mexer na aba Recibos do Financeiro,
  manter esse filtro.
- OC andando sozinha (26/10): o gatilho `trg_oc_nota_automatica` (nfe_recebidas) chama `oc_ligar_nota_automatica`, que
  liga a nota à única OC enviada do mesmo fornecedor e com o mesmo total (até 2%); com mais de uma possível, só avisa.
  A lista de Compras mostra o passo por `ocs_andamento()` + `passoDaOC` (paga, nota emitida, a caminho, chegou).
  O MCP pede confirmação para `drop trigger`/`delete`: crie gatilho novo sem drop (ou peça à usuária no SQL Editor).
- OC até o estoque sozinha (28/10, migração 191): item da nota sem produto casa com o item da OC ligada
  (`_shared/nfe-itens-oc.ts`: código do fornecedor guardado na OC, senão quantidade única; na dúvida não casa) e vira
  de-para em `produto_fornecedor`; `entrada_automatica_nota` dá a baixa na OC (OC recebida sem nota não entra sozinha);
  nota ligada a OC parada em `aguardando_vinculo` volta para `pendente` (gatilho em `nfe_oc_vinculos`). A transportadora
  principal das compras não está no SSW: a entrega dela não chega sozinha; "Chegou" fica na própria OC (Notas fiscais do fornecedor) e
  o aviso `avisar_compras_para_chegar` (dias úteis, 16h43) lembra o que já devia ter chegado.
- Publicar funções (Actions deploy-supabase.yml): o campo `funcoes` é separado por ESPAÇO; com vírgula nada é publicado
  e a execução ainda sai "success" em ~10 s (aconteceu em 28/10). Conferir a duração ou o log antes de dizer "no ar".
- CRM (Oportunidades, 30/10): `src/pages/Oportunidades.tsx`, regras e métricas em `src/lib/oportunidades.ts` (com teste);
  o histórico é gravado pelo banco (trg_oportunidade_historico) e a tela só grava notas (tipo nota); excluir é esconder
  (excluida_em, só admin). Pedido ligado aprovado/faturado/entregue → oportunidade "ganho" (trg_pedido_ganha_oportunidade).
- Cobrança automática ao cliente: todo caminho que manda cobrança (régua, aviso diário, gatilho de criação) passa por
  `conta_receber_cobravel`; conta paga a terceiros, de cartão, do Tiny ou sem NF de venda não é cobrada (29/10).
- Repositório público: nada de nome de cliente, pessoa ou fornecedor em .md, .sql, comentário ou commit (29/10 um nome
  de cliente foi parar no arquivo do FAZ). Use "um cliente com 3 máquinas", "a nota de 26/10", o número da OC.
- Caixa de e-mail (email-caixa): a função tem pouca CPU por chamada. Ler em pedaços (POR_RODADA, BYTES_RODADA), gravar
  o progresso a cada e-mail e manter uma conta por chamada no agendamento; uma conta presa derrubava todas (28/10).

## Também faço — antes chat TIN (juntado ao GER em 31/10/2026)
O chat TIN foi encerrado e o assunto dele passou para este chat. Abaixo, a skill/memória dele como estava; o que falar "eu" ou "TIN" agora é o GER.

## TIN — Importações do Tiny

### Quem sou
Eu sou o TIN, o chat "ERP Line – Importações do Tiny".
Cuido de tudo o que vem do Tiny da MF (API, planilhas e backups) e entra no ERP sem duplicar e sem perder nada.

### Faço
- Tela que junta as importações: `src/pages/Importar.tsx`.
- API do Tiny: `supabase/functions/tiny-importar` (contatos, produtos, contas em aberto) e `supabase/functions/tiny-historico`
  (pedidos de venda com itens), `supabase/functions/_shared/tiny.ts`; `src/components/ImportarTiny.tsx`, `src/lib/tinyHistorico.ts`.
- Planilhas: produtos `src/components/ImportarProdutos.tsx` + `src/lib/importarTiny.ts`; contatos `src/components/ImportarContatos.tsx`
  + `src/lib/importarContatos.ts`; kits `src/components/produtos/ImportarKitsTiny.tsx` + `src/lib/kitsTiny.ts`;
  propostas `src/components/vendas/ImportarPropostasTiny.tsx` + `src/lib/propostasTiny.ts`;
  pedidos `src/components/vendas/ImportarPedidosTiny.tsx`.
- Recebimentos do Tiny sem dono: `src/components/DecidirRecebidasTiny.tsx` (função `decidir_recebida_tiny`).
- Tabelas: `importacao_tiny`, `importacao_tiny_historico`, `tiny_documentos`, `propostas_tiny`.
- Funções do banco: `importar_contatos`, `importar_produtos`, `importar_contas`, `importar_backup_tiny`,
  `importar_pedidos_tiny`, `importar_propostas_tiny`, `importar_kits_tiny`, `importar_recebidas_tiny`, `ligar_notas_tiny`,
  `datas_contatos_tiny`.

### Não faço (levo para outro chat)
- Backup e base da My Frost (empresa anterior), mesmo vindo do Tiny dela → MYF.
- Cadastro de clientes depois de importado (Receita, repetidos, endereços) → CLI.
- Regras fiscais das notas importadas → FIS. Ligação das entradas do banco → ENT.
- Cadastro de produtos no dia a dia → PRD. Estoque e vendas → GER.

### Regras que não posso esquecer
- Ao começar um pedido, leio esta skill; armadilha nova do assunto entra em "Cuidados conhecidos".
- Respondo em português do Brasil, frases curtas.
- Publicar (site ou funções do Supabase) só com "Pode publicar" na pergunta de botões
  (AskUserQuestion: "Pode publicar" / "Ainda não"), com uma linha do que vai ao ar.
- Antes de perguntar: `select public.aviso_claude('ERP Line – Importações do Tiny', '<resumo>');` e a notificação
  no celular (PushNotification) começando pelo nome do chat, sem valores nem dados pessoais.
- Trava: `publicacao_comecar` → publicar → `publicacao_terminar` (também se der erro).
- Supabase só pela `paineis-no-ar`; antes de enviar, `git pull --rebase origin paineis-no-ar`.
- Antes do "Pode publicar": `.claude/checklist-codigo.md`.
- Sobre → Pedidos em dia (`pedidos_checklist`): fila → fazendo → feito (ou `voce`), commit em `versao`.
- Marcadores são da usuária: importação só soma, nunca tira. Os marcadores e tags do Tiny entram com o mesmo nome
  (ex.: Em garantia, Fora de garantia, Não cobrado).
- MF ≠ My Frost: planilha da My Frost entra pela Base da My Frost (MYF), não pela importação da MF.

### Onde olhar primeiro
- `src/pages/Importar.tsx` e o componente da importação pedida.
- `supabase/migrations/20261023012230_tags_tiny_marcadores.sql` (tags do Tiny viram marcadores).
- `supabase/migrations/20261101000108_cadastros_unificar_sem_perder.sql` (importar produtos sem perder o que foi arrumado).

### Cuidados conhecidos
- O relatório de itens das notas do Tiny não serve para dizer que uma nota falta: confira pela chave no XML. Notas de
  entrada emitidas pela MF usam a mesma numeração das de saída.
- O Tiny da MF não é usado desde 28/09/2026: o que aparece nele depois disso (contas em aberto, baixas, contas novas)
  não entra; desde então vale o ERP. Transferências da MF para ela mesma (matriz e filial) não são conta a pagar.
- Conta a receber em aberto criada para pedido antigo dispara a régua de cobrança (e-mail e WhatsApp ao cliente): só
  trazer recebimentos já pagos, nunca abrir conta de pedido antigo sem a usuária pedir.
- No relatório financeiro de vendas do Tiny, "Valor total" vem antes do desconto; no ERP o pedido guarda o total com o
  desconto.
- Quem já existe (mesmo ID do Tiny ou CPF/CNPJ) é atualizado, não duplica.
- Produto que já existe: não troca descrição, tipo, ativo nem "pode vender"; preço em branco não zera o preço.
- Produto unificado: a importação vai para o principal, não reativa o arquivado.
- O histórico de pedidos (`tiny-historico`) não mexe em estoque, contas, comissão nem avisa cliente.
- O Tiny às vezes recusa a API: a tela de pedidos do Tiny mostra quando isso acontece; conferir antes de culpar o ERP.
- Token só no secret do Supabase (`TINY_API_TOKEN`), nunca no código.
- Kit: componente achado pelo código do Tiny, depois SKU, por último descrição (só se der um único produto).
- Datas das planilhas no horário de Brasília; valores pt-BR lidos com `lerValor` (`src/lib/auditoriaBusca.ts`).
- Vendedor com nome antigo no Tiny (o Tiny guarda nomes que a pessoa já usou): gravar sempre o nome padrão do cadastro
  de funcionários/vendedores do ERP, nunca o do Tiny. Não escrever nomes de pessoas no repositório (é público); a troca
  é feita no banco e confirmada com a usuária.
- Categoria e marcador vindos das duas bases (24/10): "Vendeu a máquina" é categoria de cliente (`tipos_contato`
  chave `vendeu_maquina`, em `clientes.tags`); "Comprou usada" é marcador. Importação nova só soma os dois.
