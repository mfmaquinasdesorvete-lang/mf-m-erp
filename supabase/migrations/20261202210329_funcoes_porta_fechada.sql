-- Arrumação da avaliação do banco (02/12, autorizada pela usuária): nenhum buraco, só portas que não precisam
-- ficar abertas.
-- 1. Funções de gatilho com poder total: ninguém chama pelo site (o banco dispara sozinho e não confere a permissão
--    de executar na hora do disparo). Tira a execução de public, anon e authenticated.
-- 2. abrir_contagem_v2 já confere o papel por dentro; tira o visitante sem login (anon).
-- 3. Funções de conta simples (sem poder total) ganham o search_path fixo.
-- Os ajudantes das regras de acesso (is_erp_user, tem_papel, e_contador, pode_*) continuam liberados: 13 regras
-- valem também para quem não entrou e chamam esses ajudantes.

do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as assinatura
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prosecdef and p.prorettype = 'trigger'::regtype
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.assinatura);
  end loop;

  for f in
    select p.oid::regprocedure as assinatura
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'abrir_contagem_v2'
  loop
    execute format('revoke execute on function %s from public, anon', f.assinatura);
  end loop;

  for f in
    select p.oid::regprocedure as assinatura
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prokind = 'f'
       and p.proname in ('condicao_compra', 'marcador_do_sistema', 'marcadores_tabelas', 'ml_eh_mercado_envios',
                         'ml_liquido', 'ml_tarifa_fixa', 'trg_os_itens_recalc', 'voz_rotulo_tipo')
       and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
  loop
    execute format('alter function %s set search_path = public, extensions', f.assinatura);
  end loop;
end $$;
