// NF-e a partir da nota original: devolução (total ou parcial), remessa para conserto ou retorno de conserto.
// Devolução de venda = nota de entrada da MF para o cliente; devolução de compra = nota de saída para o fornecedor.
// O CFOP vem certo pela operação e pelo estado do destinatário e pode ser trocado em cada item (o servidor confere).
// O fornecedor que manda um modelo em planilha: a tela lê CFOP, natureza, texto e itens e preenche como prévia.
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Eye, FileSpreadsheet, Undo2 } from "lucide-react";
import { Button, Field, Modal } from "@/components/ui";
import { callFunction } from "@/lib/supabase";
import { confirmarSeTeste } from "@/lib/ambienteNfe";
import { brl, docFormat, pl } from "@/lib/format";
import { notify, notifyError } from "@/lib/notify";
import { useInvalidate } from "@/lib/data";
import { linhasDaPlanilha, lerModeloDevolucao, type ModeloLido } from "@/lib/modeloDevolucao";
import { verPreviaDanfe } from "@/lib/xmlNotas";
import { problemaCfop, type OperacaoDevolucao } from "../../../supabase/functions/_shared/nfe-devolucao-operacoes";

type ItemPrevia = {
  numero: number; codigo: string; descricao: string; unidade: string; quantidade: number; devolvida: number; disponivel: number;
  valor_unitario: number; cfop_original: string; cfop: string; produto_id: string | null; produto_nome: string | null; kit: boolean;
};
type OperacaoPrevia = { id: OperacaoDevolucao; rotulo: string; ajuda: string; natureza: string | null; cfop: string | null; ja: Record<number, number> | null };
type Previa = {
  tipo: "venda" | "compra"; original: { numero: string; serie: string; chave: string; data: string | null };
  destinatario: { nome: string; doc: string; uf: string; municipio: string };
  faltas: string[]; avisos: string[]; interestadual: boolean; cfops: { cfop: string; descricao: string }[]; itens: ItemPrevia[];
  operacoes?: OperacaoPrevia[];
};
/** As escolhas da tela: a devolução se divide em total e parcial; conserto e retorno são operações próprias. */
type Escolha = "total" | "parcial" | "conserto" | "retorno_conserto";
const OPERACAO_DA_ESCOLHA: Record<Escolha, OperacaoDevolucao> = { total: "devolucao", parcial: "devolucao", conserto: "conserto", retorno_conserto: "retorno_conserto" };
const num = (v: unknown) => Number(String(v ?? "").replace(",", "."));

