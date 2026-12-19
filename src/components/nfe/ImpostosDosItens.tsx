// Nota direta: os impostos de cada item como vão sair na nota (prévia) e o "editar" de cada item (como no Tiny):
// código, descrição, NCM, unidade, CFOP, CST e valores do ICMS, cBenef, IPI e PIS/COFINS. O que não for mexido
// continua vindo das regras de tributação; o servidor refaz a mesma conta (nfe-ajustes-item.ts).
import { useState } from "react";
import { Pencil, RotateCcw } from "lucide-react";
import { Button, Field, Modal } from "@/components/ui";
import { brl } from "@/lib/format";
import { type AjusteItem, CST_ICMS, CST_PIS_COFINS, problemaAjuste, temAjuste } from "../../../supabase/functions/_shared/nfe-ajustes-item";

export type LinhaImposto = { chave: string; rotulo: string; item: Record<string, any> | null; ajuste: AjusteItem | null };

const NOME_CST_ICMS: Record<string, string> = {
  "00": "tributada integralmente", "10": "tributada com ST", "20": "com redução de base", "30": "isenta com ST", "40": "isenta",
  "41": "não tributada", "50": "suspensão", "51": "diferimento", "60": "ICMS cobrado antes por ST", "70": "redução de base com ST", "90": "outras",
};
const CST_IPI_OPCOES: [string, string][] = [["", "Não destacar IPI"], ["50", "50 - Saída tributada"], ["99", "99 - Outras saídas"], ["52", "52 - Saída isenta"], ["53", "53 - Saída não tributada"], ["55", "55 - Saída com suspensão"], ["51", "51 - Alíquota zero"], ["00", "00 - Entrada com crédito"], ["49", "49 - Outras entradas"]];
const num = (v: string) => { const t = v.trim(); if (!t) return null; return Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t); };
const ORIGENS: [string, string][] = [["0", "0 - Nacional"], ["1", "1 - Importação direta"], ["2", "2 - Importada, comprada no Brasil"], ["3", "3 - Nacional com mais de 40% importado"], ["4", "4 - Nacional, processo básico"], ["5", "5 - Nacional com até 40% importado"], ["6", "6 - Importação direta sem similar"], ["7", "7 - Importada no Brasil sem similar"], ["8", "8 - Nacional com mais de 70% importado"]];

