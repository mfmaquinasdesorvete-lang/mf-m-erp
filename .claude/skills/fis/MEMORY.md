# MEMORY — FIS (ERP Line – Fiscal e contábil)
Atualizado em 02/12/2026 (nota direta editável).

## Estado agora
A emissão da NF-e, o DIFAL, as certidões e a previsão de imposto por máquina estão no ar. O que falta depende
quase todo da usuária ou do contador: confirmar regras, tirar certidões, decidir as notas de valor menor e trazer as
guias e os parcelamentos que chegam na caixa do contador.

## No ar
- Analista fiscal → DIFAL por estado (30d1de1; migração difal_por_estado).
- Ciclo do conserto na OS: nota de entrada e nota de volta pela aba Notas da OS (69f3522).
- Regras de tributação do retorno de conserto 5916/6916 (iguais a uma nota de retorno já autorizada).
- Painel do contador → Certidões, com validade e aviso antes de vencer (6000486; migração certidoes_mf).
- Impostos na venda de cada máquina: quadro no cadastro e Máquinas → Impostos (d9913d8).
- Cartão "Vendas" nas Notas emitidas: soma só a venda e mostra à parte as transferências SC↔SP e as remessas e
  devoluções a fornecedor (as devoluções emitidas são de compra, não abatem venda). Documentos → impostos.
- Marcador "Rever com o contador" nas notas de conserto antigas (5915/6915 para cliente), na nota de conserto
  emitida como venda e nas notas de pedidos do Tiny com valor menor que a venda.

## Em andamento
- Transferência SC ↔ SP (09/12): estoque por empresa zerado travava o Enviar; agora enviar_transferencia(p_transf,
  p_sem_estoque) com aviso; tela /transferencias pela tela "notas" (financeiro); nota direta tem "Transferência entre
  filiais" que leva à tela (?nova=1); ClienteBusca avisa CNPJ da MF. Peso e volumes (CamposVolumes) na nota direta e
  na transferência. No ar em 09/12 (c88a615, 7a6e94a); falta a funcionária fazer uma de verdade.
  A transferência não emite direto (pedido de 09/12): Ver prévia (previa_danfe no emitirTransferencia), confirmação
  antes da SEFAZ e "Alterar itens" (reabrir_transferencia volta o estoque e o rascunho). No ar (2d8e88c).
- Regras 5949/6949 (garantia e outras saídas) criadas em 09/12 por decisão dela, igual ao Tiny: ICMS 00 destacado,
  IPI 99 sem destaque, PIS/COFINS 49. Pergunta ao contador: a garantia no Tiny saiu a 12% e a do ERP (09/12) a 17%
  para o mesmo NCM de compressor; qual é a alíquota interna certa.
- Prévia do DANFE antes de autorizar (09/12): botão "Ver prévia" na nota direta, Conferir a NF-e e Devolução/conserto;
  previa_danfe → previaDanfe (_shared/nfe-emissao.ts, Focus /v2/nfe/danfe, sem SEFAZ nem número) e verPreviaDanfe
  (src/lib/xmlNotas.ts). No ar em 09/12 (bf2bdf2); falta a usuária testar.
  Também nas notas já feitas e não autorizadas (nfe-consultar acao "previa", com alteracoes no Corrigir e reenviar;
  NotaDetalhe temPrevia, escondido para leitura). No ar em 09/12 (e07dab2).
- NF no tablet (02/12): salvarArquivo (src/lib/xmlNotas.ts) usa o compartilhar do aparelho no tablet/celular/app instalado
  (iPad ignora <a download> com blob). No ar em 02/12; falta a funcionária testar no tablet.
- Nota direta editável como no Tiny (pedido de 02/12): editar cada item (_shared/nfe-ajustes-item.ts: aplicarAjuste e
  problemaAjuste, usados na prévia da tela e no nfe-avulsa), item sem cadastro (produto_id vazio, código/NCM no ajuste) e
  modelo do fornecedor (lerModeloNota em src/lib/modeloDevolucao.ts). No ar em 02/12; falta ela emitir a NF de garantia
  da Frigelar (página "Nota de garantia Frigelar").
- Devolução ou conserto a partir da nota (pedido de 01/12): DevolucaoModal com devolução total/parcial, remessa para
  conserto (5915/6915) e retorno (5916/6916); CFOP editável conferido por problemaCfop (_shared/nfe-devolucao-operacoes.ts:
  saída/entrada, estado, operação, e na devolução de venda o 1º dígito da venda original); saldo único (devolução +
  retorno); remessa grava itens e baixa o estoque como a nota direta; modelo do fornecedor em planilha
  (src/lib/modeloDevolucao.ts). No ar em 01/12; falta o teste dela com uma nota real.
