-- Mercado Livre (auditoria de 01/12): a conta usa o emissor de nota do próprio Mercado Livre (decisão de 01/12:
-- ml_contas.emitir_nfe = false). Então:
--  1. ml_nota_pelo_ml(pedido): a venda é do Mercado Livre e a nota é dele (o ERP não emite);
--  2. a Expedição despacha essas vendas sem NF-e do ERP;
--  3. a venda vira "entregue" no ERP quando o Mercado Livre entrega (antes exigia NF-e do ERP e ficava "aprovado");
--  4. 'confirmed' deixa de contar como venda paga (no Mercado Livre é a venda criada, ainda sem pagamento);
--  5. quando a conexão com o Mercado Livre cai (status 'erro'), sai um aviso importante no sino.
set lock_timeout = '10s';

create or replace function public.ml_nota_pelo_ml(p_pedido uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from ml_pedidos m join ml_contas c on c.id = m.conta_id
                  where m.pedido_id = p_pedido and not c.emitir_nfe);
$$;
revoke all on function public.ml_nota_pelo_ml(uuid) from public, anon;
grant execute on function public.ml_nota_pelo_ml(uuid) to authenticated, service_role;

do $$
declare d text;
begin
  -- 2. despachar sem NF-e do ERP quando a nota é do Mercado Livre
  d := pg_get_functiondef('public.avancar_expedicao(uuid,text,jsonb)'::regprocedure);
  if position('ml_nota_pelo_ml' in d) = 0 then
    d := replace(d, 'where pedido_id = v.pedido_id and status = ''autorizada'') then',
                    'where pedido_id = v.pedido_id and status = ''autorizada'') and not public.ml_nota_pelo_ml(v.pedido_id) then');
    if position('ml_nota_pelo_ml' in d) = 0 then raise exception 'avancar_expedicao: trecho da NF-e não encontrado'; end if;
    execute d;
  end if;

  -- 3. entregue pelo Mercado Livre
  d := pg_get_functiondef('public.ml_registrar_envio(jsonb)'::regprocedure);
  if position('ml_nota_pelo_ml' in d) = 0 then
    d := replace(d, 'if v_status = ''delivered'' and exists (select 1 from notas_fiscais where pedido_id = v.pedido_id and status = ''autorizada'') then',
                    'if v_status = ''delivered'' and (exists (select 1 from notas_fiscais where pedido_id = v.pedido_id and status = ''autorizada'') or public.ml_nota_pelo_ml(v.pedido_id)) then');
    if position('ml_nota_pelo_ml' in d) = 0 then raise exception 'ml_registrar_envio: trecho da entrega não encontrado'; end if;
    execute d;
  end if;

  -- 4. só 'paid' é venda paga
  d := pg_get_functiondef('public.ml_importar_pedido(jsonb)'::regprocedure);
  if position('v_status not in (''paid'', ''confirmed'')' in d) > 0 then
    execute replace(d, 'v_status not in (''paid'', ''confirmed'')', 'v_status <> ''paid''');
  end if;
end $$;

-- 5. conexão caiu: aviso no sino (uma vez por queda)
create or replace function public.trg_ml_conta_erro()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'erro' and old.status is distinct from 'erro' then
    insert into notificacoes (tipo, titulo, texto, link, papeis, urgencia)
    values ('outro', 'Mercado Livre desconectado',
      'As vendas, o estoque dos anúncios e o rastreio pararam. Abra Mercado Livre → Conta e conecte de novo.'
        || coalesce(' (' || left(new.erro, 120) || ')', ''),
      '/mercado-livre', '{vendas,financeiro}', 'importante');
  end if;
  return null;
end $$;
drop trigger if exists ml_conta_erro on public.ml_contas;
create trigger ml_conta_erro after update of status on public.ml_contas
  for each row execute function public.trg_ml_conta_erro();

-- 6. a venda do Mercado Livre entra na Expedição (Separar) ao virar pedido: antes ela só entrava com a NF-e do ERP
--    (pedido "faturado"), e com a nota do Mercado Livre ficava parada em "aprovado", fora da separação.
create or replace function public.trg_ml_pedido_expedicao()
returns trigger language plpgsql security definer set search_path = public as $$
declare p pedidos;
begin
  if new.situacao = 'importada' and new.pedido_id is not null
     and (tg_op = 'INSERT' or old.pedido_id is null or old.situacao is distinct from 'importada')
     and public.ml_nota_pelo_ml(new.pedido_id) then
    select * into p from pedidos where id = new.pedido_id;
    if p.status = 'aprovado' then
      insert into expedicoes (pedido_id, unidade_id, volumes, peso_kg, transportadora_id)
      values (p.id, p.unidade_id, p.volumes, p.peso_total_kg, p.transportadora_id)
      on conflict (pedido_id) do nothing;
    end if;
  end if;
  return null;
end $$;
drop trigger if exists ml_pedido_expedicao on public.ml_pedidos;
create trigger ml_pedido_expedicao after insert or update of situacao, pedido_id on public.ml_pedidos
  for each row execute function public.trg_ml_pedido_expedicao();
