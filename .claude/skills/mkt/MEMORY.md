# MEMORY — MKT (ERP Line – Marketplaces)
Atualizado em 02/12/2026.

## Estado agora
Mercado Livre ligado ao ERP: vendas entram sozinhas, estoque e preço vão para os anúncios, e os produtos da loja
viram anúncios novos por proposta (o ERP prepara, ela aprova). 59 anúncios ligados a produtos; nenhum com a marca
My Frost. Os outros canais (Google Shopping, WhatsApp, Shopee etc.) aparecem só como "conectar depois".

## No ar
- Mercado Livre → Painel: pedidos, tempos e histórico de tudo o que já foi vendido (migração 110).
- Mercado Livre → Produtos: os mesmos produtos da /loja, com e sem anúncio (112) e Outros marketplaces.
- Anúncios novos: preparar (categoria, atributos, preço) e publicar só os escolhidos (114, ml-novos.ts, novos.ts).
  Atributos obrigatórios com lista (tipo de alimentação, tipo de relé, voltagem) escolhidos pelo nome do produto.
- Atualizar e republicar anúncios (foto, descrição, título sem a marca My Frost) e copiar fotos de link (atualizar.ts).
- Mercado Envios como transportadora das vendas do Mercado Livre (124).
- Mínimo no anúncio (161): produto ativo sem estoque mostra o mínimo e não pausa.
- Várias fotos (176, fotos.ts, GaleriaLoja.tsx): a principal + a galeria do cadastro (produtos_midia) vão para a loja
  (miniaturas, zoom, tela cheia) e para os anúncios (até o máximo da categoria); botão "Mandar fotos para os anúncios".
- Anúncios novos (29/10): pendências em português, categoria de veículo evitada no preparo; compressor 1/5 e condensadora
  publicados (MLB7908935582, MLB7908960276): os 57 produtos da loja têm anúncio.
- Dados fiscais dos 47 anúncios completos no Mercado Livre (29/10), todos nacionais.
- Simulador de canais (aba Simulador, simuladorCanais.ts, simular.ts, ação simular_canais): lucro por produto na loja
  (Pix, cartão, link) e no Mercado Livre (Clássico, Premium), preço mínimo, preço para o lucro desejado, verba de anúncio
  (ACoS/ROAS) e "como foi calculado"; imposto efetivo do FIS (25% loja, 27% ML) e crédito das compras (21,25%). No ar em 28/10.
- Revisão de 01/12: estoque reenviado quando o anúncio ficou 0 depois de venda; situação e motivo da pausa (status_motivo)
  lidos 1 vez por dia; envio buscado pela própria venda (/orders/{id}/shipments), mas 3 vendas continuam sem envio.
- Auditoria de 01-02/12 (migração 20261202045046): ml_nota_pelo_ml(pedido); venda do ML entra na Expedição (Separar),
  despacha sem NF-e do ERP e vira "entregue" quando o ML entrega (testado com #638 e #643); o ERP recusa emitir NF-e
  para ela (nfe-emissao.ts, também a automática); "confirmed" não conta como paga; aviso no sino quando a conta cai.

## Em andamento
- Auditoria de 01/12 (página https://claude.ai/artifact/QF23TK5Vvnh6wEbFbB7Und): falta pôr #651, #656 e #660 na Expedição
  depois da resposta dela (o ML não mandou o envio delas; descobrir o endpoint certo do envio).
- FIS avisado em 02/12: as NF 402 (#613) e 403 (#637) do ERP ficam valendo; a usuária conferiu e o ML não emitiu nota
  nelas (sem nota em dobro). Daqui em diante ela importa todo mês os XML das notas do ML. XML das notas do ML: por enquanto ela
  baixa o .zip no ML e importa em Notas fiscais → Emitidas → Importar. Buscar o XML pela API do ML (por pedido) e mandar
  para importarXmlEmitida é ideia do MKT (só se ela pedir; avisar o FIS se fizer).

## Esperando a usuária
- Dizer se as vendas #651, #656 e #660 já foram enviadas.
- Venda #654: cancelada no ML, mas a parcela está baixada no ERP; conferir e estornar (Contas a receber) para o ERP cancelar.
- Contar as 4 peças que vendem no ML (todas as vendas deixaram o estoque negativo).
- Foto nova do CLP: a logo My Frost está impressa no aparelho (as fotos do Canva têm a logo).
- Prints de outras fotos com a logo, se ela achar (o Cachorrinho já foi trocado em 25/10).
- Pôr 3 ou 4 fotos na galeria de uma peça para o teste real das várias fotos (loja e "Mandar fotos para os anúncios").
- Abrir a aba Simulador com um produto (teste real que falta para marcar feito).
- Kit Pá Agitadora Inox + Sanfona (PC-KIT-018): foto, catálogo e preço confirmado antes do anúncio.
- Imposto sobre a venda está 0% nas Configurações (perguntado ao FIS em 27/10).
- Contar os anéis do pistão dos kits de vedação (kits 7, 11 e 15).
- Notas fiscais das vendas antigas do Mercado Livre sem NF (ela importa os XML).

## Decisões da usuária
- Estoque dos anúncios sai da Matriz SC; segurança de 1 unidade; mínimo de 1 no anúncio (estoque zerado na contagem
  de 24/10, sem lançar estoque falso).
- Sem marca no cadastro, a marca do anúncio é "MF Máquinas". Nenhum anúncio, título, foto ou descrição com "My Frost".
- Fiscal dos anúncios (29/10): nada é importado, tudo vai como nacional (origem 0, regra "Produtos nacionais").
- Preço do anúncio: o que deixa o valor da loja depois da tarifa e do frete grátis, terminado em ,90.
- Nada publica, pausa ou muda preço e estoque em lote sem o ok dela (mostrar a lista antes).
- NF das vendas do Mercado Livre (01/12): o próprio Mercado Livre emite (emissor dele); o ERP não emite (emitir_nfe=false).

## Onde está
- Telas: src/pages/MercadoLivre.tsx, src/components/mercadolivre/ (Painel, ProdutosLojaML, AnunciosNovosML,
  EnvioEstoquePreco, OutrosMarketplaces)
- Banco: ml_contas, ml_anuncios, ml_anuncios_envio, ml_sync_fila, ml_propostas, ml_pedidos; ml_configurar_envio
- Funções do Supabase: mercadolivre (ações anuncios, preparar_anuncios, publicar_anuncios, atualizar_anuncios,
  republicar_anuncios, copiar_fotos, historico); partes puras em _shared/ml-anuncios.ts e _shared/ml-novos.ts

## Próximos passos
0. Ideias de 27/10 (depois do simulador): lucro real das vendas por canal e mês; projeção do período (com GER/ENT).
0. Kits O-Rings com variações (PRD fez o pai e as variações): anúncio único com escolha só com o ok dela.
1. Listar para ela os motivos dos anúncios pausados (status_motivo já é lido).
2. Ideias da auditoria (só se ela pedir): devolução parcial, venda com erro de leitura virar aviso, botão "Reprocessar
   vendas paradas", frete rateado em pacote, trava de preço pelo líquido.
3. Google Shopping: conferir se o feed está em dia; perguntas e pós-venda do Mercado Livre.
