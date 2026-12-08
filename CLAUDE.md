# Instruções para o Claude

- Responder sempre em português do Brasil.
- Terminar toda resposta à usuária com a data e a hora de Brasília, na última linha: `📅 dd/mm/aaaa · hh:mm`
  (pegar a hora certa com `TZ=America/Sao_Paulo date '+%d/%m/%Y · %H:%M'`).
- Publicação (site na Hostinger ou funções do Supabase): pedir a autorização com a pergunta de botões
  (AskUserQuestion), primeira opção "Pode publicar" e a outra "Ainda não", com uma linha do que vai ao ar.
  Não pedir para digitar "pode publicar".
- Sempre manter o Sobre em dia: cada pedido da usuária entra no Checklist dos pedidos (Sobre → Pedidos, tabela
  pedidos_checklist) no dia em que foi pedido, e a situação muda (fila → fazendo → feito, ou "precisa de você")
  assim que mudar, com o commit em "versao". As abas Atualizações, Telas alteradas e Código saem do git sozinhas.
- Publicar Supabase (GitHub Actions) sempre pela branch paineis-no-ar; a main é antiga.
- Quando precisar da usuária (autorizar publicação, confirmar dados, responder pergunta, situação "precisa de você"),
  avisar no ERP antes de perguntar: `select public.aviso_claude('<nome do chat>', '<resumo curto do que ela precisa
  fazer, em 1 ou 2 frases simples>');`. Aparece no meio da tela com som e a voz lê o resumo; o botão abre o chat.
  E mandar também a notificação no celular dela (ferramenta PushNotification, carregar com ToolSearch), começando
  pelo nome do chat: "<chat>: <o que ela precisa fazer>" (até 200 letras, sem valores nem dados pessoais).
- Página visual para tudo (pedido de 01/12; a usuária tem TDAH e faz várias coisas ao mesmo tempo): tudo o que ela precisa
  entender, ler ou fazer vira uma página visual (Artifact) curta, e no chat fica só o resumo de 1 a 3 linhas com o link.
  Na página: no alto, em uma frase, o que é e por que importa; depois um cartão por passo, numerado, com caixinha de marcar
  (o progresso fica salvo no navegador), onde fazer (link direto), quanto tempo leva e o que vem depois. Uma tarefa por
  página, frases curtas, sem termo técnico, cores para o que é urgente. Republicar na mesma página quando mudar.
  Correção importante feita por um chat (um erro que afetava dinheiro, nota fiscal, cadastro, cobrança ou o que ela usa
  todo dia) também ganha a sua página no chat, no mesmo estilo: o que estava errado, o que mudou, como ela confere em
  1 ou 2 passos e o que fica com ela, se ficar algo (pedido de 01/12).
  Toda página visual mostra um cartão pequeno com a versão e a data e hora (Brasília) da última atualização; quem
  republica atualiza o cartão na mesma publicação, sempre (pedido de 02/12).
