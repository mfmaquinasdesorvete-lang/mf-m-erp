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

export const CST_ICMS_TRIBUTADO = ["00", "20", "90"];
/** CST do ICMS que dá para pôr à mão: os de ST (10, 30, 70) precisam do grupo de substituição, que a nota direta não monta. */
export const CST_ICMS = ["00", "20", "40", "41", "50", "51", "60", "90"];
const CST_ICMS_COM_ST = ["10", "30", "70"];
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
  if (!vazio(a.origem) && !(Number.isInteger(Number(a.origem)) && Number(a.origem) >= 0 && Number(a.origem) <= 8)) return "origem da mercadoria de 0 a 8";
  if (!vazio(a.icms_cst) && CST_ICMS_COM_ST.includes(String(a.icms_cst))) return `CST ${a.icms_cst} tem substituição tributária (ICMS ST), que a nota direta não preenche: use 00, 20 ou 90, ou emita pela venda`;
  if (!vazio(a.icms_cst) && !CST_ICMS.includes(String(a.icms_cst))) return `CST do ICMS ${a.icms_cst} não existe`;
  if (!vazio(a.icms_aliquota) && !(Number(a.icms_aliquota) >= 0 && Number(a.icms_aliquota) <= 100)) return "alíquota do ICMS entre 0 e 100%";
  if (!vazio(a.icms_base) && !(Number(a.icms_base) >= 0)) return "base do ICMS não pode ser negativa";
  if (!vazio(a.ipi_cst) && !CST_IPI.includes(String(a.ipi_cst))) return `CST do IPI ${a.ipi_cst} não existe`;
  if (!vazio(a.ipi_aliquota) && !(Number(a.ipi_aliquota) >= 0 && Number(a.ipi_aliquota) <= 100)) return "alíquota do IPI entre 0 e 100%";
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

export type OpcoesAjuste = {
  pisAliquota: number; cofinsAliquota: number;
  /** a unidade tira o ICMS da base do PIS/COFINS (Tema 69) */
  excluiIcms?: boolean;
  /** destinatário consumidor final: o IPI entra na base do ICMS */
  consumidorFinal?: boolean;
  /** nota com DIFAL (interestadual, não contribuinte): alíquota interna e FCP da UF de destino */
  difal?: { aliquota_interna: number; fcp: number } | null;
};

/**
 * Aplica o ajuste ao item já calculado (formato da Focus). Só muda o que foi preenchido; o resto fica como as regras
 * calcularam. O IPI vem antes do ICMS (entra na base do consumidor final); o DIFAL, o PIS/COFINS e o IBS/CBS são
 * refeitos com o ICMS novo. Lança erro quando falta o que a SEFAZ exige (ex.: alíquota no CST tributado).
 */
