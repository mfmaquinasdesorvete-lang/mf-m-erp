-- =====================================================================
-- Novidades do Claude de novembro/2026 aplicadas ao ERP (pedido de 01/12):
--   * custo de cada uso da IA: tokens lidos, reaproveitados (memória das instruções) e escritos, e o custo estimado
--     em US$ pela tabela da Anthropic, gravados em ia_registros pelas funções ia-*;
--   * "Quanto a IA custou neste mês" em Configurações → Inteligência artificial (ia_custo_mes, só administrador);
--   * interruptor "modelo econômico nas IAs de ler e preencher" (configuracoes.ia_modelo_leve).
-- =====================================================================

set local lock_timeout = '10s';

alter table public.ia_registros
  add column if not exists tokens_entrada integer,
  add column if not exists tokens_cache integer,
  add column if not exists tokens_cache_gravados integer,
  add column if not exists tokens_saida integer,
  add column if not exists custo_usd numeric(12, 6);
comment on column public.ia_registros.tokens_cache is 'Tokens que a Anthropic reaproveitou da memória (cobra 10x menos)';
comment on column public.ia_registros.custo_usd is 'Custo estimado em US$ pela tabela de preços (o certo é a fatura da Anthropic)';

alter table public.configuracoes
  add column if not exists ia_modelo_leve boolean not null default true;
comment on column public.configuracoes.ia_modelo_leve is 'true = as IAs que só leem e preenchem (cliente, produto, orçamento, resumo, achar documento) usam o modelo econômico';

-- Custo da IA por função num período (padrão: o mês atual). Roda com as regras da tabela: só o administrador vê linhas.
create or replace function public.ia_custo_mes(p_desde timestamptz default date_trunc('month', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo')
returns table (funcao text, usos bigint, erros bigint, custo_usd numeric, tokens_entrada bigint, tokens_cache bigint, tokens_cache_gravados bigint, tokens_saida bigint, modelos text)
language sql stable security invoker set search_path = public as $$
  select r.funcao,
         count(*) as usos,
         count(*) filter (where not r.ok) as erros,
         coalesce(sum(r.custo_usd), 0) as custo_usd,
         coalesce(sum(r.tokens_entrada), 0) as tokens_entrada,
         coalesce(sum(r.tokens_cache), 0) as tokens_cache,
         coalesce(sum(r.tokens_cache_gravados), 0) as tokens_cache_gravados,
         coalesce(sum(r.tokens_saida), 0) as tokens_saida,
         string_agg(distinct r.modelo, ', ') as modelos
  from public.ia_registros r
  where r.criado_em >= p_desde
  group by r.funcao
  order by custo_usd desc, usos desc;
$$;
revoke all on function public.ia_custo_mes(timestamptz) from public, anon;
grant execute on function public.ia_custo_mes(timestamptz) to authenticated;
