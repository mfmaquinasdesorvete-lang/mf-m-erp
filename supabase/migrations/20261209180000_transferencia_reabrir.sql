-- Transferência enviada e ainda sem NF-e: volta para rascunho para alterar os itens (pedido de 09/12: a NF-e não pode
-- sair direto, às vezes muda o que vai). Devolve ao estoque da origem o que o envio tirou; depois é só enviar de novo.
create or replace function public.reabrir_transferencia(p_transf uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_t public.transferencias; v_i record;
begin
  perform public.exigir_papel('financeiro', 'tecnico');
  select * into v_t from transferencias where id = p_transf for update;
  if not found then raise exception 'transferência não encontrada'; end if;
  if v_t.status <> 'enviada' then raise exception 'só a transferência enviada (ainda sem NF-e) volta para alterar'; end if;
  if exists (select 1 from notas_fiscais where transferencia_id = p_transf and excluida_em is null
             and status in ('autorizada', 'processando', 'contingencia')) then
    raise exception 'esta transferência já tem NF-e na SEFAZ: cancele a nota antes de alterar';
  end if;
  for v_i in select * from transferencia_itens where transferencia_id = p_transf loop
    insert into estoque_movimentos (produto_id, tipo, quantidade, motivo, referencia_tipo, referencia_id, numero_serie, unidade_id)
    values (v_i.produto_id, 'entrada', v_i.quantidade, 'Transferência #' || v_t.numero || ' (voltou para alterar)', 'transferencia', p_transf, v_i.numero_serie, v_t.origem_id);
  end loop;
  update transferencias set status = 'rascunho', enviada_em = null where id = p_transf;
end $$;
revoke execute on function public.reabrir_transferencia(uuid) from public, anon;
grant execute on function public.reabrir_transferencia(uuid) to authenticated;
