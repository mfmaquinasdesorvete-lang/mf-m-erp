// Ajustes à mão em cada item da nota direta (como no Tiny): código, descrição, NCM, unidade, CFOP, CST e valores do
// ICMS, cBenef, IPI e PIS/COFINS. O ERP calcula o item pelas regras de tributação e, onde a pessoa mudou algo, vale o
// que ela pôs. Sem dependências: a tela (prévia) e o servidor (nfe-avulsa) usam a mesma conta.
import { CAMPOS_DIFAL_ITEM } from "./nfe-contribuinte.ts";

export type AjusteItem = {
  codigo?: string | null; descricao?: string | null; ncm?: string | null; unidade?: string | null; cfop?: string | null;
  /** CST do ICMS (00, 20, 40, 41, 50, 51, 60, 90…). */
  icms_cst?: string | null;
  /** Base do ICMS em R$ (vazio = valor do item). */
  icms_base?: number | null;
  /** Alíquota do ICMS em %. */
  icms_aliquota?: number | null;
  /** Código de benefício fiscal da UF (SC exige nos CST 20, 40, 41, 50, 51, 90…). */
  cbenef?: string | null;
  /** CST do IPI ("" = não destacar). */
  ipi_cst?: string | null;
  ipi_aliquota?: number | null;
  /** CST do PIS e da COFINS (01 tributado; 49, 07, 08, 99…). */
  pis_cofins_cst?: string | null;
  origem?: number | null;
};

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const vazio = (v: unknown) => v === undefined || v === null || String(v).trim() === "";
const so = (v: unknown) => String(v ?? "").replace(/\D/g, "");

export const CST_ICMS_TRIBUTADO = ["00", "10", "20", "70", "90"];
export const CST_ICMS = ["00", "10", "20", "30", "40", "41", "50", "51", "60", "70", "90"];
const CST_IPI_SEM_VALOR = ["01", "02", "03", "04", "05", "51", "52", "53", "54", "55"];
const CST_IPI = ["00", "49", "50", "99", ...CST_IPI_SEM_VALOR];
const CST_PIS_COM_ALIQUOTA = ["01", "02"];
const CST_PIS_SEM_GRUPO = ["04", "05", "06", "07", "08", "09"];
export const CST_PIS_COFINS = ["01", "02", "04", "05", "06", "07", "08", "09", "49", "50", "51", "52", "53", "54", "55", "56", "60", "61", "62", "63", "64", "65", "66", "67", "70", "71", "72", "73", "74", "75", "98", "99"];

/** Tem algum ajuste preenchido? */
export const temAjuste = (a?: AjusteItem | null) => !!a && Object.values(a).some((v) => !vazio(v));

/** Confere o ajuste antes de enviar; devolve o problema em português ou null. */
export function problemaAjuste(a: AjusteItem | null | undefined, opc: { saida: boolean; interestadual: boolean }): string | null {
  if (!a) return null;
  if (!vazio(a.cfop)) {
    const c = so(a.cfop);
    if (c.length !== 4) return `CFOP ${a.cfop} inválido: são 4 números`;
    const ok = opc.saida ? ["5", "6", "7"] : ["1", "2", "3"];
    if (!ok.includes(c[0])) return `CFOP ${c} é de ${opc.saida ? "entrada" : "saída"}; esta nota é de ${opc.saida ? "saída" : "entrada"}`;
    if (c[0] !== "7" && c[0] !== "3") {
      const certo = opc.saida ? (opc.interestadual ? "6" : "5") : (opc.interestadual ? "2" : "1");
      if (c[0] !== certo) return `CFOP ${c}: ${opc.interestadual ? "o destinatário é de outro estado" : "o destinatário é do mesmo estado"}, começa com ${certo} (${certo}${c.slice(1)})`;
    }
  }
  if (!vazio(a.ncm) && so(a.ncm).length !== 8) return `NCM ${a.ncm} inválido: são 8 números`;
  if (!vazio(a.icms_cst) && !CST_ICMS.includes(String(a.icms_cst))) return `CST do ICMS ${a.icms_cst} não existe`;
  if (!vazio(a.icms_aliquota) && !(Number(a.icms_aliquota) >= 0 && Number(a.icms_aliquota) <= 100)) return "alíquota do ICMS entre 0 e 100%";
  if (!vazio(a.icms_base) && !(Number(a.icms_base) >= 0)) return "base do ICMS não pode ser negativa";
  if (!vazio(a.ipi_cst) && !CST_IPI.includes(String(a.ipi_cst))) return `CST do IPI ${a.ipi_cst} não existe`;
  if (!vazio(a.pis_cofins_cst) && !CST_PIS_COFINS.includes(String(a.pis_cofins_cst))) return `CST do PIS/COFINS ${a.pis_cofins_cst} não existe`;
  if (!vazio(a.cbenef) && !/^[A-Z]{2}[A-Z0-9]{6}$/.test(String(a.cbenef).trim().toUpperCase())) return `cBenef ${a.cbenef} inválido: 2 letras da UF e 6 caracteres (ex.: SC840007)`;
  if (!vazio(a.descricao) && String(a.descricao).trim().length > 120) return "descrição do item com no máximo 120 letras";
  return null;
}

