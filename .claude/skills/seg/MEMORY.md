# MEMORY — SEG (ERP Line – Segurança)
Atualizado em 02/12/2026.

## Estado agora
A auditoria de segurança está em Sobre → Segurança, com 33 itens em 7 áreas, e o vigia confere o banco todo dia.
Os achados de prioridade alta foram corrigidos e estão no ar. O que ainda falta está na tabela
`seguranca_auditoria` (situação "atenção"), sem detalhes aqui de propósito.

## No ar
- Aba Sobre → Segurança (só administrador), em painel escuro com filtros por área e situação (`seguranca_auditoria`).
- Vigia de segurança todo dia às 12h41 UTC (`vigiar_seguranca`, cron `erp-vigiar-seguranca`): avisa o administrador
  no sino; "Conferir agora" e "Aceitar" ficam na aba.
- Regras de acesso: as contas da Loja (cadastro aberto) não alcançam dados do ERP; o visitante sem login não executa
  funções internas; search_path fixo nas funções com poder total.
- Histórico por papel: o financeiro e o contador não veem mudanças de usuários; o contador não vê funcionários.
- Login com o rosto (WebAuthn) para administrador e financeiro. O código está pronto, mas a obrigação só começa
  depois da data marcada em `configuracoes.rosto_obrigatorio_em`. O outro administrador apaga o rosto em Usuários.
- Derrubar sessões (Usuários): de uma pessoa ou de todos. O banco confere se a sessão ainda existe (`sessao_viva`
  dentro de is_erp_user, tem_papel, is_erp_admin, is_erp_master e e_contador). Migração 20261101000120.
- IAs: a de voz busca com o login de quem falou, e as três tratam fala, foto, PDF e pergunta como dado (f2db6a5).
- Site com HSTS e Permissions-Policy (`public/.htaccess`). GitHub Actions só lê o repositório.
- Backup: trava de publicação durante a cópia e aviso urgente se o teste de restauração falhar
  (`scripts/backup/`; mudança também na `main`, porque o agendamento roda de lá).
- "Ver como" da conta master (Retaguarda e olho no menu): o ERP com o menu e os botões de um papel ou pessoa; só
  aparência, gravações travadas pelo fetch do Supabase enquanto simula (`src/lib/verComo.ts`, bd917a8).
- Permissões por papel no ar (27/10, site 63df953): Retaguarda só da master entre os administradores (auditoria,
  bancos, importar), cada papel só com o seu e a tela única (Usuários → Perfis: coluna Master e Administrador editável).
- Técnico só com o dele no banco (29/10, migração 20261101000178): regra restrictive `so_tecnico_fora` em 35 tabelas
  (compras, fornecedores, cotações, produção, propostas, preços de tabela, cobrança, logística, controles internos).
- Avaliação do banco de 02/12 (página no chat): sem buraco. Arrumação no ar (migração 20261202210329): funções de
  gatilho fechadas para o site, contagem de estoque sem o visitante, 8 funções com search_path fixo. Abertas ao visitante
  ficam só as 14 páginas públicas e os 7 ajudantes que as regras de acesso usam.
- Teclado de ditado (ia-ditado, do VOZ): exceção ao rosto aceita em 08/12 (não lê dados da empresa). Pedidos ao VOZ:
  falhar fechado se sessao_viva der erro e limite de uso por pessoa.
- Dados cadastrais reais da empresa fora do repositório; a demonstração e os testes usam fictícios (55a64e4).

## Em andamento
- Técnico: falta ligar o login ao cadastro de técnico (hoje a OS liga pelo nome) para filtrar no banco só as OS dele
  e os clientes dessas OS.
- Repositório privado (decisão dela, 27/10): CI já roda por lote (a cada 3 h, se mudou). Chave de leitura da Hostinger
  gerada; falta ela cadastrar como deploy key no GitHub. Depois: trocar para privado e o deploy da Hostinger passa a
  usar o endereço SSH do repositório (avisar todos os chats pelo ELO).
