// Peças comuns das funções de IA que falam com a Anthropic: qual modelo usar (o padrão ou o econômico, pelo interruptor
// de Configurações → Inteligência artificial) e o erro da API em português claro, para a pessoa saber o que fazer.
import Anthropic from "npm:@anthropic-ai/sdk@1.9.0";
import { HttpError } from "./supabase.ts";

export const MODELO_PADRAO = "claude-opus-5-5";
/** Modelo econômico (cerca de 40x mais barato) para as IAs que só leem e preenchem; sem reserva automática de modelo. */
export const MODELO_LEVE = "claude-haiku-5-5";
export const BETA_RESERVA = "server-side-fallback-2026-07-01";

/** Opções do pedido pelo modelo: o padrão tem a reserva automática da Anthropic; o econômico não aceita. */
export function opcoesModelo(modelo: string, betas: string[] = []) {
  return modelo === MODELO_LEVE
    ? { model: modelo, ...(betas.length ? { betas } : {}) }
    : { model: modelo, betas: [BETA_RESERVA, ...betas], fallbacks: "default" as const };
}

/** Pedido recusado pela Anthropic (400) em português: sem crédito na conta vira o passo a passo para pôr crédito. */
export function mensagemPedidoRecusado(mensagem: string) {
  if (/credit balance|purchase credits|billing/i.test(mensagem)) {
    return "A conta da IA está sem crédito: coloque crédito em console.anthropic.com → Plans & Billing (Buy credits). Depois é só tentar de novo.";
  }
  return `A IA não aceitou o pedido: ${mensagem}`;
}

/** Erro da biblioteca da Anthropic → HttpError com a mensagem em português e o que fazer. Outro erro volta como veio. */
export function erroDaIa(e: unknown): unknown {
  if (e instanceof Anthropic.APIConnectionTimeoutError) return new HttpError(504, "A IA demorou demais para responder: tente de novo. Se continuar, mande um texto ou arquivo menor.");
  if (e instanceof Anthropic.APIConnectionError) return new HttpError(502, "Não deu para falar com a IA agora (internet ou serviço da Anthropic fora): tente de novo em um minuto.");
  if (!(e instanceof Anthropic.APIError)) return e;
  if (e instanceof Anthropic.AuthenticationError) return new HttpError(503, "A chave da IA (ANTHROPIC_API_KEY) foi recusada: confira o secret no Supabase.");
  if (e instanceof Anthropic.PermissionDeniedError) return new HttpError(503, "A chave da IA não tem permissão para este modelo: confira a chave em console.anthropic.com.");
  if (e.status === 402) return new HttpError(402, mensagemPedidoRecusado("credit balance"));
  if (e instanceof Anthropic.NotFoundError) return new HttpError(503, "O modelo da IA não está disponível nesta conta: avise o administrador.");
  if (e instanceof Anthropic.ContentTooLargeError) return new HttpError(413, "O texto ou o arquivo é grande demais para a IA: mande menos de uma vez.");
  if (e instanceof Anthropic.RateLimitError) {
    if (/spend|budget|cap|limit.*month/i.test(e.message)) return new HttpError(429, "A conta da IA chegou ao limite de gasto do mês: o administrador sobe o limite em console.anthropic.com → Limits.");
    return new HttpError(429, "A IA está no limite de uso neste minuto: espere um pouco e tente de novo.");
  }
  if (e instanceof Anthropic.OverloadedError) return new HttpError(503, "A IA está cheia neste momento (muita gente usando): tente de novo em um minuto.");
  if (e instanceof Anthropic.BadRequestError) return new HttpError(400, mensagemPedidoRecusado(e.message));
  if (e instanceof Anthropic.InternalServerError) return new HttpError(502, "A IA teve um problema do lado dela: tente de novo em um minuto.");
  return new HttpError(502, `A IA não respondeu (erro ${e.status ?? "desconhecido"}): tente de novo.`);
}

/** Código do erro de conversa em fio (threads) que vale recomeçar a conversa do zero. */
export function conversaPerdida(e: unknown) {
  return e instanceof Anthropic.APIError && /^thread_/.test(e.errorCode ?? "");
}

// ---- Conversa em fio (beta da Anthropic de 02/11/2026) ---------------------------------------------------------
// A pergunta seguinte ("e em SP?") continua da resposta anterior: o ERP manda só a pergunta nova, a Anthropic guarda a
// conversa. Se o fio se perdeu (expirou, outro modelo respondeu, versão nova da função), começa uma conversa nova; se a
// conta não aceita fio, segue sem ele. As instruções (system) vão só na conversa nova.
export const BETA_CONVERSA = "message-threads-2026-08-12";
export type Fio = { continuou: boolean; emFio: boolean };
type PedidoSemSistema = Omit<Anthropic.Beta.MessageCreateParamsNonStreaming, "system" | "thread">;

/** O id da resposta anterior vindo da tela (msg_…), ou null quando não é para continuar. */
export function idDeMensagem(v: unknown): string | null {
  return typeof v === "string" && /^[\w-]{6,80}$/.test(v) ? v : null;
}

export async function pedirEmFio(client: Anthropic, pedido: PedidoSemSistema, system: Anthropic.Beta.BetaTextBlockParam[], continuarDe: string | null)
  : Promise<Fio & { resposta: Anthropic.Beta.BetaMessage }> {
  const comFio = { ...pedido, betas: [...(pedido.betas ?? []), BETA_CONVERSA] };
  if (continuarDe) {
    try {
      const resposta = await client.beta.messages.create({ ...comFio, thread: { type: "continue", previous_message_id: continuarDe } });
      return { resposta, continuou: true, emFio: true };
    } catch (e) { if (!conversaPerdida(e)) throw e; }
  }
  try {
    const resposta = await client.beta.messages.create({ ...comFio, system, thread: { type: "create" } });
    return { resposta, continuou: false, emFio: true };
  } catch (e) {
    if (!conversaPerdida(e)) throw e;
    return { resposta: await client.beta.messages.create({ ...pedido, system }), continuou: false, emFio: false };
  }
}
