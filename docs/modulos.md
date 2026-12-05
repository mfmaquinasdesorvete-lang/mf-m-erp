# Módulos do ERP Line

> Documento gerado a partir do código do ERP com o comando `npx tsx scripts/gerar-docs.mjs`. Não edite à mão: mude o texto
> na fonte (src/lib/modulos.ts, src/lib/modulosDetalhe.ts e src/lib/esquemas.ts) e gere de novo.

**Atualizado em:** 01/12/2026 · **11 áreas**, **70 telas** e **32 processos**.

Este documento explica, em português simples, o que cada tela do ERP Line faz, na mesma ordem do menu, e quem pode abrir cada uma. No fim estão os principais processos da empresa, passo a passo, com quem faz cada passo e em qual tela.

## Índice

- [Perfis de acesso](#perfis-de-acesso)
- Áreas e telas
  - [Início](#início) (2 telas)
  - [Vendas](#vendas) (7 telas)
  - [Cadastros](#cadastros) (7 telas)
  - [Logística](#logística) (6 telas)
  - [Assistência](#assistência) (4 telas)
  - [Fábrica e estoque](#fábrica-e-estoque) (11 telas)
  - [Financeiro](#financeiro) (8 telas)
  - [Fiscal](#fiscal) (8 telas)
  - [Gestão](#gestão) (3 telas)
  - [Funcionários](#funcionários) (6 telas)
  - [Configurações](#configurações) (8 telas)
- [Páginas abertas por link](#páginas-abertas-por-link)
- [Processos passo a passo](#processos-passo-a-passo)
  - [Vendas](#vendas-processos)
  - [Financeiro](#financeiro-processos)
  - [Fiscal](#fiscal-processos)
  - [Compras e produção](#compras-e-produção-processos)
  - [Assistência](#assistência-processos)
  - [O ERP e a equipe](#o-erp-e-a-equipe-processos)

## Perfis de acesso

Cada pessoa entra no ERP com um perfil principal e pode somar perfis adicionais. Ela vê só as telas dos seus perfis. O administrador vê tudo e pode esconder telas de um perfil em Usuários → Perfis.

- **Administrador:** Acesso total, usuários e configurações.
- **Vendas:** Pedidos, PDV, clientes, cobranças e NF-e das vendas.
- **Financeiro:** Contas a pagar/receber, bancos, notas fiscais, fornecedores, relatórios e salários.
- **Técnico:** Técnico da equipe: só as OS dele e o próprio cadastro.
- **Contador:** Só consulta: notas fiscais, financeiro e o fechamento mensal (XML e planilhas).
- **Expedição:** Separar, conferir, embalar e despachar os pedidos; etiquetas e DANFE.
- **Marketplaces:** Ajusta os cadastros dos produtos para os anúncios: título, descrição, fotos, EAN, categorias e medidas (sem preço, custo nem estoque).
- **Compras:** Ordens de compra, cotações, necessidades, notas de fornecedor (custo, preço para aprovação, vínculo com a OC), fornecedores e estoque.
- **Só o giga:** Só a tela do Teste do giga (REG-006): lança e anula os testes das máquinas, sem ver o resto do ERP.

Nas telas abaixo, **Quem pode abrir** segue esses perfis. **Só administrador** quer dizer que nenhum outro perfil abre a tela; **Só a conta master** quer dizer que, entre os administradores, só a conta principal da empresa abre.

Algumas telas pessoais da conta master (que ficam na Retaguarda) não entram neste documento.

## Início

O resumo do dia, a caixa de e-mail da empresa e os documentos (todos os anexos num lugar só).

Telas: [Início](#início-1) · [Caixa de e-mail](#caixa-de-e-mail)

### Início

**O dia da empresa num olhar, com o que pede atenção primeiro.**

Resumo do dia: vendas, contas da semana, avisos e atalhos para o que precisa de atenção.

- **Tags:** RESUMO · INDICADORES · ALERTAS
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Saudação do dia:** data de hoje e quantos assuntos pedem atenção, ou "tudo em dia" quando não há nada pendente.
- **Escolha da visão:** Painel geral, Painel financeiro ou Fluxo de pedidos; vendas começa no fluxo, o financeiro no financeiro, e o ERP lembra a escolha.
- **Ao entrar no ERP:** vendas abre no Painel de vendas, financeiro no Painel do financeiro e técnico no da assistência; depois, Início traz aqui.
- **Período:** Hoje, 7 dias, 30 dias ou Mês, sempre comparando com o período anterior do mesmo tamanho.
- **Cartões coloridos:** até 4 números da função (vendas, recebido, OS em andamento, cobranças vencidas, orçamentos, produção, garantias, preventivas).
- **Comparação:** cada cartão mostra se subiu ou caiu em % e, ao tocar, abre a tela certa.
- **Atalhos:** até 8 botões (novo orçamento, nova OS, lembrar clientes, pedir peças, contas, produção, estoque, notas), com bolinha de aviso.
- **Vendas x Recebido:** gráfico dos últimos 6 meses, contando pedidos e notas fiscais, com atalho para os Relatórios.
- **Contas a receber:** gráfico do que vence em 30 dias, do que vence depois e do que já venceu (para quem vê o financeiro).
- **Assistência técnica agora:** para quem não vê o financeiro, as OS na bancada, esperando peça ou cliente e prontas para retirar.
- **Precisa de atenção:** o que está atrasado ou parado (cobranças, contas a pagar, OS, preventivas, compras, estoque mínimo, orçamentos), com atalho.
- **Fábrica:** ordens de produção abertas, máquinas em produção, OP com peça faltando e compras em cotação ou a caminho (com as atrasadas).
- **Garantias das máquinas vendidas:** em garantia, vencendo em 30 dias, fora da garantia e preventivas atrasadas.
- **Painel financeiro:** por unidade, quanto tem nos bancos, quanto vai entrar, inadimplentes com cobrança no WhatsApp e os próximos 7 dias.
- **Fluxo de pedidos:** o quadro das vendas aprovadas até a entrega, aberto ali mesmo, sem sair do Início.
- **Cartão corporativo:** gastos do cartão da empresa usado por uma pessoa (hoje, semana, mês e por tipo) e as compras que ainda precisam de nota.
- **Notas do cartão:** botões Pedi a nota, Nota ok, Sem nota (com o motivo) e Pessoal; a NF-e que chega é ligada à compra pelo valor.
- **Unidade:** os números seguem a unidade escolhida no alto do menu (matriz SC, filial SP ou todas).
- **Quem vê:** cada pessoa vê só os cartões e avisos da sua função; o cartão corporativo, só o responsável e o administrador.
- **Outras funções:** contador, expedição, marketplaces e compras entram direto na tela de trabalho deles, sem passar pelo Início.

### Caixa de e-mail

**O e-mail da empresa dentro do ERP, já ligado a clientes e notas.**

Caixa de e-mail da empresa dentro do ERP, para ler e enviar sem sair do sistema.

- **Tags:** E-MAIL · NF-E · EXTRATO
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Caixa de entrada:** remetente, assunto, prévia e hora de cada e-mail, com bolinha nos não lidos e a etiqueta "respondido".
- **Busca automática:** o ERP traz os e-mails novos sozinho a cada 5 minutos; o botão Atualizar busca na hora.
- **Mais de uma caixa:** quando a empresa liga várias contas de e-mail, dá para escolher qual ver.
- **Filtros:** Todos, Não lidos (com a contagem), De clientes, Com NF-e e Extratos, mais a busca por assunto ou remetente.
- **Cliente e fornecedor ligados:** o e-mail é reconhecido pelo endereço de quem mandou e ganha a etiqueta com o nome do cadastro.
- **Leitura segura:** o e-mail formatado abre numa área isolada, sem acesso ao ERP; dá para trocar para "só o texto".
- **Responder e Escrever:** responde ao remetente ou manda um e-mail novo pela própria caixa da empresa.
- **Anexos:** lista com o nome e o tamanho de cada arquivo, com o botão para baixar.
- **NF-e no anexo:** o XML do fornecedor é reconhecido e "Dar entrada na NF-e" lança a nota no ERP (estoque e contas, quando tudo bate).
- **Extrato do banco no anexo:** o arquivo OFX entra sozinho quando o remetente é confiável; senão, "Importar extrato" abre para conferir.
- **Resultado do extrato:** mostra quantos lançamentos entraram, quantos já existiam e quantos foram conciliados sozinhos.
- **Novo orçamento:** no e-mail de um cliente, o botão abre um orçamento já com ele escolhido.
- **Aviso de falha:** se a última busca deu erro, a tela mostra o motivo no alto.
- **Configuração:** o administrador liga a caixa em Configurações → Caixa de e-mail; a senha fica guardada no cofre do sistema.
- **Quem vê:** vendas, financeiro e administrador; dar entrada na nota e importar o extrato, só quem cuida disso.

## Vendas

Do orçamento à venda: peças, máquinas, PDV, Mercado Livre, comissões e metas.

Telas: [Painel de vendas](#painel-de-vendas) · [Oportunidades (CRM)](#oportunidades-crm) · [Venda de Peças](#venda-de-peças) · [Venda de Máquinas](#venda-de-máquinas) · [Loja online e marketplace](#loja-online-e-marketplace) · [Gestão de preços](#gestão-de-preços) · [PDV (venda de balcão)](#pdv-venda-de-balcão)

### Painel de vendas

**Quanto vendeu, de onde veio e o que está parado no caminho.**

Indicadores de vendas por período, com comparação, funil, canal e vendedor; tocar num gráfico filtra o resto.

- **Tags:** INDICADORES · FUNIL · VENDEDORES
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Resumo do período:** frase com quanto foi vendido e em quantas vendas, comparando com o período anterior.
- **Período:** Hoje, 7 dias, 30 dias, Mês ou Ano; o ERP lembra a escolha.
- **Novo orçamento:** botão no alto para quem pode vender.
- **Cartões:** Vendido, Ticket médio, Conversão (orçamentos que viraram venda) e Em negociação, com a tendência e a variação.
- **Gráfico das vendas:** dia a dia (ou mês a mês no ano), com o período anterior em linha tracejada para comparar.
- **Do orçamento à entrega:** funil com orçamentos feitos, propostas enviadas e abertas pelo cliente, aprovados, faturados e entregues.
- **Por canal:** WhatsApp, telefone, presencial, representante, loja virtual, marketplace, balcão e Tiny; tocar num canal filtra o painel todo.
- **Por vendedor:** ranking com valor, número de vendas e ticket; tocar num vendedor filtra o painel todo.
- **Filtros ativos:** mostra o canal e o vendedor escolhidos, com o botão para limpar.
- **Precisa de atenção:** propostas que vencem em 3 dias, orçamentos há 7 dias sem o cliente abrir, vendas sem NF-e e faturados esperando entrega.
- **Perdidas e entregues:** quantas vendas se perderam no período (com o motivo mais comum) e quantas chegaram ao cliente.
- **Produtos mais vendidos:** os 6 primeiros do período, com valor e quantidade.
- **Melhores clientes:** os 5 que mais compraram; tocar abre a Ficha 360° do cliente.
- **Onde vendemos:** os estados que mais compraram, com valor e número de vendas.
- **Últimos pedidos e orçamentos:** os 6 mais novos, com canal, vendedor, valor e situação; tocar abre o pedido.
- **Ir para:** atalhos para Venda de Peças, Venda de Máquinas, PDV, Fluxo de pedidos, Fretes, Comissões e Clientes, com avisos.
- **Unidade:** os números seguem a unidade escolhida no alto (matriz SC, filial SP ou todas).
- **Quem vê:** vendas, financeiro e administrador.

### Oportunidades (CRM)

**Acompanhar cada contato até virar venda, sem esquecer ninguém.**

Oportunidades antes do orçamento num quadro por etapas (novo contato, conversa, proposta, ganho, perdido), com notas, histórico e as métricas do funil.

- **Tags:** CRM · FUNIL · KANBAN
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Quadro por etapas:** novo contato, em conversa, proposta enviada, ganho e perdido, com quantas e quanto vale cada etapa.
- **Cartão:** cliente ou contato, o que procura, valor, responsável, marcadores e há quantos dias está parada.
- **O que pede ação:** novo contato sem resposta, conversa parada e proposta sem resposta aparecem em amarelo ou vermelho.
- **Próximo passo:** o botão do cartão leva para a etapa seguinte; WhatsApp abre a conversa com o contato.
- **Oportunidade:** título, cliente ou contato que ainda não é cliente, valor, responsável, previsão e como chegou.
- **Perdido:** pede o motivo (preço, comprou de outro, sem resposta…), que entra nas métricas.
- **Orçamento:** abre um orçamento novo em Vendas para o cliente e liga o orçamento ou pedido à oportunidade.
- **Notas e histórico:** anotações da equipe e tudo o que mudou (etapa, valor, responsável), com quem e quando.
- **Métricas:** valor no funil, taxa de ganho, conversão de uma etapa para a outra, tempo em cada etapa, por responsável e motivos de perda.
- **Quem vê:** vendas mexe; financeiro só vê; excluir é do administrador.

### Venda de Peças

**Do orçamento à entrega, sem perder nenhuma venda.**

Orçamentos e pedidos de peças: se já foram pagos, forma de pagamento e de envio em ícone, rastreio, NF e foto do produto, com a situação do Tiny, período, soma no rodapé e ações em lote.

- **Tags:** ORÇAMENTO · PEDIDO · KANBAN
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Quadro Kanban:** colunas 1 Orçamentos, 2 Aprovados, 3 Faturados, 4 Entregues e Cancelados, cada uma com a contagem, o total e o que fazer.
- **Quadro ou Lista:** botão para trocar a forma de ver; a escolha fica guardada no aparelho e, no celular, as vendas viram cartões.
- **Abas por situação:** todos, orçamentos, aprovados, faturados, entregues e cancelados, cada uma com a sua cor e a contagem.
- **Pagamento:** filtro por recebidas, a receber, recebidas em parte, vencidas e sem conta a receber, pelas contas do financeiro.
- **Colunas da venda:** foto do produto, nº e data, cliente e estado, situação, forma de pagamento e de envio em ícone, NF e rastreio.
- **Sinais do que já foi feito:** estoque baixado, contas lançadas, NF-e autorizada e proposta enviada.
- **Selos:** venda da loja virtual, do portal do representante, nº e situação do pedido no Tiny e nº do pedido de compra do cliente.
- **Busca e filtros:** nº, cliente, CPF/CNPJ, NF ou rastreio; período, marcador, forma de envio e situação no Tiny.
- **Rodapé:** quantidade e soma das vendas da lista, com quanto já foi recebido e quanto falta receber.
- **Ações em lote:** marcar vendas para Conciliar, Lançar contas, pôr marcadores, Exportar ou Excluir (só orçamentos e cancelados, com motivo).
- **Conciliar:** acha no extrato do banco o Pix ou depósito de cada venda marcada e, depois de conferir, liga a venda ao recebimento.
- **Exportar:** planilha Excel com as vendas e os itens de cada uma.
- **Orçamento:** cliente, unidade, origem, tabela de preço, vendedor, itens (com kits e nº de série), pagamento, parcelas, desconto e frete.
- **Preenchimento automático:** o cliente traz o vendedor, a forma de pagamento e a tabela de preço dele; a comissão prevista aparece na hora.
- **Desconto com regra:** acima do máximo permitido, a venda só é aprovada com a senha de um administrador.
- **Proposta:** envio por WhatsApp ou e-mail com link; o ERP avisa quando o cliente abre, aprova ou recusa (com o motivo).
- **PDF e WhatsApp:** proposta ou pedido em PDF com o nome do cliente; no Pix, vão o QR Code e o copia e cola.
- **Aprovar venda:** baixa o estoque e gera as parcelas no financeiro; pode emitir a NF-e sozinha e já criar o link de pagamento.
- **Link de pagamento:** InfinitePay (Pix ou cartão) ou Mercado Pago (cartão); quando o cliente paga, a conta é baixada sozinha.
- **NF-e:** conferência do cadastro antes de mandar pela Focus NF-e; erros em vermelho travam e alertas em amarelo deixam emitir.
- **Frete:** sem frete, cobrar do cliente (com cotação nas transportadoras), frete grátis ou cliente contrata; aba Frete e envio com o envio completo.
- **Depois da venda:** etiquetas de transporte, marcar entregue, abrir OS ligada ao pedido, ocorrências com data, hora e autor, e anexos.
- **Cancelar e reabrir:** cancelar devolve o estoque e cancela as parcelas em aberto; reabrir volta a orçamento; aprovado muda vendedor só com motivo.
- **Conferências:** aba com a checagem do pedido e a linha do tempo de tudo (alterações, parcelas, estoque, notas e comissões).
- **Quem vê:** vendas, financeiro e administrador; o pagamento, só vendas e financeiro; conciliar e lançar contas, só o financeiro.

### Venda de Máquinas

**Cada máquina vendida acompanhada da proposta até a nota.**

Propostas da MF e da My Frost e vendas de máquinas, ligadas ao pedido, à ordem de produção e à NF-e.

- **Tags:** PROPOSTA · MÁQUINAS · TINY
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Separação automática:** a venda que tem máquina aparece aqui; a de peças fica em Venda de Peças.
- **Abas:** Propostas e vendas (feitas no ERP) e Propostas do Tiny da MF; as da My Frost (empresa anterior) ficam na Retaguarda.
- **Quadro Kanban:** 1 Orçamentos, 2 Aprovados, 3 Faturados, 4 Entregues e Cancelados, com a contagem, o total e o que fazer em cada passo.
- **Lista:** nº e data, cliente, situação, ordem de produção (OP) ligada e a situação dela, pagamento, total, NF e envio.
- **Licenciados My Frost:** botão que mostra só as vendas para as lojas licenciadas, com o selo ao lado do nome.
- **Filtros:** busca, período, situação da venda, pagamento, marcador, forma de envio e situação no Tiny.
- **Nova proposta:** cliente, máquina, preço, pagamento, parcelas, desconto e frete, com a garantia da máquina no PDF.
- **Proposta ao cliente:** link por WhatsApp ou e-mail; o cliente aprova ou recusa pelo link e o ERP avisa.
- **Aprovar venda:** baixa o estoque e gera as parcelas; cada máquina vendida vira um equipamento do cliente, com garantia e preventiva.
- **Pagamento:** link InfinitePay ou Mercado Pago com baixa sozinha, Pix com QR Code e conciliação com o extrato do banco.
- **NF-e:** emissão pela Focus NF-e com conferência do cadastro antes; aviso quando a nota foi cancelada e falta emitir de novo.
- **Abrir OS:** instalação, entrega técnica ou garantia, já com o cliente, a máquina e o nº do pedido.
- **Propostas do Tiny:** filtro por licenciados, situação e vendedor, e busca por nº, cliente, cidade ou item.
- **Resumo do Tiny:** quantas propostas da MF viraram venda e quantas estão em aberto, com os totais.
- **Proposta antiga vira orçamento:** "Novo orçamento com estes itens" abre um orçamento novo com os itens e os preços dela.
- **Importar do Tiny:** o administrador traz a planilha de propostas; dá para exportar e pôr marcadores em várias de uma vez.
- **Rodapé e lote:** soma das vendas, recebido e a receber; marcar várias para conciliar, lançar contas, exportar ou excluir.
- **Quem vê:** vendas, financeiro e administrador.

### Loja online e marketplace

**Cadastros prontos para anunciar e o Mercado Livre em dia.**

Loja online e marketplace: na aba Marketplace, os cadastros prontos para anunciar (repetidos, nomes fora do padrão, EAN); no Mercado Livre, as vendas pagas entram sozinhas e o estoque e o preço do ERP vão para os anúncios.

- **Tags:** LOJA ONLINE · MARKETPLACE · MERCADO LIVRE
- **Quem pode abrir:** Administrador, Vendas e Marketplaces

O que a tela faz:

- **Aba Marketplace:** cadastros repetidos para unificar, nomes fora do padrão, códigos EAN e quantos produtos estão prontos para marketplace (antes era a aba Anúncios de Produtos).
- **Vendas automáticas:** cada venda paga no Mercado Livre entra sozinha no ERP como pedido, pelo aviso que o Mercado Livre manda.
- **Abas:** Anúncios, Vendas e notas, Envio de estoque e preço e Conta (ou Conectar a conta).
- **Anúncios:** cada anúncio com o produto ligado, estoque e preço no ERP x último enviado e a situação (em dia, na fila, aguardando, erro).
- **Buscar anúncios:** traz os anúncios ativos e pausados da conta e liga cada um ao produto pelo código (SKU).
- **Ligar a um produto:** quando o código não bate, escolhe à mão o produto do ERP daquele anúncio.
- **Exceções:** em cada anúncio, desmarcar "estoque" ou "preço" para o ERP não mexer naquilo.
- **Preço travado:** mudança grande espera aprovação; o botão Aprovar manda o novo preço, e "mandar agora" envia um anúncio só.
- **Pausar e reativar:** marcar vários anúncios e pausar ou reativar de uma vez.
- **Busca e filtro:** por título, código do anúncio, SKU ou produto; só ativos, só pausados ou os dois.
- **Sincronizar agora:** manda na hora o estoque e o preço de todos os anúncios ligados.
- **Envio do estoque:** o anúncio mostra o estoque da unidade e muda em até 5 minutos; kit conta o que dá para montar.
- **Estoque de segurança e limite:** guarda algumas unidades fora do anúncio e põe um teto na quantidade mostrada.
- **Envio do preço:** preço de venda ou de uma tabela (ex.: Marketplace), mais um ajuste em %; nunca vai preço zerado ou abaixo do custo.
- **Exemplo na tela:** cada ajuste mostra, com números, quanto o produto vai custar no anúncio.
- **Vendas e notas:** cada venda com a situação do envio em português (em preparação, a caminho, entregue, atrasado…), a NF-e e o rastreio.
- **NF-e automática:** com "o ERP emite a NF-e" ligado, o XML da nota vai sozinho para a venda a cada 10 minutos, e o rastreio também.
- **Pedido em dia:** venda enviada ou entregue no Mercado Livre já marca o pedido e a expedição no ERP.
- **Erros:** ficam na lista com o motivo e o botão Tentar de novo; "Mandar agora" não espera os 10 minutos.
- **Conta:** data da conexão, unidade, última conferência, erro e os botões Conectar de novo e Desconectar.
- **Conectar:** passo a passo para criar o aplicativo no Mercado Livre; as chaves vão direto para o cofre do sistema.
- **Quem vê:** vendas, financeiro, marketplaces e administrador; ajustes, financeiro e marketplaces; conectar e ligar a NF-e, só o administrador.

### Gestão de preços

**Os preços num lugar só: o que revisar, as regras e as tabelas.**

Gestão de preços: os preços para revisar quando o custo muda, as regras de margem e despesas e as tabelas de preço (atacado, revenda…).

- **Tags:** PREÇOS · MARGEM · TABELAS
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras

O que a tela faz:

- **Preços para revisar:** quando o custo muda (nota do fornecedor, compra ou produção), o ERP calcula o preço pela margem desejada; nada muda sem a sua aprovação.
- **Regras do preço:** margem desejada por tipo, despesas que saem do preço, arredondamento e o aviso de preço abaixo do sugerido.
- **Taxa por forma de pagamento:** Pix, maquininha e link, com o exemplo do preço em cada uma.
- **Tabelas de preço:** listas de preço por cliente ou canal (atacado, revenda…).
- **Revisar todos os preços:** refaz a conta de todos os produtos com as regras de agora.
- Antes ficava nas abas de Produtos; agora tem o espaço próprio em Vendas.

### PDV (venda de balcão)

**Venda de balcão rápida, com leitor de código e comprovante na hora.**

Venda de balcão em outra aba, sem o menu do ERP, só com as peças de reposição. Abre na tela de entrada colorida (relógio, data, caixa aberto, vendas de hoje, vendedor F9 e cliente F8); bipar o primeiro produto abre a venda: bipa ou digita o produto (com foto), escolhe o cliente (ou cadastra na hora) e o vendedor, e recebe em dinheiro com troco, Pix, cartão ou dividido. Desconto acima do limite pede a senha do administrador. Ao finalizar, a venda fica entregue, o estoque da loja baixa, a conta entra recebida e sai o comprovante de 80 mm; link InfinitePay e "a prazo" deixam a conta em aberto.

- **Tags:** BALCÃO · CAIXA · PIX
- **Quem pode abrir:** Administrador e Vendas
- **Onde fica:** fora da lista do menu; abre por Cartão rosa "PDV" no alto do menu (abre em outra aba) (ou pela busca do menu)

O que a tela faz:

- **Tela própria:** abre em outra aba, sem o menu do ERP, só com as peças de reposição e os acessórios que vendem.
- **Tela de entrada colorida:** relógio, data, hora em que o caixa abriu e as vendas de hoje com o total.
- **Caixa:** abrir com operador e troco inicial; sangria, reforço e devolução; resumo por forma de recebimento; cupom de abertura, relatório de movimentação e fechamento com conferência (contado x esperado) e histórico.
- **Vendedor (F9):** já vem o vendedor do usuário que está no balcão; dá para trocar.
- **Cliente (F8):** consumidor final ou busca no cadastro; o botão Novo cadastra na hora (o CNPJ busca na Receita e o CEP completa).
- **Produto:** bipar com o leitor ou digitar nome ou código; mostra foto, preço e estoque da loja; o primeiro produto abre a venda.
- **Itens:** quantidade com + e −, preço que dá para ajustar e botão para tirar; a peça sem foto ganha foto pelo celular, salva no cadastro.
- **Loja:** escolhe a unidade (SC ou SP), que define o estoque e o CNPJ da venda.
- **Tabela de preço:** Revenda, Marketplace e outras; trocar recalcula o carrinho, e a tabela do cliente entra sozinha.
- **Desconto em %:** acima do máximo da regra do balcão, pede a senha de um administrador.
- **Pagamento:** dinheiro (com troco), Pix, crédito, débito, link InfinitePay ou a prazo (com vencimento e cliente); dá para dividir.
- **Finalizar (F2):** a venda fica entregue, o estoque da loja baixa e a conta entra recebida; se algo não fechar, nada é gravado.
- **Link e a prazo:** a conta fica em aberto; o link InfinitePay dá baixa sozinho quando o cliente paga.
- **Depois de finalizar:** comprovante de 80 mm para imprimir, gerar o link ou QR Code, emitir a NF-e e começar a próxima venda.
- **Balcão hoje:** vendas do dia, total e quanto entrou em cada forma de pagamento, para fechar o caixa.
- **Tela cheia e celular:** botão de tela cheia e, no celular, barra fixa com o total e o botão de finalizar.
- **Atalhos de teclado:** F8 cliente, F9 vendedor e F2 finaliza; no computador o cursor já fica pronto para o leitor.
- **Quem vê:** vendas, financeiro e administrador (o administrador pode esconder de um perfil); a NF-e, só quem emite notas.

## Cadastros

Pessoas e serviços usados em todas as áreas: painel dos clientes, clientes, técnicos parceiros, fornecedores e serviços.

Telas: [Painel dos clientes](#painel-dos-clientes) · [Clientes](#clientes) · [Tudo do cliente](#tudo-do-cliente) · [Técnicos](#técnicos) · [Fornecedores](#fornecedores) · [Serviços](#serviços) · [Máquinas](#máquinas)

### Painel dos clientes

**Quem são os clientes, quem sumiu e o que falta nos cadastros.**

Clientes novos e sumidos e a qualidade dos cadastros.

- **Tags:** CLIENTES · CADASTRO · QUALIDADE
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Resumo da base:** quantos clientes, quantos novos, produtos ativos e fornecedores, com a escolha do período.
- **Período:** Hoje, 7 dias, 30 dias, Mês ou Ano, comparando com o período anterior.
- **Clientes:** total da base e quantos ainda não fizeram nenhuma compra.
- **Clientes novos:** contados pela data real (cadastro no Tiny, compra da máquina, 1ª venda ou proposta), não pela data da importação.
- **Compraram:** quantos clientes diferentes compraram, somando as vendas do ERP e as notas do sistema anterior.
- **No ERP novo:** clientes com venda aprovada feita no ERP Line.
- **Sumiram:** quem comprou antes e nada nos últimos 6 meses; tocar leva à lista no Painel gerencial.
- **Gráfico Novos x Compraram:** lado a lado em cada parte do período.
- **Onde estão os clientes:** gráfico por estado; tocar num estado filtra a lista ao lado.
- **Clientes mais recentes:** com a cidade e desde quando são clientes; tocar abre a Ficha 360°.
- **Cadastro dos clientes:** % com CPF ou CNPJ, WhatsApp ou telefone, e-mail, endereço completo e CNPJ conferido na Receita.
- **Precisa de atenção:** clientes com CNPJ irregular, inscrição estadual baixada ou sem CPF/CNPJ, e produtos sem NCM ou abaixo do custo.
- **Cadastro dos produtos:** o que falta (NCM, preço, custo, peso para o frete, foto no catálogo), com o botão Corrigir.
- **Ir para:** atalhos para Clientes, Máquinas, Peças, Componentes, Fornecedores, Transportadoras e Funcionários.
- **Quem vê:** vendas, financeiro, técnicos e administrador.

### Clientes

**Cada cliente completo, conferido e com todo o histórico à mão.**

Cadastro dos clientes: o novo é passo a passo (Receita, contato, endereço, venda e revisão); o completo tem até 3 endereços, WhatsApp, máquinas compradas, técnico ligado e a Ficha 360°.

- **Tags:** CLIENTES · RECEITA · FICHA 360°
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Lista:** código, nome, CPF/CNPJ e cidade, e contato com botão do WhatsApp; no celular, cartões.
- **Etiquetas no nome:** situação no CRM, ficha assinada ou aguardando assinatura, "do portal: conferir" e outras categorias.
- **Máquinas do cliente:** etiqueta colorida grande, com o modelo e o mês/ano da compra (MF e My Frost), e se é usada; inclui as máquinas vendidas com NF-e.
- **Busca:** código, nome, fantasia, CPF/CNPJ, telefone (com ou sem DDD), e-mail ou cidade.
- **CPF/CNPJ não achado:** avisa se o número é inválido, mostra outras filiais da mesma empresa e oferece cadastrar.
- **Filtros:** estado, cidade, tipo, o que falta, Receita, WhatsApp, DDD, CRM, data, etiqueta, ficha, vendedor, portal, máquina e marcadores.
- **Cliente novo passo a passo:** quem é (com a Receita e o aviso de já cadastrado), contato, endereço, venda e revisão.
- **Fim do passo a passo:** pedir a assinatura da ficha, abrir uma venda ou completar o cadastro.
- **Cadastro completo em abas:** dados gerais, contato e pessoas de contato, endereços, complementares, anexos, observações e assinatura.
- **Endereços:** até 3 (loja, residência e outros) e o endereço de cobrança.
- **Complementares:** regime tributário, CRM, vendedor, forma de pagamento, tabela de preço, desconto, limite de crédito e cliente desde.
- **Barra de "cadastro completo":** mostra em % o que falta e leva direto à aba certa.
- **Receita:** o CNPJ preenche nome, inscrição estadual e endereço e mostra situação, Simples ou MEI, atividade e porte.
- **Conferência automática:** o ERP confere os CNPJs na Receita sozinho e marca CNPJ baixado, IE baixada ou endereço diferente.
- **Assinatura da ficha:** na hora, com o dedo, ou por link no WhatsApp ou e-mail (vale 15 dias), com comprovante.
- **Ficha 360° em painel escuro:** total comprado no centro do anel (um pedaço por ano), últimos 12 meses, ticket, última compra e vencido, e as máquinas em etiquetas grandes com garantia e nº de série; embaixo compra a cada, em aberto e pontualidade, mais as abas do histórico.
- **Abas da Ficha 360°:** Compras, O que compra, Financeiro, Assistência e Atendimentos, com o que fazer agora com o cliente.
- **Técnicos e atendimentos:** a ficha liga um técnico, mostra os da região e registra cada contato com o próximo passo.
- **Arrumar cadastro:** WhatsApp pelo celular, conferência com a Receita, cadastros repetidos e fornecedores que estavam na lista.
- **Ações em lote:** unificar repetidos, mover para fornecedores, marcar ou tirar licenciado My Frost, marcadores e exportar.
- **Importar:** planilha de clientes (inclusive a do Tiny), completando sem duplicar; só financeiro e administrador.
- **Base da My Frost:** o administrador traz clientes, máquinas e peças da empresa anterior, sem mandar mensagem a ninguém.
- **Painel dos clientes:** botão para o painel com os indicadores da base.
- **Quem vê:** vendas, financeiro, técnicos e administrador; excluir cadastro, só o administrador.

### Tudo do cliente

**Tudo de um cliente numa página só, a partir do CNPJ, CPF ou nome.**

Busca pelo CNPJ, CPF ou nome, confirma quem é e junta numa página só tudo do cliente: vendas, propostas, notas, contas, extrato dos bancos, recibos, OS, máquinas e fretes.

- **Tags:** CLIENTES · BUSCA · HISTÓRICO
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Busca:** CNPJ ou CPF (com ou sem pontos) ou parte do nome; aparecem os clientes e fornecedores que batem e você confirma em "Ver tudo".
- **Números:** vendido nos pedidos, notas emitidas, o que entrou no banco e o que falta receber.
- **Junta:** vendas e orçamentos, propostas do Tiny, notas emitidas (e NFS-e e notas antigas da My Frost), contas a receber e a pagar, recibos, OS, máquinas e CT-e.
- **Extrato:** acha os Pix e boletos pelo nome e também pelo documento que o banco mostra mascarado (***733820001**).
- **Ficha 360°:** abre a ficha completa do cliente sem sair da tela.
- **Fornecedor:** buscando um fornecedor, aparecem as notas recebidas dele, as contas a pagar e os pagamentos no extrato.

### Técnicos

**Saber na hora quem atende o cliente em cada cidade.**

Técnicos parceiros por cidade e região, para indicar a quem precisa de assistência.

- **Tags:** TÉCNICOS · REGIÃO · ASSISTÊNCIA
- **Quem pode abrir:** Só administrador

O que a tela faz:

- **Lista:** nome, tipo (da equipe, parceiro Dr. Frost ou contato), região que atende e contato com botão do WhatsApp.
- **Selo Dr. Frost:** marca o parceiro convidado do site de técnicos, com o sinal de anúncio verificado e o link do anúncio.
- **Cadastro:** nome, tipo (da equipe ou parceiro de outra cidade), ativo, WhatsApp, telefone, e-mail e cidade onde fica.
- **Região que atende:** estados inteiros, marcados em botões, e cidades com a UF (ex.: cidade/SC).
- **Especialidades e observações:** o que conserta, valor da visita e disponibilidade.
- **Dados do site:** nome no site, link do anúncio, redes sociais, serviços, diferenciais, área de atuação e apresentação.
- **Trazer da equipe:** os funcionários marcados como da assistência entram na lista como técnicos da equipe.
- **Filtros:** origem (Dr. Frost, verificados ou contatos), tipo, estado e situação, mais a busca por nome, cidade ou especialidade.
- **Ligação com o cliente:** a Ficha 360° mostra o técnico ligado ao cliente e os que atendem a cidade e a região dele.
- **Ligação com a OS:** a ordem de serviço guarda o técnico que atendeu.
- **Exportar:** planilha com a lista filtrada.
- **Quem vê:** vendas, financeiro, técnicos e administrador; cadastrar, técnicos e financeiro; excluir, só o administrador.

### Fornecedores

**Fornecedores conferidos e protegidos contra pagamento a golpista.**

Fornecedores conferidos na Receita, com filiais, produtos que vendem, cotações e últimas compras.

- **Tags:** FORNECEDORES · RECEITA · GOLPE
- **Quem pode abrir:** Administrador, Financeiro e Compras

O que a tela faz:

- **Lista:** código, nome, CNPJ, contato com botão do WhatsApp e cidade; no celular, cartões.
- **CNPJ preenche o resto:** razão social, fantasia, inscrição estadual, contato e endereço vêm da Receita; o CEP completa o endereço.
- **Contato:** WhatsApp para pedidos e cotações, telefone, e-mail e a chave Pix para pagar.
- **Golpe ou fraude:** marcar bloqueia os pagamentos ao fornecedor, com motivo obrigatório que aparece nas contas dele; só o administrador tira.
- **Botão Receita:** situação, atividade, Simples ou MEI, porte e abertura, e os dois endereços para escolher qual manter.
- **Conferência automática:** o ERP confere os CNPJs na Receita sozinho e marca CNPJ baixado, IE baixada ou endereço diferente.
- **Marca com filiais:** agrupar filiais numa marca, ver as filiais de cada uma, separar e mostrar ou esconder as filiais na lista.
- **Unificar repetidos:** tudo do cadastro repetido (notas, contas, compras, produtos) passa para o principal, e o repetido fica arquivado.
- **Arrumar cadastro:** conferência com a Receita, o que falta (CNPJ, WhatsApp, e-mail, endereço), WhatsApp pelo celular e repetidos.
- **Filtros:** estado, cidade, o que falta, Receita, WhatsApp, golpe, postos de combustível, lojas de marketplace, data e marcadores.
- **Importar:** planilha de fornecedores (só financeiro e administrador).
- **Anexos, marcadores e Exportar:** documentos no cadastro, etiquetas coloridas e planilha da lista.
- **Quem vê:** vendas, financeiro, compras e administrador; editar, financeiro e compras; excluir, só o administrador.

### Serviços

**Preço de cada serviço padronizado para a OS e para a venda.**

Serviços sem estoque (carga de gás, limpeza, troca de compressor…) usados nas OS e nas vendas.

- **Tags:** SERVIÇOS · OS · MÃO DE OBRA
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras

O que a tela faz:

- **Lista dos serviços:** nome, código, preço cobrado, custo e margem; o estoque aparece como "serviço, sem estoque".
- **Cadastro curto:** nome, código, unidade (serviço, hora ou visita), preço ao cliente, custo (técnico, gás, terceiro) e ativo.
- **O que está incluído:** texto para a equipe (ex.: recolhimento do gás, vácuo e teste de vazamento).
- **Motivo da alteração:** mudar preço ou custo já preenchido pede o motivo, que fica no histórico.
- **Sem estoque:** o ERP não deixa movimentar estoque de serviço, e ele fica fora das compras e da reposição.
- **Na OS:** tocar no serviço soma o preço na mão de obra e escreve no serviço executado.
- **Nas vendas:** o serviço ativo pode entrar no orçamento e no pedido como qualquer item.
- **Cadastros no alto:** Todos, Peças de reposição, Componentes de produção e Serviços, cada um com a contagem.
- **Botões da linha:** Ficha do produto e Histórico de cada serviço.
- **Abas da tela:** Qualidade, Anúncios, Categorias, Preços, Tabelas de preço e Contagem, conforme a função (as mesmas de Produtos e estoque).
- **Busca, filtros e ordenação:** por nome, código, categoria, situação e outros, com marcadores e anexos.
- **Ações em lote:** ativar, inativar, mudar de cadastro, unificar e definir linha (financeiro e administrador), além de marcadores e exportar.
- **Painel dos produtos:** botão para o painel com os mais vendidos e a margem.
- **Quem vê:** todas as áreas que veem produtos; cadastro novo, financeiro e administrador; excluir, só o administrador.

### Máquinas

**Cada modelo de máquina completo: peças, custo, manuais e clientes.**

Máquinas fabricadas: ficha técnica em vários níveis, fotos e vídeos, manuais, garantia e custos.

- **Tags:** MÁQUINAS · FICHA TÉCNICA · MANUAIS
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras

O que a tela faz:

- **Vitrine dos modelos:** cartão de cada máquina com foto, preço, estoque e quantas estão com clientes; tocar abre a ficha.
- **Lista das máquinas:** preço, custo e margem, estoque em SC e SP, vendidas em 3 meses e NCM, separadas das peças e dos componentes.
- **Aba Ficha técnica:** as peças de cada máquina por grupo (estrutura, refrigeração, elétrica, mecânica…), o custo e a parte de cada grupo no total.
- **Etapas de produção na ficha:** o passo a passo da montagem, marcando o que é feito fora (ex.: injeção terceirizada), com um modelo pronto para começar.
- **Subconjuntos:** peça fabricada aqui pode ser montada junto ou ter estoque e OP próprios; mostra como cada item chega (comprado, fabricado, terceirizado).
- **Arrastar para ordenar:** peças, etapas e manuais mudam de lugar pela alça de pontinhos (mouse, dedo ou teclado); soltar em outro grupo muda o grupo.
- **Aba Manuais:** os documentos de todas as máquinas num lugar só (manual, manual elétrico e dicas de manutenção), com o que falta em cada uma.
- **Cadastro da máquina:** especificações (voltagem, capacidade…), etapas de produção, dicas de manutenção, manuais em PDF, fotos e vídeo.
- **Ficha da máquina:** abas Máquina, Clientes (quem tem e a garantia), Assistência (OS do modelo e peças trocadas em garantia), Anúncios e Custos.
- **Link da máquina para o cliente:** página com manuais, dicas, garantia e o botão da assistência, mandada pelo WhatsApp (abre sem login).
- **Garantia do modelo:** meses de garantia de cada máquina (vazio usa o padrão), usados para calcular a garantia das vendidas.
- **Abas comuns:** Qualidade, Anúncios, Categorias, Preços, Tabelas de preço e Contagem, iguais às de Produtos e estoque.
- **Movimentar e histórico:** entrada, ajuste e baixa fiscal da máquina, e o histórico de alterações e de movimentações.
- **Avisos:** preços para revisar e máquinas no estoque mínimo (só as máquinas).
- **Atalhos:** Painel das máquinas e Teste do giga (REG-006) a um clique.
- **Quem vê:** vendas, financeiro, técnico, compras, marketplaces e administrador; manuais, fotos e vídeos o técnico também edita.

## Logística

Depois da venda: fluxo dos pedidos, separação e embalagem, fretes, transportadoras e embalagens.

Telas: [Fluxo de pedidos](#fluxo-de-pedidos) · [Separação e embalagem](#separação-e-embalagem) · [Fretes e envios](#fretes-e-envios) · [Rastreio das entregas](#rastreio-das-entregas) · [Transportadoras](#transportadoras) · [Embalagens](#embalagens)

### Fluxo de pedidos

**Veja cada venda do orçamento à entrega, com o próximo passo.**

Quadro dos pedidos aprovados até a entrega: NF-e, separação, despacho e entrega, com as ações no cartão.

- **Tags:** PEDIDOS · ETAPAS · ENTREGA
- **Quem pode abrir:** Administrador, Vendas e Expedição

O que a tela faz:

- **Quadro por etapas:** Orçamentos, Aprovados (nota fiscal), Separar, Embalar e despachar, Em trânsito e Entregues dos últimos 15 dias, de todos os canais.
- **Cartão do pedido:** número, cliente, valor, canal, situação da NF-e, vendedor, há quanto tempo está na etapa e o próximo passo em palavras simples.
- **Botão do próximo passo:** enviar proposta, emitir NF-e, começar a separar, conferir, embalar, despachar, informar rastreio ou marcar entregue, no cartão.
- **Blocos de resumo:** quantos pedidos e quanto valor há em cada etapa e quantos pedem ação; tocar num bloco mostra só aquela etapa.
- **Faixa "precisa de ação agora":** conta os atrasados por motivo (proposta sem resposta, sem NF-e, nota rejeitada, separação parada…) e filtra com um toque.
- **Cores de alerta:** borda âmbar quando pede atenção e vermelha quando está atrasado, com o motivo escrito (ex.: "Sem resposta do cliente").
- **Propostas:** mostra as enviadas, abertas, vencidas e recusadas (com o motivo); cobra a resposta no WhatsApp com a mensagem e o link da proposta prontos.
- **NF-e automática:** selo ligada/desligada; ligada, o pedido aprovado tem a nota emitida sozinho; desligada, o atalho leva às Configurações para ligar.
- **Entrada na expedição:** o pedido vai sozinho para Separar na aprovação ou quando a NF-e é autorizada, conforme a escolha nas Configurações.
- **Nota rejeitada:** o cartão mostra a mensagem da SEFAZ e o botão "Ver o erro e corrigir", que abre o pedido.
- **Janela da expedição:** tocar no cartão abre separar, conferir item a item (com leitor de código de barras), embalar com volumes e peso e despachar.
- **Trava da nota:** só despacha com NF-e autorizada; ao despachar, o cliente recebe por e-mail a transportadora e o código de rastreio.
- **Conferência de risco:** faixa com as vendas por cartão ou link que precisam da aprovação do financeiro antes de despachar, com os pontos e os motivos.
- **Etiquetas:** imprime as de um pedido com um toque ou as de todos os pedidos da etapa Embalar de uma vez.
- **Em trânsito:** avisa entrega atrasada (pela data prevista do envio) e despacho sem rastreio; "Marcar entregue" confirma a chegada.
- **Filtros:** busca por número ou cliente, canal de venda (WhatsApp, loja, representante, PDV, marketplace…) e vendedor.
- **Minhas vendas:** o vendedor vê todas ou só as suas (fica lembrado no aparelho); o financeiro escolhe qualquer vendedor ou "sem vendedor".
- **Mercado Livre:** venda enviada ou entregue lá anda sozinha no fluxo, e o rastreio do despacho próprio vai sozinho para o Mercado Livre.
- **Atualização sozinha:** confere de novo a cada minuto e, com nota na SEFAZ, a cada 5 segundos até autorizar.
- **Computador e celular:** no computador, colunas lado a lado; no celular, uma etapa embaixo da outra, com "Ver mais" nas listas longas.
- **Quem vê:** vendas, financeiro, expedição e administrador; emitir NF-e só quem tem essa permissão.

### Separação e embalagem

**Separe, confira e despache sem erro, direto no tablet do galpão.**

Fila de separação e embalagem: conferir os itens, embalar, imprimir etiquetas e despachar.

- **Tags:** SEPARAÇÃO · EMBALAGEM · DESPACHO
- **Quem pode abrir:** Administrador, Vendas e Expedição

O que a tela faz:

- **Cartões do dia:** para separar (e os parados há mais de 1 dia), em conferência, para embalar, prontos para sair (e os sem NF-e) e despachados hoje.
- **Tempo médio:** quanto leva da aprovação ao despacho, na média dos últimos 30 dias.
- **Etapas em botões grandes:** Separar, Conferir, Embalar e Despachar, com a quantidade de cada uma; a etapa escolhida fica lembrada no aparelho.
- **Fila de pedidos:** número, cliente, cidade, itens, transportadora, responsável, situação da NF-e e há quanto tempo está na etapa (cor pelo atraso).
- **Lista de separação somada:** junta vários pedidos por produto, na ordem do local no estoque, com os kits já abertos nas peças; dá para tirar pedidos.
- **Imprimir a lista de separação:** folha com caixinhas, local, produto, quantidade, pedidos e espaço para quem separou e quem conferiu.
- **Começar a separar em lote:** passa todos os pedidos marcados para Conferir de uma vez, com você como responsável.
- **Conferência com leitor:** lê o código de barras, o SKU ou o nº de série de cada item (leitor USB ou Bluetooth); só fecha com todos os itens conferidos.
- **Como conferir:** passo a passo na própria tela para quem está começando.
- **Embalar:** informa volumes, peso e transportadora (ou retirada / entrega própria) e abre o editor de etiquetas.
- **Etiquetas:** de transporte e de volume (10x15, 10x10 ou A4), com remetente, destinatário, NF-e, código de barras, peso, medidas e avisos (frágil, não tombar…).
- **Etiquetas em lote:** imprime as de todos os pedidos de Embalar ou Despachar; o que foi editado fica guardado para as próximas impressões.
- **Despachar:** exige a NF-e autorizada; grava a transportadora e o rastreio, e o cliente recebe o aviso por e-mail com o código.
- **DANFE:** botão para abrir a nota de cada pedido, pronta para imprimir.
- **Conferência de risco:** venda por cartão ou link com muitos sinais de risco fica travada até o financeiro aprovar dizendo o que conferiu.
- **Precisa de atenção:** separação esperando há mais de 1 dia, embalados sem NF-e e conferências paradas há mais de 4 horas.
- **Separações de hoje por pessoa:** quantos pedidos cada um começou a separar no dia.
- **Busca rápida:** digite o número do pedido e Enter para abrir direto na etapa certa; também busca pelo cliente.
- **Atualização e som:** a tela se atualiza sozinha a cada 15 segundos e toca um som quando chega pedido novo para separar (Som ligado/desligado).
- **Quem usa:** o perfil Expedição abre direto nesta tela; vendas, financeiro e administrador também separam e despacham.

### Fretes e envios

**Pague o frete certo e saiba onde está cada carga.**

Cotação de frete padronizada, envios, comprovantes, conferência com as faturas e indicadores do mês.

- **Tags:** FRETE · COTAÇÃO · CT-E
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Painel:** números por grupo (cotação e aprovação, coleta, entrega, documentos, custos e ocorrências); tocar num número abre a lista daqueles envios.
- **Pedidos aprovados sem envio:** lista o que ainda não tem envio, e "Criar envio" já traz os dados do pedido.
- **Alertas do painel:** cotação vencida, coleta atrasada, prazo estourado, carga sem rastreio, entrega sem comprovante e frete cobrado acima do aprovado.
- **Entregues sem baixa:** o envio chegou e o pedido não está como entregue; o botão "Dar baixa" acerta o pedido.
- **Envio passo a passo:** origem e destino (com busca do CEP), volumes com medidas e peso, valor da mercadoria, prazo combinado e quem paga o frete.
- **Carga embalada:** escolhe a embalagem cadastrada e as medidas vêm sozinhas; calcula a cubagem e o peso cubado, que é o que a transportadora cobra.
- **Restrições de entrega:** manter em pé, frágil, sem doca, precisa de empilhadeira ou ajudante, entrega agendada, horário restrito e rua estreita.
- **Pedido de cotação padronizado:** mensagem pronta para copiar ou mandar no WhatsApp de cada transportadora, com todos os dados da carga.
- **Rodonaves pela internet:** "Cotar na Rodonaves" busca o valor e o prazo direto no sistema da transportadora e já registra a cotação.
- **Cotações lado a lado:** valor, prazo, validade, versão da tabela e adicionais (TDE, TRT, GRIS, pedágio…); escolher a mais cara pede justificativa.
- **Adicional fora da cotação:** só entra com justificativa (quem pediu e por quê) e soma no frete aprovado.
- **Agendar a coleta:** dias de coleta da transportadora em botões, manhã ou tarde, urgência, nº da coleta e o pedido pronto para o WhatsApp.
- **Execução:** rastreio, datas de coleta e entrega e comprovante; trocar a transportadora aprovada ou entregar sem comprovante pede o motivo.
- **Fechamento:** cotado, aprovado, cobrado do cliente, faturado no CT-e e pago; frete divergente só vai para o contas a pagar depois de conferido.
- **Ocorrências:** atraso, avaria, reentrega, recusa ou cobrança errada, com responsável e andamento; parada há mais de 3 dias vira alerta.
- **Avisar o cliente e etiquetas:** depois da coleta, mensagem no WhatsApp com a transportadora e o rastreio; também imprime as etiquetas do envio.
- **Indicadores do mês:** por tipo de serviço (econômico x expresso), custo médio, no prazo, dias para cotar e coletar, avarias e o peso do frete na venda.
- **Recortes:** os mesmos números por destino, por transportadora e por rota.
- **CT-e automáticos:** a cada 15 minutos o ERP busca na SEFAZ (pela Focus) os CT-e de SC e SP, liga a transportadora e a nota transportada; tem "Buscar agora".
- **CT-e por planilha:** importa a planilha do site da transportadora (vários meses, sem repetir) para os CT-e mais antigos.
- **Painel do CT-e:** frete pago pela MF em compras, vendas e transferências SC↔SP, peso do frete sobre a nota, entrega no prazo e mês a mês.
- **Onde negociar:** mostra os fornecedores em que o frete das compras pesa mais, para negociar.
- **Faturas de frete:** junta os CT-e da fatura, confere com a soma e lança a conta a pagar (passa pela aprovação); confere com o que saiu do banco.
- **Filtros:** período, transportadora, região, estado, vendedor, situação e tipo de máquina.
- **Quem vê:** vendas, financeiro e administrador; cotar e aprovar frete: vendas e financeiro; montar fatura de frete: só o financeiro.

### Rastreio das entregas

**O cliente sabe onde está o pedido sem precisar perguntar.**

As entregas na estrada: código de rastreio, link da transportadora, mandar ao cliente pelo WhatsApp e e-mail automático quando o código é preenchido.

- **Tags:** RASTREIO · ENTREGA · CLIENTE
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Entregas separadas em 4 grupos:** saíram sem código de rastreio, passaram da previsão, a caminho e entregues nos últimos 15 dias.
- **Preencher o código ali mesmo:** o cliente recebe sozinho o e-mail "Seu pedido foi enviado" com o código e o botão "Acompanhar a entrega".
- **Mandar pelo WhatsApp:** mensagem pronta com o nome do cliente, nº do pedido, transportadora, código, previsão e o link de rastreio.
- **Rastrear:** abre o site da transportadora já com o código (quando o cadastro da transportadora tem o endereço de rastreio).
- Copiar o código com um toque e ver se o cliente tem e-mail para o aviso automático.
- Cartão "Rastreio" no menu e na barra de atalhos coloridos; a aba também fica em Fretes e envios.

### Transportadoras

**Transportadoras e contatos num lugar só, prontos para cotar.**

Transportadoras por marca, com filiais, contatos, site e API.

- **Tags:** TRANSPORTADORAS · FILIAIS · COLETA
- **Quem pode abrir:** Administrador, Financeiro e Compras

O que a tela faz:

- **Por marca:** cada transportadora é um cartão com as filiais que atendem a MF dentro dela.
- **Links rápidos:** site, rastreio, portal do cliente, cotação online e documentação da API, e o botão de pedir cotação no WhatsApp.
- **Selos do cartão:** tem API, API parcial, via plataforma de frete, "a conferir" e o alerta em vermelho (ex.: uma restrição importante).
- **Filtros em botões:** todas, com API, via plataforma, a conferir, sem contato e com alerta, com a quantidade de cada um.
- **Busca e tipo:** busca por nome, CNPJ, cidade ou contato; tipo (transportadora, Correios, aérea, aplicativo, autônomo, veículo próprio, cliente retira…).
- **Aba Filiais:** cadastra filial, traz outros cadastros para a marca, tira da marca e unifica repetidos marcados.
- **Aba Contatos:** pessoas com cargo e filial, e-mail, telefone e WhatsApp, o SAC e os e-mails de cada assunto (coleta, cobrança…).
- **Aba Rede de unidades:** unidades da transportadora achadas nos CT-e e na internet; viram filial cadastrada só quando precisar.
- **Aba Condições:** tabela, reajustes, taxas (GRIS, TDE), prazos, cubagem, restrições de peso e regiões, e observações.
- **Aba Coleta:** dias e períodos (manhã/tarde) em que a transportadora coleta em cada endereço da MF e a antecedência; o agendamento do envio usa isso.
- **Aba API e internet:** o que a API faz, como conseguir o acesso, plataformas em que aparece, serviços, estados atendidos e as fontes pesquisadas.
- **Conferir dados da internet:** o que veio de pesquisa fica "a conferir" até alguém marcar "Conferi" (fica quem e quando).
- **Rodonaves ligada:** "Testar conexão" confere o acesso à cotação automática; usuário e senha ficam guardados em lugar seguro, fora do cadastro.
- **Mesmo CNPJ:** o ERP sugere juntar na mesma marca os cadastros que parecem ser da mesma empresa, com o botão Agrupar.
- **Cadastro:** CNPJ com busca na Receita (preenche nome, endereço e inscrição estadual) e CEP com busca do endereço.
- **Lista completa (planilha):** tabela com filtros, ordenação, marcadores, importar planilha, exportar e ações em lote (ativar, inativar, unificar).
- **Mostrar inativas:** as transportadoras desativadas aparecem tracejadas quando a opção está ligada.
- **Quem vê:** vendas, financeiro, compras e administrador; cadastrar e editar: vendas, financeiro e administrador; excluir só o administrador.

### Embalagens

**Cadastre as caixas uma vez e cote o frete sem medir de novo.**

Caixas, engradados e paletes com medidas e peso, usados na cotação do frete.

- **Tags:** EMBALAGENS · MEDIDAS · CUBAGEM
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Cadastro de embalagens:** descrição, tipo, largura, altura, comprimento e peso do volume embalado, como no Tiny.
- **Tipos:** pacote/caixa, envelope, rolo, palete, engradado de madeira, fardo ou outro.
- **Cubagem automática:** a lista mostra o volume em m³ e o peso cubado (o peso que a transportadora cobra pelo tamanho).
- **Uso no frete:** no envio, escolher a embalagem preenche as medidas e o peso de cada volume da cotação.
- **Embalagem padrão do produto:** o produto pode ter a sua embalagem, e as medidas dela entram na cotação do frete.
- **Peso do volume:** o peso da embalagem vale quando o produto não tem peso cadastrado.
- **Filtros e busca:** ativas ou inativas, por tipo e pela descrição.
- **Ações em lote:** marcar várias e ativar ou inativar de uma vez; exportar a lista para planilha.
- **Marcadores e observações:** etiquetas coloridas e um campo livre para anotar detalhes da embalagem.
- **Quem vê e edita:** vendas, financeiro e administrador (quem cota frete).

## Assistência

Ordens de serviço, garantias e preventivas das máquinas dos clientes.

Telas: [Painel da assistência](#painel-da-assistência) · [Ordens de serviço](#ordens-de-serviço) · [Garantias e preventivas](#garantias-e-preventivas) · [Teste do giga (REG-006)](#teste-do-giga-reg-006)

### Painel da assistência

**Saiba na hora o que está parado na oficina e por quê.**

Indicadores da assistência: OS abertas, tempo de conserto, garantias e preventivas.

- **Tags:** ASSISTÊNCIA · INDICADORES · GARANTIA
- **Quem pode abrir:** Só administrador

O que a tela faz:

- **Resumo no topo:** OS em andamento, quantas atrasadas e quantas máquinas foram consertadas no período, comparando com o período anterior.
- **Período:** hoje, 7 dias, 30 dias, mês ou ano, sempre comparado com o período anterior.
- **Cartão OS em andamento:** quantas estão na oficina e quantas com a entrega atrasada; tocar abre as ordens de serviço.
- **Cartões Entraram e Consertadas:** máquinas recebidas e concluídas, com tendência e o tempo médio de bancada em dias.
- **Faturado em serviços:** o que as OS fora da garantia renderam, e quantas OS em garantia (sem cobrança) houve.
- **Gráfico Entraram x consertadas:** barras lado a lado no período (mês a mês no ano).
- **Onde estão as máquinas agora:** rosca com na bancada, esperando peça, esperando o cliente aprovar e pronta para retirar; tocar filtra a lista.
- **OS na oficina:** as próximas pela data prometida, com cliente, máquina, técnico, entrada e atraso em vermelho; tocar abre a OS.
- **Precisa de atenção:** entregas atrasadas, orçamentos esperando aprovação, OS esperando peça, prontas há mais de 7 dias, preventivas e garantias.
- **Técnicos:** ranking de consertos no período, quantas em andamento e dias por conserto; tocar num técnico filtra o painel.
- **Máquinas que mais voltam:** modelos que mais entraram para conserto, para enxergar defeito de fábrica.
- **Garantias e preventivas:** em garantia, vencem em 30 dias, fora da garantia e preventiva atrasada, e as preventivas dos próximos 30 dias.
- **Nova OS:** botão no topo para abrir uma ordem de serviço (para quem pode).
- **Atalhos:** OS, garantias, lembrar clientes da preventiva, notas de serviço, clientes e compra de peças, com os avisos em número.
- **Unidade:** os números seguem a unidade escolhida no topo (SC, SP ou as duas).
- **Quem vê:** técnico (abre direto aqui), vendas, financeiro e administrador.

### Ordens de serviço

**Da recepção à entrega, cada conserto registrado e cobrado.**

Ordens de serviço com a máquina e a garantia do cliente, peças e serviços, NFS-e e o aviso das máquinas vendidas pela My Frost.

- **Tags:** OS · CONSERTO · NFS-E
- **Quem pode abrir:** Administrador e Técnico

O que a tela faz:

- **Lista de OS:** número, entrada, cliente, máquina e série, situação, garantia, faturada, previsão (vermelha se atrasada) e valor.
- **Cartões:** em andamento, prontas para retirar, em garantia e com a previsão estourada.
- **Filtros:** busca por número, cliente, máquina ou série, marcador colorido e mostrar entregues e canceladas.
- **Atendimento:** cliente, unidade, situação, técnico, máquina, série, entrada, previsão, defeito, condição de entrada, diagnóstico e serviço feito.
- **Garantia na hora:** mostra as máquinas do cliente (cadastro e notas emitidas) e se estão na garantia; fora dela, lança a taxa do diagnóstico por vídeo.
- **Técnico sugerido:** os técnicos que já atenderam o cliente e os da cidade ou do estado dele aparecem primeiro.
- **Checklist de recepção:** cabo, torneiras, bandeja, tampa, painel, batedor, limpeza e acessórios, com OK ou Atenção e observação.
- **Fotos:** fotos da máquina guardadas na OS; apagar pede confirmação (a foto da entrada serve de prova na garantia).
- **Peças e valores:** peças do estoque, serviços do cadastro com um toque, mão de obra e total; marcar "coberto pela garantia" zera a cobrança.
- **Orçamento aprovado:** quando e por quem o cliente aprovou (ex.: pelo WhatsApp), com o botão "Aprovado agora".
- **Garantia do reparo:** prazo em dias e as condições da garantia do próprio conserto, que saem nos documentos.
- **Máquina de outra empresa (ex.:** My Frost): aviso de que a MF responde só pelo serviço e pelas peças; a OS só conclui com o registro completo.
- **Assinaturas:** o cliente assina na tela na entrada e na retirada; sem a assinatura e o nome de quem retirou, não marca entregue.
- **Documentos em PDF:** comprovante de entrada e laudo técnico / entrega, com checklist, peças, garantia e assinatura.
- **Avisar cliente:** mensagem pronta no WhatsApp com a situação, o diagnóstico, o valor (ou garantia) e a previsão.
- **Concluir serviço:** baixa as peças do estoque e, se houver valor, cria a conta a receber no financeiro.
- **Reabrir OS:** volta a OS concluída por engano, com o motivo no histórico; cancela a cobrança em aberto e devolve as peças ao estoque.
- **Nota de serviço (NFS-e):** emite pela Focus, confere antes de enviar, acompanha a prefeitura, manda ao cliente e cancela com motivo.
- **Histórico da máquina:** todas as OS daquele número de série e o teste de fábrica (REG-006) da máquina.
- **Avisos automáticos:** o cliente recebe e-mail quando a máquina chega e quando fica pronta; a equipe é avisada de OS nova e de OS pronta.
- **Anexos e marcadores:** arquivos ligados à OS e etiquetas coloridas para organizar.
- **Excluir e restaurar:** OS feita errada sai da lista com motivo e fica em "Excluídas"; com nota de serviço ou valor recebido não sai.
- **Proteção:** OS concluída, entregue ou cancelada não muda peças nem valores, só fotos e marcadores (para o resto, Reabrir OS).
- **Exportar:** baixa a lista de OS em planilha.
- **Quem usa:** técnico e administrador abrem e editam; vendas e financeiro consultam.

### Garantias e preventivas

**Nenhuma garantia ou preventiva esquecida: o cliente é lembrado.**

Garantias das máquinas vendidas e preventivas a fazer.

- **Tags:** GARANTIA · PREVENTIVA · LEMBRETES
- **Quem pode abrir:** Só administrador

O que a tela faz:

- **Máquinas vendidas:** cada máquina de pedido aprovado entra sozinha, uma linha por máquina, com o nº de série, a garantia e a próxima preventiva calculadas.
- **Cartões que filtram:** em garantia, garantia vence em 30 dias, fora da garantia, preventiva atrasada e preventiva nos próximos 30 dias.
- **Lista:** máquina, série, data da venda, se é usada, cliente e cidade, até quando vai a garantia (dias que faltam) e a data da preventiva.
- **Busca:** por número de série, máquina ou cliente.
- **WhatsApp com mensagem pronta:** lembra a preventiva, avisa que a garantia está acabando ou pergunta se está tudo certo com a máquina.
- **Lembrar clientes:** fila do dia com as preventivas vencidas ou dos próximos 15 dias; enviar o lembrete tira a máquina da fila por 7 dias.
- **Registro do contato:** "Agendou" grava a data da preventiva e "Lembrar em 30 dias" adia; tudo fica no histórico de contatos do cliente.
- **Abrir OS:** abre a ordem de serviço já com o cliente, a máquina, a série e se está na garantia.
- **Histórico da máquina:** linha do tempo das OS (defeito, diagnóstico e serviço) e o resultado do teste de fábrica (REG-006).
- **Cadastrar máquina:** para as vendidas antes do ERP; ao escolher o modelo e a data, sugere a garantia e a preventiva pelos prazos cadastrados.
- **Máquina usada:** marca a máquina como usada (o cliente entra na lista de quem compra máquina usada).
- **Máquinas da My Frost:** aparecem como de outra empresa, sem garantia da MF e sem aviso automático.
- **Avisos automáticos por e-mail:** o cliente recebe o lembrete uma semana antes da preventiva e 30 dias antes do fim da garantia.
- **Celular:** uma máquina por cartão, com os botões de WhatsApp, histórico, abrir OS e editar.
- **Quem vê:** vendas, financeiro, técnico e administrador; cadastrar máquina: vendas, técnico e administrador; abrir OS: técnico e administrador.

### Teste do giga (REG-006)

**Toda máquina testada e registrada antes de sair da fábrica.**

Registro de qualidade REG-006: teste de cada máquina na bancada, com histórico e reteste.

- **Tags:** QUALIDADE · REG-006 · TESTE
- **Quem pode abrir:** Administrador e Só o giga

O que a tela faz:

- **Registro de qualidade REG-006:** cada máquina passa pelos testes funcional, de continuidade do aterramento e de tensão suportável.
- **Lançar teste na bancada:** máquina, número de série (sugere os das OPs), OP, operador, giga usada e unidade, pensado para celular e tablet.
- **Resultado em botões grandes:** Aprovado ou Reprovado em cada teste; as medidas são opcionais e o ERP sugere o resultado pelo limite.
- **Observação obrigatória:** quando reprova ou a medida fica fora do limite, é preciso escrever o que aconteceu.
- **Próximo teste rápido:** ao salvar, já abre o próximo com a mesma máquina, OP, operador e giga.
- **Painel:** testes no período, aprovadas de primeira, reprovações por tipo, aprovadas × reprovadas mês a mês, por modelo e por operador.
- **Aguardando reteste:** máquinas reprovadas com a tentativa e o que falhou, e o botão para lançar o reteste já preenchido.
- **Aprovadas com medida fora do limite:** lista separada para revisar.
- **Registros:** filtros por período, modelo, número de série, operador e resultado; planilha e PDF no formato do papel REG-006.
- **Detalhe do teste:** histórico do número de série, reteste e anulação com motivo (fica registrado).
- **Parâmetros:** limites do aterramento e da tensão, um geral e um por modelo; só o administrador grava.
- **Manual do HG371:** passo a passo de programação do equipamento, limites do manual × os do ERP e botão para usar os do manual (só o administrador).
- **Rastreabilidade:** o teste aparece na OP, na ficha da máquina, na Ficha 360 do cliente e no histórico da máquina em Garantias.
- **Aviso na produção:** concluir OP de máquina sem teste aprovado gera aviso (não bloqueia); reprovadas aparecem no Painel das máquinas.
- **Atalhos:** Máquinas e Painel das máquinas no topo.
- **Quem usa:** técnico e administrador lançam e anulam; o financeiro vê o painel e os registros.

## Fábrica e estoque

Produtos e estoque das duas unidades, máquinas, produção, compras, teste do giga e transferências entre SC e SP.

Telas: [Painel da fábrica](#painel-da-fábrica) · [Produtos e estoque](#produtos-e-estoque) · [Produção](#produção) · [Compras e cotações](#compras-e-cotações) · [Acompanhamento de compras](#acompanhamento-de-compras) · [Transferências SC ↔ SP](#transferências-sc--sp) · [Painel das máquinas](#painel-das-máquinas) · [Painel dos produtos](#painel-dos-produtos) · [Peças à venda](#peças-à-venda) · [Tornearia (usinadas)](#tornearia-usinadas) · [Insumos](#insumos)

### Painel da fábrica

**Veja a fábrica de relance: o que monta, o que falta e o que comprar.**

Indicadores da fábrica: ordens de produção, peças faltando, estoque mínimo e compras.

- **Tags:** FÁBRICA · PRODUÇÃO · ESTOQUE
- **Quem pode abrir:** Administrador e Compras

O que a tela faz:

- **Resumo:** máquinas em montagem, OPs esperando peça e máquinas prontas no período, comparando com o período anterior.
- **Período:** hoje, 7 dias, 30 dias, mês ou ano.
- **Cartão Em produção:** máquinas nas OPs abertas e quantas OPs estão com peça faltando; tocar abre a Produção.
- **Cartão Máquinas prontas:** OPs concluídas no período, com tendência.
- **Cartão Compras a caminho:** valor dos pedidos de compra enviados, quantos são e quantos estão atrasados (só para quem compra).
- **Dinheiro no estoque:** valor a preço de custo e quantos itens estão no mínimo, da unidade escolhida ou das duas.
- **OPs abertas:** as próximas pela data prevista, com "falta peça" ou "peças ok", responsável e atraso em vermelho.
- **Precisa de atenção:** OPs com peça faltando ou atrasadas, compras atrasadas ou em cotação, itens no mínimo e transferências SC ↔ SP em trânsito.
- **Gráfico de máquinas prontas:** no período (mês a mês no ano).
- **Peças que faltam para as OPs:** soma de todas as OPs, com o que há livre no estoque e quanto custa comprar.
- **Compras a caminho por fornecedor:** ranking pelo valor; tocar abre as ordens de compra.
- **Onde está o dinheiro do estoque:** rosca por tipo (máquinas, peças, acessórios, componentes); tocar filtra a lista do mínimo.
- **No estoque mínimo:** os itens mais críticos primeiro, com a barra do quanto resta em relação ao mínimo.
- **Pedir peças:** botão no topo que abre uma ordem de compra nova.
- **Atalhos:** OP, reposição de estoque, ordens de compra, ficha técnica, produtos e transferências, com os avisos em número.
- **Quem vê:** financeiro, técnico, compras, vendas e administrador; os números de compras só para quem compra ou recebe mercadoria.

### Produtos e estoque

**Cadastro limpo, estoque certo em SC e SP e preço com margem.**

Produtos e estoque por unidade: NCM, EAN, custos, preços, kits, tabelas de preço, formação de preço e contagem. Em Qualidade, as correções sugeridas pelo ERP (NCM, custo, categoria, marca) para aplicar com um toque.

- **Tags:** PRODUTOS · ESTOQUE · PREÇOS
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras

O que a tela faz:

- **Cadastros separados:** Peças de reposição, Componentes, Serviços e Todos, com a quantidade (as máquinas têm tela própria) e o botão Painel dos produtos.
- **Lista:** foto, nome, códigos, marca, categoria, venda com custo e margem, estoque total e por unidade, vendidos em 3 meses e NCM.
- **Selos:** não vende, usada na produção, também vende, inativo, fora de linha e situação no catálogo (falta foto ou preço).
- **Filtros:** tipo, categoria, marca, linha, fornecedor, estoque, situação, cadastro incompleto, frete (sem peso ou medidas) e fiscal (sem NCM, preço ou custo).
- **Avisos no topo:** preços para revisar (o custo subiu e a margem caiu) e itens no estoque mínimo ou abaixo.
- **Preencher com IA (no cadastro, seção Anúncio):** do nome, da foto e do PDF do fornecedor saem título, palavras-chave, textos de venda, categoria, marca, modelo, campos técnicos e canais; você marca o que entra e salva.
- **Cadastro completo:** códigos (SKU, fabricante, EAN, alternativos), unidade, categoria, local, garantia, compra e reposição, peso e medidas com desenho.
- **Conferências ao cadastrar:** avisa produto parecido já cadastrado, confere o código de barras e sugere o NCM pelas notas de fornecedor.
- **Custo e preço:** preço sugerido pela margem desejada e margem bruta; mudar custo, preço ou código já preenchido pede o motivo, que fica no histórico.
- **Mínimo sugerido:** calcula o estoque mínimo pelo consumo dos últimos 180 dias e o prazo do fornecedor.
- **Catálogo e anúncio:** catálogo do WhatsApp e vitrine, galeria de fotos e vídeos, título e textos para marketplace e Google, com nota de 0 a 100.
- **Dados fiscais:** NCM, CEST, CFOP, CST e origem da mercadoria para a NF-e.
- **Ficha do produto:** tudo numa janela, em abas: geral, fornecedores, anúncios (inclusive o que vai para o Mercado Livre) e custos com as compras.
- **Movimentar estoque:** entrada ou ajuste por unidade, com motivo; saída que não é venda vai pela baixa com motivo fiscal (perda, quebra, uso interno…).
- **Histórico:** quem mudou o quê no cadastro, com o motivo, e todas as movimentações de estoque com documento e série.
- **Kits:** o kit mostra quantos dá para montar pelos componentes; o botão de componentes define o que sai do estoque na venda.
- **Aba Qualidade:** correções sugeridas pelo ERP (NCM, custo, categoria, marca…) para aplicar ou ignorar com um toque, e a revisão da base com exportação.
- **Aba Anúncios:** cadastros repetidos para unificar, nomes fora do padrão, códigos EAN errados e quem está pronto para marketplace.
- **Aba Categorias:** categorias e subcategorias com quantos produtos cada uma tem; renomear troca em todos os produtos.
- **Aba Preços:** aprovar o preço sugerido quando o custo muda, revisar todos e as regras de margem por tipo e categoria (financeiro e administrador).
- **Aba Tabelas de preço:** Marketplace, Revenda, Atacado… com % sobre o preço de venda, arredondamento e preço fixo por produto.
- **Aba Contagem:** inventário às cegas (o saldo fica escondido), mostra as divergências, pede justificativa e só então ajusta o estoque.
- **Ações em lote:** ativar, inativar, mover de cadastro (com motivo), unificar repetidos, definir linha de comissão e exportar para planilha.
- **Importações:** produtos e kits do Tiny por planilha e "Itens das notas de fornecedor", que liga cada item comprado ao produto do ERP.
- **Sugestão de separação:** peças marcadas "não vende" aparecem para conferir e mover para Componentes de produção.
- **Quem vê:** vendas, financeiro, técnico, compras, marketplaces e administrador; o perfil Marketplaces mexe só no anúncio, sem preço, custo nem estoque.

### Produção

**Monte as máquinas no prazo, sem parar por falta de peça.**

Ordens de produção planejadas, em produção, prontas e atrasadas, com as peças que faltam.

- **Tags:** OP · PRODUÇÃO · FICHA TÉCNICA
- **Quem pode abrir:** Só administrador

O que a tela faz:

- **OP - Ordem de Produção:** três abas, Máquinas, Tornearia (eixo, bucha, pá) e Mecânica (redutor, cilindro, subconjuntos), com quantas estão abertas; na OP da peça, o desenho técnico (PDF ou foto) fica à vista e pode ser anexado ali.
- **Cartões:** planejadas, em produção, ordens com peça faltando e máquinas (ou peças) prontas no mês.
- **Quadro:** colunas Planejadas → Em produção → Prontas no mês, com "faltam peças" ou "peças ok", prazo, atraso em vermelho e responsável.
- **Lista:** a mesma informação em tabela, com a opção de mostrar concluídas e canceladas.
- **Nova OP:** máquina ou subconjunto, quantidade, previsão, responsável, números de série, venda ligada e observações (o texto padrão já vem).
- **Peças necessárias:** para cada peça, quanto precisa, quanto há no estoque, o reservado em outras OPs, o que está a caminho e quanto falta.
- **Pedir as peças que faltam:** cria uma ordem de compra em cotação por fornecedor preferido, já com as quantidades.
- **Criar OP de subconjuntos:** o subconjunto com estoque próprio que falta ganha a sua OP, para ficar pronto antes da máquina.
- **Etapas de produção:** checklist da montagem da máquina; marcar a etapa grava quem fez e quando.
- **Iniciar e concluir:** concluir baixa as peças do estoque e põe as máquinas prontas no estoque; sem todas as peças não conclui.
- **Quanto custou montar cada unidade:** na OP aberta, a previsão pela ficha técnica; ao concluir, o ERP guarda o custo de cada peça naquele dia e mostra o custo de cada unidade (e de cada nº de série), o da OP inteira e as peças que mais pesam; o valor aparece também no quadro e na lista.
- **Teste do giga na OP:** mostra o teste de cada número de série e o botão para lançar o teste ou o reteste; avisa se falta ao concluir.
- **Venda de máquina:** a OP pode ser ligada ao pedido (proposta → pedido → OP → nota).
- **Aba Ficha técnica:** peças por grupo com o custo, etapas dentro e fora da fábrica e como cada item chega (comprado, fabricado ou terceirizado).
- **Estrutura em vários níveis:** subconjuntos dentro da máquina, montados junto ou com estoque próprio; as peças da OP já somam tudo.
- **Marcadores, cancelar e excluir:** etiquetas coloridas, cancelar a OP e excluir com motivo (fica em "Excluídas"; OP concluída não sai).
- **Quem usa:** financeiro, técnico e administrador criam e mexem; vendas consulta; o perfil Compras não vê esta tela.

### Compras e cotações

**Compre certo, no preço certo, para SC ou SP.**

Pedidos de compra, cotações por e-mail com resposta online, necessidades de compra e reposição para SC ou SP.

- **Tags:** COTAÇÃO · OC · REPOSIÇÃO
- **Quem pode abrir:** Administrador e Compras

O que a tela faz:

- **OC - Ordem de Compra:** pedido ao fornecedor com itens, prazo, frete, pagamento e a unidade que recebe (SC ou SP); cartões em cotação, a caminho e atrasadas.
- **Campos como no Tiny:** data, nº no fornecedor, categoria, IPI % e ICMS ST por item, informações do item, frete, outras despesas e desconto.
- **Pagamento em parcelas:** geradas pela condição (ex.: 30/60/90) e editáveis; transportadora, frete por conta de quem e observações internas.
- **Últimas compras:** o que já foi comprado do fornecedor, item a item, com preço e data, e busca de outros produtos em todos os fornecedores.
- **Enviar a OC:** PDF e mensagem de WhatsApp com os itens, o total, as parcelas e os dados para faturar e entregar na unidade.
- **Confirmar e receber:** confirma o pedido com o fornecedor e "Receber mercadoria" total ou parcial (o que falta segue a caminho).
- **Contas a pagar:** ao receber, lança a conta; com a OC inteira recebida, cada parcela vira uma conta com o seu vencimento.
- **Notas da OC:** liga a NF do fornecedor e dá baixa pela nota, comparando produto a produto a quantidade e o preço (diferença acima de 2% em vermelho).
- **Cotação (mais de um fornecedor):** escolhe itens e fornecedores (sugeridos pelo histórico), prazo para responder e entrega desejada.
- **Cotação por e-mail e WhatsApp:** cada fornecedor recebe o seu link e responde preço, prazo, frete e condições online, sem login, ou avisa que não cota.
- **Mapa comparativo:** preços lado a lado por item, com o vencedor marcado; os vencedores viram ordens de compra com um clique.
- **Aviso de resposta:** quando o fornecedor responde ou recusa, aparece um aviso no sino para o financeiro e o técnico.
- **Necessidade de Compra:** estoque físico, o que vai entrar, o prometido, o estoque virtual, as saídas, a cobertura em dias e quanto comprar.
- **Para OP, OS e vendas:** considera o que está reservado nelas; vermelho é o que está zerado ou acaba antes de o fornecedor entregar.
- **Ajustes na linha:** mínimo e máximo mudam ali mesmo; "Sugerir mínimo e máximo pelo consumo" preenche sozinho.
- **Filtros e saídas:** categoria, tipo, fornecedor, só o que precisa, zerados, críticos e unidade; imprimir e baixar Excel com os filtros.
- **Gerar OC ou cotação:** os marcados viram ordens de compra em cotação, uma por fornecedor, na unidade escolhida, ou uma cotação.
- **Reposição de Estoque (base 90 dias):** pelo consumo, prazo do fornecedor e mínimo/máximo, quanto repor de cada item, agrupado por fornecedor.
- **Cada aba explicada:** o texto no alto diz o que a aba faz, e os títulos das colunas explicam a conta ao passar o mouse.
- **Marcadores, histórico e excluir:** etiquetas coloridas, histórico de alterações e excluir com motivo (OC com mercadoria recebida não sai).
- **Quem usa:** o perfil Compras abre direto aqui; financeiro e administrador também; o técnico pede peças; receber: Compras e financeiro.

### Acompanhamento de compras

**Cada peça pedida: ordem de compra, nota, transporte e chegada.**

Onde está cada peça pedida: ordem de compra, nota do fornecedor, transporte e chegada.

- **Tags:** COMPRAS · OC · NF-E · TRANSPORTE
- **Quem pode abrir:** Administrador e Compras

O que a tela faz:

- **Uma linha por peça pedida, com as etapas lado a lado:** ordem de compra, nota fiscal, transporte e chegada (verde = feito, amarelo = agora, vermelho = atrasado).
- **Cartões no topo que filtram a lista:** em cotação, pedidas sem nota, nota emitida, em transporte, atrasadas e as que chegaram nos últimos 30 dias.
- Transporte pelo CT-e da transportadora (ocorrência e previsão de entrega) ou pela nota marcada a caminho; sem CT-e, vale a previsão da OC.
- Aviso quando o fornecedor já emitiu uma nota que ainda não foi ligada à OC.
- Tocar na linha abre a ordem de compra em Compras.
- Busca por peça, código, fornecedor, número da OC ou da nota; quem é técnico vê a lista sem os valores.

### Transferências SC ↔ SP

**Mande máquinas e peças entre SC e SP com nota e estoque certos.**

Transferência de estoque entre a matriz (SC) e a filial (SP), com a NF-e de transferência.

- **Tags:** TRANSFERÊNCIA · NF-E · SC ↔ SP
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Lista:** número, de onde para onde, itens, situação (rascunho, em trânsito, recebida, cancelada), situação da NF-e e data.
- **Nova transferência:** escolhe a unidade de saída e a de destino e adiciona máquinas ou peças, vendo quanto tem na origem.
- **Itens:** quantidade, custo unitário (vem do cadastro) e número de série; avisa em vermelho quando não há estoque para enviar.
- **Prévia fiscal:** mostra o CFOP, o ICMS, o código de benefício e o IPI de cada item antes de emitir.
- **Enviar:** tira os itens do estoque da origem e deixa a transferência em trânsito.
- **Conferência antes de emitir:** confere o cadastro das unidades e dos produtos, o código de benefício, a situação tributária e o custo.
- **NF-e de transferência:** emitida pela Focus; se a SEFAZ recusar, o motivo aparece em português com o que fazer.
- **PIS/COFINS:** a nota sai sem débito nem crédito, na situação que o contador usa para transferência entre unidades.
- **DANFE:** abre a nota da transferência para imprimir e acompanhar a carga.
- **Chegada com a nota:** dá entrada no estoque do destino e registra a nota no livro de entradas, com o CFOP e o crédito de ICMS.
- **Sem duplicar:** se a nota já chegou pela busca da SEFAZ, a entrada liga as duas pela chave e não lança o estoque de novo.
- **Receber sem NF-e:** só com confirmação, avisando que a mercadoria não deveria viajar sem nota.
- **Cancelar:** cancela a transferência; se já saiu, volta para o estoque da origem.
- **Explicação do custo:** lembra como a lei pede o custo da mercadoria fabricada e da comprada (confirmar com o contador).
- **Unidade escolhida:** com SC ou SP no topo, mostra só as transferências que saem ou chegam nela.
- **Ligações:** as em trânsito aparecem no Painel da fábrica, e o frete delas aparece nos CT-e de Fretes e envios.
- **Quem usa:** financeiro, técnico e administrador criam e enviam; vendas consulta; Compras e Marketplaces não veem.

### Painel das máquinas

**Saiba quais máquinas produzir antes de faltar para vender.**

Como estão as máquinas: quantas vendemos e de quais modelos, quanto há pronto e em montagem (e para quantos meses dá no ritmo de venda), onde estão as vendidas, garantias a vencer, preventivas atrasadas e os modelos que mais voltam para a assistência. Tocar num modelo filtra o painel inteiro.

- **Tags:** MÁQUINAS · VENDAS · ESTOQUE
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras
- **Onde fica:** fora da lista do menu; abre por Botão "Painel das máquinas" na tela Máquinas (ou pela busca do menu)

O que a tela faz:

- **Cartão Máquinas vendidas:** quantas no período e de quantos modelos, com comparação e tendência; tocar abre Venda de Máquinas.
- **Cartão Faturamento com máquinas:** valor vendido e preço médio por máquina; tocar abre a Margem.
- **Cartão Prontas no estoque:** máquinas prontas, as em montagem e o valor a preço de custo.
- **Cartão Máquinas com clientes:** todas as vendidas (ERP e sistema anterior), as registradas em Garantias e quantas estão na garantia.
- **Gráfico de vendidas:** período atual comparado com o anterior (mês a mês no ano).
- **Modelos mais vendidos:** ranking com valor e preço médio; tocar num modelo filtra o painel inteiro.
- **Estoque × venda, modelo a modelo:** prontas, montando, vendidas em 90 dias, para quanto tempo dá e margem, com selo Sem máquina, Produzir, Em dia ou Parado.
- **Precisa de atenção:** modelo vendendo sem máquina, estoque para menos de 30 dias, reprovadas no teste do giga, OPs atrasadas e garantias a vencer.
- **Mais alertas:** preventivas atrasadas, vendidas sem registro em Garantias ou sem nº de série, modelos vendidos abaixo do custo e parados há 90 dias.
- **Onde estão as máquinas vendidas:** rosca por estado.
- **Garantias a vencer (30 dias) e Preventivas atrasadas:** listas com o cliente, a máquina, o nº de série e a data.
- **Voltam para a assistência (12 meses):** OS por modelo e a parte das vendidas que voltou; tocar filtra o painel.
- **Período e unidade:** hoje, 7 dias, 30 dias, mês ou ano; o estoque é o da unidade escolhida (SC, SP ou as duas).
- **Atalhos:** cadastro das máquinas, ordens de produção, teste do giga, garantias, assistência, vendas e margem, com avisos em número.
- **Onde abre:** botão "Painel das máquinas" na tela Máquinas e no Teste do giga.
- **Quem vê:** quem tem acesso a Produtos e estoque (vendas, financeiro, técnico, compras, marketplaces e administrador).

### Painel dos produtos

**Descubra o que vende, o que dá lucro e o que vai faltar.**

Produtos mais vendidos, curva ABC, parados, margem e o que vai faltar.

- **Tags:** PRODUTOS · CURVA ABC · REPOSIÇÃO
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras
- **Onde fica:** fora da lista do menu; abre por Botão "Painel dos produtos" em Produtos e estoque (ou pela busca do menu)

O que a tela faz:

- **Botões de tipo:** todos, peças de reposição, acessórios, componentes ou máquinas; o painel inteiro muda junto.
- **Cartão Vendido em produtos:** valor vendido no período, com comparação e tendência.
- **Cartão Lucro bruto:** quanto sobrou depois do custo dos produtos vendidos.
- **Cartão Dinheiro no estoque:** valor guardado no estoque a preço de custo.
- **Cartão Parado há 6 meses:** valor dos produtos que não vendem há seis meses.
- **Gráfico de vendas:** período atual × anterior (mês a mês no ano).
- **Precisa de atenção:** vai acabar antes da reposição, preço abaixo do custo, estoque negativo, à venda sem preço, sem NCM válido e sem custo.
- **Mais vendidos:** ranking por valor, com a quantidade e a margem de cada produto.
- **Vendas por categoria:** rosca; tocar numa categoria filtra o painel.
- **Curva ABC (12 meses):** os produtos que fazem a maior parte da venda (A), os médios (B) e os pequenos (C), com a lista de cada classe.
- **Vai acabar antes da reposição chegar:** no ritmo de venda dos últimos 90 dias, o que zera antes do prazo do fornecedor.
- **Parados há 6 meses:** os com mais dinheiro parado primeiro.
- **Cadastro preenchido:** % dos produtos com NCM, custo, preço, categoria, peso e medidas, foto e código de barras.
- **Período:** hoje, 7 dias, 30 dias, mês ou ano, comparado com o anterior.
- **Atalhos:** todos os produtos, peças, componentes, reposição, margem e painel gerencial.
- **Onde abre:** botão "Painel dos produtos" em Produtos e estoque.

### Peças à venda

**As peças que o cliente compra, prontas para vender em todo canal.**

Peças à venda (a tela que abre em Produtos e estoque): o que o cliente compra. Vão para o catálogo, os pedidos, o PDV e os anúncios, com preço, estoque em SC e SP, foto, código do fabricante e NCM.

- **Tags:** PEÇAS · CATÁLOGO · REPOSIÇÃO
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras
- **Onde fica:** fora da lista do menu; abre por Cartão "Peças à venda" em Produtos e estoque (ou pela busca do menu)

O que a tela faz:

- **Só peças de reposição e acessórios:** o que o cliente compra, separado das máquinas e dos componentes da fábrica.
- **Vai para as vendas:** aparece nos pedidos, no PDV, no catálogo do WhatsApp, na vitrine e nos anúncios dos marketplaces.
- **Lista:** foto, nome, código do fabricante, marca, categoria, preço com custo e margem, estoque em SC e SP, vendidos em 3 meses e NCM.
- **Pôr ou tirar do catálogo em lote:** marca várias peças de uma vez; avisa as que ainda não aparecem por falta de foto ou preço.
- **Preencher com IA (no cadastro, seção Anúncio):** do nome, da foto e do PDF do fornecedor saem título, palavras-chave, textos de venda, categoria, marca, modelo, campos técnicos e canais; você marca o que entra e salva.
- **Selos:** no catálogo, usada na produção (está na ficha técnica de alguma máquina), não vende, inativo e fora de linha.
- **Cadastro da peça:** código do fabricante (peça original), EAN, NCM, peso e medidas para o frete, embalagem padrão, fornecedores e compra mínima.
- **Catálogo e anúncio:** texto de venda para o WhatsApp, galeria, título, palavras-chave e descrição para o Google, com nota de 0 a 100.
- **Kits:** peça vendida como kit baixa os componentes do estoque e mostra quantos kits dá para montar.
- **Ficha, movimentação e histórico:** os mesmos botões de Produtos e estoque em cada linha.
- **Abas:** Qualidade, Anúncios, Categorias, Preços, Tabelas de preço e Contagem, como em Produtos e estoque.
- **Ações em lote:** ativar, inativar, mover para Máquinas ou Componentes, unificar repetidos, definir linha de comissão e exportar.
- **Sugestão de separação:** peças marcadas "não vende" são sugeridas para mover para Componentes de produção.
- **Onde abre:** cartão "Peças de reposição" em Produtos e estoque.

### Tornearia (usinadas)

**As peças usinadas na tornearia, numa lista só.**

Tornearia: as peças usinadas, com o marcador "Tornearia". A usinada que também vende aparece aqui e em Peças à venda.

- **Tags:** TORNEARIA · USINADAS · FÁBRICA
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras
- **Onde fica:** fora da lista do menu; abre por Cartão "Tornearia (usinadas)" em Produtos e estoque (ou pela busca do menu)

O que a tela faz:

- **Quem entra:** os produtos com o marcador "Tornearia" (cubos, eixos, flanges, separadores, peças da chave extratora, cilindros…).
- **Marcar ou tirar:** pelo marcador no cadastro do produto ou pela ação em lote; o marcador é da usuária e nunca some sozinho.
- **Também vende:** a usinada que o cliente compra aparece aqui e em Peças à venda.
- **Lista:** nome, códigos (nosso SKU e o de cada fornecedor), custo, estoque em SC e SP, vendidos em 3 meses e NCM.
- **Botões da linha:** ficha do produto, movimentar estoque e histórico, como nas outras abas.
- **Onde abre:** cartão "Tornearia (usinadas)" em Produtos e estoque.

### Insumos

**O que vai dentro das máquinas, separado do que se vende.**

Insumos: o que vai dentro das máquinas e não se vende avulso. Entram na ficha técnica, nas ordens de produção e nas necessidades de compra; a peça de reposição que também é usada na fábrica aparece com a etiqueta "também vende".

- **Tags:** INSUMOS · COMPONENTES · FICHA TÉCNICA · FÁBRICA
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras
- **Onde fica:** fora da lista do menu; abre por Cartão "Insumos" em Produtos e estoque (ou pela busca do menu)

O que a tela faz:

- **Só componentes de produção:** o que vai dentro das máquinas e não se vende avulso (não aparece no pedido nem no catálogo).
- **Também vende:** a peça de reposição que também é usada na fábrica aparece aqui com a etiqueta "também vende".
- **Ligado à fábrica:** entra na ficha técnica das máquinas, nas ordens de produção (peças que faltam) e nas necessidades de compra.
- **Lista:** nome, códigos, custo, estoque em SC e SP, vendidos em 3 meses e NCM, com aviso dos que estão no estoque mínimo.
- **Compra e reposição no cadastro:** fornecedor preferido, prazo de entrega, compra mínima, mínimo e máximo e o código do item em cada fornecedor.
- **Mínimo sugerido:** pelo consumo dos últimos 180 dias e o prazo do fornecedor, com folga.
- **Custo pela nota:** o custo de compra é atualizado na entrada da NF do fornecedor; mudar à mão pede o motivo.
- **Sugestão de separação:** peças marcadas "não vende" aparecem para conferir e mover para cá de uma vez.
- **Ações em lote:** mover para Peças ou Máquinas, ativar, inativar, unificar repetidos e exportar.
- **Abas:** Qualidade, Anúncios, Categorias, Preços, Tabelas de preço e Contagem, como em Produtos e estoque.
- **Botões da linha:** ficha do produto, movimentar estoque (com baixa fiscal) e histórico de alterações e movimentações.
- **Onde abre:** cartão "Insumos" em Produtos e estoque.

## Financeiro

Contas a pagar e a receber, aprovações, bancos e conciliação, gastos separados (combustível, marketplaces, impostos, tarifas, funcionários e quiosques) e o dinheiro entre contas e sócios.

Telas: [Painel do financeiro](#painel-do-financeiro) · [Contas a pagar e receber](#contas-a-pagar-e-receber) · [Aprovações](#aprovações) · [Bancos e conciliação](#bancos-e-conciliação) · [Gastos separados](#gastos-separados) · [Entre contas e sócios](#entre-contas-e-sócios) · [Auditoria financeira](#auditoria-financeira) · [Formas de pagamento](#formas-de-pagamento)

### Painel do financeiro

**Quanto tem, quanto entrou e saiu e quem deve, numa tela só.**

Quanto tem, quanto entra e quanto sai: saldos, contas da semana, inadimplência e despesas por categoria.

- **Tags:** SALDO · FLUXO DE CAIXA · INADIMPLÊNCIA
- **Quem pode abrir:** Administrador, Financeiro e Contador

O que a tela faz:

- **Período:** hoje, 7 dias, 30 dias, mês ou ano, sempre comparado com o período anterior do mesmo tamanho.
- **Resumo do topo:** quanto entrou, quanto saiu e o resultado do período, numa frase.
- **Botão Conta a pagar:** abre o lançamento de uma conta nova direto do painel.
- **Cartões corporativos:** gasto de hoje e do mês por categoria, compras que ainda precisam de nota no CNPJ da empresa e a NF-e que já chegou, casada pelo valor.
- **Botões do cartão:** Pedi a nota, Nota ok, Sem nota (com o motivo) e Pessoal, com a regra de cada gasto no Lucro Real. Cada pessoa vê o seu; o administrador, todos.
- **Saldo nos bancos:** a soma dos saldos das contas bancárias; tocar abre Bancos e conciliação.
- **Entrou e Saiu:** o dinheiro que passou nos bancos pelos extratos, sem as transferências entre as contas; sem extrato, valem as contas pagas e recebidas.
- **Vencido a receber:** quanto os clientes devem em atraso, quantas parcelas e quanto isso pesa no total a receber; tocar abre a Cobrança.
- **Quanto tem para pagar:** anel colorido com o total e cada tipo (transportadoras, fornecedores, folha, impostos, aluguel, serviços); tocar num tipo mostra só essas contas.
- **Ao lado do anel:** vencido, próximos 7 dias, falta aprovar e não pagar, para ver na hora o que aperta.
- **Entradas e saídas:** gráfico dia a dia (ou mês a mês, no ano) do que entrou e do que saiu.
- **Próximos 7 dias:** quanto vai entrar e quanto vai sair em cada dia, pelas contas em aberto.
- **Para onde foi o dinheiro:** rosca das saídas por categoria; tocar numa fatia filtra os maiores pagamentos.
- **Maiores pagamentos:** os seis maiores do período, com data, categoria e conta.
- **Precisa de atenção:** contas esperando o seu ok, vencidas ou a decidir, parcelas para cobrar, extrato para conciliar e notas de fornecedor para lançar.
- **Contas bancárias:** tabela com o que entrou, o que saiu e o saldo de cada conta no período.
- **Quem está devendo:** clientes com parcela vencida, quanto devem e há quantos dias venceu a mais antiga, com o botão Cobrar.
- **Há quanto tempo está atrasado:** o vencido por faixa (de 1 a 15 dias até mais de 90), para começar a cobrança pelos mais antigos.
- **Saldo e fluxo de caixa:** saldo de hoje, entradas e saídas previstas e o saldo previsto no fim do mês ou em 30 e 90 dias, com gráfico.
- **Avisos do fluxo:** o dia em que o saldo previsto fica negativo, a maior saída prevista e as contas vencidas ou seguradas que ficam fora da previsão.
- **Ir para:** atalhos para Contas, Cobrança, Bancos, DRE, Formas de pagamento e Auditoria, com o número de pendências de cada um.
- **Unidade:** os números seguem a unidade escolhida no alto da tela (SC, SP ou as duas).
- **Quem vê:** administrador, financeiro, vendas e contador; vendas vê só o que entra, sem contas a pagar. É a tela que abre ao entrar para o perfil financeiro.

### Contas a pagar e receber

**Todas as contas da empresa em ordem, do lançamento ao pagamento.**

Contas a pagar e a receber, contas fixas, recibos, boletos, régua de cobrança, plano de contas e DRE.

- **Tags:** CONTAS A PAGAR · COBRANÇA · DRE
- **Quem pode abrir:** Administrador, Financeiro e Contador

O que a tela faz:

- **Visão geral:** contas de hoje, da semana ou do mês, o que já entrou e saiu, o saldo previsto e o fluxo de caixa de 30 e 90 dias; tocar na conta registra a baixa.
- **Contas a receber:** lista em aberto, vencidas, pagas ou todas, por mês de vencimento, com nova conta, imprimir em PDF e exportar para Excel.
- **Cobrar no WhatsApp:** mensagem pronta com valor, vencimento, Pix copia e cola e o link da página do cliente com a segunda via.
- **Link de pagamento:** Pix pela InfinitePay ou cartão em até 12x pela InfinitePay ou pelo Mercado Pago; quando o cliente paga, a conta recebe a baixa sozinha.
- **Boleto com Pix do Banco Inter:** emite, copia a linha digitável e o Pix, manda no WhatsApp e cancela; quando o cliente paga, a baixa é sozinha.
- **Baixa:** registra pagamento ou recebimento com juros, multa, desconto ou parcial (o resto vira nova conta); estornar pede o motivo.
- **Cada conta:** anexos, histórico das alterações com o motivo, marcadores coloridos e divisão entre centros de custo.
- **Contas a pagar:** painel Quanto tem para pagar por tipo e o quadro em passos: 1 Falta aprovar, 2 A decidir, 3 Programadas, 4 Pagar hoje, 5 Pagas e Não pagar.
- **Quadro ou lista:** no computador, arrastar a conta para outra coluna paga, agenda ou marca não pagar; na lista, visões com contagem e o total no rodapé.
- **Aprovar ali mesmo:** faixa Sua vez de aprovar, botões Aprovar e Não em cada conta e Aprovar as completas. Sem aprovação, a conta não é paga.
- **Pagar hoje:** faixa verde com as contas do dia e o botão Registrar o pagamento de todas; as contas marcadas também vão em lote.
- **Conta nova a pagar:** fornecedor por busca, chave Pix do cadastro, forma de pagamento, mês do DRE e repetição: única, parcelada, semanal, mensal até anual.
- **Boleto lido:** colar a linha digitável preenche valor e vencimento, confere se o boleto já foi pago e calcula multa e juros do atraso.
- **Busca e filtros:** fornecedor, documento, nº da NF ou da OC; período por vencimento, emissão, pagamento ou competência; origem, categoria e marcador.
- **Origem da conta:** mostra de onde ela veio (nota de fornecedor, ordem de compra, fatura de frete, guia GNRE, devolução, comissão, conta fixa, extrato…).
- **Relatórios:** imprimir a lista, imprimir agrupado por fornecedor com o total de cada um e exportar para Excel.
- **Trava contra golpe:** fornecedor marcado como golpe aparece com aviso e a conta dele não pode ser paga.
- **Cobrança:** clientes em dia, a vencer e atrasados, a lista do dia para mandar pelo WhatsApp e as respostas que chegaram no WhatsApp oficial.
- **Régua de cobrança automática:** os e-mails saem sozinhos às 8h e o WhatsApp oficial manda sem clique; o que sai e quando se ajusta em Configurações.
- **Recibos:** de recebimento ou de pagamento, da conta paga (com a busca da conta) ou avulsos, em PDF de duas vias, com número próprio, cancelamento só com motivo, excluir (financeiro, fica na auditoria) e o histórico com datas, arquivos e a conta.
- **Contas a pagar por situação, com cores:** 1 A decidir (com a aprovação), 2 Programadas, 2.1 Pagar hoje, 2.2 Atrasadas, 2.3 Não pagar e 3 Pagas, em quadro ou lista.
- **Renegociadas:** acordo com o fornecedor em parcelas novas (ou só o registro da conversa), andamento das parcelas pagas e histórico com anotações, áudios, prints e arquivos.
- **Contas fixas (dentro de Contas a pagar):** aluguel, salários, mensalidades e contratos lançados sozinhos com antecedência, todo mês, a cada 2, 3 ou 6 meses ou todo ano, com a situação da próxima conta.
- **DRE:** lucro mês a mês por competência ou caixa, pelas notas ou pelas contas, com os extratos, por unidade e centro de custo, e exportação para Excel.
- **Quadros do DRE:** margem de contribuição, ponto de equilíbrio, SC × SP × consolidado, DRE × caixa e taxas e tarifas por canal de venda.
- **Plano de contas:** categorias pela linha do DRE, quanto cada uma movimentou, fixa ou variável, criar e desativar, e os centros de custo.
- **Quem vê:** vendas vê receber, cobrança e recibos; pagar, fixas, DRE e plano são do administrador e do financeiro. O contador vê, mas só consulta.

### Aprovações

**Nenhuma conta é paga sem passar por quem confere.**

Revisão das contas antes do contador (1ª e 2ª revisão e pendências); a conta a pagar só é paga depois de aprovada.

- **Tags:** REVISÃO · ALÇADA · CONTADOR
- **Quem pode abrir:** Administrador, Financeiro e Contador

O que a tela faz:

- **Indicadores:** sua vez, na 2ª revisão, aguardando documento, devolvidas e aprovadas no mês, com quantas o contador já validou.
- **Para revisar:** contas a pagar e a receber em revisão, em Minha vez ou Todas; marcar as que não têm pendência e aprovar várias de uma vez.
- **Pendências e devolvidas:** contas sem documento, com categoria fora do plano de contas ou com possível duplicidade, e as devolvidas para corrigir.
- **Aprovadas:** as últimas contas aprovadas, com quem fez a 1ª e a 2ª revisão.
- **Regras:** o administrador marca quem faz a 1ª e a 2ª revisão e o valor a partir do qual a conta vai para a 2ª revisão.
- **Aprovar:** um toque; com pendência, pede o porquê e a conta segue para a 2ª revisão.
- **Devolver:** manda de volta para quem lançou, com o que corrigir; depois de corrigida, o botão Já corrigi: reenviar.
- **Rejeitar:** cancela a conta em aberto com o motivo, que fica guardado no histórico.
- **1ª e 2ª revisão:** quem lançou não faz a 1ª; o administrador pode fazer qualquer uma, mas nunca as duas na mesma conta.
- **2ª revisão automática:** acima do valor da alçada, ao aprovar com pendência, no estorno, na alteração depois de aprovada e no lançamento corretivo.
- **Aprovação automática:** conta lançada pelo sistema (pedido, nota de fornecedor, tarifa, extrato) que passa nas conferências já entra aprovada.
- **Documentos:** anexar ali o boleto, a nota ou o recibo tira a pendência de conta sem documento.
- **Histórico:** quem aprovou, devolveu, rejeitou ou validou cada conta, com data e comentário.
- **Contador:** valida o que foi aprovado ou manda a dúvida pelo Painel do contador; a dúvida fica presa à conta até ser resolvida.
- **Trava no pagamento:** conta a pagar só é paga depois de aprovada; o mês só fecha com tudo aprovado e validado, ou com a justificativa escrita.
- **Quem vê:** quem acessa o financeiro, inclusive o contador para consultar; só o financeiro e o administrador aprovam.

### Bancos e conciliação

**O extrato do banco conferido com as contas, sem planilha.**

Contas bancárias, extratos (OFX, e-mail, Open Finance, Banco Inter) e conciliação com as contas lançadas.

- **Tags:** OFX · OPEN FINANCE · BANCO INTER
- **Quem pode abrir:** Administrador, Financeiro e Contador

O que a tela faz:

- **Painel do topo:** saldo nos bancos, quanto entrou e saiu no mês (comparado com o mês passado) e quantas linhas faltam conciliar.
- **Bancos:** cartão colorido de cada conta, separado por unidade (SC e SP), com o saldo pelo extrato, o saldo pelo ERP, a diferença e as pendências.
- **Saldo do banco:** compara o saldo que o próprio banco informou com o calculado pelo ERP e avisa quando não bate.
- **Nova conta e editar:** banco, nome, agência, conta, saldo inicial, selo no cartão (ex.: de quem é a conta) e quem pode mandar o extrato por e-mail.
- **Importar extrato:** arquivo OFX ou planilha CSV (ex.: InfinitePay) com as colunas conferidas; acha a conta pelo número e não repete o que já entrou.
- **Aviso de extrato repetido:** alerta antes de gravar quando o mesmo arquivo já foi importado em outra conta, e mostra contas com o extrato em dobro.
- **Extrato automático:** Open Finance (Pluggy), Banco Inter direto e extrato OFX por e-mail entram sozinhos; o botão leva a Configurações → Bancos.
- **Conciliação sozinha:** ao chegar o extrato, o ERP já liga as linhas que batem com contas lançadas e dá a baixa com a data do banco.
- **Resumo do extrato:** quadros por tipo (Pix recebidos, cartão, Pix enviados, funcionários, impostos, combustível, pedágio, tarifas…) que filtram a lista.
- **Linha a linha:** pendentes, com sugestão, divergentes, conciliados, transferências e ignorados, por conta, tipo e mês, com o total de entradas e saídas.
- **Sugestões:** par pronto pelo mesmo valor, data próxima e nome parecido; o botão Aprovar sugestões concilia todas de uma vez.
- **Conciliar uma linha:** ligar a uma conta a receber ou a pagar, lançar como receita ou despesa, marcar transferência entre contas ou ignorar com motivo.
- **Por favorecido:** as linhas pendentes juntas por quem recebeu ou pagou, para lançar numa categoria, ligada ao cadastro, ou ignorar o grupo inteiro.
- **Lembrar:** guarda a regra do favorecido e o extrato novo dele já chega com a sugestão pronta; avisa quando é sócio, empresa ligada ou outra conta da MF.
- **Desfazer:** a linha volta a ficar pendente, com motivo; se a conciliação tinha dado a baixa, a conta volta a ficar em aberto.
- **Quem vê:** administrador, financeiro e contador; só o administrador e o financeiro conciliam e cadastram contas.

### Gastos separados

**Cada tipo de gasto separado, somando todas as contas da empresa.**

Gastos acompanhados à parte, uma aba para cada: combustível por posto, compras no Mercado Livre, TikTok, Shopee e Amazon e tarifas de cartão, da Olist e dos bancos, de todas as contas. Impostos pagos ficam no Fiscal, pagamentos aos funcionários em Funcionários e quiosques em My Frost Sorveterias.

- **Tags:** COMBUSTÍVEL · MARKETPLACES · TARIFAS
- **Quem pode abrir:** Administrador, Financeiro e Contador

O que a tela faz:

- **Abas:** combustível, marketplaces e tarifas, cada uma com uma explicação curta no alto.
- **Mudaram de lugar (19/10):** impostos pagos no Fiscal, pagamentos aos funcionários em Funcionários → Pagamentos e quiosques em My Frost Sorveterias → Quiosques; os links antigos levam para lá.
- **Todas as contas juntas:** extratos dos bancos e cartões e contas pagas no ERP, sem contar duas vezes o mesmo pagamento.
- **Combustível:** gasto do período, abastecimentos pagos com a média, notas dos postos e postos no cadastro de fornecedores.
- **Combustível em detalhe:** gráfico mês a mês, ranking por posto e a lista dos abastecimentos, com filtro por mês e por conta.
- **Marketplaces:** compras no Mercado Livre, TikTok Shop, Shopee e Amazon, pelas notas das lojas e pelos pagamentos (Pix e cartão) nos extratos.
- **Pagamentos sem nota:** cada pagamento é ligado à nota de mesmo valor; o que ficou sem nota aparece para pedir à loja com o CNPJ da MF.
- **Marketplaces em detalhe:** total por marketplace, mês a mês, lojas que mais venderam, notas e pagamentos, com busca por loja, produto ou nº da nota.
- **Tarifas:** tarifas da Olist, da InfinitePay, de outras maquininhas e dos bancos (juros, IOF e multas), cada grupo com o seu total.
- **Filtros:** mês, conta bancária, busca e tocar num grupo ou cartão para ver só ele.
- **Exportar:** planilha Excel na aba de tarifas.
- **Endereços antigos:** os links salvos de combustível, compras em marketplaces e impostos abrem a aba certa daqui.
- **Quem vê:** quem acessa o financeiro; os números seguem a unidade escolhida no alto da tela.

### Entre contas e sócios

**O dinheiro entre contas e sócios separado das despesas da empresa.**

Dinheiro entre as contas da MF, com os sócios e com as empresas ligadas, separado do resto.

- **Tags:** SÓCIOS · EMPRESAS LIGADAS · TRANSFERÊNCIAS
- **Quem pode abrir:** Administrador, Financeiro e Contador

O que a tela faz:

- **Entre nossas contas:** Pix e TED de uma conta da MF para outra, com o que entrou, o que saiu e a diferença.
- **Cartão de cada sócio e empresa ligada:** quanto entrou na MF, quanto saiu e o saldo; tocar no cartão filtra o resto da tela.
- **Como reconhece:** pelo CPF ou CNPJ (mesmo cortado pelo banco), pelo nome como aparece no extrato e pelo mesmo valor saindo e entrando no mesmo dia ou no seguinte.
- **Aviso de diferença:** entre as contas da MF o que sai de uma entra na outra; se sobra diferença, avisa que falta extrato ou conta cadastrada.
- **Mês a mês:** barras do que entrou e saiu nos últimos 12 meses; tocar num mês filtra a tela.
- **Lançamentos:** data, quem, como foi reconhecido, descrição, conta, valor e situação na conciliação, com o total de entrou, saiu e saldo.
- **Filtros:** mês, busca na descrição ou na conta e escolha do grupo.
- **Sócios e empresas ligadas:** cadastro com nome, tipo, CPF ou CNPJ (matriz e filial juntas), nomes como aparecem no extrato e mostrar ou não no painel.
- **Exportar:** planilha Excel com os lançamentos filtrados.
- **Só dos extratos:** vem dos extratos dos bancos e não conta duas vezes o mesmo extrato importado em duas contas.
- **Usado em outras telas:** o mesmo cadastro ajuda o Painel pessoal e os Licenciados a reconhecer o dinheiro das empresas e dos sócios.
- **Quem vê:** administrador, financeiro e contador; só o administrador cadastra sócios e empresas, e o perfil de vendas não vê esta tela.

### Auditoria financeira

**Erros e riscos do financeiro achados antes de virarem prejuízo.**

Histórico de alterações, checklist do mês e exceções do financeiro.

- **Tags:** EXCEÇÕES · CHECKLIST · HISTÓRICO
- **Quem pode abrir:** Administrador, Financeiro e Contador

O que a tela faz:

- **Painel:** andamento do checklist do mês, exceções em aberto, alterações em 7 dias e exclusões em 30 dias; cada número abre a lista já filtrada.
- **Gráficos do painel:** alterações por dia, quem mais alterou, áreas mais alteradas, exclusões recentes e maiores mudanças de valor.
- **Checklist do mês:** perguntas por área (receber, pagar, caixa e bancos, vendas e estoque, categorias, acessos, produtos), respondidas mês a mês.
- **Conforme ou não:** ao lado de cada pergunta, os alertas automáticos ajudam a escolher o que conferir; o não conforme vira exceção para tratar.
- **Exceções do dinheiro:** o ERP procura sozinho contas duplicadas, pagamento sem documento, valor redondo, baixa sem extrato e saldo diferente do banco.
- **Exceções de controle:** mesma pessoa lançou e pagou, pagamento fora do fluxo, alteração depois do lançamento e linha do banco sem tratar há mais de 7 dias.
- **Exceções de recebimento:** sem origem, a menor, por conta de terceiros, pedido cancelado com parcela aberta, parcelas diferentes do pedido e OS sem cobrança.
- **Exceções de vendas e cadastro:** venda sem vendedor, entregue sem NF-e, desconto alto, pedido alterado depois de aprovado e NF de fornecedor sem lançamento.
- **Exceções de produtos:** produto duplicado, sem custo ou preço, estoque negativo e custo ou preço mudado à mão.
- **Exceções de acesso:** usuário que não entra há mais de 90 dias e administradores demais.
- **Faixas de atraso:** o vencido a receber e a pagar por tempo de atraso, no alto da aba Exceções.
- **Filtros das exceções:** busca por fornecedor, cliente, valor, documento ou responsável; por tipo, gravidade (alta, média, baixa) e situação.
- **Tratar:** situação (indício, erro confirmado, resolvido ou descartado), impacto, responsável, prazo e a prova do que foi feito.
- **Histórico de alterações:** tudo o que foi criado, mudado ou excluído, com quem, quando e os valores antes e depois; o termo buscado fica em amarelo.
- **Filtros do histórico:** período, pessoa, área, ação e faixa de valor; na exceção, Ver no histórico abre a alteração que a gerou.
- **Exportar:** planilha Excel do checklist, das exceções e do histórico.
- **Quem vê:** administrador, financeiro e contador.

### Formas de pagamento

**Condições e taxas de pagamento num lugar só, iguais em todo o ERP.**

Formas de pagamento como no Tiny: nome, meio (Pix, boleto, cartão, dinheiro…), condição (parcelas, intervalo e 1º vencimento) e custo (taxa % e tarifa por parcela). As vendas e as contas fixas escolhem daqui, e a taxa entra na margem.

- **Tags:** PIX · BOLETO · CARTÃO
- **Quem pode abrir:** Administrador, Financeiro e Contador
- **Onde fica:** fora da lista do menu; abre por Engrenagem no fim do menu → Configurações (ou pela busca do menu)

O que a tela faz:

- **Lista:** cada forma com o meio, a condição (parcelas e prazos), o custo e onde é usada.
- **Nome:** como a forma aparece na venda (ex.: Boleto 30/60/90).
- **Meio:** Pix, boleto, cartão, transferência, dinheiro, débito automático, cheque ou outro.
- **Usar em:** vendas e contas a pagar, só vendas e recebimentos ou só contas a pagar.
- **Condição:** número de parcelas, dias entre uma parcela e outra e em quantos dias vence a primeira (zero é à vista).
- **Custo:** taxa em % (ex.: cartão) e tarifa por parcela (ex.: boleto), que entram no cálculo da margem de cada venda.
- **Cai na conta:** a conta bancária em que o dinheiro dessa forma entra.
- **Ordem e ativa:** a ordem em que aparece nas listas e ativar ou inativar sem apagar.
- **Busca e filtros:** por situação (ativas ou inativas), por uso e por meio.
- **Ações em lote:** marcar várias e ativar ou inativar de uma vez, e marcadores coloridos.
- **Exportar:** planilha Excel da lista (ou o modelo em branco, quando está vazia).
- **Onde é usada:** vendas, PDV, contas a pagar, contas fixas, ordens de compra, cadastro do cliente e portal do representante.
- **Onde fica:** engrenagem no fim do menu → Configurações, e atalho no Painel do financeiro.
- **Quem vê:** quem acessa o financeiro; só o administrador e o financeiro cadastram e mudam.

## Fiscal

Notas fiscais emitidas e recebidas, painel fiscal, painel do contador e analista fiscal.

Telas: [Painel fiscal](#painel-fiscal) · [Notas fiscais](#notas-fiscais) · [Painel do contador](#painel-do-contador) · [Analista fiscal](#analista-fiscal) · [Impostos pagos](#impostos-pagos) · [Parcelamentos de impostos](#parcelamentos-de-impostos) · [Relatórios](#relatórios) · [Margem de contribuição](#margem-de-contribuição)

### Painel fiscal

**As notas e os impostos do período num só olhar.**

Indicadores fiscais: faturamento, impostos, CFOP, notas rejeitadas e as próximas obrigações do Lucro Real.

- **Tags:** PAINEL FISCAL · IMPOSTOS · CFOP
- **Quem pode abrir:** Administrador, Vendas, Financeiro e Contador

O que a tela faz:

- **Período:** hoje, 7 dias, 30 dias, mês ou ano; cada número compara com o período anterior do mesmo tamanho.
- **Unidade:** o seletor do menu mostra só SC, só SP ou as duas juntas.
- **Faturado em NF-e:** soma das notas de venda autorizadas, com a quantidade e a tendência; tocar abre a lista das autorizadas.
- **Impostos destacados:** total de ICMS, IPI, PIS, COFINS e IBS/CBS que saíram nas notas de venda e o peso sobre os produtos.
- **Compras (NF-e de fornecedores):** valor e quantidade das notas recebidas no período; tocar abre a lista das recebidas.
- **NFS-e (serviços):** notas de serviço autorizadas no período, também as feitas fora do ERP, e as rejeitadas para corrigir.
- **Obrigações do Lucro Real:** o que vence nos próximos 15 dias e o que está atrasado, com atalho para o calendário completo.
- **Gráfico vendas x compras:** colunas com as notas de venda e as de fornecedores ao longo do período.
- **Rosca dos impostos:** quanto de cada imposto saiu destacado nas notas de venda do período.
- **Situação das NF-e:** autorizadas, rejeitadas, na fila, canceladas e devoluções; cada quadro abre a lista já filtrada.
- **Por CFOP:** ranking dos tipos de operação; tocar num CFOP filtra a rosca dos impostos e os estados.
- **Para onde vendemos:** ranking dos estados (UF) que mais compraram em nota.
- **Precisa de atenção:** notas rejeitadas pela SEFAZ, presas na fila, notas de fornecedor a resolver e NFS-e rejeitadas, com o caminho.
- **Maiores fornecedores:** quem mais vendeu para a empresa no período, pelas notas recebidas.
- **Ir para:** atalhos para NF-e emitidas, notas de fornecedores, NFS-e, pendências fiscais, Painel do contador e Analista fiscal.
- **Botão Emitir NF-e:** abre a emissão de nota direto do painel, para quem pode emitir.
- **Aviso:** imposto destacado é o que saiu nas notas, não o que será pago; a apuração com os créditos fica com o contador.
- **Quem vê:** administrador, financeiro, vendas e contador; compras de fornecedores e obrigações só financeiro, contador e administrador.

### Notas fiscais

**Toda nota emitida e recebida num lugar só.**

NF-e emitidas e recebidas: emitir (com ou sem pedido), entrada, transferência, devolução, carta de correção, XML e marcadores.

- **Tags:** NF-E · SEFAZ · XML
- **Quem pode abrir:** Administrador, Vendas, Financeiro, Contador e Compras

O que a tela faz:

- **Emitidas (vendas):** abas Todas, Pendentes, Autorizadas, Canceladas, Devoluções, Teste e Excluídas, cada uma com a contagem.
- **Emitir NF-e:** nota de um pedido aprovado ou nota direta, de saída ou de entrada (conserto, garantia, máquina usada, comodato).
- **Conferência antes de enviar:** o ERP confere cliente, produtos e unidade e avisa se a nota sai valendo ou só como teste.
- **Nota aberta:** itens, impostos, DANFE, XML, carta de correção, cancelar em até 24 horas, NF de devolução e corrigir e reenviar a rejeitada.
- **Evolução de cada nota:** ícones de e-mail ao cliente, conta a receber, estoque, etiqueta, despacho e entrega; dá para filtrar pela etapa.
- **Nota direta:** depois de autorizada, lança a conta a receber em parcelas, baixa ou dá entrada no estoque e imprime as etiquetas.
- **GNRE automática:** nota para outro estado com DIFAL, FCP ou ICMS-ST gera sozinha a conta a pagar da guia; regra para conferir com o contador.
- **Reembolso de devolução:** na nota de devolução de venda, lança o valor a devolver ao cliente como conta a pagar, que passa pela aprovação.
- **Recebidas (fornecedores):** abas Todas, A resolver, Lançadas, Histórico, Devoluções e Canceladas, com filtro de compras em marketplace.
- **Buscar notas na SEFAZ:** traz as notas contra a empresa; o ERP dá ciência, lê o XML e, se ligado, lança contas a pagar e a entrada no estoque.
- **Nota de fornecedor aberta:** manifestação, itens e custos, preços de venda sugeridos, marcadores dos produtos e ligação com a ordem de compra.
- **Conferir itens das notas:** liga cada item do fornecedor ao produto do ERP uma vez só; as próximas notas desse item entram sozinhas.
- **NFS-e (serviços):** notas emitidas pelas OS, as recebidas de prestadores, importação por XML, ZIP ou relatório do Tiny e a configuração.
- **Serviço tomado:** lança o serviço contratado, com ou sem número de nota, já sem os impostos retidos, e vira conta a pagar com um toque.
- **Configurações da NF-e:** diagnóstico da emissão e o padrão de cada unidade (CFOP, ICMS, DIFAL, IPI, PIS/COFINS, IBS/CBS e transferência).
- **Regras de tributação:** exceções por estado, NCM, tipo de produto ou cliente, pela ordem de prioridade; conferir cada uma com o contador.
- **Compliance fiscal:** o que dá rejeição (NCM, cadastro, número pulado, manifestação atrasada) e a reforma tributária, com simulação estimada.
- **Busca e filtros:** por número, nome, CNPJ, chave, marcador, data, valor e estado, com a soma do que ficou na lista.
- **Marcadores:** etiquetas coloridas em uma ou em várias notas de uma vez, com filtro por marcador.
- **Exportar e importar:** planilha do que está na lista; XML ou .zip das notas antigas do Tiny e das notas de fornecedor.
- **Inutilizar e excluir:** números pulados são avisados à SEFAZ; nota com erro ou de teste sai das listas e fica guardada em Excluídas.
- **Lançar contas a vencer:** as parcelas futuras das notas antigas importadas viram contas a pagar, sem repetir.
- **Automático:** a Focus NF-e avisa autorização e rejeição; a cada 15 minutos o ERP busca notas de fornecedor e reenvia as que ficaram na fila.
- **Quem vê:** vendas emite, corrige e cancela; financeiro faz tudo; Compras vê só as de fornecedores; contador só consulta.
- **Quem muda a configuração:** o padrão da NF-e por unidade só o administrador; regras de tributação e NFS-e, também o financeiro.

### Painel do contador

**O fechamento do mês pronto para o contador, sem papelada.**

Situação do mês para o contador (pendências, conciliação dos bancos, fechamento e pacote de arquivos) e o calendário de obrigações do Lucro Real, com o que foi pago ou entregue.

- **Tags:** FECHAMENTO · LUCRO REAL · CONTADOR
- **Quem pode abrir:** Administrador e Contador

O que a tela faz:

- **Fechamento do mês:** escolha o mês e a unidade (SC ou SP) e veja a situação: aberto, com pendências, enviado ou fechado.
- **Números do mês:** NF-e emitidas e canceladas, notas recebidas, cartas de correção, inutilizações, recebimentos e pagamentos.
- **Baixar pacote:** XML das notas emitidas, canceladas e recebidas, cartas, inutilizações e planilhas por CFOP, de notas e de contas.
- **Enviar ao contador por e-mail:** manda o pacote na hora; o envio automático todo mês, no dia escolhido, liga em Configurações → Contador.
- **Fechar o mês:** contador ou administrador trava pagamentos e recebimentos do mês; com pendência, só fecha com justificativa escrita.
- **Reabrir:** só o administrador reabre um mês fechado, e o contador é avisado.
- **Pendências e divergências:** extrato sem conciliar, conta paga sem aprovação, dúvida sem resposta, nota sem conta, NF-e com erro, número pulado.
- **Comentar a pendência:** cada item leva à tela onde se resolve e aceita comentário, que vai para a conversa do mês.
- **Conciliação dos bancos:** quanto do extrato de cada conta da unidade já foi conferido no mês.
- **Resultado do mês (gerencial):** receita, custos, despesas e resultado contra o mês anterior e o mesmo mês do ano passado; não é o balancete.
- **Saídas e entradas por CFOP:** valor das notas de venda com ICMS, IPI, PIS e COFINS por tipo de operação e as compras por CFOP do fornecedor.
- **Lançamentos do mês:** pagos e recebidos, separando o que a empresa aprovou e o que o contador validou, com filtros.
- **Validar ou perguntar:** o contador valida um a um ou todos os aprovados de uma vez, ou abre uma dúvida presa ao lançamento.
- **Lançamento corretivo:** com o mês fechado, o financeiro corrige com um lançamento novo ligado ao original, que passa pela aprovação.
- **Conversa com o financeiro:** mensagens do mês entre o contador e a empresa, marcadas como resolvidas quando tratadas.
- **Documentos do fechamento:** anexar guias, balancete e apurações de cada mês.
- **Calendário de obrigações:** guias e declarações do Lucro Real da empresa e de cada unidade, mês a mês, em grade e em lista por dia.
- **Marcar obrigação:** paga ou entregue (data, valor, número da guia), não se aplica com o motivo, ou desfazer; atrasadas antigas à parte.
- **Ajustar prazos:** início do acompanhamento, IRPJ anual ou trimestral e dias de ICMS, EFD e ISS por unidade; é estimativa, conferir com o contador.
- **Prazo e base legal:** cada obrigação mostra o prazo, a lei e uma dica; as marcadas "confirmar com o contador" dependem de regra local.
- **Contabilidade:** escritório e quem procurar em cada setor, com WhatsApp e e-mail, busca "quem procurar para…" e e-mails recebidos de lá.
- **Quem vê:** administrador, financeiro e contador; o contador entra direto aqui, só consulta, valida e fecha o mês, e não vê a aba Contabilidade.

### Analista fiscal

**Ache erros e formas legais de pagar menos imposto.**

Auditoria fiscal, apuração estimada e estratégias legais para pagar menos imposto, para conferir com o contador.

- **Tags:** IMPOSTOS · AUDITORIA · ECONOMIA
- **Quem pode abrir:** Administrador e Contador

O que a tela faz:

- **Resumo do analista:** diz quantas vendas, compras e contas a pagar dos últimos 12 meses conferiu e quantos problemas e ideias achou.
- **Mês final da análise:** escolha até que mês olhar; vale a unidade do menu (SC, SP ou as duas juntas).
- **Indicadores:** problemas para corrigir, alertas para conferir, economia possível por ano (estimada) e o imposto estimado do mês.
- **Conferência fiscal:** cada problema com o que fazer, quem faz, o valor envolvido e o botão Abrir, que leva às notas ou contas apontadas.
- **O que confere:** notas com erro, vendas sem nota, compras sem manifestação ou sem XML, contas sem categoria, NCM, IPI, DIFAL e transferências.
- **Está certo:** lista do que foi conferido e está em ordem.
- **Deduções (modo avançado):** checklist do que faz o gasto virar despesa dedutível no Lucro Real, como CT-e nos fretes e prestador com CNPJ.
- **Pagamentos sem documento:** saídas dos extratos sem nota ligada, separadas por tipo (Pix para pessoa, para empresa, boletos), com o risco.
- **Baixas de estoque:** registrar perda, quebra, defeito de fornecedor, furto, uso interno, sucata ou amostra com o documento que a lei pede.
- **Crédito sobre fretes:** estimativa do crédito de PIS/COFINS dos CT-e pagos pela empresa, para confirmar com o contador.
- **Pagar menos imposto:** estratégias legais com a economia estimada por ano, o porquê, o passo a passo, quem faz e a base legal.
- **Situação de cada estratégia:** aplicar, avaliar com o contador ou já aplica, com os avisos de atenção.
- **Apuração do mês:** para ICMS, IPI, PIS, COFINS e DIFAL, o débito das vendas, o crédito das compras e o saldo; tudo é estimativa.
- **Créditos das compras:** ICMS e IPI vêm do XML das notas de fornecedor; compras sem o XML completo ficam de fora e são avisadas.
- **Despesas com crédito:** energia, aluguel, fretes e manutenção do mês que geram crédito de PIS/COFINS.
- **IRPJ e CSLL estimados:** só entram na conta quando o financeiro tem pelo menos 10 dos últimos 12 meses lançados.
- **Real x Presumido:** compara o imposto do ano nos dois regimes com o lucro do ERP; é estimativa, e a escolha é feita com o contador.
- **Rotina simples:** seis hábitos (confirmar compras na SEFAZ, categoria certa, regras de tributação…) com atalho para cada tela.
- **Copiar para o contador:** resumo pronto para colar no WhatsApp ou no e-mail.
- **Baixar relatório:** planilha com conferência, economia, apuração e regime, para revisar com o contador.
- **Aviso:** é um assistente automático; os valores são estimativas para conversar com o contador, que faz a apuração oficial.
- **Quem vê:** administrador, financeiro e contador.

### Impostos pagos

**Todo imposto pago, de todas as contas, num lugar só.**

Impostos pagos de todas as contas, por esfera (federal, estadual, municipal e veículos): total, mês a mês e a lista das guias, com exportação para o Excel.

- **Tags:** IMPOSTOS · GUIAS · FISCAL
- **Quem pode abrir:** Administrador, Financeiro e Contador

O que a tela faz:

- **Esferas:** federal, estadual, municipal e veículos, cada uma com o seu total.
- **Mês a mês:** quanto saiu de imposto em cada mês.
- **Lista das guias:** data, descrição, conta e valor, com busca e filtro por mês e por conta.
- **Todas as contas juntas:** extratos dos bancos e contas pagas no ERP, sem contar duas vezes o mesmo pagamento.
- **Parcelamentos:** os impostos renegociados ficam na tela Parcelamentos, ao lado.
- **Exportar:** planilha do Excel.
- **Quem vê:** quem acessa o financeiro.

### Parcelamentos de impostos

**Nenhuma parcela de imposto esquecida, nenhum parcelamento perdido.**

Parcelamentos de impostos (Receita Federal, PGFN, SEFAZ SC e SP, prefeitura): parcelas pagas e a vencer, quem pagou cada uma com o comprovante, avisos antes do vencimento e risco de cancelar o parcelamento.

- **Tags:** PARCELAMENTOS · IMPOSTOS · VENCIMENTOS
- **Quem pode abrir:** Administrador e Contador

O que a tela faz:

- **Órgãos:** Receita Federal, PGFN, SEFAZ SC, SEFAZ SP, prefeitura e outros, cada um com a sua cor.
- **Indicadores:** saldo em aberto, próximo vencimento, parcelas atrasadas e o que foi pago por fora da conta da empresa.
- **Alerta vermelho:** aparece quando há parcelas atrasadas no limite em que o órgão pode cancelar o parcelamento.
- **Para pagar:** lista das atrasadas e das que vencem nos próximos 60 dias, com o botão Registrar pagamento.
- **Cartão de cada parcelamento:** modalidade, número, adesão, saldo, valor da parcela, próxima, quando termina e o risco.
- **Quadradinhos das parcelas:** um por parcela, na cor da situação (paga, atrasada, vence logo, a vencer ou paga por terceiros).
- **Risco de cancelar:** em dia, atenção, risco alto ou pode ser cancelado, pelas parcelas atrasadas; regras para conferir com o contador.
- **Registrar pagamento:** data, valor da guia e quem pagou (empresa, outra empresa, conta pessoal ou contador), com o comprovante anexado.
- **Pago por terceiros:** o ERP lembra de mandar o comprovante ao contador, que define como lançar.
- **Novo parcelamento:** órgão, modalidade, número, unidade, valor, número de parcelas, regra de vencimento e as parcelas já pagas antes.
- **Prévia das parcelas:** o ERP gera datas e valores na hora; ao editar, pode recalcular só as que estão em aberto.
- **Correção pela Selic:** marca os parcelamentos em que a guia do mês vem maior que a parcela original.
- **Filtros:** ativos, atrasados ou vencendo, quitados e encerrados, todos, e por órgão.
- **Pedir a lista ao contador:** mensagem pronta para copiar, pedindo todos os parcelamentos e os PDFs.
- **Exportar:** planilha do Excel com os parcelamentos e todas as parcelas.
- **Avisos automáticos:** o financeiro recebe aviso 7 e 2 dias antes, no dia, 1 dia depois e toda semana de atraso.
- **Nada é apagado:** parcela que sobra fica anulada e parcelamento encerrado só muda de situação.
- **Quem vê:** financeiro e administrador cadastram e registram; o contador consulta.

### Relatórios

**Os números do período prontos para ver e exportar.**

Relatórios de faturamento, DRE e fluxo de caixa, com exportação.

- **Tags:** RELATÓRIOS · DRE · FLUXO DE CAIXA
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Período:** últimos 3, 6 ou 12 meses, de uma unidade ou das duas juntas; os números mudam a cada venda, pagamento e OS concluída.
- **Vendas no período:** total e quantidade, contando também as vendas que só existem na nota antiga do Tiny.
- **Ticket médio:** o valor médio de cada venda.
- **Margem bruta dos produtos:** quanto sobra da venda depois do custo do produto, em porcentagem.
- **Saldo previsto (8 semanas):** a receber menos a pagar nas próximas semanas, com o que já está vencido mostrado à parte.
- **Vendas por mês:** gráfico de colunas do período.
- **Produtos que mais faturaram:** ranking com valor e quantidade vendida.
- **Fluxo de caixa:** a receber e a pagar semana a semana nas próximas 8 semanas.
- **Resultado simplificado (DRE):** vendas, assistência, custo, lucro bruto, despesas e comissões; é gerencial e não substitui o contador.
- **Propostas comerciais:** enviadas, abertas pelo cliente, conversão, valor ganho, perdido e em aberto e tempo médio de resposta.
- **Por que perdemos:** motivos das propostas recusadas e os concorrentes citados.
- **Vendedores:** quanto cada um vendeu e recebeu, com o número de pedidos e de propostas ganhas.
- **Exportar:** planilha do Excel com uma aba para cada quadro da tela.
- **Quem vê:** administrador e financeiro.

### Margem de contribuição

**Saiba quanto sobra de verdade em cada venda.**

Margem de contribuição por venda, canal, produto, vendedor, cliente e unidade.

- **Tags:** MARGEM · LUCRO · CUSTOS
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Período:** escolha de que mês até que mês olhar; vale a unidade escolhida no menu.
- **Canal:** filtra WhatsApp, telefone, presencial, representante, loja virtual, proposta, marketplace, balcão ou vendas do Tiny.
- **Indicadores:** receita, custos variáveis e a margem de contribuição em reais e em porcentagem da receita.
- **Da receita à margem:** barras mostram quanto vai para impostos, custo do produto, comissões, frete pago e taxas de pagamento.
- **Impostos:** os destacados na NF-e; venda sem nota autorizada usa estimativa pelo cadastro da unidade, marcada com asterisco.
- **Custo, comissão, frete e taxa:** custo atual do cadastro, comissão pelas regras do vendedor, frete do envio e taxa da forma de pagamento.
- **Por venda:** cada venda com cliente, data, canal e a margem.
- **Por produto, canal, vendedor, cliente e unidade:** a mesma conta agrupada, para achar o que dá lucro e o que dá prejuízo.
- **Ordenar:** por margem em reais, margem em porcentagem ou receita.
- **Barra em cada linha:** mostra a margem em porcentagem e marca em vermelho a venda que deu prejuízo.
- **Vendas do Tiny:** notas antigas sem pedido entram com os impostos da nota, sem vendedor, frete e taxa; avisa os itens sem custo.
- **Exportar:** planilha do Excel com a visão escolhida.
- **Quem vê:** administrador e financeiro.

## Gestão

Decisões e organização: painel gerencial, relatórios, margem e troca do Tiny.

Telas: [Painel gerencial](#painel-gerencial) · [Comissões](#comissões) · [Metas de vendas](#metas-de-vendas)

### Painel gerencial

**Veja onde a empresa cresce, onde trava e o que fazer.**

Painel para decidir: curva ABC, clientes parados, tendências, gargalos e metas.

- **Tags:** DECISÃO · CURVA ABC · METAS
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Vendas juntas:** soma as vendas do ERP e as notas antigas do Tiny, sem testes, devoluções, remessas e transferências.
- **Vendas do mês:** até hoje, contra o mesmo período do mês passado e o mesmo mês do ano passado.
- **Vendas no ano e últimos 12 meses:** comparação com o período anterior, número de vendas e ticket médio.
- **Clientes que compraram:** nos últimos 12 meses, com quantos são novos, quantos estão em risco e quantos estão inativos.
- **Onde a operação está travando:** orçamentos parados, vendas sem nota, pedidos parados na expedição, OS antigas e compras atrasadas.
- **Mais gargalos:** cotações paradas, contas a receber e a pagar vencidas, produtos abaixo do mínimo e estoque parado; cada um abre a tela.
- **Gráfico:** vendas mês a mês dos últimos 12 meses contra o mesmo mês do ano anterior.
- **Curva ABC de produtos:** classes A, B e C pelo que mais vende, no período de 3 meses a todo o histórico, com exportar para Excel.
- **Curva ABC de clientes:** quem mais compra, no mesmo período, com exportar e o botão para abrir a ficha do cliente.
- **Clientes parados:** em risco (demorando a voltar) ou inativos (mais de 1 ano sem comprar), com o total já comprado e a última compra.
- **Tendências:** produtos em alta e em queda nos últimos 90 dias contra os 90 anteriores.
- **Estoque parado:** produtos sem venda há 6 meses, com o valor a custo e a data da última venda.
- **Metas:** meta x realizado da empresa, ranking dos vendedores, regiões e estados, projeção pelos dias úteis e o cadastro das metas.
- **Unidade:** o seletor do menu mostra só SC, só SP ou as duas juntas.
- **Quem vê:** administrador e financeiro.

### Comissões

**Comissão certa, calculada sozinha e paga sem planilha.**

Comissões de vendedores e representantes: % por vendedor, por categoria e por linha de produtos, calculadas item a item.

- **Tags:** COMISSÃO · VENDEDORES · REPRESENTANTES
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Abas:** Comissões, Vendedores e representantes, % por categoria e Linhas de produtos (as três últimas, só para o financeiro).
- **Comissão automática:** escolhido o vendedor no pedido, a comissão sai sozinha, item a item, pelas regras dele.
- **Quando sai:** no recebimento (a cada parcela paga), no faturamento (na aprovação) ou misto (uma parte na aprovação e o resto nas parcelas).
- **Cartões por vendedor:** quanto cada um tem a pagar e quanto já recebeu; tocar filtra a lista.
- **Lista:** data, vendedor, pedido e cliente, base, %, valor e situação (a pagar, no contas a pagar, paga ou cancelada).
- **Filtros:** vendedor, situação e mês das comissões.
- **Pagar:** marcar as comissões de um vendedor e gerar uma conta a pagar com vencimento; ao dar baixa nela, as comissões ficam pagas.
- **Imprimir e Exportar:** relatório em PDF e planilha com os filtros escolhidos.
- **Cancelamento:** pedido cancelado cancela a comissão ainda não paga; mudar vendedor ou % num pedido aprovado refaz as não pagas.
- **Cadastro do vendedor:** dados, endereço pelo CEP, contato, unidade, % geral, quando libera e se paga ou não sobre o frete.
- **Terceirizado:** com "pagar só com a NF dele", a conta da comissão só é paga com o nº da NF; a chave Pix já vai junto.
- **Login e portal:** o vendedor ligado ao seu usuário vê as próprias comissões; o administrador cria o acesso do representante ao portal.
- **% por categoria:** % para todos ou exceção de um vendedor; em branco herda, e a subcategoria usa o % da categoria-mãe.
- **Ordem das regras:** vendedor na categoria, depois linha do produto, depois categoria e, por fim, o % geral; o % digitado no pedido vale acima de tudo.
- **Linhas de produtos:** comissão fixa, comissão que cai conforme o desconto dado (por faixas) ou linha só para agrupar.
- **Quem vê:** vendas (só as próprias comissões), financeiro e administrador (todas, com o pagamento).

### Metas de vendas

**Saber cedo se a meta do mês vai ser batida e quanto falta.**

Metas de vendas por vendedor, estado e região, com projeção do mês e ranking.

- **Tags:** METAS · RANKING · PROJEÇÃO
- **Quem pode abrir:** Administrador e Vendas

O que a tela faz:

- **Mês e unidade:** escolhe o mês e a unidade (ou todas juntas) para ver as metas.
- **Meta da empresa:** cartões com a meta, o realizado, o % atingido e a projeção do mês.
- **De onde vem a meta:** cadastrada ou somada dos vendedores, dos estados ou das regiões.
- **Comparação com o ano anterior:** o realizado mostra se subiu ou caiu contra o mesmo período do ano passado.
- **Barra colorida:** vermelho abaixo de 70%, amarelo de 70% a 99% e verde com a meta batida.
- **Projeção:** o ritmo até hoje levado aos dias úteis do mês, com quanto falta vender por dia útil.
- **Ranking dos vendedores:** cada um com a barra da meta e a projeção do mês.
- **Meta x realizado mês a mês:** gráfico dos últimos 12 meses da empresa.
- **Regiões e estados:** cada região com a sua barra e os estados com o realizado e a meta.
- **Cadastrar metas:** empresa, cada vendedor, cada região e cada estado; em R$, com metas opcionais de máquinas e de margem.
- **Copiar do mês anterior:** traz as metas do mês passado com um % de aumento.
- **Exportar:** planilha com uma aba para cada quadro da tela.
- **Como é contado:** vendas aprovadas no dia da aprovação e notas sem pedido; devoluções descontam e cancelados ficam fora.
- **Regras do vendedor:** venda sem vendedor fica com o da carteira do cliente; o estado é o do destino da nota ou do cliente.
- **Visão do vendedor:** vê só a própria meta, o realizado, a projeção, quanto falta por dia útil e a evolução mês a mês.
- **Quem vê:** vendas (só a própria meta), financeiro e administrador (todas, e cadastram).

## Funcionários

Funcionários da MF: equipe, pasta de documentos de cada um e pagamentos.

Telas: [Equipe](#equipe) · [Pasta de documentos](#pasta-de-documentos) · [Admissão e saída](#admissão-e-saída) · [Férias e ponto](#férias-e-ponto) · [Recibos da equipe](#recibos-da-equipe) · [Pagamentos da equipe](#pagamentos-da-equipe)

### Equipe

**A equipe organizada, com contratos, salários e documentos.**

Funcionários: dados pessoais, contrato, salário, documentos e ligação com o usuário do ERP.

- **Tags:** RH · EQUIPE · SALÁRIOS
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Cartões de abertura:** Funcionários (na ativa, com técnicos e férias), Ex-funcionários, Prestadores de serviço (PJ/MEI), Sem carteira (autônomos) e No INSS (afastados); tocar no cartão filtra a lista.
- **Salários:** soma dos salários brutos da equipe por mês.
- **Aniversariantes do mês:** quem faz aniversário e em que dia.
- **Experiência vencendo:** avisa o fim dos 45 e dos 90 dias de experiência que caem nos próximos 15 dias.
- **Cadastro:** cargo, setor, unidade, vínculo (CLT, estágio, PJ, sócio…), situação, admissão e jornada.
- **Dados pessoais e contato:** documentos para a admissão e o eSocial, WhatsApp, e-mail, endereço pelo CEP e contato de emergência.
- **Salário e pagamento:** salário bruto, dia do pagamento, Pix, banco e benefícios.
- **Assistência técnica:** marca quem faz assistência para aparecer como técnico na OS, com a CNH e a validade.
- **Ligações:** ao usuário do ERP e ao cadastro de vendedor, para as comissões.
- **Desligamento:** data e motivo; a pessoa sai da equipe ativa e o histórico fica.
- **Pasta de documentos:** no fim da ficha, cada documento numa divisão (contrato, exames, férias, holerites, atestados, outros).
- **Busca, filtros e ordem:** por situação, setor, vínculo e técnicos; ordenar por nome, tempo de casa ou maior salário.
- **Marcadores:** etiquetas coloridas em uma ou em várias pessoas, com filtro.
- **Exportar:** planilha da equipe com o tempo de casa de cada um.
- **Lançar salários:** cria as contas a pagar do mês, uma por pessoa, pelo valor bruto e sem repetir; depois ajustar ao líquido da folha.
- **Contato rápido:** WhatsApp, telefone e e-mail direto da lista.
- **Quem vê:** administrador e financeiro (salário e CPF são dados sensíveis); excluir, só o administrador.

### Pasta de documentos

**A pasta de cada funcionário, com tudo guardado e separado.**

Pasta de documentos de cada funcionário: contrato, exames, férias, holerites, atestados e outros.

- **Tags:** RH · DOCUMENTOS · PASTA
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Quadro da equipe:** cada pessoa numa linha e quantos documentos ela tem em cada divisão.
- **Divisões:** contrato, exames, férias, holerites, atestados, ponto e outros.
- **Sem contrato:** avisa quantas pessoas da equipe ainda não têm o contrato guardado.
- **Abrir a pasta:** clicar na pessoa mostra as divisões dela para guardar, abrir ou apagar arquivos.
- **Guardar:** arrastar o arquivo para a divisão ou usar Guardar (PDF, fotos, planilhas; até 20 MB cada).
- **Mudar de divisão:** trocar a divisão de um arquivo guardado no lugar errado.
- **Importar pasta:** escolher no computador uma pasta com uma subpasta por pessoa e, dentro, uma por divisão; mostra o resumo e guarda tudo de uma vez, sem repetir o que já está guardado.
- **Desligados:** a pasta de quem saiu continua guardada; marque Mostrar desligados para ver.
- **Quem vê:** administrador e financeiro; os arquivos ficam num lugar privado e abrem por link temporário.

### Admissão e saída

**O que falta na admissão e na saída de cada funcionário.**

Admissão e saída: o que falta no cadastro e na pasta de cada funcionário.

- **Tags:** RH · ADMISSÃO · SAÍDA
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Admissão (na ativa):** CPF, cargo, data de admissão, Pix ou conta, contato de emergência e contrato na pasta.
- Registrados (CLT, experiência, estágio, aprendiz, temporário): também PIS, CTPS e ASO na pasta.
- **PJ, autônomo e sócio:** sem PIS, CTPS nem ASO.
- **Saída (desligados):** data de saída, motivo e documentos de saída na pasta.
- **Só quem tem pendência:** mostra primeiro quem tem mais coisas faltando; desmarque para ver todos.
- **Completar:** na ficha da pessoa (Equipe) ou guardando o documento na Pasta de documentos.

### Férias e ponto

**As férias de cada um em dia e a folha de ponto guardada.**

Férias e ponto: períodos de férias de cada funcionário registrado, o que já tirou e a folha de ponto na pasta.

- **Tags:** RH · FÉRIAS · PONTO
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Quem aparece:** quem tem carteira assinada (CLT, experiência, estágio, aprendiz, temporário); desligados com Mostrar desligados.
- **Períodos:** a cada 12 meses de casa, 30 dias de férias para tirar nos 12 meses seguintes.
- **Situação de cada período:** em aquisição, a tirar, vence logo (até 60 dias do limite), vencida ou tirada.
- **Primeiro da lista:** quem tem o limite mais perto.
- **Lançar férias:** período, início, dias de férias e dias vendidos (até 10), sem passar do saldo; mostra a volta ao trabalho.
- **Apagar:** tira as férias lançadas por engano, depois de confirmar.
- **Ponto:** a folha de ponto do mês fica na divisão Ponto da Pasta de documentos.

### Recibos da equipe

**Os recibos dos funcionários, separados do Financeiro.**

Recibos de pagamento aos funcionários (fora do Financeiro), com PDF um a um ou em lote.

- **Tags:** RH · RECIBOS · PAGAMENTOS
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Quais aparecem:** recibos de pagamento de conta da folha ou pró-labore, ou com o recebedor no cadastro de funcionários.
- **Fora do Financeiro:** esses recibos saem de Financeiro → Recibos e ficam só aqui.
- **Quem vê:** administrador e financeiro (o banco não mostra a outros papéis).
- **Busca e filtros:** número, nome, referência, tipo e mês.
- **PDF:** um a um ou todos da lista num arquivo só, para assinar de uma vez.
- **Cancelar ou excluir:** com motivo; a exclusão fica na auditoria.

### Pagamentos da equipe

**O que foi pago a cada funcionário, em todas as contas.**

Pagamentos aos funcionários em todas as contas, reconhecidos pelo nome como aparece no Pix.

- **Tags:** RH · PAGAMENTOS · EXTRATOS
- **Quem pode abrir:** Administrador e Financeiro

O que a tela faz:

- **Pagamentos nos extratos:** Pix e transferências para a equipe em todas as contas da MF.
- **Reconhecimento pelo nome:** liga o pagamento à pessoa pelo nome do cadastro como aparece no Pix.
- **Por pessoa e por mês:** quem recebeu mais no período primeiro e o total de cada mês.
- **Filtros:** conta, período, pessoa e busca na descrição.
- **Exportar:** planilha dos pagamentos do período.
- **Sem cadastro:** se ninguém estiver em Equipe, avisa para cadastrar com o nome como aparece no Pix.
- **Quem vê:** administrador e financeiro.

## Configurações

Pela engrenagem no fim do menu: empresa e marca, usuários e permissões, importação de dados e categorias.

Telas: [Configurações](#configurações-1) · [Documentos](#documentos) · [Importar dados](#importar-dados) · [Troca do Tiny](#troca-do-tiny) · [Scrum das equipes](#scrum-das-equipes) · [Automações](#automações) · [Usuários e permissões](#usuários-e-permissões) · [Categorias e marcadores](#categorias-e-marcadores)

### Configurações

**Ajuste o ERP ao jeito da empresa, assunto por assunto.**

Empresa e marca, unidades, recebimentos, NF-e, textos padrão, avisos, backup e as demais configurações.

- **Tags:** AJUSTES · EMPRESA · AUTOMAÇÕES
- **Quem pode abrir:** Só a conta master
- **Onde fica:** fora da lista do menu; abre por Engrenagem no fim do menu (ou pela busca do menu)

O que a tela faz:

- **Painel de cartões:** cada assunto num cartão com a situação dele (certo ou o que falta); tocar abre a página do assunto.
- **Precisa de atenção:** logo faltando, unidade sem CNPJ ou IE, Pix faltando, produto sem foto, backup atrasado e contador sem e-mail.
- **Acessos e listas:** atalhos para Usuários e permissões, Importar dados, Formas de pagamento e Documentos.
- **Empresa e marca:** dados gerais, logo, ícone, cores e o cabeçalho dos PDFs, com prévia.
- **Unidades:** matriz e filial com CNPJ, IE, CNAE e endereço; Conferir com a Receita mostra campo a campo o que está diferente.
- **Recebimentos e taxas:** Pix, banco e InfinitePay de cada unidade, multa e juros, link do cartão pelo Mercado Pago e custo de cada meio.
- **Bancos e extratos:** contas bancárias e o extrato que chega sozinho pelo Open Finance, pela API do Banco Inter e por OFX no e-mail.
- **Orçamentos e garantia:** validade, layout da proposta, garantia e preventiva e os textos do pedido, OP, OC, OS, NF-e e ficha do cliente.
- **Descontos:** desconto máximo por tipo de venda; acima disso o PDV e o pedido pedem a senha do administrador; lista das aprovações.
- **Comissões:** percentual padrão do vendedor; as regras por vendedor e categoria ficam na tela Comissões.
- **Catálogo e vitrine:** quais produtos aparecem, prévia da loja, unidade que recebe os pedidos e os links do catálogo do WhatsApp e do Google.
- **Pedidos e expedição:** NF-e automática, link de pagamento ao aprovar, venda sem estoque, quando o pedido entra na expedição e etiquetas.
- **Conferência de risco:** vendas por cartão ou link ganham pontos; acima do limite o despacho espera o financeiro aprovar.
- **Notas fiscais:** presença do comprador, aviso automático da Focus NF-e, entrada e contas automáticas das notas de compra e impostos.
- **Cobrança automática:** régua por e-mail e WhatsApp na criação, antes, no dia e depois do vencimento e no pagamento, e o WhatsApp oficial.
- **Avisos automáticos:** robô do Telegram da equipe (cada um escolhe o que recebe) e e-mails automáticos para os clientes.
- **Caixa de e-mail:** liga o e-mail da empresa para ler e responder dentro do ERP.
- **Contador:** dados do escritório de contabilidade e envio automático do fechamento do mês no dia escolhido.
- **Categorias e marcadores:** categorias dos produtos e etiquetas coloridas de todos os cadastros.
- **Dados e backup:** situação do backup diário automático, planilha com todos os dados e apagar dados de teste (só o administrador).
- **Quem vê:** só o administrador; o financeiro também abre Bancos e extratos, e financeiro e vendas abrem a Cobrança automática.

### Documentos

**Todo arquivo da empresa achado em segundos, num lugar só.**

Todos os anexos (pedidos, OS, clientes, contas, produtos) num lugar só.

- **Tags:** ANEXOS · ARQUIVOS · EMPRESA
- **Quem pode abrir:** Administrador, Vendas, Contador, Marketplaces e Compras

O que a tela faz:

- **Documentos da empresa:** área para contrato social, alvarás, certidões e outros papéis gerais.
- **Anexar:** arrastar os arquivos ou usar o botão; PDF, fotos e planilhas de até 20 MB cada.
- **Lista de tudo o que foi anexado no ERP:** arquivo, onde está, tamanho e data, do mais novo para o mais antigo.
- **Origens:** pedidos e propostas, OS, clientes, fornecedores, produtos, contas, notas de fornecedor, compras, máquinas vendidas e fechamento do contador.
- **Busca:** pelo nome do arquivo.
- **Filtro "onde":** mostra só os anexos de um tipo (ex.: só de clientes ou só de contas a pagar).
- **Abrir:** o arquivo abre numa aba nova por um link seguro que vale poucos minutos; os arquivos ficam guardados em local privado.
- **Apagar:** só quem enviou ou o administrador, com confirmação.
- **Onde fica:** Configurações → Acessos e listas e a busca do menu.
- **Quem vê:** todos os perfis da empresa, inclusive contador, expedição, marketplaces e compras.

### Importar dados

**Traga dados do Tiny, planilhas e extratos sem digitar.**

Planilhas, XML, extratos e dados do Tiny e da My Frost, num lugar só.

- **Tags:** IMPORTAÇÃO · TINY · PLANILHAS
- **Quem pode abrir:** Só administrador
- **Onde fica:** fora da lista do menu; abre por Engrenagem no fim do menu → Configurações (ou pela busca do menu)

O que a tela faz:

- **Cartões por grupo:** notas fiscais, cadastros, produtos, vendas, bancos e bases antigas; cada um diz para qual tela os dados vão.
- **Notas emitidas no Tiny:** XML ou .zip das NF-e de venda antigas, guardadas como histórico com o XML para o contador.
- **Notas de fornecedores:** XML ou .zip que o fornecedor mandou; as anteriores ao ERP ficam como histórico e as novas viram contas e estoque.
- **Clientes, fornecedores e transportadoras:** planilha de contatos do Tiny; quem já existe pelo CPF/CNPJ é atualizado, sem duplicar.
- **Produtos do Tiny:** planilha com descrição, códigos, NCM, preços, fornecedores e saldo inicial.
- **Kits do Tiny:** a composição de cada kit; mostra o que foi achado no cadastro e grava só os kits marcados.
- **Propostas do Tiny:** planilhas de propostas comerciais antigas, gravadas só com a confirmação do administrador.
- **Pedidos de venda do Tiny:** histórico completo pela API, com itens e ligado às notas; mostra quantos já estão no ERP e o motivo se o Tiny recusar.
- **Extrato do banco:** arquivo OFX ou CSV para conferir com as contas em Bancos e conciliação.
- **Base da My Frost:** clientes, máquinas e peças da empresa anterior; ninguém recebe mensagem e só grava com a confirmação.
- **Tiny pela API:** cadastros, produtos com estoque e contas em aberto direto do Tiny; pausa quando o Tiny pede e continua depois.
- **Data de cadastro e recebimentos do Tiny:** traz o "cliente desde" e as contas já pagas no Tiny, sem duplicar, para a conciliação achar o Pix.
- **Resumo antes de gravar:** as importações de planilha mostram o que entra e o que fica de fora antes de salvar.
- **Quem vê:** administrador e financeiro; cada cartão aparece só para quem pode fazer aquela importação (Tiny pela API e My Frost, só o administrador).

### Troca do Tiny

**Troque o Tiny pelo ERP com plano, prazos e progresso medido.**

Plano da troca do Tiny: etapas, prazos, responsáveis e o uso do ERP.

- **Tags:** IMPLANTAÇÃO · TINY · PLANO
- **Quem pode abrir:** Só administrador

O que a tela faz:

- **Indicadores:** notas emitidas pelo ERP x pelo Tiny em 14 dias, vendas no ERP em 7 dias, pessoas que já entraram e banco conferido.
- **Progresso:** quantas etapas foram feitas, a barra de andamento e a próxima etapa com prazo e responsável.
- **Fase 1, arrumar a casa:** cadastros, estoque, pessoas e impostos certos antes de virar.
- **Fase 2, vendas, notas e financeiro só no ERP:** o Tiny fica só para consulta.
- **Fase 3, fábrica e assistência:** compras, produção, estoque de SC e SP e ordens de serviço.
- **Fase 4, desligar o Tiny:** histórico guardado e assinatura cancelada.
- **Andamento medido:** a etapa mostra o número real do ERP (itens contados, produtos sem NCM ou custo, clientes incompletos) e fica verde quando cumpre.
- **Abrir:** o link em cada indicador leva à tela onde se resolve.
- **Marcar como feito:** financeiro e administrador marcam e desmarcam cada etapa; ficam a data e quem fez.
- **Atrasadas:** etapa não feita com o prazo vencido aparece em vermelho.
- **Mudar prazos e responsáveis:** o administrador edita a data e quem faz cada etapa.
- **Importar dados:** atalho para trazer planilhas, XML e contas do Tiny.
- **Quem vê:** administrador e financeiro.

### Scrum das equipes

**Cada equipe entrega um pouco toda semana, sem perder o foco.**

Scrum de cada equipe (ERP Line, Produção, Assistência, Vendas e Financeiro): backlog na ordem de prioridade, sprints de 1 ou 2 semanas com objetivo, quadro A fazer → Fazendo → Revisão → Feito, daily com impedimentos, revisão e retrospectiva ao encerrar, e painel com burndown, velocidade e pontos por pessoa. As Ideias do Sobre o ERP Line viram itens do backlog do ERP Line. No item, o assistente preenche os campos, detalha a descrição, monta tarefas, critérios de aceite, cenários e casos de teste, mostra o que já existe parecido e resume os comentários.

- **Tags:** SCRUM · SPRINT · EQUIPES
- **Quem pode abrir:** Administrador, Vendas, Marketplaces e Compras

O que a tela faz:

- **Equipes lado a lado:** ERP Line, Produção, Assistência, Vendas e Financeiro, com a sprint, pontos feitos, ritmo e backlog.
- **Ritmo da sprint:** no ritmo, adiantada, atrasada ou sem pontos; a equipe da pessoa aparece como "minha".
- **Faixa da equipe:** sprint em andamento, datas, dias úteis que restam e o objetivo.
- **Como usar o Scrum:** passo a passo em palavras simples e exemplos prontos de cada equipe que vão para o backlog com um toque.
- **Quadro:** A fazer → Fazendo → Revisão → Feito; arrastar no computador e usar as setas no celular.
- **Backlog:** tudo o que falta fazer, na ordem de prioridade; anotar rápido, subir, descer e mandar para a sprint.
- **Trazer das Ideias:** na equipe ERP Line, as Ideias do Sobre o ERP Line viram itens do backlog.
- **Item:** título, tipo (história, tarefa, problema ou melhoria), pontos de esforço, responsável, situação, descrição e critério de pronto.
- **Assistente do item:** Preencher (completa tipo, pontos, responsável, descrição e critério vazios pelo histórico das equipes), Detalhar (descrição organizada a partir do título), Tarefas, Critérios de aceite, Cenários (Dado / Quando / Então) e Casos de teste com passou/falhou; tudo é rascunho, com Desfazer, e só grava no Salvar.
- **Parecidos:** enquanto se escreve o título, mostra itens de qualquer equipe, Ideias e entregas das Atualizações que já tratam do mesmo assunto, para não repetir trabalho.
- **Comentários da equipe no item, com "Resumir a conversa":** o que foi decidido, o que está travado, as perguntas sem resposta e os próximos passos.
- **Sprints:** planejar com objetivo, datas e itens; iniciar; e ver o histórico das anteriores.
- **Encerrar a sprint:** revisão do que foi entregue e retrospectiva (bom, melhorar, ações); o que não terminou volta ao backlog.
- **Daily:** cada pessoa diz o que fez, o que vai fazer e o que a impede; mostra quem respondeu, quem falta e os impedimentos.
- **Painel:** pontos da sprint, ritmo, dias úteis restantes, velocidade média, backlog em pontos e impedimentos abertos.
- **Gráficos:** burndown da sprint, velocidade planejado × feito e pontos por pessoa.
- **Equipe:** membros, dono do produto, scrum master, tamanho da sprint (1 ou 2 semanas) e cor; só o administrador muda.
- **Quem vê:** todos da empresa, menos o contador e o representante externo.

### Automações

**Tudo o que o ERP faz sozinho, por área, e se está em dia.**

Tudo o que o ERP faz sozinho, por área (financeiro, notas, vendas, cadastros, avisos, equipe e IA, sistema): quando roda, se está em dia e as próximas automações na fila.

- **Tags:** AUTOMÁTICO · IA · SAÚDE
- **Quem pode abrir:** Só a conta master

O que a tela faz:

- **Indicadores:** quantas automações rodam sozinhas, quantas estão em dia, com problema (falhou ou atrasada) e desligadas.
- **Por área:** financeiro e bancos, notas e impostos, vendas e Mercado Livre, cadastros, avisos e cobrança, equipe e IA, sistema e segurança.
- **Cada automação:** o que faz em português, quando roda (horário de Brasília), quando rodou pela última vez e as falhas das últimas 24 horas.
- **Atalho Abrir:** leva à tela onde aparece o resultado da automação (extrato, notas, anúncios, anotações).
- **Conferir agora:** lê de novo a situação de todas, na hora.
- **Próximas automações:** o que já foi pedido para a IA do dia a dia e está na fila ou sendo feito (Sobre → Pedidos).
- Detalhes técnicos (erros, funções e backup) continuam no Sobre → Monitor; a carteira pessoal só aparece para a conta master.

### Usuários e permissões

**Cada pessoa vê só o que precisa, com o acesso sob controle.**

Quem acessa o ERP: papel principal e adicionais (vendas, financeiro, técnico, contador, expedição, marketplaces, compras), unidade, função, contato e foto. Senha provisória com troca obrigatória no primeiro acesso, ligação com o cadastro de vendedor, o que cada papel pode fazer e o que cada perfil vê no menu.

- **Tags:** ACESSOS · SENHAS · PERFIS
- **Quem pode abrir:** Só a conta master
- **Onde fica:** fora da lista do menu; abre por Engrenagem no fim do menu → Configurações (ou pela busca do menu)

O que a tela faz:

- **Acessos agora:** quem está usando o ERP, quantos entraram hoje, os acessos em 7 dias e quem não entra há 30 dias.
- **Registro dos acessos:** data e hora de entrada, até quando ficou, aparelho, navegador e endereço de internet, por pessoa e período.
- **Avisos da lista:** quem está com senha provisória, quem ainda não entrou e o alerta quando só há um administrador ativo.
- **Lista de usuários:** foto, função, e-mail, telefone, papéis, unidade, vendedor ligado e último acesso, com busca e filtro de ativos.
- **Novo usuário:** nome, e-mail, função, telefone, papel principal, papéis adicionais e unidade em que trabalha.
- **Papéis:** administrador, vendas, financeiro, técnico, contador, expedição, marketplaces, compras e representante externo.
- **Com esse acesso, vê:** ao escolher o papel, o ERP mostra na hora as telas que a pessoa vai abrir.
- **Senha provisória:** gerada pelo ERP e trocada pela pessoa no primeiro acesso; os dados saem prontos para copiar ou mandar pelo WhatsApp.
- **Nova senha:** o administrador define outra senha provisória quando alguém esquece a sua.
- **Ligações:** à ficha de funcionário (documentos, banco e Pix) e ao cadastro de vendedor (comissões).
- **Representante externo:** convite para o portal, onde ele vê só os próprios pedidos, clientes e comissões.
- **Foto:** tocar na bolinha põe ou troca a foto; no celular abre a câmera.
- **Bloquear acesso:** desmarcar "acesso liberado" impede a entrada e guarda o histórico.
- **Mandar aviso:** o megafone manda um aviso direto para a pessoa; há também o botão do WhatsApp.
- **Proteções:** ninguém tira o próprio acesso de administrador e sempre fica ao menos um administrador ativo.
- **Perfis, o que aparece no menu:** o administrador mostra ou esconde cada tela, ou a área inteira, para cada perfil.
- **O que pode criar ou alterar:** tabela com as ações permitidas a cada papel (emitir NF-e, contas a pagar, estoque…).
- **Histórico:** o cadastro de cada usuário mostra as alterações feitas nele.
- **Quem vê:** só o administrador.

### Categorias e marcadores

**Tudo organizado com categorias e etiquetas coloridas.**

Categorias e marcadores coloridos de todos os cadastros.

- **Tags:** CATEGORIAS · MARCADORES · ORGANIZAÇÃO
- **Quem pode abrir:** Só administrador
- **Onde fica:** fora da lista do menu; abre por Engrenagem no fim do menu → Configurações (ou pela busca do menu)

O que a tela faz:

- **Marcadores:** etiquetas coloridas usadas em clientes, fornecedores, produtos, vendas, OS, compras, produção, contas e notas.
- **Criar ou editar marcador:** nome, cor e ícone, com prévia de como fica.
- **Desativar:** o marcador desativado some dos cadastros e da lista, sem ser apagado.
- **Uso nas listas:** em cada tela, botão de etiqueta na linha, filtro por marcador e marcar vários de uma vez.
- **Marcador que vira relatório:** as notas de compra com o marcador Quiosques alimentam a aba Quiosques de Gastos separados.
- **Categorias dos produtos:** a mesma lista do Estoque, com subcategorias ("Categoria > Sub") e quantos produtos há em cada uma.
- **Nova categoria e busca:** criar categorias e procurar pela descrição.
- **Renomear:** troca a categoria em todos os produtos dela de uma vez.
- **Tirar da lista:** só quando a categoria não tem mais nenhum produto.
- **Também em outros lugares:** Estoque → Categorias e o botão ao lado do campo Categoria no cadastro do produto.
- **Quem vê:** o administrador abre a página; as categorias só muda quem pode editar produtos.

## Páginas abertas por link

Páginas que clientes, fornecedores e representantes abrem por um link, sem entrar no ERP.

### Proposta comercial

O cliente vê a proposta com fotos, garantia e condições e aprova ou recusa (com o motivo). Ao aprovar, o pedido já fica aprovado no ERP.

- **Quem recebe:** O cliente, quando a proposta é enviada
- **Onde a equipe gera o link:** Vendas → abrir o orçamento → Proposta comercial → Enviar por e-mail, Link no WhatsApp ou Copiar link

### Página do cliente

Contas em aberto, Pix copia e cola e segunda via do boleto: o link que vai na régua de cobrança e nas mensagens de cobrança.

- **Quem recebe:** O cliente com conta a receber
- **Onde a equipe gera o link:** Clientes → abrir o cliente → Ver como o cliente vê (ou a cobrança no Financeiro, que já leva o link)

### Ficha cadastral

O cliente confere os dados, corrige o que mudou e assina a ficha; o ERP guarda a assinatura com data, hora e o comprovante.

- **Quem recebe:** O cliente que precisa assinar ou atualizar o cadastro
- **Onde a equipe gera o link:** Clientes → abrir o cliente → Assinatura da ficha → WhatsApp, E-mail ou Copiar

### Máquina do cliente

Manuais, dicas de manutenção, garantia e o botão para chamar a assistência, da máquina que o cliente comprou.

- **Quem recebe:** O dono da máquina, depois da venda
- **Onde a equipe gera o link:** Clientes → abrir o cliente → Assistência → máquina → Copiar link (ou Máquinas → ficha do modelo)

### Cotação do fornecedor

O fornecedor informa preço, prazo, frete e condições de cada item; a resposta cai na comparação da cotação no ERP.

- **Quem recebe:** O fornecedor convidado para cotar
- **Onde a equipe gera o link:** Compras → Cotações → abrir a cotação → copiar o link de cada fornecedor

### Vitrine de peças

Catálogo das peças com preço e foto, cadastro do cliente e carrinho (é o link dos produtos no catálogo do WhatsApp).

- **Quem recebe:** Qualquer pessoa
- **Onde a equipe gera o link:** Configurações → Catálogo do WhatsApp e Google Shopping → Abrir a vitrine

### Portal do representante

O representante entra com o login dele e vê só os próprios pedidos, orçamentos, carteira de clientes e comissões.

- **Quem recebe:** O representante externo, com login próprio
- **Onde a equipe gera o link:** Comissões → Vendedores e representantes → botão Portal no representante (cria o login dele; só ele entra no portal, o seu login abre o ERP)

## Processos passo a passo

Os mesmos esquemas da tela Sobre o ERP Line → Esquema: cada processo em poucos passos, quem faz e a tela onde acontece.

### Vendas (processos)

#### Venda do começo ao fim

Do orçamento ao dinheiro conciliado e ao mês fechado com o contador.

1. **Orçamento** (pelo WhatsApp ou proposta) — Vendas · tela Venda de Peças
2. **Cliente aprova** (pelo link da proposta) — Cliente
3. **Venda aprovada** (Pix, boleto, cartão ou link) — Vendas · tela Venda de Peças
4. **NF-e emitida** (com o valor da venda) — Fiscal · tela Notas fiscais
5. **Separar e embalar** — Expedição · tela Separação e embalagem
6. **Envio e rastreio** — Logística · tela Fretes e envios
7. **Entregue** — Logística · tela Fluxo de pedidos
8. **Pagamento recebido** (conta a receber baixada) — Financeiro · tela Contas a pagar e receber
9. **Conciliado no banco** — Financeiro · tela Bancos e conciliação
10. **Mês fechado** — Contador · tela Painel do contador

#### Proposta pelo link

O cliente recebe a proposta, abre, aprova e o pedido já fica aprovado no ERP.

1. **Orçamento pronto** (itens, frete e pagamento) — Vendas · tela Venda de Peças
2. **Enviar a proposta** (WhatsApp ou e-mail) — Vendas · tela Venda de Peças
3. **Cliente abre o link** (vendas recebe o aviso) — Cliente
4. **Aprova ou recusa** (recusa pede o motivo) — Cliente
5. **Pedido aprovado** (sem digitar de novo) — O ERP sozinho · tela Venda de Peças
6. **Link de pagamento** (Pix ou cartão) — O ERP sozinho · tela Venda de Peças

#### Venda de máquina

Da proposta da máquina à máquina funcionando no cliente, com garantia e preventiva contadas.

1. **Proposta da máquina** — Vendas · tela Venda de Máquinas
2. **Venda aprovada** (pelo link ou na conversa) — Cliente
3. **Ordem de produção** (se não houver pronta) — O ERP sozinho · tela Produção
4. **Montagem** (etapas e peças) — Técnico · tela Produção
5. **Teste do giga** (aprovada para sair) — Técnico · tela Teste do giga (REG-006)
6. **NF-e emitida** — Fiscal · tela Notas fiscais
7. **Entrega e instalação** — Logística · tela Fretes e envios
8. **Máquina na ficha** (garantia e preventiva) — O ERP sozinho · tela Clientes
9. **Página da máquina** (manuais pelo WhatsApp) — Assistência

#### Venda com NF de outra empresa

Quando a unidade não tinha como emitir e a empresa ligada emitiu a nota da venda.

1. **Venda aprovada** — Vendas · tela Venda de Peças
2. **Outra empresa emite** (a nota sai fora do ERP) — Fiscal
3. **NF de outra empresa** (colar a chave no pedido) — Vendas · tela Venda de Peças
4. **Pedido entregue** (sai de "falta a nota") — O ERP sozinho · tela Venda de Peças
5. **Máquina na ficha** (garantia pela data da NF) — O ERP sozinho · tela Clientes
6. **Conferir com o contador** (acerto entre empresas) — Contador · tela Analista fiscal

#### Venda no Mercado Livre

A venda paga entra sozinha, a nota e o rastreio voltam para o Mercado Livre e o dinheiro é conciliado.

1. **Cliente compra** (no anúncio do ML) — Cliente
2. **Venda entra no ERP** (cliente e itens prontos) — O ERP sozinho · tela Loja online e marketplace
3. **NF-e emitida** — Fiscal · tela Notas fiscais
4. **NF vai para o ML** (sozinha, a cada 10 min) — O ERP sozinho · tela Loja online e marketplace
5. **Separar e etiquetar** — Expedição · tela Separação e embalagem
6. **Rastreio** — O ERP sozinho · tela Loja online e marketplace
7. **Dinheiro liberado** (Mercado Pago) — Financeiro · tela Contas a pagar e receber
8. **Conciliado no banco** — Financeiro · tela Bancos e conciliação

#### Venda de balcão (PDV)

O cliente chega na loja, compra a peça e sai com o comprovante.

1. **Abrir o PDV** (em outra aba) — Vendas · tela PDV (venda de balcão)
2. **Buscar a peça** (nome, código ou leitor) — Vendas · tela PDV (venda de balcão)
3. **Cliente e desconto** (acima da regra: senha) — Vendas · tela PDV (venda de balcão)
4. **Receber** (Pix, cartão ou dinheiro) — Vendas · tela PDV (venda de balcão)
5. **Estoque baixa** — O ERP sozinho · tela Produtos e estoque
6. **Nota e comprovante** — Fiscal · tela Notas fiscais

#### Cliente novo no cadastro

O cadastro passo a passo, conferido na Receita, sem repetir quem já existe.

1. **Quem é o cliente** (CPF ou CNPJ) — Vendas · tela Clientes
2. **Conferir na Receita** (nome e endereço certos) — O ERP sozinho · tela Clientes
3. **Já existe?** (aviso de já cadastrado) — O ERP sozinho · tela Clientes
4. **Contato e endereço** (endereço pelo CEP) — Vendas · tela Clientes
5. **Assinar a ficha** (na hora ou por link) — Cliente
6. **Abrir a venda** — Vendas · tela Venda de Peças

#### Comissão do vendedor

Da venda com vendedor à comissão paga, calculada sozinha e sem planilha.

1. **Venda com vendedor** (ou o da carteira do cliente) — Vendas · tela Venda de Peças
2. **Comissão calculada** (item a item, pelas regras) — O ERP sozinho · tela Comissões
3. **Comissão liberada** (na aprovação ou no pagamento) — O ERP sozinho · tela Comissões
4. **Gerar a conta** (marcar as do vendedor) — Financeiro · tela Comissões
5. **Aprovação** — Diretoria · tela Aprovações
6. **Comissão paga** (a baixa marca como paga) — Financeiro · tela Contas a pagar e receber
7. **Vendedor confere** (vê só as próprias) — Vendas · tela Comissões

#### Cliente acompanha a entrega

O cliente sabe onde está o pedido sem precisar perguntar.

1. **Pedido despachado** — Expedição · tela Separação e embalagem
2. **Código de rastreio** (preenchido na lista) — Logística · tela Rastreio das entregas
3. **E-mail ao cliente** (sozinho, com o código) — O ERP sozinho · tela Rastreio das entregas
4. **WhatsApp pronto** (com a previsão e o link) — Logística · tela Rastreio das entregas
5. **Passou da previsão?** (aparece em destaque) — Logística · tela Rastreio das entregas
6. **Entregue** — Logística · tela Fluxo de pedidos

### Financeiro (processos)

#### Cobrança sem esquecer ninguém

Da conta a receber ao dinheiro no banco, com lembretes automáticos.

1. **Conta a receber** (nasce da venda) — O ERP sozinho · tela Contas a pagar e receber
2. **Lembrete antes** (régua pelo WhatsApp) — O ERP sozinho · tela Configurações
3. **Página do cliente** (Pix e 2ª via no link) — Cliente
4. **Cliente paga** — Cliente
5. **Baixa automática** (InfinitePay ou Inter) — O ERP sozinho · tela Contas a pagar e receber
6. **Atrasou? Cobrar** (mensagem pronta) — Financeiro · tela Contas a pagar e receber
7. **Conciliado no banco** — Financeiro · tela Bancos e conciliação

#### Conta a pagar

Do boleto ou da nota do fornecedor ao pagamento aprovado e conferido no extrato.

1. **Boleto ou NF chega** (ou a busca automática) — Financeiro · tela Contas a pagar e receber
2. **Conta a pagar** (categoria e vencimento) — Financeiro · tela Contas a pagar e receber
3. **Aprovação** (sem ok, não paga) — Diretoria · tela Aprovações
4. **Pagar ou agendar** (em lote, se quiser) — Financeiro · tela Contas a pagar e receber
5. **Comprovante anexado** — Financeiro · tela Contas a pagar e receber
6. **Conciliado no banco** — Financeiro · tela Bancos e conciliação

#### Extrato conciliado

Cada linha do banco ligada à sua conta, para o saldo do ERP bater com o do banco.

1. **Extrato entra** (banco, OFX ou e-mail) — O ERP sozinho · tela Bancos e conciliação
2. **ERP sugere** (conta, venda ou regra) — O ERP sozinho · tela Bancos e conciliação
3. **Aprovar em lote** — Financeiro · tela Bancos e conciliação
4. **Resolver os que sobram** (divergentes) — Financeiro · tela Bancos e conciliação
5. **Saldo bate** — Financeiro · tela Bancos e conciliação
6. **Pronto para o contador** — Contador · tela Painel do contador

#### Fechamento do mês

O que precisa estar certo para o contador fechar o mês sem pedir nada de volta.

1. **Bancos conciliados** — Financeiro · tela Bancos e conciliação
2. **Notas conferidas** (emitidas e recebidas) — Fiscal · tela Notas fiscais
3. **Pendências zeradas** — Financeiro · tela Auditoria financeira
4. **Pacote do mês** (XML e planilhas) — O ERP sozinho · tela Painel do contador
5. **Contador confere** — Contador · tela Painel do contador
6. **Mês travado** (ninguém muda depois) — Contador · tela Painel do contador

#### Frete do CT-e à conta paga

Da cotação do frete à fatura da transportadora conferida e paga.

1. **Cotar o frete** (mensagem pronta) — Vendas · tela Fretes e envios
2. **Aprovar e coletar** (agendar a coleta) — Logística · tela Fretes e envios
3. **CT-e chega** (busca a cada 15 min) — O ERP sozinho · tela Fretes e envios
4. **Montar a fatura** (a soma dos CT-e confere) — Financeiro · tela Fretes e envios
5. **Conta a pagar** — Financeiro · tela Contas a pagar e receber
6. **Aprovação** — Diretoria · tela Aprovações
7. **Conciliado no banco** — Financeiro · tela Bancos e conciliação

#### De onde veio a entrada

Cada dinheiro que entra nos bancos da MF ligado à venda, ao cliente ou à conta certa.

1. **Extrato entra** (banco, Open Finance ou OFX) — O ERP sozinho · tela Bancos e conciliação
2. **ERP reconhece** (Pix, cartão, boleto ou regra) — O ERP sozinho · tela Bancos e conciliação
3. **Ligar à venda** (conta a receber baixada) — Financeiro · tela Bancos e conciliação
4. **Entre contas e sócios** (não conta como venda) — O ERP sozinho · tela Entre contas e sócios
5. **Entrada grande sem dono** (a dona anota de quem é) — Diretoria
6. **Pronto para o contador** — Contador · tela Painel do contador

#### Gasto no cartão da empresa

Cada compra no cartão corporativo com a nota certa ou o motivo de não ter.

1. **Compra no cartão** — Todos
2. **Pedir a nota** (botão Pedi a nota) — Financeiro · tela Início
3. **NF chega e liga** (pelo valor da compra) — O ERP sozinho · tela Notas fiscais
4. **Sem nota? Motivo** (Sem nota ou Pessoal) — Financeiro · tela Início
5. **Gasto separado** (combustível, marketplaces) — O ERP sozinho · tela Gastos separados
6. **Conciliado no banco** — Financeiro · tela Bancos e conciliação

### Fiscal (processos)

#### Como a nota pega o imposto

De onde vêm o CST, a alíquota e a redução de cada item da NF-e.

1. **Item na venda** (NCM e origem do cadastro) — Vendas · tela Venda de Peças
2. **Padrão da unidade** (Configurações da NF-e) — O ERP sozinho · tela Notas fiscais
3. **1ª regra que combina** (Regras de tributação) — O ERP sozinho · tela Notas fiscais
4. **Conferência** (antes de emitir) — O ERP sozinho · tela Notas fiscais
5. **SEFAZ autoriza** (pela Focus) — Fiscal · tela Notas fiscais
6. **Analista fiscal** (confere e avisa) — Contador · tela Analista fiscal

#### Nota do fornecedor

A nota de compra chega sozinha, entra no estoque com o custo certo e vira conta a pagar.

1. **SEFAZ avisa** (busca automática) — O ERP sozinho · tela Notas fiscais
2. **Conferir os itens** (com o pedido de compra) — Compras · tela Notas fiscais
3. **Entrada no estoque** (custo atualizado) — Estoque · tela Produtos e estoque
4. **Conta a pagar** (parcelas da nota) — Financeiro · tela Contas a pagar e receber
5. **Crédito de impostos** (ICMS, IPI, PIS/COFINS) — Contador · tela Analista fiscal

#### Transferência SC → SP

Mercadoria que sai da matriz para a filial, com a nota certa nas duas pontas.

1. **Pedir a transferência** (itens e quantidades) — Estoque · tela Transferências SC ↔ SP
2. **NF de transferência** (emitida em SC) — Fiscal · tela Transferências SC ↔ SP
3. **Mercadoria viaja** — Logística · tela Fretes e envios
4. **Entrada em SP** (confere e recebe) — Estoque · tela Transferências SC ↔ SP
5. **Estoque de SP** — O ERP sozinho · tela Produtos e estoque

#### Devolução de venda

O cliente devolve: nota de devolução, reembolso aprovado e a venda descontada.

1. **Cliente devolve** (peça ou máquina) — Cliente
2. **NF de devolução** (a partir da nota de venda) — Fiscal · tela Notas fiscais
3. **Conferir o que voltou** — Estoque · tela Produtos e estoque
4. **Reembolso a pagar** (vira conta a pagar) — Financeiro · tela Notas fiscais
5. **Aprovação** — Diretoria · tela Aprovações
6. **Venda descontada** (relatórios, metas e DRE) — O ERP sozinho · tela Relatórios

#### Nota de serviço (NFS-e)

Da OS concluída à nota de serviço autorizada pela prefeitura e entregue ao cliente.

1. **OS concluída** — Técnico · tela Ordens de serviço
2. **Conferir antes** (antes de enviar) — O ERP sozinho · tela Ordens de serviço
3. **Emitir a NFS-e** (pela Focus) — Financeiro · tela Ordens de serviço
4. **Prefeitura autoriza** (acompanhada no ERP) — O ERP sozinho · tela Ordens de serviço
5. **Mandar ao cliente** — Financeiro · tela Ordens de serviço
6. **Pacote do mês** — Contador · tela Painel do contador

#### Parcelamento de imposto

Nenhuma parcela esquecida e nenhum parcelamento cancelado por atraso.

1. **Pedir a lista** (mensagem pronta) — Contador · tela Parcelamentos de impostos
2. **Cadastrar** (parcelas geradas na hora) — Financeiro · tela Parcelamentos de impostos
3. **Aviso antes de vencer** (7 e 2 dias antes) — O ERP sozinho · tela Parcelamentos de impostos
4. **Pagar a guia** (com o comprovante) — Financeiro · tela Parcelamentos de impostos
5. **Risco de cancelar** (pelas parcelas atrasadas) — O ERP sozinho · tela Parcelamentos de impostos
6. **Impostos pagos** (todas as contas juntas) — O ERP sozinho · tela Impostos pagos

### Compras e produção (processos)

#### Compra de peças e insumos

Da falta no estoque ao pagamento aprovado e conciliado.

1. **Falta no estoque** (necessidades de compra) — O ERP sozinho · tela Compras e cotações
2. **Cotação** (resposta pelo link) — Compras · tela Compras e cotações
3. **Pedido de compra** — Compras · tela Compras e cotações
4. **NF do fornecedor chega** (busca automática) — Fiscal · tela Notas fiscais
5. **Entrada no estoque** — Estoque · tela Produtos e estoque
6. **Conta a pagar** — Financeiro · tela Contas a pagar e receber
7. **Aprovação** — Diretoria · tela Aprovações
8. **Pagamento** — Financeiro · tela Contas a pagar e receber
9. **Conciliado no banco** — Financeiro · tela Bancos e conciliação

#### Produção de uma máquina

Da necessidade (venda ou estoque) à máquina testada e pronta no estoque.

1. **Precisa de máquina** (venda ou estoque mínimo) — O ERP sozinho · tela Produção
2. **Abrir a OP** — Compras · tela Produção
3. **Separar as peças** (pela ficha técnica) — Estoque · tela Produção
4. **Comprar o que falta** (cotação e OC) — Compras · tela Compras e cotações
5. **Montagem por etapas** — Técnico · tela Produção
6. **Teste do giga** — Técnico · tela Teste do giga (REG-006)
7. **Pronta no estoque** (com nº de série) — Estoque · tela Produtos e estoque

### Assistência (processos)

#### Máquina na assistência

Do chamado do cliente à máquina de volta e à próxima preventiva.

1. **Cliente chama** (WhatsApp ou página da máquina) — Cliente
2. **Abrir a OS** (garantia conferida) — Assistência · tela Ordens de serviço
3. **Diagnóstico** — Técnico · tela Ordens de serviço
4. **Orçamento aprovado** (fora da garantia) — Cliente
5. **Conserto e peças** — Técnico · tela Ordens de serviço
6. **NFS-e e cobrança** — Financeiro · tela Ordens de serviço
7. **Máquina volta** (NF de retorno) — Logística · tela Fretes e envios
8. **Próxima preventiva** — Assistência · tela Garantias e preventivas

#### Garantia e preventiva

Depois da venda: o ERP lembra a preventiva e cuida da garantia de cada máquina.

1. **Máquina vendida** (entra na ficha) — Vendas · tela Clientes
2. **Garantia contada** (da data da NF) — O ERP sozinho · tela Garantias e preventivas
3. **Aviso de preventiva** — O ERP sozinho · tela Garantias e preventivas
4. **Agendar o técnico** (da região do cliente) — Assistência · tela Ordens de serviço
5. **OS da preventiva** — Técnico · tela Ordens de serviço
6. **Próxima data** — O ERP sozinho · tela Garantias e preventivas

#### Máquina que vem para conserto

A máquina do cliente entra com nota, é consertada e volta com nota de retorno; o conserto é cobrado à parte.

1. **Abrir a OS** (oficina, com a série) — Assistência · tela Ordens de serviço
2. **Nota de ida** (com IE: ele emite a 5915) — Cliente
3. **Sem IE: entrada** (OS → Notas: 1915) — Fiscal · tela Ordens de serviço
4. **Conserto** — Técnico · tela Ordens de serviço
5. **Cobrar o conserto** (serviço e peças) — Financeiro · tela Ordens de serviço
6. **Nota de volta** (OS → Notas: 5916) — Fiscal · tela Ordens de serviço
7. **Entregar** (DANFE junto) — Logística · tela Ordens de serviço

#### OS pelo celular do técnico

O técnico na bancada ou no cliente, com a OS no celular, sem o menu do ERP.

1. **Abrir o app** (instalado no celular) — Técnico
2. **Minhas OS por etapa** (o próximo passo num toque) — Técnico
3. **Foto da câmera** (vai direto para a OS) — Técnico
4. **Checklist e laudo** — Técnico · tela Ordens de serviço
5. **Cliente assina** (na entrada e na retirada) — Cliente
6. **Avisar o cliente** (mensagem pronta) — Técnico

### O ERP e a equipe (processos)

#### Novo usuário no ERP

Como uma pessoa nova da equipe ganha acesso só ao que precisa.

1. **Criar o usuário** (nome e e-mail) — Diretoria · tela Usuários e permissões
2. **Escolher o perfil** (vendas, financeiro…) — Diretoria · tela Usuários e permissões
3. **1º acesso** (troca a senha) — Todos
4. **Duas etapas** (admin e financeiro) — Todos
5. **Vê só o que é seu** (menu do perfil) — O ERP sozinho

#### Uma mudança no ERP

Da ideia de alguém da equipe até a versão nova no ar.

1. **Ideia anotada** (qualquer pessoa) — Todos · tela Sobre o ERP Line → Ideias
2. **Avaliada e votada** — Diretoria · tela Sobre o ERP Line → Ideias
3. **Vira pendência** (no Handoff, com quem faz) — Diretoria · tela Sobre o ERP Line → Handoff
4. **Feita e testada** (testes automáticos) — Claude
5. **Ok para publicar** (só com o ok da empresa) — Diretoria
6. **No ar** (aparece em Atualizações) — Todos · tela Sobre o ERP Line → Atualizações

#### Dados do Tiny para o ERP

Trazer cadastros, notas e vendas do Tiny sem digitar e sem perder nada.

1. **Exportar do Tiny** (planilha, XML ou pela API) — Diretoria
2. **Importar** (um cartão por tipo) — Diretoria · tela Importar dados
3. **Resumo antes** (o que entra e o que fica) — O ERP sozinho · tela Importar dados
4. **Sem duplicar** (pelo CPF ou CNPJ) — O ERP sozinho
5. **Marcadores somam** (nunca tiram os que existem) — O ERP sozinho
6. **Plano de troca** (até desligar o Tiny) — Diretoria · tela Troca do Tiny

#### Sprint da equipe

Cada equipe entrega um pouco toda semana, sem perder o foco.

1. **Anotar no backlog** — Todos · tela Scrum das equipes
2. **Planejar a sprint** (objetivo e datas) — Diretoria · tela Scrum das equipes
3. **Daily** (fiz, vou fazer, me impede) — Todos · tela Scrum das equipes
4. **Quadro** (A fazer → Feito) — Todos · tela Scrum das equipes
5. **Revisão e retro** — Todos · tela Scrum das equipes
6. **Volta ao backlog** (o que não terminou) — O ERP sozinho · tela Scrum das equipes
