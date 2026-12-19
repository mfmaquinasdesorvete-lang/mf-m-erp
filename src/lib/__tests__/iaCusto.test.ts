// Custo estimado de cada uso da IA (Configurações → IA → "Quanto a IA custou neste mês") e a escolha do modelo.
import { describe, expect, it } from "vitest";
import { porcentagemReaproveitada, PRECOS, precoDoModelo, usoDaIa } from "../../../supabase/functions/_shared/ia-custo";

describe("custo da IA", () => {
  it("calcula pela tabela do modelo: entrada, memória lida, memória gravada e saída", () => {
    const uso = usoDaIa({ model: "claude-opus-5-5", usage: { input_tokens: 1000, cache_read_input_tokens: 2000, cache_creation_input_tokens: 500, output_tokens: 300 } });
    expect(uso).toEqual({ tokens_entrada: 1000, tokens_cache: 2000, tokens_cache_gravados: 500, tokens_saida: 300, custo_usd: 0.0129 });
    // 1000*4 + 2000*0.2 + 500*5 + 300*20 = 4000+400+2500+6000 = 12900 por milhão
  });
  it("acha o preço pelo começo do nome (modelo com data) e devolve 0 para modelo sem tabela", () => {
    expect(precoDoModelo("claude-haiku-5-5-20261101")).toEqual(PRECOS["claude-haiku-5-5"]);
    expect(precoDoModelo("modelo-estranho")).toBeNull();
    expect(usoDaIa({ model: "modelo-estranho", usage: { input_tokens: 10, output_tokens: 5 } }).custo_usd).toBe(0);
  });
  it("o modelo econômico custa cerca de 40x menos que o padrão no mesmo pedido", () => {
    const usage = { input_tokens: 3000, cache_read_input_tokens: 4000, cache_creation_input_tokens: 0, output_tokens: 800 };
    const caro = usoDaIa({ model: "claude-opus-5-5", usage }).custo_usd;
    const barato = usoDaIa({ model: "claude-haiku-5-5", usage }).custo_usd;
    expect(caro / barato).toBeGreaterThan(35);
    expect(caro / barato).toBeLessThan(45);
  });
  it("Haiku acima de 100 mil tokens de pedido cobra 5x", () => {
    const usage = { input_tokens: 150_000, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, output_tokens: 0 };
    expect(usoDaIa({ model: "claude-haiku-5-5", usage }).custo_usd).toBeCloseTo(0.075, 6); // 150k * 0.10 * 5
  });
  it("aguenta resposta sem usage e números nulos", () => {
    expect(usoDaIa({ model: "claude-opus-5-5" })).toEqual({ tokens_entrada: 0, tokens_cache: 0, tokens_cache_gravados: 0, tokens_saida: 0, custo_usd: 0 });
    expect(usoDaIa({ model: null, usage: { input_tokens: null, output_tokens: 3 } }).tokens_saida).toBe(3);
  });
  it("porcentagem reaproveitada da memória", () => {
    expect(porcentagemReaproveitada(1000, 3000, 0)).toBe(75);
    expect(porcentagemReaproveitada(0, 0, 0)).toBe(0);
  });
});