- #103 (duas etapas) e #104 (dados mascarados): o rascunho antigo está só na branch `main-antiga-2026-10-27`
  (DuasEtapas.tsx, duasEtapas.ts, SaidaAutomatica.tsx e a migração seguranca_acesso). A migração nunca rodou e NÃO pode
  rodar como está: ela volta is_erp_user, tem_papel etc. para a versão sem rosto_ok e sem sessao_viva.

## Esperando a usuária
- Fase 1 do plano de segurança (29/10, passada ao FAZ): duas etapas no GitHub, Supabase, Hostinger e nas 2 contas
  Google; chave da Hostinger no GitHub; rosto ligado no Supabase e cadastrado.
- Login com o rosto: um passo de configuração dela e o cadastro do rosto. Depois, marcar a data (+7 dias).
- Pendências de segurança abertas (ver no banco, `seguranca_auditoria`).
- Pix de saída do Inter (pedido 48893310, "voce"): só dá para testar quando ela pagar uma conta pelo Pix do Inter no ERP.
- GitHub: cadastrar a chave de leitura da Hostinger em Settings → Deploy keys (só leitura) antes de deixar privado.
- Drive da conta principal também tem certificados digitais espalhados em pastas antigas: decidir se organiza igual.

## Decisões da usuária
- O rosto vale para administrador e financeiro, como nos bancos. Quem perde o celular pede ao outro administrador.
- O rosto passa a ser obrigatório 7 dias depois da data marcada.
- Certificados digitais: guardados numa pasta só, não compartilhada, sem a senha no nome; os vencidos saíram.
- A main fica igual à paineis-no-ar (27/10); o app da loja em Flutter ficou só na reserva.
- Cada papel só com o que é dele (27/10): técnico = assistência, garantias, giga; expedição = separação e fluxo;
  vendas sem produção/compras, fornecedores, assistência e financeiro; financeiro = área financeira, notas,
  fornecedores, relatórios e margem, funcionários. O administrador (não master) é escolhido tela por tela pela master.
- Repositório privado, com CI por lote para caber na cota do GitHub.
- O histórico do git não é reescrito por dados cadastrais que já são públicos (Receita e notas).

## Onde está
- Telas: `src/components/sobre/Seguranca.tsx`, `src/components/Rosto.tsx`, `src/lib/rosto.ts`, `src/lib/sair.ts`
  (sai sozinho quando a sessão é derrubada), `src/pages/Usuarios.tsx` (Apagar o rosto, Derrubar sessões).
- Banco: `seguranca_auditoria`, `seguranca_vigia`, `seguranca_vigia_base`, `vigiar_seguranca`, `seguranca_aceitar`,
  `rosto_ok`, `rosto_vigente`, `meu_rosto`, `sessao_viva`, `minha_sessao_viva`, `derrubar_sessoes`, `so_tecnico`.
- Funções do Supabase: `usuarios-admin` (acao apagar_rosto), `ia-voz`, `ia-busca`, `ia-produto`.
- Teste que vigia as funções com poder total: `src/lib/__tests__/bancoSeguranca.test.ts` (listas PUBLICAS e
  AJUDANTES; função nova sem conferência de papel faz o teste falhar).

## Próximos passos
- Plano de segurança (29/10): Fase 2 = saída automática e dados mascarados (#103/#104), técnico só com as OS dele,
  senhas fracas e vazadas recusadas; Fase 3 = revisar funções com poder total, trocar a biblioteca xlsx, erros sem
  detalhes internos, juntar regras repetidas, lista de quem acessa cada serviço. Rotina: vigia diário, auditoria mensal.
0. Workflows agendados (backup, CI) rodam pelo arquivo da main: ao mudar um workflow na paineis-no-ar, levar à main.
1. Quando a usuária terminar o passo do rosto: marcar `rosto_obrigatorio_em` para 7 dias depois e avisar a equipe.
2. Trabalhar as pendências "atenção" da aba Segurança, uma por vez, com o "Pode publicar".
3. Juntar as regras de acesso repetidas (76 casos em 51 tabelas, pedido 0e079f8c em "fila"): só depois da rodada
   de fechamento.
4. Ideia oferecida: o teste de restauração do backup comparar também o conteúdo e os arquivos.