export function DevolucaoModal({ origem, onClose }: { origem: { tipo: "emitida" | "recebida"; id: string }; onClose: () => void }) {
  const [previa, setPrevia] = useState<Previa | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [escolha, setEscolha] = useState<Escolha>("parcial");
  const [qtd, setQtd] = useState<Record<number, string>>({});
  const [cfop, setCfop] = useState<Record<number, string>>({});
  const [natureza, setNatureza] = useState("");
  const [informacoes, setInformacoes] = useState("");
  const [motivo, setMotivo] = useState("");
  const [modelo, setModelo] = useState<(ModeloLido & { arquivo: string }) | null>(null);
  const [lendoModelo, setLendoModelo] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const arquivoRef = useRef<HTMLInputElement>(null);
  const invalidate = useInvalidate();

  const operacoes: OperacaoPrevia[] = previa?.operacoes ?? [{ id: "devolucao", rotulo: "Devolução", ajuda: "", natureza: null, cfop: null, ja: null }];
  const operacao = OPERACAO_DA_ESCOLHA[escolha];
  const op = operacoes.find((o) => o.id === operacao) ?? operacoes[0];
  const naturezaPadrao = op.natureza ?? (previa?.tipo === "venda" ? "Devolução de venda" : "Devolução de compra");
  /** Quanto ainda dá para usar: o que já saiu de vez (devolvido ou retornado) não conta em nenhuma operação. */
  const disponivel = (i: ItemPrevia) => i.disponivel;
  const cfopPadrao = (i: ItemPrevia) => op.cfop ?? i.cfop;

  /** Troca a operação: CFOP e natureza voltam ao padrão dela; "total" já marca tudo, o resto começa vazio. */
  function escolher(e: Escolha, p: Previa | null = previa) {
    if (!p) return;
    setEscolha(e);
    const o = (p.operacoes ?? []).find((x) => x.id === OPERACAO_DA_ESCOLHA[e]);
    setCfop(Object.fromEntries(p.itens.map((i) => [i.numero, o?.cfop ?? i.cfop])));
    setQtd(e === "total" ? Object.fromEntries(p.itens.filter((i) => i.disponivel > 0).map((i) => [i.numero, String(i.disponivel)])) : {});
    setNatureza("");
  }

  useEffect(() => {
    callFunction<Previa>("nfe-emitir", { devolucao: origem, previa: true })
      .then((p) => {
        setPrevia(p);
        // a nota que veio para conserto já abre no retorno; as outras na devolução parcial
        escolher(p.operacoes?.[0]?.id === "retorno_conserto" ? "retorno_conserto" : "parcial", p);
      })
      .catch((e) => setErro((e as Error).message));
  }, [origem.tipo, origem.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const escolhidos = (previa?.itens ?? []).filter((i) => num(qtd[i.numero]) > 0);
  const total = escolhidos.reduce((s, i) => s + num(qtd[i.numero]) * i.valor_unitario, 0);
  const passou = escolhidos.some((i) => num(qtd[i.numero]) > disponivel(i) + 1e-9);
  const problemaDoCfop = (i: ItemPrevia) => previa ? problemaCfop(String(cfop[i.numero] ?? cfopPadrao(i)),
    { saida: previa.tipo === "compra", interestadual: previa.interestadual, operacao, cfopOriginal: previa.tipo === "venda" ? i.cfop_original : null }) : null;
  const cfopRuim = escolhidos.find((i) => problemaDoCfop(i));

  async function lerModelo(f: File | undefined) {
    if (!f || !previa) return;
    setLendoModelo(true);
    try {
      const lido = lerModeloDevolucao(await linhasDaPlanilha(f), previa.itens.map((i) => ({ numero: i.numero, codigo: i.codigo, descricao: i.descricao, disponivel: i.disponivel })));
      if (!lido.cfop && !lido.natureza && !lido.informacoes && !lido.itens.length) throw new Error("Não achei CFOP, natureza, texto nem itens desta nota na planilha");
      setModelo({ ...lido, arquivo: f.name });
    } catch (e) { notifyError(e); } finally { setLendoModelo(false); if (arquivoRef.current) arquivoRef.current.value = ""; }
  }

  /** Preenche a tela com o modelo: a operação pelo CFOP (x915 conserto, x916 retorno), itens, CFOP, natureza e texto. */
  function aplicarModelo() {
    if (!previa || !modelo) return;
    const fim = modelo.cfop?.slice(1);
    const e: Escolha = fim === "915" && operacoes.some((o) => o.id === "conserto") ? "conserto"
      : fim === "916" && operacoes.some((o) => o.id === "retorno_conserto") ? "retorno_conserto" : "parcial";
    escolher(e);
    if (modelo.itens.length) setQtd(Object.fromEntries(modelo.itens.map((i) => [i.numero, String(i.quantidade)])));
    // o CFOP do modelo só entra se servir para a nota (estado, entrada/saída e operação); senão fica o padrão e avisa
    const ruim = modelo.cfop ? problemaCfop(modelo.cfop, { saida: previa.tipo === "compra", interestadual: previa.interestadual, operacao: OPERACAO_DA_ESCOLHA[e] }) : null;
    if (modelo.cfop && !ruim) setCfop(Object.fromEntries(previa.itens.map((i) => [i.numero, modelo.cfop!])));
    if (ruim) notifyError(new Error(`O CFOP do modelo não vale para esta nota (${ruim}); deixei o CFOP certo da operação`));
    setNatureza(modelo.natureza ?? "");
    setInformacoes(modelo.informacoes ?? "");
    setModelo(null);
    notify("Modelo aplicado: confira os itens, o CFOP e o texto antes de emitir");
  }

  const [gerandoPrevia, setGerandoPrevia] = useState(false);
  /** O que vai ao servidor (a emissão e a prévia do DANFE usam o mesmo). */
  const corpoNota = () => ({
    devolucao: origem, motivo, operacao,
    ...(natureza.trim() && natureza.trim() !== naturezaPadrao ? { natureza: natureza.trim() } : {}),
    ...(informacoes.trim() ? { informacoes: informacoes.trim() } : {}),
    itens: escolhidos.map((i) => ({ numero: i.numero, quantidade: num(qtd[i.numero]), cfop: cfop[i.numero] ?? cfopPadrao(i) })),
  });
  async function verPrevia() {
    if (!previa) return;
    setGerandoPrevia(true);
    try { await verPreviaDanfe(corpoNota(), `PREVIA-NF-${nomeDaNota}-${previa.original.numero || "nota"}.pdf`); notify("Prévia do DANFE pronta (sem valor fiscal). A nota ainda não foi emitida."); }
    catch (e) { notifyError(e); } finally { setGerandoPrevia(false); }
  }

  async function emitir() {
    if (!previa || ocupado) return;
    setOcupado(true); // trava antes da pergunta de teste: dois cliques não emitem duas notas
    if (!(await confirmarSeTeste())) return setOcupado(false);
    try {
      const r = await callFunction("nfe-emitir", corpoNota());
      notify(r.nota?.status === "autorizada" ? `NF ${r.nota.numero} autorizada` : "NF enviada para a SEFAZ");
      invalidate("notas_fiscais", "nfe_recebidas", "produtos");
      onClose();
    } catch (e) {
      notifyError(e);
      invalidate("notas_fiscais");
    } finally {
      setOcupado(false);
    }
  }

  const opcoes: { e: Escolha; rotulo: string; ajuda: string }[] = previa ? [
    ...(operacoes.some((o) => o.id === "retorno_conserto") ? [{ e: "retorno_conserto" as const, rotulo: "Retorno de conserto", ajuda: operacoes.find((o) => o.id === "retorno_conserto")!.ajuda }] : []),
    { e: "total", rotulo: "Devolução total", ajuda: "Devolve tudo o que ainda não foi devolvido desta nota." },
    { e: "parcial", rotulo: "Devolução parcial", ajuda: "Você escolhe os itens e as quantidades que voltam." },
    ...(operacoes.some((o) => o.id === "conserto") ? [{ e: "conserto" as const, rotulo: "Remessa para conserto", ajuda: operacoes.find((o) => o.id === "conserto")!.ajuda }] : []),
  ] : [];
  const nomeDaNota = operacao === "devolucao" ? "devolução" : operacao === "conserto" ? "remessa para conserto" : "retorno de conserto";
  const titulo = !previa ? "NF de devolução" : previa.tipo === "venda" ? "NF de devolução de venda (entrada)" : "NF para o fornecedor (devolução ou conserto)";
  const cfopsSugeridos = [...new Set([...(previa?.cfops ?? []).map((c) => c.cfop), ...operacoes.map((o) => o.cfop).filter(Boolean) as string[]])];

  return (
    <Modal open onClose={onClose} title={titulo} wide>
      {erro && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{erro}</p>}
      {!previa && !erro && <p className="text-sm text-slate-500">Lendo a nota original…</p>}
      {previa && (
        <div className="space-y-4">
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-xs font-semibold uppercase text-slate-500">Nota original</div>
              <div className="font-semibold text-fg">NF {previa.original.numero}{previa.original.serie && `/${previa.original.serie}`}{previa.original.data && ` · ${previa.original.data.slice(0, 10).split("-").reverse().join("/")}`}</div>
              <div className="break-all text-xs text-slate-500">{previa.original.chave}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-xs font-semibold uppercase text-slate-500">{previa.tipo === "venda" ? "Cliente (destinatário)" : "Fornecedor (destinatário)"}</div>
              <div className="font-semibold text-fg">{previa.destinatario.nome}</div>
              <div className="text-xs text-slate-500">{docFormat(previa.destinatario.doc)} · {previa.destinatario.municipio}/{previa.destinatario.uf}{previa.interestadual ? " · outro estado" : " · mesmo estado"}</div>
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-fg">O que você vai fazer?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {opcoes.map((o) => (
                <label key={o.e} className={`flex cursor-pointer gap-2 rounded-lg border p-3 text-sm ${escolha === o.e ? "border-brand bg-brand-light/40" : "border-slate-200 hover:border-brand/50"}`}>
                  <input type="radio" name="operacao-devolucao" className="mt-0.5" checked={escolha === o.e} onChange={() => escolher(o.e)} />
                  <span><b className="text-fg">{o.rotulo}</b><span className="block text-xs text-slate-500">{o.ajuda}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          {previa.tipo === "compra" && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-slate-300 p-3 text-sm">
              <FileSpreadsheet size={16} className="text-slate-500" />
              <span className="flex-1 text-slate-600">O fornecedor mandou um modelo de como preencher? Suba a planilha que o ERP preenche a nota para você conferir.</span>
              <input ref={arquivoRef} type="file" accept=".xlsx,.xls,.csv,.ods" className="hidden" onChange={(e) => lerModelo(e.target.files?.[0])} />
              <Button type="button" variant="secondary" disabled={lendoModelo} onClick={() => arquivoRef.current?.click()}>{lendoModelo ? "Lendo…" : "Usar modelo do fornecedor"}</Button>
            </div>
          )}
          {modelo && (
            <div className="space-y-2 rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
              <div className="font-semibold">O que achei em {modelo.arquivo}</div>
              <ul className="list-disc space-y-0.5 pl-5">
                {modelo.cfop && <li>CFOP {modelo.cfop}</li>}
                {modelo.natureza && <li>Natureza: {modelo.natureza}</li>}
                {modelo.informacoes && <li>Texto para a nota: {modelo.informacoes}</li>}
                <li>{modelo.itens.length} {pl(modelo.itens.length, "item da nota", "itens da nota")}{modelo.itens.length > 0 && `: ${modelo.itens.map((i) => `${previa.itens.find((x) => x.numero === i.numero)?.descricao ?? i.linha} (${i.quantidade})`).join("; ")}`}</li>
                {modelo.naoAchados.length > 0 && <li className="text-amber-800">Não estão nesta nota: {modelo.naoAchados.join("; ")}</li>}
              </ul>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setModelo(null)}>Cancelar</Button>
                <Button type="button" onClick={aplicarModelo}>Preencher com o modelo</Button>
              </div>
            </div>
          )}

          {(previa.avisos.length > 0 || previa.faltas.length > 0) && (
            <ul className="space-y-1.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              {previa.faltas.length > 0 && <li className="flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> Faltam dados do destinatário na nota original: {previa.faltas.join(", ")}.</li>}
              {previa.avisos.map((a) => <li key={a} className="flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> {a}</li>)}
            </ul>
          )}

          <datalist id="cfops-devolucao">
            {cfopsSugeridos.map((c) => <option key={c} value={c}>{previa.cfops.find((x) => x.cfop === c)?.descricao ?? operacoes.find((o) => o.cfop === c)?.rotulo ?? ""}</option>)}
          </datalist>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr><th className="px-3 py-2">Item</th><th className="px-3 py-2 text-right">Na nota</th><th className="px-3 py-2 text-right">{operacao === "conserto" ? "Mandar" : "Devolver"}</th><th className="px-3 py-2">CFOP</th><th className="px-3 py-2">Estoque</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {previa.itens.map((i) => {
                  const q = num(qtd[i.numero]);
                  const livre = disponivel(i);
                  const prob = q > 0 ? problemaDoCfop(i) : null;
                  const mandado = operacao === "conserto" ? (op.ja?.[i.numero] ?? 0) : 0;
                  return (
                    <tr key={i.numero}>
                      <td className="px-3 py-2"><div className="font-medium text-fg">{i.descricao}</div><div className="text-xs text-slate-500">{i.codigo} · {brl(i.valor_unitario)}/{i.unidade} · CFOP original {i.cfop_original}</div></td>
                      <td className="px-3 py-2 text-right text-xs text-slate-600">{i.quantidade} {i.unidade}{i.devolvida > 0 && <div className="text-amber-700">já devolvido {i.devolvida}</div>}{mandado > 0 && <div className="text-sky-700">já mandado p/ conserto {mandado}</div>}</td>
                      <td className="px-3 py-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <input className={`input w-20 py-1 text-right ${q > livre + 1e-9 ? "border-red-400" : ""}`} inputMode="decimal" disabled={!livre}
                            value={qtd[i.numero] ?? ""} placeholder="0" onChange={(e) => setQtd({ ...qtd, [i.numero]: e.target.value })} aria-label={`Quantidade de ${i.descricao}`} />
                          <button type="button" className="link-acao text-xs disabled:opacity-40" disabled={!livre} onClick={() => setQtd({ ...qtd, [i.numero]: String(livre) })}>tudo</button>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <input aria-label={`CFOP de ${i.descricao}`} list="cfops-devolucao" className={`input w-24 py-1 text-xs ${prob ? "border-red-400" : ""}`} inputMode="numeric" maxLength={4}
                          value={cfop[i.numero] ?? cfopPadrao(i)} title={prob ?? "Troque se a operação pedir outro CFOP"}
                          onChange={(e) => setCfop({ ...cfop, [i.numero]: e.target.value.replace(/\D/g, "") })} />
                      </td>
                      <td className="px-3 py-2 text-xs">{operacao !== "devolucao" ? <span className="text-slate-500">não muda (vai e volta)</span>
                        : i.kit ? <span className="text-amber-700">kit: ajuste manual</span> : i.produto_nome ? <span className="text-slate-600">{previa.tipo === "venda" ? "entra" : "sai"}: {i.produto_nome}</span> : <span className="text-slate-500">sem produto ligado</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {cfopRuim && <p className="text-sm text-red-700">{cfopRuim.descricao}: {problemaDoCfop(cfopRuim)}</p>}

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Natureza da operação" dica="Vem certa pela operação; troque só se o fornecedor ou o contador pedir.">
              <input className="input" maxLength={60} value={natureza || naturezaPadrao} onChange={(e) => setNatureza(e.target.value)} />
            </Field>
            <Field label="Texto pedido pelo fornecedor (opcional)" dica="Vai junto nas informações adicionais da nota.">
              <input className="input" maxLength={1000} value={informacoes} onChange={(e) => setInformacoes(e.target.value)} placeholder="Ex.: protocolo de troca, número da RMA" />
            </Field>
          </div>
          <Field label={`Motivo ${operacao === "devolucao" ? "da devolução" : "do conserto"} (vai nas informações da nota)`}>
            <textarea className="input min-h-16" value={motivo} onChange={(e) => setMotivo(e.target.value)}
              placeholder={operacao === "conserto" ? "Ex.: redutor com ruído, enviado para conserto na garantia" : operacao === "retorno_conserto" ? "Ex.: máquina consertada, devolvida ao dono"
                : previa.tipo === "venda" ? "Ex.: cliente devolveu 1 motor com defeito de fabricação" : "Ex.: peças enviadas diferentes do pedido de compra"} />
          </Field>
          <p className="text-xs text-slate-500">
            {operacao === "devolucao"
              ? <>Os impostos acompanham a nota original na proporção devolvida (ICMS/ST pela base da original, IPI como "IPI devolvido", PIS/COFINS em outras operações).
                Ao autorizar, o estoque {previa.tipo === "venda" ? "entra" : "sai"} sozinho; se a devolução for cancelada, volta. A devolução do dinheiro ou o crédito é lançado no financeiro.</>
              : <>Os impostos saem pela regra de tributação do CFOP {op.cfop} (Notas fiscais → Regras de tributação); sem regra, como na nota direta de remessa para conserto. A nota referencia a NF {previa.original.numero} e o estoque não muda.</>}
          </p>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-3">
            <span className="text-sm text-slate-600">{escolhidos.length} {pl(escolhidos.length, "item", "itens")} · produtos {brl(total)}</span>
            <Button type="button" variant="secondary" onClick={onClose}>Voltar</Button>
            <Button type="button" variant="secondary" onClick={verPrevia} disabled={gerandoPrevia || ocupado || !escolhidos.length || passou || !!cfopRuim || motivo.trim().length < 15 || previa.faltas.length > 0}
              title="PDF do DANFE sem valor fiscal, para mandar ao fornecedor conferir"><Eye size={16} /> {gerandoPrevia ? "Gerando…" : "Ver prévia"}</Button>
            <Button type="button" onClick={emitir} disabled={ocupado || !escolhidos.length || passou || !!cfopRuim || motivo.trim().length < 15 || previa.faltas.length > 0}>
              <Undo2 size={16} /> {ocupado ? "Enviando…" : `Emitir NF de ${nomeDaNota}`}
            </Button>
          </div>
          {motivo.trim().length > 0 && motivo.trim().length < 15 && <p className="text-right text-xs text-amber-700">Escreva o motivo com pelo menos 15 letras.</p>}
        </div>
      )}
    </Modal>
  );
}