- Baixar o XML das notas (pedido de 04/11): botão XML salva o arquivo (emitida via nfe-consultar ação xml;
  recebida via nfe-recebidas-sync ação xml, que guarda o XML na nota; carregarItens também guarda); "Baixar XML" das
  marcadas num .zip (src/lib/xmlNotas.ts; as sem XML e as de teste fora da aba Teste vão para NOTAS-SEM-XML.txt).
  No ar em 05/11 (função e site afcba2f). Falta o teste dela (XML de uma emitida, de uma recebida e o .zip).
- Transportadora e etiquetas pela NF (pedido de 29/10): no ar (site 8297f12, funções nfe-emitir e nfe-consultar).
  Nota direta com transportadora; Carta de correção → "Trocar a transportadora" (texto em src/lib/cartaCorrecao.ts; a
  última carta substitui as anteriores, por isso a nova começa com o texto dela; o servidor troca no pedido e na
  expedição não despachada); botão Etiquetas na nota do pedido. Falta o teste dela.
- Corrigir e reenviar pela NF (pedido de 29/10): no ar em 31/10 (site 82ff394, funções nfe-emitir e nfe-consultar).
  Buscar pela Receita e Buscar IE dentro da correção; opção de salvar no cadastro do cliente (só depois de autorizada);
  troca de contribuinte tira o DIFAL e recalcula a base do IBS/CBS (_shared/nfe-contribuinte.ts); contribuinte sem IE
  não envia. Falta o teste dela (nota recusada por IE: Corrigir e reenviar → Buscar IE → Salvar e reenviar).
- Teste dos itens fiscais (29/10, rodada de fechamento): 6 testados no ar, 5 esperando o teste dela (obrigações,
  Analista em fichas, Validador, abas das notas, certidões) e 9 com defeito consertados (dossiê com XML da Focus,
  DIFAL só com a base do ICMS e com as notas do ERP pelo payload, máquinas da nota com todos os itens, sem transferência
  e com a unidade, cartão Vendas só autorizadas, Retrabalho sem as cartas do Tiny, guia das rejeições, IPI 53 nas
  regras 5916/6916). O DAS do MEI foi para o CAR.
- Conferir a NF-e (28/10, pedido vindo do GER): volumes e peso, natureza, CFOP por item, outro cliente como
  destinatário e entrega diferente (nas informações complementares; os campos de local de entrega da Focus não foram
  conferidos na documentação, por isso foi para o texto). No ar (cf791eb); falta o teste com uma nota real.
- NF-e do restante do pedido (entrega parcial) e cartão de vendas sem as transferências: no ar (e529b35, c289b2c).
  Falta o teste real: emitir a NF do restante de um pedido com entrega parcial; só então "feito" no checklist.

- Dossiê da empresa (pedido de 28/10 pelo ELO, histórico da MF SC desde a abertura): tela no Painel do contador
  (aba Dossiê; lib/dossie.ts; função dossie_empresa; unidades.aberta_em) e o pacote do contador agora pega a NF-e
  pelo mês de emissão do XML (notas_emitidas_no_mes). Montado, falta publicar e testar no ar. Depois: lista do que
  falta com o FAZ, importar o que chegar (GER, ENT; o TIN foi juntado ao GER em 31/10, o que for do Tiny vai ao GER).
- Onde o cliente pagou (pedido de 28/10): no pedido aprovado, só o financeiro registra quanto o cliente pagou e onde
  (conta da MF, direto a fornecedor da MF numa NF de compra, conta da sócia, outro). Baixa as parcelas sem e-mail
  nem cobrança, lança a comissão e dá a baixa na conta a pagar da NF do fornecedor (o resto da NF vira conta aberta).
  Desfazer só o mais novo. Banco: pedido_pagamentos, registrar_pagamento_cliente e desfazer_pagamento_cliente
  (migrações 185 a 188, aplicadas). Tela: src/components/pedidos/OndeClientePagou.tsx; regras em
  src/lib/pagamentosCliente.ts. No ar em 29/10; falta o teste real na tela do pedido #628.
  Orientação dada: a venda com NF menor que o pedido é subfaturamento; o ERP mostra o aviso e não ajuda a esconder.
- Validador de NF-e na nota emitida dava "Failed to fetch" (o navegador não baixa o XML direto da Focus). Agora vem
  pelo servidor: nfe-consultar, ação "xml" (vendas, financeiro e contador; só manda o token para a própria Focus).
  No ar em 29/10 (site e função); falta o teste: Validar uma nota emitida no ar.

