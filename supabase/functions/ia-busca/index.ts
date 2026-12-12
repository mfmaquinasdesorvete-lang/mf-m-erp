// Perguntar à IA (Buscar do menu): recebe a pergunta em português, o Claude devolve o que procurar e com quais filtros
// (ver _shared/ia-busca.ts) e a função busca com o login de quem perguntou, então cada pessoa só vê o que já pode ver.
// A IA não escreve SQL nem grava nada. A chave fica no secret ANTHROPIC_API_KEY do Supabase.
// Unidade: a pedida na pergunta ("filial SP") ou, sem isso, a escolhida na tela (unidade_id; null = todas).
// POST { pergunta, unidade_id?, continuar_de? } -> { filtros, etiquetas, resultados: Achado[], modelo, mensagem_id, continuou }
// continuar_de: o mensagem_id da resposta anterior, para emendar ("e em SP?") sem começar do zero (conversa em fio).   ·   POST { acao: "situacao" } -> { configurada }
import Anthropic from "npm:@anthropic-ai/sdk@1.9.0";
import { createClient } from "npm:@supabase/supabase-js@2.86.0";
import { corsHeaders, json } from "../_shared/cors.ts";
import { adminClient, HttpError, requireErpUser } from "../_shared/supabase.ts";
import { conferirIaLigada, registrarIa } from "../_shared/ia-controle.ts";
import { erroDaIa, type Fio, idDeMensagem, MODELO_PADRAO, opcoesModelo, pedirEmFio } from "../_shared/ia-anthropic.ts";
import { usoDaIa } from "../_shared/ia-custo.ts";
import { ESQUEMA_BUSCA, etiquetasBusca, INSTRUCOES_BUSCA, LIMITE_PERGUNTA, montarPedidoBusca, normalizarBusca } from "../_shared/ia-busca.ts";
import { buscar, hojeISO } from "../_shared/ia-busca-consulta.ts";

const MODELO = MODELO_PADRAO;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  // interruptor "IA desligada" e registro de cada uso (Configurações → Inteligência artificial)
  const admin = adminClient();
  let userId: string | null = null;
  let uso: { acao: string; resumo: string } | null = null;
  try {
    ({ userId } = await requireErpUser(req));
    const body = await req.json().catch(() => ({}));
    const chave = Deno.env.get("ANTHROPIC_API_KEY");
    if (body.acao === "situacao") return json({ configurada: !!chave });
    if (!chave) throw new HttpError(503, "IA não configurada: cadastre o secret ANTHROPIC_API_KEY no Supabase (Edge Functions → Secrets).");
    const pergunta = String(body.pergunta ?? "").replace(/\s+/g, " ").trim().slice(0, LIMITE_PERGUNTA);
    if (pergunta.length < 4) throw new HttpError(400, "Escreva a pergunta, por exemplo: máquinas vendidas em SP com a preventiva vencida.");
    await conferirIaLigada(admin);
    uso = { acao: "pergunta", resumo: pergunta };

    const hoje = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
    // conversa em fio: "e em SP?" continua da resposta anterior (continuar_de = id da resposta que a tela guardou)
    const continuarDe = idDeMensagem(body.continuar_de);
    const client = new Anthropic({ apiKey: chave });
    let resposta: Anthropic.Beta.BetaMessage, fio: Fio;
    try {
      ({ resposta, ...fio } = await pedirEmFio(client, {
        ...opcoesModelo(MODELO),
        max_tokens: 4000,
        output_config: { effort: "low", format: { type: "json_schema", schema: ESQUEMA_BUSCA as unknown as Record<string, unknown> } },
        messages: [{ role: "user", content: montarPedidoBusca(pergunta, `${hoje} (${hojeISO()})`) }],
      }, [{ type: "text", text: INSTRUCOES_BUSCA, cache_control: { type: "ephemeral" } }], continuarDe));
    } catch (e) {
      throw erroDaIa(e);
    }
    if (resposta.stop_reason === "refusal") throw new HttpError(422, "A IA não quis responder essa pergunta: use a busca comum.");
    if (resposta.stop_reason === "max_tokens") throw new HttpError(502, "A resposta da IA ficou incompleta: tente de novo.");
    const texto = resposta.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    let bruta: Record<string, unknown>;
    try { bruta = JSON.parse(texto); } catch { throw new HttpError(502, "A resposta da IA veio num formato inesperado: tente de novo."); }
    const filtros = normalizarBusca(bruta, pergunta);

    // a busca roda com o login de quem perguntou: as regras de acesso do banco valem como em qualquer tela
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization")! } }, auth: { persistSession: false },
    });
    const { data: unidades } = await db.from("unidades").select("id, codigo, nome");
    const daTela = typeof body.unidade_id === "string" ? (unidades ?? []).find((u: any) => u.id === body.unidade_id) : null;
    const pedida = filtros.unidade ? (unidades ?? []).find((u: any) => u.codigo === filtros.unidade) : null;
    const unidade = pedida ?? daTela ?? null;
    const resultados = await buscar(db, filtros, unidade?.id ?? null);
    const etiquetas = etiquetasBusca(filtros);
    if (!pedida && daTela) etiquetas.push(`${daTela.nome} (unidade da tela)`);
    if (fio.continuou) etiquetas.push("continuação da pergunta anterior");
    await registrarIa(admin, userId, { funcao: "ia-busca", ...uso, resumo: `${pergunta} → ${resultados.length} resultado(s)`, modelo: resposta.model, ...usoDaIa(resposta), ok: true });
    return json({ filtros, etiquetas, resultados, modelo: resposta.model, mensagem_id: fio.emFio ? resposta.id : null, continuou: fio.continuou });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    const msg = (e as { message?: string })?.message ?? String(e);
    if (uso) await registrarIa(admin, userId, { funcao: "ia-busca", ...uso, ok: false, erro: msg });
    return json({ error: msg }, status);
  }
});
