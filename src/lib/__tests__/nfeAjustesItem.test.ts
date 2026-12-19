import { describe, expect, it } from "vitest";
import { aplicarAjuste, problemaAjuste } from "../../../supabase/functions/_shared/nfe-ajustes-item";

const ITEM = {
  codigo_produto: "PC-REF-002", descricao: "Compressor", codigo_ncm: "84143011", cfop: "5949", unidade_comercial: "UN", unidade_tributavel: "UN",
  valor_bruto: 1720, icms_origem: 0, icms_situacao_tributaria: "00", icms_modalidade_base_calculo: 3, icms_base_calculo: 1720, icms_aliquota: 7, icms_valor: 120.4,
  pis_situacao_tributaria: "49", pis_base_calculo: 0, pis_aliquota_porcentual: 0, pis_valor: 0, cofins_situacao_tributaria: "49", cofins_base_calculo: 0, cofins_aliquota_porcentual: 0, cofins_valor: 0,
  ibs_cbs_base_calculo: 1599.6, ibs_uf_aliquota: 0.1, ibs_uf_valor: 1.6, ibs_mun_aliquota: 0, ibs_mun_valor: 0, ibs_valor: 1.6, cbs_aliquota: 0.9, cbs_valor: 14.4,
};
const ALIQ = { pisAliquota: 1.65, cofinsAliquota: 7.6 };

describe("aplicarAjuste", () => {
  it("nota de garantia da Frigelar: ICMS 17% sobre 1720 = 292,40, com o código e a descrição deles", () => {
    const r = aplicarAjuste(ITEM, { codigo: "C27468", descricao: "COMPRESSOR EMBRACO ASPERA 1.1/2HP", icms_cst: "00", icms_aliquota: 17 }, ALIQ);
    expect(r).toMatchObject({ codigo_produto: "C27468", descricao: "COMPRESSOR EMBRACO ASPERA 1.1/2HP", icms_base_calculo: 1720, icms_aliquota: 17, icms_valor: 292.4 });
    // a base do IBS/CBS cai pela diferença do ICMS (120,40 → 292,40)
    expect(r.ibs_cbs_base_calculo).toBe(1427.6);
    expect(r.cbs_valor).toBe(12.85);
  });
  it("CST sem ICMS tira a base, o valor e o DIFAL e põe o cBenef", () => {
    const r = aplicarAjuste({ ...ITEM, icms_valor_uf_destino: 10 }, { icms_cst: "41", cbenef: "sc840007" }, ALIQ);
    expect(r.icms_situacao_tributaria).toBe("41");
    expect(r.icms_valor).toBeUndefined();
    expect(r.icms_valor_uf_destino).toBeUndefined();
    expect(r.codigo_beneficio_fiscal).toBe("SC840007");
  });
  it("PIS/COFINS 01 calcula com as alíquotas da unidade; IPI vazio tira o IPI", () => {
    const r = aplicarAjuste({ ...ITEM, ipi_situacao_tributaria: "50", ipi_valor: 10, ipi_base_calculo: 100, ipi_aliquota: 10 }, { pis_cofins_cst: "01", ipi_cst: "" }, ALIQ);
    expect(r).toMatchObject({ pis_valor: 28.38, cofins_valor: 130.72 });
    expect(r.ipi_valor).toBeUndefined();
  });
  it("sem ajuste devolve o item como estava", () => {
    expect(aplicarAjuste(ITEM, {}, ALIQ)).toBe(ITEM);
  });
});

describe("aplicarAjuste: casos da revisão", () => {
  it("CST 20 com base digitada grava a redução (pRedBC)", () => {
    const r = aplicarAjuste(ITEM, { icms_cst: "20", icms_base: 860, icms_aliquota: 17, cbenef: "SC820028" }, ALIQ);
    expect(r).toMatchObject({ icms_situacao_tributaria: "20", icms_base_calculo: 860, icms_reducao_base_calculo: 50, icms_valor: 146.2, codigo_beneficio_fiscal: "SC820028" });
  });
  it("CST 20 sem base menor e CST com ST são recusados", () => {
    expect(() => aplicarAjuste(ITEM, { icms_cst: "20", icms_aliquota: 17 }, ALIQ)).toThrow(/redução/);
    expect(problemaAjuste({ icms_cst: "10" }, { saida: true, interestadual: false })).toMatch(/ST/);
  });
  it("CST tributado sem alíquota é recusado", () => {
    const semAliq = { ...ITEM, icms_situacao_tributaria: "41", icms_aliquota: undefined, icms_base_calculo: undefined, icms_valor: undefined };
    expect(() => aplicarAjuste(semAliq, { icms_cst: "00" }, ALIQ)).toThrow(/alíquota/);
  });
  it("DIFAL refeito com a alíquota nova e IPI na base do consumidor final", () => {
    const r = aplicarAjuste(ITEM, { icms_aliquota: 12, ipi_cst: "50", ipi_aliquota: 10 }, { ...ALIQ, consumidorFinal: true, difal: { aliquota_interna: 17, fcp: 2 } });
    expect(r.ipi_valor).toBe(172);
    expect(r.icms_base_calculo).toBe(1892);
    expect(r.icms_valor).toBe(227.04);
    expect(r).toMatchObject({ icms_valor_uf_destino: 94.6, fcp_valor_uf_destino: 37.84, icms_aliquota_interestadual: 12 });
  });
  it("só o cBenef não mexe no resto do ICMS (desoneração fica)", () => {
    const desonerado = { ...ITEM, icms_situacao_tributaria: "20", icms_reducao_base_calculo: 26.66, icms_valor_desonerado: 10, icms_motivo_desoneracao: 9 };
    const r = aplicarAjuste(desonerado, { cbenef: "SC820028" }, ALIQ);
    expect(r).toMatchObject({ icms_reducao_base_calculo: 26.66, icms_valor_desonerado: 10, codigo_beneficio_fiscal: "SC820028" });
  });
});

describe("problemaAjuste", () => {
  it("confere CFOP pelo estado, NCM e CST", () => {
    expect(problemaAjuste({ cfop: "6949" }, { saida: true, interestadual: false })).toMatch(/5949/);
    expect(problemaAjuste({ cfop: "5949", ncm: "84143011", icms_cst: "00" }, { saida: true, interestadual: false })).toBeNull();
    expect(problemaAjuste({ ncm: "8414" }, { saida: true, interestadual: false })).toMatch(/NCM/);
    expect(problemaAjuste({ icms_cst: "33" }, { saida: true, interestadual: false })).toMatch(/CST/);
  });
});
