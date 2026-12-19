// Emite NF-e (modelo 55) via Focus NFe, pelo CNPJ da unidade (matriz SC ou filial SP).
// POST { pedido_id, ajustes? } -> venda do pedido aprovado (ajustes = itens/valores mudados na tela "Conferir a NF-e")
// POST { transferencia_id, volumes?, previa_danfe? }  -> transferência entre as unidades (volumes e peso opcionais; previa_danfe = só o PDF)
// POST { devolucao: { tipo: "emitida" | "recebida", id }, previa: true }            -> o que dá para devolver
// POST { devolucao: { tipo, id }, itens: [{ numero, quantidade, cfop?, produto_id? }], motivo,
//        operacao?: "devolucao" | "conserto" | "retorno_conserto", natureza?, informacoes? } -> NF-e de devolução ou de conserto
// POST { avulsa: { unidade_id, cliente_id, operacao, itens, desconto?, frete?, ... } } -> NF-e direta, sem pedido
// previa_danfe: true (pedido, avulsa ou devolução) -> só o PDF da prévia do DANFE, sem SEFAZ e sem número (pdf_base64)
// A lógica fica em _shared/nfe-emissao.ts (também usada pela NF-e automática do agendamento).
import { corsHeaders, json } from "../_shared/cors.ts";
import { adminClient, HttpError, requireErpUser } from "../_shared/supabase.ts";
import { emitirPedido, emitirTransferencia } from "../_shared/nfe-emissao.ts";
import { emitirDevolucao, previaDevolucao } from "../_shared/nfe-devolucao-emissao.ts";
import { emitirAvulsa } from "../_shared/nfe-avulsa.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const corpo = await req.json();
    const { pedido_id, transferencia_id, devolucao } = corpo;
    const db = adminClient();
    if (devolucao) {
      if (!["emitida", "recebida"].includes(devolucao.tipo) || typeof devolucao.id !== "string") throw new HttpError(400, "informe a nota original");
      await requireErpUser(req, devolucao.tipo === "recebida" ? ["financeiro"] : ["vendas", "financeiro"]);
      if (corpo.previa) return json({ ok: true, ...(await previaDevolucao(db, devolucao)) });
      return await emitirDevolucao(db, devolucao, corpo.itens, corpo.motivo,
        { operacao: corpo.operacao, natureza: corpo.natureza, informacoes: corpo.informacoes, previa: corpo.previa_danfe === true });
    }
    if (corpo.avulsa) {
      await requireErpUser(req, ["vendas", "financeiro"]);
      return await emitirAvulsa(db, corpo.avulsa, { previa: corpo.previa_danfe === true });
    }
    if (transferencia_id) {
      await requireErpUser(req, ["financeiro", "tecnico"]);
      return await emitirTransferencia(db, transferencia_id, corpo.volumes ?? null, { previa: corpo.previa_danfe === true });
    }
    await requireErpUser(req, ["vendas", "financeiro"]);
    if (!pedido_id) throw new HttpError(400, "pedido_id obrigatório");
    return await emitirPedido(db, pedido_id, corpo.ajustes ?? null, { previa: corpo.previa_danfe === true });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    return json({ error: (e as Error).message }, status);
  }
});
