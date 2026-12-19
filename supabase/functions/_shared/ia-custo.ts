// Custo estimado de cada uso da IA (Configurações → Inteligência artificial → "Quanto a IA custou neste mês").
// Tabela de preços da Anthropic por milhão de tokens (US$, dezembro de 2026); o valor certo é o da fatura deles.
// Sem importar a biblioteca da Anthropic, para os testes rodarem no vitest.

export type Preco = { entrada: number; saida: number; cache_leitura: number; cache_gravacao: number };
export const PRECOS: Record<string, Preco> = {
  "claude-opus-5-5": { entrada: 4, saida: 20, cache_leitura: 0.2, cache_gravacao: 5 },
  "claude-sonnet-5-5": { entrada: 2, saida: 10, cache_leitura: 0.1, cache_gravacao: 2.5 },
  "claude-haiku-5-5": { entrada: 0.1, saida: 0.5, cache_leitura: 0.01, cache_gravacao: 0.125 },
  "claude-fable-5-2": { entrada: 8, saida: 40, cache_leitura: 0.2, cache_gravacao: 10 },
};
/** Haiku 5.5 cobra 5x quando o pedido passa de 100 mil tokens (contando o que veio da memória). */
const LIMITE_HAIKU = 100_000;

export type UsoIa = { tokens_entrada: number; tokens_cache: number; tokens_cache_gravados: number; tokens_saida: number; custo_usd: number };
type UsageBruto = {
  input_tokens?: number | null; output_tokens?: number | null;
  cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null;
};

/** Acha o preço pelo nome do modelo (ex.: "claude-opus-5-5-20261001" cai em claude-opus-5-5); null = modelo sem tabela. */
export function precoDoModelo(modelo: string | null | undefined): Preco | null {
  if (!modelo) return null;
  const chave = Object.keys(PRECOS).find((k) => modelo.startsWith(k));
  return chave ? PRECOS[chave] : null;
}

/** Tokens e custo estimado (US$) de uma resposta da IA. Modelo sem tabela: tokens gravados e custo 0. */
export function usoDaIa(resposta: { model?: string | null; usage?: UsageBruto | null }): UsoIa {
  const u = resposta.usage ?? {};
  const n = (v: number | null | undefined) => (typeof v === "number" && v > 0 ? Math.round(v) : 0);
  const uso = { tokens_entrada: n(u.input_tokens), tokens_cache: n(u.cache_read_input_tokens), tokens_cache_gravados: n(u.cache_creation_input_tokens), tokens_saida: n(u.output_tokens), custo_usd: 0 };
  const p = precoDoModelo(resposta.model);
  if (!p) return uso;
  const total = uso.tokens_entrada + uso.tokens_cache + uso.tokens_cache_gravados;
  const fator = resposta.model?.startsWith("claude-haiku-5-5") && total > LIMITE_HAIKU ? 5 : 1;
  const usd = (uso.tokens_entrada * p.entrada + uso.tokens_cache * p.cache_leitura + uso.tokens_cache_gravados * p.cache_gravacao + uso.tokens_saida * p.saida) / 1_000_000;
  uso.custo_usd = Math.round(usd * fator * 1_000_000) / 1_000_000;
  return uso;
}

/** Quanto da entrada veio da memória (0 a 100). As instruções de cada IA são iguais em todo pedido, então o esperado é alto. */
export function porcentagemReaproveitada(tokens_entrada: number, tokens_cache: number, tokens_cache_gravados: number) {
  const total = tokens_entrada + tokens_cache + tokens_cache_gravados;
  return total ? Math.round((tokens_cache / total) * 100) : 0;
}
