import { describe, expect, it } from "vitest";
import { lerModeloDevolucao, numeroPlanilha } from "../modeloDevolucao";

const ITENS = [
  { numero: 1, codigo: "RED-063", descricao: "Redutor Q 063", disponivel: 2 },
  { numero: 2, codigo: "ROL-6204", descricao: "Rolamento 6204 ZZ", disponivel: 5 },
  { numero: 3, codigo: "", descricao: "Retentor 30x47x7", disponivel: 4 },
];

describe("lerModeloDevolucao", () => {
  it("lê o modelo com rótulos ao lado e a tabela de itens com cabeçalho", () => {
    const linhas = [
      ["MODELO DE NOTA DE DEVOLUÇÃO"],
      ["Natureza da Operação:", "Devolução de mercadoria"],
      ["CFOP", "6.202"],
      ["Informações complementares", "Devolução ref. NF 1234. Protocolo de troca 998877."],
      [],
      ["Código", "Descrição", "Qtde", "Valor"],
      ["RED-063", "Redutor Q 063", "1", "950,00"],
      ["rol 6204", "Rolamento", "2", "85,40"],
      ["", "Retentor 30x47x7", "1,0", "24,85"],
      ["XYZ-999", "Peça que não está na nota", "3", "10"],
    ];
    const r = lerModeloDevolucao(linhas, ITENS);
    expect(r.cfop).toBe("6202");
    expect(r.natureza).toBe("Devolução de mercadoria");
    expect(r.informacoes).toBe("Devolução ref. NF 1234. Protocolo de troca 998877.");
    expect(r.itens.map((i) => [i.numero, i.quantidade])).toEqual([[1, 1], [2, 2], [3, 1]]);
    expect(r.naoAchados).toEqual(["XYZ-999 · Peça que não está na nota"]);
  });

  it("lê rótulo e valor na mesma célula", () => {
    const r = lerModeloDevolucao([["CFOP: 5202"], ["Natureza da operação - Devolução de compra para comercialização"], ["Observações: enviar com o laudo"]], ITENS);
    expect(r.cfop).toBe("5202");
    expect(r.natureza).toBe("Devolução de compra para comercialização");
    expect(r.informacoes).toBe("enviar com o laudo");
    expect(r.itens).toEqual([]);
  });

  it("sem cabeçalho acha o item pelo código e a quantidade logo depois", () => {
    const r = lerModeloDevolucao([["Item", "RED-063", "Redutor", 2], ["ROL-6204", "x", "sem número"]], ITENS);
    expect(r.itens.map((i) => [i.numero, i.quantidade])).toEqual([[1, 2]]);
    expect(r.cfop).toBeNull();
  });

  it("natureza longa é cortada em 60 letras (limite da SEFAZ)", () => {
    const r = lerModeloDevolucao([["Natureza", "x".repeat(80)]], ITENS);
    expect(r.natureza).toHaveLength(60);
  });
});

describe("lerModeloDevolucao: layouts de fornecedor", () => {
  it("usa a coluna da quantidade a devolver, não a da nota", () => {
    const r = lerModeloDevolucao([["Código", "Descrição", "CFOP", "Qtd NF", "Qtd devolver"], ["RED-063", "Redutor", "5202", "5", "1"]], ITENS);
    expect(r.itens.map((i) => [i.numero, i.quantidade])).toEqual([[1, 1]]);
    expect(r.cfop).toBe("5202"); // CFOP como coluna da tabela de itens
  });
  it("acha o CFOP com o rótulo em cima e o valor embaixo", () => {
    const r = lerModeloDevolucao([["Natureza da operação", "CFOP"], ["Devolução de compra", "6202"]], ITENS);
    expect(r.cfop).toBe("6202");
    expect(r.natureza).toBe("Devolução de compra");
  });
  it("reparte a quantidade quando o produto está em duas linhas da nota", () => {
    const dois = [{ numero: 1, codigo: "SEP", descricao: "Separador", disponivel: 2 }, { numero: 2, codigo: "SEP", descricao: "Separador", disponivel: 4 }];
    const r = lerModeloDevolucao([["Código", "Qtde"], ["SEP", "5"]], dois);
    expect(r.itens.map((i) => [i.numero, i.quantidade])).toEqual([[1, 2], [2, 3]]);
  });
});

describe("numeroPlanilha", () => {
  it("entende número brasileiro e americano", () => {
    expect(numeroPlanilha("1.234,5")).toBe(1234.5);
    expect(numeroPlanilha("2")).toBe(2);
    expect(numeroPlanilha(3)).toBe(3);
    expect(numeroPlanilha("abc")).toBeNaN();
  });
});

import { cstDaPlanilha, lerModeloNota } from "../modeloDevolucao";
describe("lerModeloNota (modelo da Frigelar)", () => {
  const linhas = [
    ["NÃO ACEITAMOS RECLAMAÇÕES", "", "ORIGEM NF FRIGELAR", "CST NF FRIGELAR"],
    ["CFOP", "NATUREZA DE OPERAÇÃO", "", "1"],
    ["5949", "GARANTIA", "", "2"],
    ["DESTINATÁRIO"],
    ["NOME", "CNPJ", "INSC.EST."],
    ["Frigelar Comércio e Industria LTDA", "92.660.406/0033-04", "257805435"],
    ["PRODUTOS"],
    ["CÓDIGO", "DESCRIÇÃO DO ITEM", "NCM/SH", "CST/CSOSN", "QUANT.", "VLR. UNIT.", "VLR. TOTAL", "BC  ICMS", "V. ICMS", "V. IPI", "ALÍQ. IPI", "ALÍQ. ICMS", "FRETE"],
    ["C27468", "COMPRESSOR EMBRACO ASPERA 1.1/2HP 220V", "84143011", "200/2900", 1, 1720, 1720, 1720, 292.4, 0, 0, 0.17, 0],
    ["", "", "", "", 0, 0],
    ["TOTAL", "", "", "", 1, 1720],
    ["DADOS ADICIONAIS"],
    ["REF  1049657"],
  ];
  it("lê CFOP, natureza, CNPJ, texto e o item com CST, base e alíquota", () => {
    const r = lerModeloNota(linhas);
    expect(r).toMatchObject({ cfop: "5949", natureza: "GARANTIA", cnpj: "92660406003304", informacoes: "REF 1049657" });
    expect(r.itens).toEqual([{ codigo: "C27468", descricao: "COMPRESSOR EMBRACO ASPERA 1.1/2HP 220V", ncm: "84143011", quantidade: 1, valor_unitario: 1720, origem: 2, icms_cst: "00", icms_aliquota: 17, icms_base: 1720 }]);
  });
  it("CST da planilha", () => {
    expect(cstDaPlanilha("200/2900")).toEqual({ origem: 2, cst: "00" });
    expect(cstDaPlanilha("41")).toEqual({ origem: null, cst: "41" });
    expect(cstDaPlanilha("102")).toEqual({ origem: null, cst: null });
  });
});