## Esperando a usuária
- Mercado Livre (decisão de 01/12): o ML emite a NF-e das vendas dele. NF 402 (#613) e 403 (#637) do ERP: ela conferiu
  em 02/12 que o ML não emitiu outra (sem nota em dobro). Todo mês ela importa o .zip dos XML do ML em Emitidas → Importar.
- Regras do conserto (01/12, decisão dela): 5915 e 6915 com ICMS destacado (CST 00, sem cBenef), igual às notas de
  conserto autorizadas até 08/2026. O SC820028 que estava na regra é o da redução das máquinas (não serve no CST 50).
  Suspensão (CST 50) só quando o contador passar o cBenef certo. Falta a funcionária emitir e ver sair autorizada.
- Recusa 781 da Matriz SC (09/11): resolvida. Ela falou com o contador e em 23/11 a SC voltou a autorizar NF-e.
- NF 438 (pedido #619, autorizada em 27/10): o pedido foi refeito como #630 com outro redutor, então a nota não
  serve ao #630 e passou o prazo de 24 h. Ela vai ver se as peças saíram. Se não saíram: o contador escolhe entre
  cancelar fora do prazo na SEF/SC ou fazer uma NF de entrada para anular, e depois sai uma NF nova pelo #630.
  Auditoria do ENT de 31/10: #3 sem nota válida (4 canceladas), #610 e #625 rejeitadas por IE, 9 pedidos de outubro
  sem nota (ela emite pelo pedido quando despachar).
- 19 máquinas da nota da MF ao lado de uma do mesmo modelo vinda da My Frost (proposta ou lista), no mesmo cliente:
  ela diz se são a mesma máquina (o GER unifica). A máquina da NF 27 (transferência SC→SP) está no cadastro da própria MF.
- Pedido #628: link antigo descartado e registrados a NF do fornecedor paga pelo cliente e as entradas na conta da
  sócia (28/10). Falta ela dizer onde foi pago o restante.
- NF de compra paga por uma loja Yozzy (material da montagem da loja toda, não de máquina): observação interna na NF,
  custo da loja passado ao SOR. Contador: compra em nome da MF paga por terceiro (venda ou remessa do material à loja).
- Filial SP, série 1: os números 2 e 3 (05/2026) foram usados fora do ERP (contabilidade); a contabilidade pôs o
  próximo número na Focus em 399 (a NF 399 saiu em 28/10). Inutilizar 4 a 398 (e o 1, se não foi usado) pelo ERP
  (Notas fiscais → Inutilizar numeração) até 10/11/2026, e pedir os XML das notas 1 a 3 para o ERP.
- Guias de 09/2026 do contador novo vieram com códigos do LUCRO PRESUMIDO (IRPJ 2089, CSLL 2372, PIS 8109,
  COFINS 2172). A MF é do LUCRO REAL (decisão da usuária): o contador precisa refazer as guias federais de 09/2026 com os
  códigos do Real (IRPJ e CSLL por estimativa mensal ou trimestral, PIS 6912 e COFINS 5856 não cumulativos).
Lista em ordem de risco entregue em 27/10 (planilha "fiscal pendente em ordem de risco"):
1. Pedidos entregues sem nota: 9 de outubro (WhatsApp) e 5 do Tiny. Ela emite a NF-e pelo pedido.
2. Notas com valor menor que a venda: 5 conferidas e 6 do Tiny a conferir item a item (eu). Contador decide a
   NF complementar.
3. Parcelamento do Simples antigo: sem pagamento nos extratos depois de 10/2025. Ela confere no e-CAC.
4. Certidões: federal e estadual vencidas; municipal, FGTS e trabalhista a tirar e cadastrar.
5. Pedidos aprovados que vão sair: emitir a NF antes de despachar.
6. Contador: regras 5916/6916, cBenef 1915/2915, nota de conserto emitida como venda, notas antigas de conserto.
7. Parcelamentos da prefeitura: confirmar quitação com a certidão municipal.
8. XML do diesel em NF-e recebidas.
- Dossiê da MF SC (para o FAZ cobrar; o que só ela busca):
  1. SEFAZ SC (com o certificado): XML das NF-e emitidas e das recebidas (destinadas) de 06/2022 a 07/2024.
  2. e-CAC: comprovantes de arrecadação (DARF/DAS) desde 06/2022; SEFAZ SC: DAE pagos desde 06/2022.
  3. Contador (atual e o antigo): recibos do SPED Fiscal, EFD-Contribuições, DCTF/DCTFWeb, ECD e ECF desde 2022,
     balanços e a folha de 06/2022 a 07/2024.
  4. Bancos: extratos OFX da Unicred depois de 04/2025 e antes de 01/2025, InfinitePay antes de 08/2024, OLIST antes
     de 04/2025, Sicoob (conta encerrada) do período em que existiu.
- Números da série 1 da SC sem nota no ERP (levantado pelo TIN em 28/10): 16 sem rastro e 10 só no Tiny sem XML
  (provável rejeição). Nenhuma inutilização registrada no ERP. Ela confere na SEFAZ SC (consulta de inutilizações)
  e no Tiny; o que não estiver inutilizado, inutilizar pelo ERP (Notas → Conformidade) com o ok dela e do contador.
  Ela acha que nenhum foi inutilizado. Sobram 16 sem rastro e as 10 do Tiny.
- Pedido 415 (máquina, marcado uso interno / My Frost, entregue, sem NF): ela diz para onde foi; ver se precisa de nota.
- NF 14 (venda) foi anulada pela NF 15 (entrada de ajuste, estorno): o cartão Vendas agora tira a saída estornada
  (montado, falta publicar).
- Guia do parcelamento do Simples (vence 30/10) chegou na caixa do contador: ela confere de qual empresa é e paga.

- Fim de ano do contador (calendário recebido pelo FUN em 28/10): o escritório para de 18/12 a 04/01. Datas que ele
  pede em dezembro: 10/12 ISS de novembro; 18/12 DARF INSS/IRRF (e do 13º), FGTS e ICMS; 23/12 PIS/COFINS/IPI
  (o DAS de 22/12 é das empresas do Simples, não da MF). Em dezembro, cobrar as guias da MF até 18/12.

## Decisões da usuária
- Origem das mercadorias (29/10): tudo vai como nacional (origem 0), também o que o fornecedor fatura como importado
  (1, 2 ou 6). O PRD passou os produtos ativos para 0 e o Mercado Livre usa só a regra "Produtos nacionais". Ela foi
  avisada do risco (venda interestadual de importado é 4% de ICMS); não reabrir sem ela pedir.
- REGIME: a MF é do LUCRO REAL (dito pela usuária desde o começo e reafirmado em 28/10). Toda conta de imposto,
  previsão, simulador e orientação parte do Lucro Real. Guia com código do Presumido é erro do contador.
- As listas de notas (emitidas e recebidas) abrem na semana atual.
- Tudo que não é da MF vai para o painel pessoal (CAR). A Soft Premium não é deste ERP: não buscar nada dela.
- Marcadores só se somam; avisos nas notas usam o marcador "Rever com o contador" e a observação interna.
- Imposto efetivo das peças para o simulador do MKT: 25% na loja e 27% no Mercado Livre (bruto, sem crédito);
  gravar nas Configurações → Formação de preço só com o ok dela.
- Contador novo desde 10/2026; o e-mail que ele usa é só para guias e impostos de todas as empresas e está ligado
  no ERP (Configurações → Caixa de e-mail → "Contador", só a Caixa de entrada). Não tem histórico antigo.
- Funcionários (RH) é o chat FUN; a folha fiscal (eSocial, INSS, FGTS, DCTFWeb) fica no FIS.

## Onde está
- Telas: src/components/contador/Certidoes.tsx, src/components/contador/Dossie.tsx, src/components/produtos/ImpostosVenda.tsx,
  src/components/fiscal/DifalPorEstado.tsx, src/components/nfe/NotasConsertoOS.tsx, src/pages/AnalistaFiscal.tsx.
- Regras: src/lib/certidoes.ts, src/lib/impostoMaquina.ts, src/lib/difal.ts, src/lib/consertoOS.ts.
- Cálculo da nota: supabase/functions/_shared/nfe-impostos.ts (itensVenda, regraAplicavel).
- Banco: certidoes, parcelamentos, regras_tributacao, notas_fiscais (marcadores, observacao_interna),
  difal_vendas_interestaduais().

## Próximos passos
1. Teste real da NF-e do restante (checklist) quando a usuária emitir.
2. Ler a caixa "Contador" do ERP (tabela emails) a cada pedido: guias da MF vão ao Painel do contador; das outras
   empresas, ao CAR (MYF para a My Frost antiga, SOR para as lojas; Soft Premium não se mexe).
3. Regra da entrada para conserto 1915/2915 quando o contador passar o cBenef.
4. Ajudar o MYF na parte técnica da auditoria da My Frost (anexos do Simples, ST, DIFAL).