export function ImpostosDosItens({ linhas, onAjuste, saida, interestadual }: {
  linhas: LinhaImposto[]; onAjuste: (chave: string, a: AjusteItem | null) => void; saida: boolean; interestadual: boolean;
}) {
  const [editando, setEditando] = useState<LinhaImposto | null>(null);
  if (!linhas.length) return null;
  return (
    <div className="mt-4">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-fg">Impostos de cada item</h3>
        <span className="text-xs text-slate-500">Vem das regras de tributação. Use <b>editar</b> para mudar o que o fornecedor ou o contador pedir.</span>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="px-3 py-2">Item</th><th className="px-3 py-2">CFOP</th><th className="px-3 py-2">CST ICMS</th><th className="px-3 py-2 text-right">Base ICMS</th><th className="px-3 py-2 text-right">Alíq.</th><th className="px-3 py-2 text-right">ICMS</th><th className="px-3 py-2 text-right">IPI</th><th className="px-3 py-2">PIS/COF</th><th className="px-3 py-2" /></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {linhas.map((l) => {
              const it = l.item;
              return (
                <tr key={l.chave} className={temAjuste(l.ajuste) ? "bg-amber-50/60" : ""}>
                  <td className="px-3 py-2"><div className="font-medium text-fg">{it?.descricao ?? l.rotulo}</div><div className="text-xs text-slate-500">{it?.codigo_produto} · NCM {it?.codigo_ncm}{temAjuste(l.ajuste) && <b className="ml-1 text-amber-800">· mudado à mão</b>}</div></td>
                  <td className="px-3 py-2 num">{it?.cfop ?? "—"}</td>
                  <td className="px-3 py-2 num">{it?.icms_situacao_tributaria ?? "—"}{it?.codigo_beneficio_fiscal && <div className="text-xs text-slate-500">{it.codigo_beneficio_fiscal}</div>}</td>
                  <td className="px-3 py-2 num text-right">{it?.icms_base_calculo != null ? brl(it.icms_base_calculo) : "—"}</td>
                  <td className="px-3 py-2 num text-right">{it?.icms_aliquota != null ? `${it.icms_aliquota}%` : "—"}</td>
                  <td className="px-3 py-2 num text-right">{it?.icms_valor != null ? brl(it.icms_valor) : "—"}</td>
                  <td className="px-3 py-2 num text-right">{it?.ipi_valor ? brl(it.ipi_valor) : it?.ipi_situacao_tributaria ?? "—"}</td>
                  <td className="px-3 py-2 num">{it?.pis_situacao_tributaria ?? "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex justify-end gap-1">
                      <button type="button" className="link-acao inline-flex items-center gap-1 text-xs" onClick={() => setEditando(l)}><Pencil size={13} /> editar</button>
                      {temAjuste(l.ajuste) && <button type="button" className="link-acao inline-flex items-center gap-1 text-xs" onClick={() => onAjuste(l.chave, null)} title="Voltar ao que as regras calculam"><RotateCcw size={13} /> desfazer</button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {editando && <EditarItem linha={editando} saida={saida} interestadual={interestadual} onClose={() => setEditando(null)} onSalvar={(a) => { onAjuste(editando.chave, a); setEditando(null); }} />}
    </div>
  );
}

function EditarItem({ linha, onClose, onSalvar, saida, interestadual }: { linha: LinhaImposto; onClose: () => void; onSalvar: (a: AjusteItem) => void; saida: boolean; interestadual: boolean }) {
  const it = linha.item ?? {};
  const a = linha.ajuste ?? {};
  const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
  const [f, setF] = useState({
    codigo: s(a.codigo ?? it.codigo_produto), descricao: s(a.descricao ?? it.descricao), ncm: s(a.ncm ?? it.codigo_ncm), unidade: s(a.unidade ?? it.unidade_comercial),
    cfop: s(a.cfop ?? it.cfop), icms_cst: s(a.icms_cst ?? it.icms_situacao_tributaria), icms_base: s(a.icms_base ?? it.icms_base_calculo),
    icms_aliquota: s(a.icms_aliquota ?? it.icms_aliquota), cbenef: s(a.cbenef ?? it.codigo_beneficio_fiscal),
    origem: s(a.origem ?? it.icms_origem ?? 0), ipi_cst: s(a.ipi_cst ?? it.ipi_situacao_tributaria ?? ""), ipi_aliquota: s(a.ipi_aliquota ?? it.ipi_aliquota), pis_cofins_cst: s(a.pis_cofins_cst ?? it.pis_situacao_tributaria),
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  // grava só o que mudou em relação ao cálculo (o resto continua vindo das regras)
  const igual = (v: string, orig: unknown) => v.trim() === s(orig).trim();
  const ajuste: AjusteItem = {
    ...(igual(f.codigo, it.codigo_produto) ? {} : { codigo: f.codigo.trim() }),
    ...(igual(f.descricao, it.descricao) ? {} : { descricao: f.descricao.trim() }),
    ...(igual(f.ncm, it.codigo_ncm) ? {} : { ncm: f.ncm.replace(/\D/g, "") }),
    ...(igual(f.unidade, it.unidade_comercial) ? {} : { unidade: f.unidade.trim() }),
    ...(igual(f.cfop, it.cfop) ? {} : { cfop: f.cfop.replace(/\D/g, "") }),
    ...(igual(f.origem, it.icms_origem ?? 0) ? {} : { origem: Number(f.origem) }),
    ...(igual(f.icms_cst, it.icms_situacao_tributaria) ? {} : { icms_cst: f.icms_cst }),
    ...(igual(f.icms_base, it.icms_base_calculo) ? {} : { icms_base: num(f.icms_base) }),
    ...(igual(f.icms_aliquota, it.icms_aliquota) ? {} : { icms_aliquota: num(f.icms_aliquota) }),
    ...(igual(f.cbenef, it.codigo_beneficio_fiscal) ? {} : { cbenef: f.cbenef.trim().toUpperCase() }),
    ...(igual(f.ipi_cst, it.ipi_situacao_tributaria ?? "") && igual(f.ipi_aliquota, it.ipi_aliquota) ? {} : { ipi_cst: f.ipi_cst, ipi_aliquota: num(f.ipi_aliquota) }),
    ...(igual(f.pis_cofins_cst, it.pis_situacao_tributaria) ? {} : { pis_cofins_cst: f.pis_cofins_cst }),
  };
  // o que já estava mudado à mão e não foi mexido agora continua
  const final: AjusteItem = { ...a, ...ajuste };
  const tributado = ["00", "20", "90"].includes(f.icms_cst);
  const problema = tributado && f.icms_aliquota.trim() === "" ? `Informe a alíquota do ICMS para o CST ${f.icms_cst}`
    : f.icms_cst === "20" && f.icms_base.trim() !== "" && (num(f.icms_base) ?? 0) >= Number(it.valor_bruto ?? 0) - 0.005 ? "CST 20 é com redução de base: digite a base menor que o valor do item, ou use o CST 00"
    : problemaAjuste(final, { saida, interestadual });
  return (
    <Modal open onClose={onClose} title={`Editar item · ${it.descricao ?? linha.rotulo}`} wide>
      <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Field label="Código" ><input className="input" value={f.codigo} onChange={set("codigo")} /></Field>
        <Field label="Descrição" className="sm:col-span-3"><input className="input" maxLength={120} value={f.descricao} onChange={set("descricao")} /></Field>
        <Field label="NCM"><input className="input" inputMode="numeric" maxLength={10} value={f.ncm} onChange={set("ncm")} /></Field>
        <Field label="Unidade"><input className="input" maxLength={6} value={f.unidade} onChange={set("unidade")} /></Field>
        <Field label="CFOP"><input className="input" inputMode="numeric" maxLength={5} value={f.cfop} onChange={set("cfop")} /></Field>
        <Field label="Origem">
          <select className="input" value={f.origem} onChange={set("origem")}>{ORIGENS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select>
        </Field>
        <Field label="CST do ICMS" className="col-span-2">
          <select className="input" value={f.icms_cst} onChange={set("icms_cst")}>
            {CST_ICMS.map((c) => <option key={c} value={c}>{c} - {NOME_CST_ICMS[c]}</option>)}
          </select>
        </Field>
        <Field label="Base do ICMS (R$)"><input className="input" inputMode="decimal" disabled={!tributado} value={tributado ? f.icms_base : ""} onChange={set("icms_base")} placeholder="valor do item" /></Field>
        <Field label="Alíquota ICMS (%)"><input className="input" inputMode="decimal" disabled={!tributado} value={tributado ? f.icms_aliquota : ""} onChange={set("icms_aliquota")} /></Field>
        <Field label="cBenef (código de benefício)" className="col-span-2" dica="SC pede nos CST 20, 40, 41, 50, 51 e 90. Confirme o código com o contador.">
          <input className="input" maxLength={8} value={f.icms_cst === "00" ? "" : f.cbenef} disabled={f.icms_cst === "00"} onChange={set("cbenef")} placeholder="ex.: SC840007" />
        </Field>
        <Field label="IPI" className="col-span-2">
          <select className="input" value={f.ipi_cst} onChange={set("ipi_cst")}>
            {CST_IPI_OPCOES.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
          </select>
        </Field>
        <Field label="Alíquota IPI (%)"><input className="input" inputMode="decimal" disabled={!["50", "99", "00", "49"].includes(f.ipi_cst)} value={f.ipi_aliquota} onChange={set("ipi_aliquota")} /></Field>
        <Field label="CST PIS/COFINS">
          <select className="input" value={f.pis_cofins_cst} onChange={set("pis_cofins_cst")}>
            {CST_PIS_COFINS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
      </div>
      {problema && <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-800">{problema}</p>}
      <p className="mt-3 text-xs text-slate-500">Os valores (ICMS, IPI, PIS/COFINS e IBS/CBS) são refeitos ao salvar. Mude só o que o fornecedor ou o contador pediram.</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button type="button" disabled={!!problema} onClick={() => onSalvar(final)}>Salvar item</Button>
      </div>
    </Modal>
  );
}
