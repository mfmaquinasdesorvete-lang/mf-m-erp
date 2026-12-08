// Teclado de ditado (app "Ditado" do celular, pasta apps/): recebe a transcrição crua que o celular fez da fala e o Claude
// devolve o texto limpo (ver _shared/ia-ditado.ts). Só arruma o texto: quem decide o que fica no campo é a pessoa.
// Usa o login do ERP: qualquer usuário ativo com a sessão viva (usuarioDoTeclado). Não pede o login com o rosto do
// administrador e do financeiro porque não lê nenhum dado da empresa: só arruma o texto que a própria pessoa falou.
// Confere o "IA desligada", usa o modelo econômico quando o interruptor está ligado (é uma IA leve, e ele responde mais
// rápido) e grava o uso em ia_registros só com o tamanho e o tipo do app, nunca o que foi falado (o teclado serve para
// mensagens pessoais também).
// POST { texto, app?, antes? } -> { texto, aviso, modelo }   |   POST { acao: "situacao" } -> { configurada, ligada }
import Anthropic from "npm:@anthropic-ai/sdk@1.9.0";
import { createClient } from "npm:@supabase/supabase-js@2.86.0";
import { corsHeaders, json } from "../_shared/cors.ts";
import { adminClient, HttpError } from "../_shared/supabase.ts";
import { conferirIaLigada, registrarIa } from "../_shared/ia-controle.ts";
import { erroDaIa, MODELO_LEVE, MODELO_PADRAO, opcoesModelo } from "../_shared/ia-anthropic.ts";
import { usoDaIa } from "../_shared/ia-custo.ts";
import {
  contarPalavras, ESQUEMA_DITADO, INSTRUCOES_DITADO, JANELA_DITADOS_MIN, LIMITE_ANTES, LIMITE_DITADOS, limparEntrada,
  montarPedidoDitado, normalizarDitado, tipoDeApp,
} from "../_shared/ia-ditado.ts";

/** Login do teclado: usuário do ERP ativo (fora contador e representante) e sessão que não foi derrubada. */
async function usuarioDoTeclado(req: Request, db: ReturnType<typeof adminClient>): Promise<string> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) throw new HttpError(401, "não autenticado");
  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } }, auth: { persistSession: false },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) throw new HttpError(401, "sessão inválida");
  const [viva, u] = await Promise.all([
    userClient.rpc("sessao_viva"),
    db.from("usuarios_erp").select("ativo, papel").eq("user_id", user.id).maybeSingle(),
  ]);
  // na dúvida, recusa: erro ao conferir a sessão ou o usuário nunca deixa passar
  if (viva.error || viva.data !== true) throw new HttpError(401, "sessão encerrada");
  if (u.error) throw new HttpError(500, "não deu para conferir o seu usuário: tente de novo");
  if (!u.data?.ativo || ["contador", "representante"].includes(u.data.papel)) throw new HttpError(403, "usuário sem acesso ao ERP");
  return user.id;
}

/** Freio para login roubado: no máximo LIMITE_DITADOS ditados por pessoa a cada JANELA_DITADOS_MIN minutos. */
async function conferirLimite(db: ReturnType<typeof adminClient>, userId: string) {
  const desde = new Date(Date.now() - JANELA_DITADOS_MIN * 60_000).toISOString();
  const { count, error } = await db.from("ia_registros").select("id", { count: "exact", head: true })
    .eq("funcao", "ia-ditado").eq("user_id", userId).gte("criado_em", desde);
  if (error) throw new HttpError(500, "não deu para conferir o uso da IA: tente de novo");
  if ((count ?? 0) >= LIMITE_DITADOS) throw new HttpError(429, "Muitos ditados seguidos: espere um pouco.");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const db = adminClient();
  let userId: string | null = null;
  let uso: { acao: string; resumo: string } | null = null;
  try {
    userId = await usuarioDoTeclado(req, db);
    const body = await req.json().catch(() => ({}));
    const chave = Deno.env.get("ANTHROPIC_API_KEY");
    if (body.acao === "situacao") {
      const { data: c } = await db.from("configuracoes").select("ia_ligada").eq("id", 1).maybeSingle();
      return json({ configurada: !!chave, ligada: c?.ia_ligada !== false });
    }
    if (!chave) throw new HttpError(503, "IA não configurada: cadastre o secret ANTHROPIC_API_KEY no Supabase (Edge Functions → Secrets).");
    const texto = limparEntrada(body.texto);
    if (!texto) throw new HttpError(400, "Não deu para ouvir: fale de novo.");
    const antes = typeof body.antes === "string" ? body.antes.slice(-LIMITE_ANTES) : "";
    const tipo = tipoDeApp(typeof body.app === "string" ? body.app : null);
    const { modeloLeve } = await conferirIaLigada(db);
    await conferirLimite(db, userId);
    uso = { acao: tipo, resumo: `${contarPalavras(texto)} palavras ditadas` };

    const client = new Anthropic({ apiKey: chave });
    let resposta: Anthropic.Beta.BetaMessage;
    try {
      resposta = await client.beta.messages.create({
        ...opcoesModelo(modeloLeve ? MODELO_LEVE : MODELO_PADRAO),
        max_tokens: 8000,
        output_config: { effort: "low", format: { type: "json_schema", schema: ESQUEMA_DITADO as unknown as Record<string, unknown> } },
        system: [{ type: "text", text: INSTRUCOES_DITADO, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: montarPedidoDitado(texto, tipo, antes) }],
      });
    } catch (e) {
      throw erroDaIa(e);
    }
    // recusa ou resposta cortada: o texto entra como foi falado (o ditado nunca se perde)
    if (resposta.stop_reason === "refusal" || resposta.stop_reason === "max_tokens") {
      await registrarIa(db, userId, { funcao: "ia-ditado", ...uso, modelo: resposta.model, ...usoDaIa(resposta), ok: false, erro: resposta.stop_reason });
      return json({ texto, aviso: "A IA não arrumou este trecho: entrou como foi falado.", modelo: resposta.model });
    }
    const bruto = resposta.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    let lido: Record<string, unknown> = {};
    try { lido = JSON.parse(bruto); } catch { /* normalizarDitado devolve a transcrição crua */ }
    const r = normalizarDitado(lido, texto);
    await registrarIa(db, userId, { funcao: "ia-ditado", ...uso, modelo: resposta.model, ...usoDaIa(resposta), ok: !r.aviso, erro: r.aviso });
    return json({ ...r, modelo: resposta.model });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (uso) await registrarIa(db, userId, { funcao: "ia-ditado", ...uso, ok: false, erro: msg });
    return json({ error: msg }, e instanceof HttpError ? e.status : 500);
  }
});