const CAMPOS_ICMS = [
  "icms_situacao_tributaria", "icms_modalidade_base_calculo", "icms_base_calculo", "icms_aliquota", "icms_valor", "icms_reducao_base_calculo",
  "icms_valor_desonerado", "icms_motivo_desoneracao", "icms_deducao_desoneracao", "codigo_beneficio_fiscal",
];
const CAMPOS_IPI = ["ipi_situacao_tributaria", "ipi_base_calculo", "ipi_aliquota", "ipi_valor"];

/** Valor do item que entra nas bases (bruto − desconto + frete). */
export const liquidoDoItem = (it: Record<string, any>) =>
  r2(Number(it.valor_bruto ?? 0) - Number(it.valor_desconto ?? 0) + Number(it.valor_frete ?? 0));

/**
 * Aplica o ajuste ao item já calculado (formato da Focus). Só muda o que foi preenchido. A base do IBS/CBS é refeita
 * pela diferença do ICMS, do PIS e da COFINS (ela é o valor do item menos esses impostos).
 */
export function aplicarAjuste(item: Record<string, any>, a: AjusteItem | null | undefined, opc: { pisAliquota: number; cofinsAliquota: number }) {
  if (!temAjuste(a)) return item;
  const it: Record<string, any> = { ...item };
  const antes = { icms: Number(it.icms_valor ?? 0), pis: Number(it.pis_valor ?? 0), cofins: Number(it.cofins_valor ?? 0) };
  const liquido = liquidoDoItem(it);
  if (!vazio(a!.codigo)) it.codigo_produto = String(a!.codigo).trim();
  if (!vazio(a!.descricao)) it.descricao = String(a!.descricao).trim();
  if (!vazio(a!.ncm)) it.codigo_ncm = so(a!.ncm);
  if (!vazio(a!.unidade)) { it.unidade_comercial = String(a!.unidade).trim(); it.unidade_tributavel = it.unidade_comercial; }
  if (!vazio(a!.cfop)) it.cfop = so(a!.cfop);
  if (!vazio(a!.origem)) it.icms_origem = Number(a!.origem);

  // ICMS: CST, base e alíquota à mão (a base vazia é o valor do item)
  const mexeIcms = !vazio(a!.icms_cst) || !vazio(a!.icms_aliquota) || !vazio(a!.icms_base) || !vazio(a!.cbenef);
  if (mexeIcms) {
    const cst = !vazio(a!.icms_cst) ? String(a!.icms_cst) : String(it.icms_situacao_tributaria ?? "00");
    const aliq = !vazio(a!.icms_aliquota) ? Number(a!.icms_aliquota) : Number(it.icms_aliquota ?? 0);
    const base = !vazio(a!.icms_base) ? r2(Number(a!.icms_base)) : CST_ICMS_TRIBUTADO.includes(cst) && it.icms_base_calculo != null && vazio(a!.icms_cst) ? Number(it.icms_base_calculo) : liquido;
    const cbenef = !vazio(a!.cbenef) ? String(a!.cbenef).trim().toUpperCase() : cst !== "00" ? it.codigo_beneficio_fiscal : undefined;
    for (const k of CAMPOS_ICMS) delete it[k];
    it.icms_situacao_tributaria = cst;
    if (CST_ICMS_TRIBUTADO.includes(cst)) {
      Object.assign(it, { icms_modalidade_base_calculo: 3, icms_base_calculo: base, icms_aliquota: aliq, icms_valor: r2(base * aliq / 100) });
    } else {
      // sem ICMS no item, a partilha (DIFAL) também sai
      for (const k of CAMPOS_DIFAL_ITEM) delete it[k];
    }
    if (cbenef && cst !== "00") it.codigo_beneficio_fiscal = cbenef;
  }

  // IPI: "" tira o IPI; CST sem valor vai sem base; com valor, base = valor do item
  if (a!.ipi_cst !== undefined && a!.ipi_cst !== null) {
    const cst = String(a!.ipi_cst);
    for (const k of CAMPOS_IPI) delete it[k];
    if (!cst) delete it.ipi_codigo_enquadramento_legal;
    else if (CST_IPI_SEM_VALOR.includes(cst)) it.ipi_situacao_tributaria = cst;
    else {
      const aliq = Number(a!.ipi_aliquota ?? 0);
      Object.assign(it, { ipi_situacao_tributaria: cst, ipi_base_calculo: liquido, ipi_aliquota: aliq, ipi_valor: r2(liquido * aliq / 100) });
    }
    if (cst && !it.ipi_codigo_enquadramento_legal) it.ipi_codigo_enquadramento_legal = "999";
  }

  // PIS e COFINS
  if (!vazio(a!.pis_cofins_cst)) {
    const cst = String(a!.pis_cofins_cst);
    for (const k of ["pis_situacao_tributaria", "pis_base_calculo", "pis_aliquota_porcentual", "pis_valor", "cofins_situacao_tributaria", "cofins_base_calculo", "cofins_aliquota_porcentual", "cofins_valor"]) delete it[k];
    if (CST_PIS_COM_ALIQUOTA.includes(cst)) {
      // base = valor do item (como na venda sem a exclusão do ICMS; quem mexe à mão confere com o contador)
      const base = liquido;
      Object.assign(it, {
        pis_situacao_tributaria: cst, pis_base_calculo: base, pis_aliquota_porcentual: opc.pisAliquota, pis_valor: r2(base * opc.pisAliquota / 100),
        cofins_situacao_tributaria: cst, cofins_base_calculo: base, cofins_aliquota_porcentual: opc.cofinsAliquota, cofins_valor: r2(base * opc.cofinsAliquota / 100),
      });
    } else if (CST_PIS_SEM_GRUPO.includes(cst)) {
      Object.assign(it, { pis_situacao_tributaria: cst, cofins_situacao_tributaria: cst });
    } else {
      Object.assign(it, {
        pis_situacao_tributaria: cst, pis_base_calculo: 0, pis_aliquota_porcentual: 0, pis_valor: 0,
        cofins_situacao_tributaria: cst, cofins_base_calculo: 0, cofins_aliquota_porcentual: 0, cofins_valor: 0,
      });
    }
  }

  // IBS/CBS: a base é o item menos ICMS, PIS e COFINS; refaz pela diferença
  const dif = (antes.icms - Number(it.icms_valor ?? 0)) + (antes.pis - Number(it.pis_valor ?? 0)) + (antes.cofins - Number(it.cofins_valor ?? 0));
  if (Math.abs(dif) > 0.001 && it.ibs_cbs_base_calculo != null) {
    const b = r2(Math.max(0, Number(it.ibs_cbs_base_calculo) + dif));
    it.ibs_cbs_base_calculo = b;
    if (it.ibs_uf_aliquota != null) it.ibs_uf_valor = r2(b * Number(it.ibs_uf_aliquota) / 100);
    if (it.ibs_mun_aliquota != null) it.ibs_mun_valor = r2(b * Number(it.ibs_mun_aliquota) / 100);
    if (it.ibs_uf_valor != null || it.ibs_mun_valor != null) it.ibs_valor = r2(Number(it.ibs_uf_valor ?? 0) + Number(it.ibs_mun_valor ?? 0));
    if (it.cbs_aliquota != null) it.cbs_valor = r2(b * Number(it.cbs_aliquota) / 100);
  }
  return it;
}