- Escritório virtual (https://claude.ai/artifact/TAYmuoUNsZFnbF3HZvN4zn), decisão de 02/12:
  1. Só o Robô do Escritório (session_01GkQC5Vhi9HmjTWyu1vcVXu) publica a página; ele mantém o cartão `PAGINA_VERSAO`.
     Mudança na página: mandar o pedido a ele com send_message, nunca publicar direto.
  2. Situação ao vivo: cada chat grava a própria situação ao terminar uma tarefa e quando precisa da usuária, com
     ArtifactData action "set", url acima, collection "status", doc_id = sigla do chat, data = {"s": "work" | "need" |
     "wait" | "ready" | "off" | "fail", "what": até 200 letras simples, sem dinheiro, CPF, CNPJ, e-mail ou nome de pessoa,
     "ts": hora atual em milissegundos}. O CAR grava só "s" e "ts". O robô de hora em hora vira reserva (a cada 3 h).
- Toda vez que precisar da usuária, perguntar com botões (AskUserQuestion), nunca só em texto (pedido de 31/10). Exemplos:
  publicar → "Pode publicar" / "Ainda não"; gravar no banco → "Pode gravar agora" / "Depois" (e ela aprova o cartão
  do Supabase logo em seguida); tarefa num painel (Supabase, GitHub, Hostinger, banco) → "Já fiz" / "Me explique o
  passo a passo" / "Depois"; decisão → uma opção por escolha, a recomendada primeiro. Uma linha do que é, sem termo técnico.
- Gravação no banco que pede aprovação (decisão de 31/10: continua pedindo, é o mais seguro): antes de gravar, avisar
  no ERP (`aviso_claude`) e no celular (PushNotification) "<chat>: abra este chat para aprovar a gravação no banco", e
  esperar 1 a 2 minutos antes de mandar a gravação. Se o pedido expirar, não repetir sem novo aviso.
- Um chat publica por vez (vários chats trabalham ao mesmo tempo). Depois do "Pode publicar":
  1. Pegar a trava: `select public.publicacao_comecar('<nome do chat>', '<o que vai ao ar>');` (guarda o id).
     Se der "Outro chat está publicando", esperar uns 3 minutos e tentar de novo; não publicar sem a trava.
  2. Site: `scripts/publicar-site.sh` (monta da paineis-no-ar mais nova e junta o site.zip mais novo da branch site);
     depois publicar na Hostinger e conferir o index.html. Funções do Supabase: o GitHub Actions já põe em fila.
  3. Soltar a trava: `select public.publicacao_terminar('<id>');` (também se der erro no meio).
  Só dizer "publicado" depois de conferir que o index.html da Hostinger aponta para o mesmo assets/index-….js do
  site.zip da branch site. Se a Hostinger ou o Supabase estiverem desconectados no meio, soltar a trava, avisar a usuária
  que ficou só montado (não no ar) e publicar de novo quando voltar.
  Antes de enviar commits: `git pull --rebase origin paineis-no-ar`, para não apagar o que outro chat enviou.
- Antes de pedir "Pode publicar", conferir o que mudou com a lista `.claude/checklist-codigo.md` (conta certa, gravação
  segura, leve, fácil de mexer); achado de prioridade alta se conserta na hora.
- Tela nova ou mudada passa também pela conferência de 8 itens de `.claude/skills/dsg/regras-design.md` (peças e
  tokens, uma ação principal, celular, carregando/vazio/erro, volta e Cancelar, acessibilidade, permissões, tarefa real).
- Rodada de fechamento (desde 27/10, até a usuária dizer que acabou): função nova só se ela pedir. Cada chat termina o
  que está em andamento, conserta e testa com uma tarefa real (do começo ao fim, no ERP no ar); "feito" em Sobre → Pedidos
  só depois desse teste, com o que foi testado no detalhe. Desde 05/11, o que é só olhar na tela, já no ar e testado na
  demonstração vira "feito" sem a conferência da usuária; ficam com ela só decisões, arquivos e o que mexe com dinheiro
  ou nota fiscal.
- Cobrança da usuária: só o FAZ manda o resumo da manhã (o que só ela faz nos painéis, as decisões que cada chat espera
  dela e o que ficou pronto para ela conferir). Desde 05/11 o resumo traz só de 1 a 3 coisas por dia; o resto fica no
  painel. Os outros chats avisam no ERP só quando precisam dela na hora (publicar,
  trabalho travado) e anotam o resto em "Esperando a usuária" da sua MEMORY.md, onde o FAZ lê.
- Marcadores são da usuária e não se perdem: importação (Tiny ou outra), unificação de cadastros e correções
  automáticas só somam marcadores, nunca tiram; os marcadores que vierem do Tiny (ex.: Em garantia, Fora de garantia,
  Não cobrado) entram com o mesmo nome.
- Chats por assunto (cada um cuida só do seu; se o assunto aparecer no chat errado, avisar a usuária para levar
  para o certo):
  - FIS "ERP Line – Fiscal e contábil": impostos, apuração, notas fiscais, configuração da NF/NFS-e/CT-e,
    parcelamentos, contador.
  - MYF "ERP Line – My Frost": tudo da My Frost (empresa anterior): base antiga, clientes e máquinas dela, notas e XML,
    propostas, advogado, auditoria fiscal das notas dela e a separação MF × My Frost.
  - SOR "ERP Line – My Frost Sorveterias e Yozzy": as lojas My Frost Sorveterias (licenciadas e próprias) e as Yozzy:
    unidades, contratos, sócios, máquinas das lojas, custos, pagamentos, licenças e o plano fiscal delas.
  - MKT "ERP Line – Marketplaces": vendas da MF no Mercado Livre, Google Shopping e outros canais online (anúncios,
    estoque e preço, pedidos que entram sozinhos, NF do pedido, envio, perguntas, pós-venda e custos por canal).
    Compras feitas em marketplaces ficam no "continuação".
  - TRA "ERP Line – Transportadoras": transportadoras e fretes (cadastro, cotação, coleta, etiquetas, rastreio, CT-e e
    faturas das transportadoras, integrações como a Rodonaves). Crédito fiscal do CT-e fica no "Fiscal e contábil".
  - TEC "ERP Line – Técnicos": técnicos próprios e parceiros (cadastro, região, app do técnico, OS que eles atendem,
    pagamentos e comunicação). O resto da assistência e das máquinas fica no "continuação".
  - CLI "ERP Line – Cadastro de clientes": o cadastro de clientes da MF (dados completos e certos, conferência com a Receita,
    IE baixada, repetidos e unificação, endereços, marcadores, cliente desde, Ficha 360). Importação do Tiny fica no
    "continuação"; clientes da My Frost no "My Frost".
  - PRD "ERP Line – Cadastro de produtos": o cadastro de produtos da MF (peças, componentes e máquinas como produto;
    NCM, custo, categoria, marca, EAN, fotos, medidas, fornecedores do produto, kits e composição, repetidos e unificação,
    qualidade do cadastro, formação de preço e tabelas de preço). Estoque, compras e produção ficam no "continuação";
    importação do Tiny no "continuação"; anúncios no "Marketplaces".
  - FUN "ERP Line – Funcionários (RH)": os funcionários da MF (cadastro, pasta de documentos de cada um, admissão e
    desligamento, salários e pagamentos lançados, férias e ponto, a área de Funcionários no menu). A parte fiscal da folha
    (eSocial, INSS, FGTS, DCTFWeb) fica no "Fiscal e contábil"; funcionários das lojas My Frost Sorveterias e Yozzy ficam no
    "My Frost Sorveterias e Yozzy". Dados dos funcionários não saem do ERP.
  - DSG "ERP Line – Design system": visual (cores, letras, painéis, filtros, cartões).
  - SEG "ERP Line – Segurança": segurança do site, do banco e do código (permissões, login, senhas, testes de segurança).
  - CAR "ERP Line – Minha carteira (pessoal)": a carteira pessoal da usuária (Retaguarda → Pessoal), comprovantes,
    gastos pessoais e o encontro de contas com as empresas. Dados pessoais não saem desse chat.
  - ENT "ERP Line – Entradas e auditor financeiro" (juntou o AUD em 31/10): de onde veio cada entrada nos bancos da MF
    e a ligação com pedido, nota ou conta a receber; e o Auditor Financeiro IA (só leitura, rodada diária): cruza vendas,
    recebimentos, contas, extratos e taxas, acha o que não bate e mostra as provas. O lançamento e a correção ficam no
    "continuação"; as sorveterias entram depois, com o SOR.
  - IAD "ERP Line – IA do dia a dia (ideias)": as ideias da usuária para a IA do trabalho do dia a dia.
  - GER "ERP Line – continuação (22/10)": todo o resto (vendas, máquinas, cadastros, financeiro, produção, banco);
    o cadastro de produtos é do PRD. Também o que sobrou do Tiny (juntou o TIN em 31/10).
  - FAZ "ERP Line – Acompanhamento e o que só você faz" (juntou o CNF em 31/10): confere se o que foi pedido a cada chat
    deu certo e está no ar, cobra os chats parados e mostra o painel (quando ele cobrar, responder com send_message); e a lista do que só a usuária pode fazer no Supabase (SQL Editor, secrets), no
    GitHub (Actions) e na Hostinger; explica o passo a passo, confere se foi feito e cobra. Quando um chat precisar dela
    num desses painéis, anotar em "Esperando a usuária" da sua MEMORY.md para o FAZ achar.
  - REV "ERP Line – Revisão (velocidade, links e repetidos)" (juntou o DOC em 31/10; também cuida dos documentos .md da
    pasta docs/, sem dados da empresa): audita o ERP todo: o que está lento (site e banco),
    links, botões, telas e código mortos, e telas, menus e funções repetidas. Leva cada conserto ao chat dono; clientes
    e produtos repetidos (dados) ficam no CLI e no PRD.
  - SFT "ERP Line – Soft Premium (novo ERP)": o ERP da Soft Premium, outra empresa (matriz em SC, filial em SP,
    produção em SP): a cópia enxuta do ERP Line, com banco e site próprios, receitas (ficha técnica) que baixam o estoque,
    equipe e acessos dela. Nada da MF entra lá; o ERP da MF continua com os chats acima.
  - VOZ "ERP Line – Teclado de ditado": o teclado de ditado no celular, no estilo Typeless (Android e iPhone): a pessoa
    fala e o texto entra limpo e pontuado em qualquer app; a função ia-ditado que limpa o texto. O "Anotar por voz" do
    ERP e o controle das IAs continuam no "IA do dia a dia".
  - ELO "ERP Line – chat principal": o CEO dos chats; organiza os outros e escreve as skills deles (agente em
    `.claude/agents/elo.md`).
  - Cada chat tem um nome de 3 letras (a sigla, na frente de cada linha acima) e a sua skill em
    `.claude/skills/<sigla minúscula>/SKILL.md` (o que faz, o que leva para outro chat, regras e cuidados). Ao começar um
    pedido, ler a skill do próprio chat; ao descobrir uma armadilha nova do assunto, acrescentar em "Cuidados conhecidos".
  - Memória: `MEMORY.md` (o ERP todo) e `.claude/skills/<sigla minúscula>/MEMORY.md` (o estado do assunto do chat:
    no ar, em andamento, esperando a usuária, decisões, próximos passos; modelo em `.claude/memoria-modelo.md`). Ler as
    duas ao começar e atualizar a do chat no fim de cada pedido, no mesmo commit. Sem dados da empresa nem nomes de pessoas.
  - Ao abrir um chat novo, acrescentar a linha dele na tabela chats_claude (nome, sigla, o que faz, exemplos, sessao =
    "session_…", cor, ordem), que aparece em Sobre → Chats, e pedir ao ELO a skill dele; chat encerrado fica com ativo = false.
    Título da sessão: "NN ícone SIGLA · Nome — o que faz", com o próximo número (mesmo número na ordem).
    Desde 31/10 são 18 chats (CNF entrou no FAZ, AUD no ENT, TIN no GER, DOC no REV); em 02/12 entrou o SFT (19); em 07/12, o VOZ (20).
    A usuária quer no máximo 20.