export function aplicarAjuste(item: Record<string, any>, a: AjusteItem | null | undefined, opc: OpcoesAjuste) {
  if (!temAjuste(a)) return item;
  const aj = a!;
  const it: Record<string, any> = { ...item };
  const valorDifal = (x: Record<string, any>) => Number(x.icms_valor_uf_destino ?? 0) + Number(x.fcp_valor_uf_destino ?? 0);
  const antes = { icms: Number(it.icms_valor ?? 0), pis: Number(it.pis_valor ?? 0), cofins: Number(it.cofins_valor ?? 0), difal: valorDifal(it), ipi: Number(it.ipi_valor ?? 0) };
  const liquido = liquidoDoItem(it);
  if (!vazio(aj.codigo)) it.codigo_produto = String(aj.codigo).trim();
  if (!vazio(aj.descricao)) it.descricao = String(aj.descricao).trim();
  if (!vazio(aj.ncm)) it.codigo_ncm = so(aj.ncm);
  if (!vazio(aj.unidade)) { it.unidade_comercial = String(aj.unidade).trim(); it.unidade_tributavel = it.unidade_comercial; }
  if (!vazio(aj.cfop)) it.cfop = so(aj.cfop);
  if (!vazio(aj.origem)) it.icms_origem = Number(aj.origem);

  // IPI primeiro: no consumidor final ele entra na base do ICMS. "" tira o IPI; CST sem valor vai sem base.
  if (aj.ipi_cst !== undefined && aj.ipi_cst !== null) {
    const cst = String(aj.ipi_cst);
    for (const k of CAMPOS_IPI) delete it[k];
    if (!cst) delete it.ipi_codigo_enquadramento_legal;
    else if (CST_IPI_SEM_VALOR.includes(cst)) it.ipi_situacao_tributaria = cst;
    else {
      const aliq = Number(aj.ipi_aliquota ?? 0);
      Object.assign(it, { ipi_situacao_tributaria: cst, ipi_base_calculo: liquido, ipi_aliquota: aliq, ipi_valor: r2(liquido * aliq / 100) });
    }
    if (cst && !it.ipi_codigo_enquadramento_legal) it.ipi_codigo_enquadramento_legal = "999";
  }
  const baseCheia = r2(liquido + (opc.consumidorFinal ? Number(it.ipi_valor ?? 0) : 0));
  const ipiMudou = Math.abs(Number(it.ipi_valor ?? 0) - antes.ipi) > 0.001;

  // ICMS
  const soCbenef = !vazio(aj.cbenef) && vazio(aj.icms_cst) && vazio(aj.icms_aliquota) && vazio(aj.icms_base);
  const mexeIcms = !soCbenef && (!vazio(aj.icms_cst) || !vazio(aj.icms_aliquota) || !vazio(aj.icms_base) || (ipiMudou && opc.consumidorFinal && CST_ICMS_TRIBUTADO.includes(String(it.icms_situacao_tributaria))));
  if (soCbenef) {
    // só o código de benefício: o resto do ICMS (redução, desoneração) fica como as regras calcularam
    if (String(it.icms_situacao_tributaria ?? "00") !== "00") it.codigo_beneficio_fiscal = String(aj.cbenef).trim().toUpperCase();
  } else if (mexeIcms) {
    const cstAntes = String(it.icms_situacao_tributaria ?? "00");
    const cst = !vazio(aj.icms_cst) ? String(aj.icms_cst) : cstAntes;
    if (CST_ICMS_COM_ST.includes(cst)) throw new Error(`CST ${cst} tem ICMS ST: a nota direta não preenche a substituição tributária`);
    if (CST_ICMS_TRIBUTADO.includes(cst) && vazio(aj.icms_aliquota) && it.icms_aliquota == null) throw new Error(`informe a alíquota do ICMS para o CST ${cst}`);
    const aliq = !vazio(aj.icms_aliquota) ? Number(aj.icms_aliquota) : Number(it.icms_aliquota ?? 0);
    const redAntes = Number(it.icms_reducao_base_calculo ?? 0);
    // base: a digitada; senão, no mesmo CST, a base cheia com a redução que já havia; senão a base cheia
    const base = !vazio(aj.icms_base) ? r2(Number(aj.icms_base))
      : cst === cstAntes && redAntes > 0 ? r2(baseCheia * (1 - redAntes / 100)) : baseCheia;
    if (cst === "20" && !(base < baseCheia - 0.005)) throw new Error("CST 20 é com redução de base: digite a base menor que o valor do item, ou use o CST 00");
    const cbenef = !vazio(aj.cbenef) ? String(aj.cbenef).trim().toUpperCase() : cst !== "00" ? it.codigo_beneficio_fiscal : undefined;
    for (const k of CAMPOS_ICMS) delete it[k];
    it.icms_situacao_tributaria = cst;
    if (CST_ICMS_TRIBUTADO.includes(cst)) {
      const valor = r2(base * aliq / 100);
      Object.assign(it, { icms_modalidade_base_calculo: 3, icms_base_calculo: base, icms_aliquota: aliq, icms_valor: valor });
      // pRedBC: obrigatório no 20; no 90 quando a base é menor que o item
      if (base < baseCheia - 0.005 && baseCheia > 0) it.icms_reducao_base_calculo = r2((1 - base / baseCheia) * 100);
      // DIFAL refeito com a base e a alíquota novas (ou criado, se a nota tem DIFAL e o item passou a tributado)
      for (const k of CAMPOS_DIFAL_ITEM) delete it[k];
      if (opc.difal) {
        const d = opc.difal;
        Object.assign(it, {
          icms_base_calculo_uf_destino: base, fcp_base_calculo_uf_destino: base, fcp_percentual_uf_destino: d.fcp,
          icms_aliquota_interna_uf_destino: d.aliquota_interna, icms_aliquota_interestadual: aliq, icms_percentual_partilha: 100,
          fcp_valor_uf_destino: r2(base * d.fcp / 100), icms_valor_uf_destino: r2(base * Math.max(0, d.aliquota_interna - aliq) / 100), icms_valor_uf_remetente: 0,
        });
      }
    } else {
      // sem ICMS no item, a partilha (DIFAL) também sai
      for (const k of CAMPOS_DIFAL_ITEM) delete it[k];
    }
    if (cbenef && cst !== "00") it.codigo_beneficio_fiscal = cbenef;
  }

  // PIS e COFINS: CST novo à mão, ou só a base refeita quando o ICMS mudou e a unidade tira o ICMS da base
  const basePis = r2(liquido - (opc.excluiIcms ? Number(it.icms_valor ?? 0) : 0));
  if (!vazio(aj.pis_cofins_cst)) {
    const cst = String(aj.pis_cofins_cst);
    for (const k of ["pis_situacao_tributaria", "pis_base_calculo", "pis_aliquota_porcentual", "pis_valor", "cofins_situacao_tributaria", "cofins_base_calculo", "cofins_aliquota_porcentual", "cofins_valor"]) delete it[k];
    if (CST_PIS_COM_ALIQUOTA.includes(cst)) {
      Object.assign(it, {
        pis_situacao_tributaria: cst, pis_base_calculo: basePis, pis_aliquota_porcentual: opc.pisAliquota, pis_valor: r2(basePis * opc.pisAliquota / 100),
        cofins_situacao_tributaria: cst, cofins_base_calculo: basePis, cofins_aliquota_porcentual: opc.cofinsAliquota, cofins_valor: r2(basePis * opc.cofinsAliquota / 100),
      });
    } else if (CST_PIS_SEM_GRUPO.includes(cst)) {
      Object.assign(it, { pis_situacao_tributaria: cst, cofins_situacao_tributaria: cst });
    } else {
      Object.assign(it, {
        pis_situacao_tributaria: cst, pis_base_calculo: 0, pis_aliquota_porcentual: 0, pis_valor: 0,
        cofins_situacao_tributaria: cst, cofins_base_calculo: 0, cofins_aliquota_porcentual: 0, cofins_valor: 0,
      });
    }
  } else if (mexeIcms && opc.excluiIcms && CST_PIS_COM_ALIQUOTA.includes(String(it.pis_situacao_tributaria)) && Number(it.pis_base_calculo ?? 0) > 0) {
    const pa = Number(it.pis_aliquota_porcentual ?? opc.pisAliquota), ca = Number(it.cofins_aliquota_porcentual ?? opc.cofinsAliquota);
    Object.assign(it, { pis_base_calculo: basePis, pis_valor: r2(basePis * pa / 100), cofins_base_calculo: basePis, cofins_valor: r2(basePis * ca / 100) });
  }

  // IBS/CBS: a base é o item menos ICMS, PIS, COFINS e DIFAL; refaz pela diferença
  const dif = (antes.icms - Number(it.icms_valor ?? 0)) + (antes.pis - Number(it.pis_valor ?? 0)) + (antes.cofins - Number(it.cofins_valor ?? 0)) + (antes.difal - valorDifal(it));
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
