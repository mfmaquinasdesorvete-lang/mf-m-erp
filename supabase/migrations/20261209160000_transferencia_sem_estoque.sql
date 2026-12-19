-- Transferência SC ↔ SP: o estoque por empresa ainda não foi lançado no ERP (09/12: tudo zerado), e a trava
-- "estoque insuficiente na origem" impedia enviar e, com isso, emitir a NF-e de transferência.
-- Agora, com p_sem_estoque = true (a tela pergunta antes), envia assim mesmo: a origem fica negativa, como já
-- acontece na venda, até o estoque ser contado.
drop function if exists public.enviar_transferencia(uuid);
create or replace function public.enviar_transferencia(p_transf uuid, p_sem_estoque boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare v_t public.transferencias; v_i record; v_faltas text;
begin
  perform public.exigir_papel('financeiro', 'tecnico');
  select * into v_t from transferencias where id = p_transf for update;
  if not found then raise exception 'transferência não encontrada'; end if;
  if v_t.status <> 'rascunho' then raise exception 'só rascunhos podem ser enviados'; end if;
  if not exists (select 1 from transferencia_itens where transferencia_id = p_transf) then raise exception 'transferência sem itens'; end if;

  if not coalesce(p_sem_estoque, false) then
    select string_agg(i.descricao || ' (tem ' || trim_scale(public.estoque_na_unidade(i.produto_id, v_t.origem_id)) || ')', ', ') into v_faltas
      from (select produto_id, min(descricao) descricao, sum(quantidade) q from transferencia_itens where transferencia_id = p_transf group by produto_id) i
     where public.estoque_na_unidade(i.produto_id, v_t.origem_id) < i.q;
    if v_faltas is not null then raise exception 'estoque insuficiente na origem: %', v_faltas; end if;
  end if;

  for v_i in select * from transferencia_itens where transferencia_id = p_transf loop
    insert into estoque_movimentos (produto_id, tipo, quantidade, motivo, referencia_tipo, referencia_id, numero_serie, unidade_id)
    values (v_i.produto_id, 'saida', v_i.quantidade, 'Transferência #' || v_t.numero || ' (envio)', 'transferencia', p_transf, v_i.numero_serie, v_t.origem_id);
  end loop;
  update transferencias set status = 'enviada', enviada_em = now() where id = p_transf;
end $$;
revoke execute on function public.enviar_transferencia(uuid, boolean) from public, anon;
grant execute on function public.enviar_transferencia(uuid, boolean) to authenticated;
