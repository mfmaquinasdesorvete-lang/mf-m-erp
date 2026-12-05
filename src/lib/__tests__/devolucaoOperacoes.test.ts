import { describe, expect, it } from "vitest";
import { cfopConserto, operacoesDaNota, problemaCfop } from "../../../supabase/functions/_shared/nfe-devolucao-operacoes";

describe("operações a partir da nota", () => {
  it("nota de venda só tem devolução; de compra também conserto; retorno só se veio para conserto", () => {
    expect(operacoesDaNota("venda", ["5102"])).toEqual(["devolucao"]);
    expect(operacoesDaNota("compra", ["5102", "6102"])).toEqual(["devolucao", "conserto"]);
    expect(operacoesDaNota("compra", ["6915"])).toEqual(["retorno_conserto", "devolucao", "conserto"]);
  });
  it("CFOP de conserto pelo estado", () => {
    expect(cfopConserto("conserto", false)).toBe("5915");
    expect(cfopConserto("conserto", true)).toBe("6915");
    expect(cfopConserto("retorno_conserto", true)).toBe("6916");
  });
});

describe("problemaCfop", () => {
  it("aceita o CFOP certo para saída e entrada", () => {
    expect(problemaCfop("5202", { saida: true, interestadual: false })).toBeNull();
    expect(problemaCfop("6915", { saida: true, interestadual: true, operacao: "conserto" })).toBeNull();
    expect(problemaCfop("2202", { saida: false, interestadual: true })).toBeNull();
    expect(problemaCfop("7202", { saida: true, interestadual: true })).toBeNull();
  });
  it("recusa estado trocado, entrada na saída e formato errado", () => {
    expect(problemaCfop("5202", { saida: true, interestadual: true })).toMatch(/6202/);
    expect(problemaCfop("1202", { saida: true, interestadual: false })).toMatch(/entrada/);
    expect(problemaCfop("5202", { saida: false, interestadual: false })).toMatch(/saída/);
    expect(problemaCfop("520", { saida: true, interestadual: false })).toMatch(/4 números/);
  });
  it("confere o CFOP com a operação", () => {
    expect(problemaCfop("5202", { saida: true, interestadual: false, operacao: "conserto" })).toMatch(/5915/);
    expect(problemaCfop("6916", { saida: true, interestadual: true, operacao: "retorno_conserto" })).toBeNull();
    expect(problemaCfop("5915", { saida: true, interestadual: false, operacao: "devolucao" })).toMatch(/conserto/);
  });
  it("devolução de venda segue o CFOP da venda original, não o endereço de hoje", () => {
    expect(problemaCfop("1202", { saida: false, interestadual: true, cfopOriginal: "5102" })).toBeNull();
    expect(problemaCfop("2202", { saida: false, interestadual: true, cfopOriginal: "5102" })).toMatch(/5102/);
  });
});
