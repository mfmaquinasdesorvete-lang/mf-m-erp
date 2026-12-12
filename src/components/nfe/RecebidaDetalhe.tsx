// Nota de fornecedor aberta: dados, itens, manifestação, processamento, marcadores, observação e ações
// (entrada no estoque, contas a pagar, reprocessar, NF de devolução de compra, excluir).
// Abas da nota completa: itens e custos (vínculo, conversão, custo de entrada), preços, marcadores dos
// produtos e ordem de compra (fornecedor/NotaFornecedorAbas).
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, Copy, Download, PackageCheck, PackagePlus, Receipt, RefreshCw, ShieldCheck, Tags, Trash2, TriangleAlert, Undo2 } from "lucide-react";
import { AcoesAgrupadas, type Acao } from "@/components/AcoesAgrupadas";
import { Button, Field, Modal, Tabs } from "@/components/ui";
import { callFunction, supabase } from "@/lib/supabase";
import { nomeArquivoXml, salvarArquivo, xmlDaRecebida } from "@/lib/xmlNotas";
import { brl, dataBR, docFormat, pl } from "@/lib/format";
import { notify, notifyError } from "@/lib/notify";
import { useInvalidate } from "@/lib/data";
import { aConferir, numeroDaChave, situacaoRecebida } from "@/lib/notas";
import { MotivoAcao } from "@/components/MotivoAcao";
import { Historico } from "@/components/Historico";
import { AplicarMarcadores, ChipsMarcadores, useMarcadores } from "./Marcadores";
import { DevolucaoModal } from "./DevolucaoModal";
import { ReembolsoDevolucao } from "./ReembolsoDevolucao";
import { LinhaDoTempo, useEvolucaoRecebidas } from "./Evolucao";
import { evolucaoRecebida } from "@/lib/evolucaoNota";
import { confirmar, pedirTexto } from "@/components/Dialogos";
import { ValidarNfe } from "./ValidarNfe";
import { EventosNota, useEventosNfe } from "./PostosFiscais";
import { usePerfil } from "@/lib/auth";
import { ABAS_NOTA, NotaFornecedorAbas, type AbaNota } from "./fornecedor/NotaFornecedorAbas";

export type Recebida = {
  id: string; chave: string; emitente_nome: string; emitente_cnpj: string; valor_total: number; data_emissao: string;
  situacao: string; manifestacao: string | null; conta_pagar_id: string | null; estoque_lancado: boolean; processamento: string;
  processamento_msg: string | null; origem?: string; unidade_id?: string | null; marcadores?: string[]; observacao_interna?: string | null;
  finalidade?: string | null; nfe_completa?: boolean | null; fornecedor_id?: string | null;
  chegou_em?: string | null; chegou_como?: string | null; conferencia?: string | null; conferencia_obs?: string | null;
};

const CHEGOU_COMO: Record<string, string> = { transportadora: "pela transportadora (entregue)", recebido: "marcado na nota", entrada_manual: "entrada à mão" };

export function RecebidaDetalhe({ nota: n, leitura, onClose }: { nota: Recebida; leitura?: boolean; onClose: () => void }) {
  const { data: marcadores = [] } = useMarcadores();
  const invalidate = useInvalidate();
  const [ocupado, setOcupado] = useState(false);
  const [janela, setJanela] = useState<"marcadores" | "devolucao" | "excluir" | "validar" | null>(null);
  const { tem } = usePerfil();
  // contas a pagar, NF de devolução e excluir ficam com o financeiro (o Compras trabalha a nota, o custo e a OC)
  const fin = tem("financeiro");
  const eventosNfe = useEventosNfe();
  const [aba, setAba] = useState<AbaNota>("resumo");
  // as abas da nota completa só carregam (XML, produtos, OC) depois do primeiro clique, e não perdem o que foi feito
  const [abriuAbas, setAbriuAbas] = useState(false);
  const irPara = (a: AbaNota) => { setAba(a); if (a !== "resumo") setAbriuAbas(true); };
  const [obs, setObs] = useState(n.observacao_interna ?? "");
  const sit = situacaoRecebida(n);
  const { data: itens = [] } = useQuery({
    queryKey: ["nfe_recebidas", "itens", n.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("nfe_recebidas").select("itens").eq("id", n.id).single();
      if (error) throw error; // falha de leitura não pode parecer "nota sem XML"
      return (data?.itens ?? []) as { numero: number; codigo: string; descricao: string; ncm: string | null; cfop: string | null; unidade: string; quantidade: number; valor_unitario: number; valor_total: number }[];
    },
  });

  async function executar(body: Record<string, unknown>, ok: (r: any) => string, fechar = false) {
    setOcupado(true);
    try {
      const r = await callFunction("nfe-recebidas-sync", body);
      notify(ok(r));
      invalidate("nfe_recebidas", "fornecedores", "contas_pagar");
      if (fechar) onClose();
      return r;
    } catch (e) {
      notifyError(e);
    } finally {
      setOcupado(false);
    }
  }

  async function baixarXml() {
    setOcupado(true);
    try { await salvarArquivo(nomeArquivoXml(n), await xmlDaRecebida(n)); } catch (e) { notifyError(e); } finally { setOcupado(false); }
  }

  async function manifestar(tipo: string) {
    let justificativa: string | undefined;
    if (tipo === "nao_realizada") {
      justificativa = (await pedirTexto("Justificativa (mínimo 15 caracteres):")) ?? undefined;
      if (!justificativa) return;
    }
    if (tipo !== "ciencia" && !(await confirmar("Esta manifestação é definitiva junto à SEFAZ. Confirmar?"))) return;
    executar({ acao: "manifestar", chave: n.chave, tipo, justificativa }, () => "Manifestação registrada", true);
  }

  async function salvarObs() {
    const { error } = await supabase.rpc("anotar_nota", { p_tabela: "nfe_recebidas", p_id: n.id, p_texto: obs });
    if (error) return notifyError(error);
    notify("Observação salva");
    invalidate("nfe_recebidas");
  }

  // compra a caminho: quem recebeu marca a chegada e o processamento dá a entrada no estoque na hora
  async function chegou() {
    if (!(await confirmar(`A compra de ${n.emitente_nome} chegou? A entrada no estoque é feita agora.`))) return;
    setOcupado(true);
    const { error } = await supabase.rpc("marcar_chegada_compra", { p_nfe: n.id });
    setOcupado(false);
    if (error) return notifyError(error);
    await executar({ acao: "processar", nfe_id: n.id }, (r) => r.processamento === "concluido" ? "Chegou: entrada no estoque feita" : `Chegou. Situação: ${String(r.processamento).replace(/_/g, " ")}`, true);
  }

  async function conferir(ok: boolean) {
    let obs: string | null = null;
    if (!ok) {
      obs = await pedirTexto("O que faltou ou veio errado?");
      if (!obs?.trim()) return;
    }
    const { error } = await supabase.rpc("conferir_compra_recebida", { p_nfe: n.id, p_ok: ok, p_obs: obs });
    if (error) return notifyError(error);
    notify(ok ? "Conferido: tudo ok" : "Anotado: compras e financeiro foram avisados");
    invalidate("nfe_recebidas");
    onClose();
  }

  const ativa = n.situacao !== "cancelada";
  return (
    <Modal open onClose={onClose} title={`NF ${numeroDaChave(n.chave)} · ${n.emitente_nome}`} wide>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${sit.cor}`}><sit.Icone size={18} aria-hidden /> {sit.rotulo}</span>
          {n.finalidade === "devolucao" && <span className="inline-flex items-center gap-1 rounded bg-purple-100 px-1.5 py-0.5 text-2xs font-semibold text-purple-800"><Undo2 size={12} /> devolução de cliente</span>}
          {n.estoque_lancado && <span className="text-xs font-semibold text-emerald-700">estoque lançado</span>}
          {n.conta_pagar_id && <span className="text-xs font-semibold text-emerald-700">contas a pagar lançadas</span>}
          <ChipsMarcadores ids={n.marcadores} todos={marcadores} />
          {!leitura && <Button type="button" variant="ghost" onClick={() => setJanela("marcadores")}><Tags size={15} /> Marcadores</Button>}
        </div>
        {!leitura && <Tabs value={aba} onChange={irPara} options={ABAS_NOTA} />}
        {!leitura && abriuAbas && (
          <NotaFornecedorAbas aba={aba} podeEditar={!leitura} podeAprovar={fin}
            nota={{ id: n.id, chave: n.chave, emitente_nome: n.emitente_nome, emitente_cnpj: n.emitente_cnpj, valor_total: Number(n.valor_total),
              situacao: n.situacao, estoque_lancado: n.estoque_lancado, fornecedor_id: n.fornecedor_id ?? null }} />
        )}
        {aba === "resumo" && <>
        {n.processamento_msg && n.processamento !== "concluido" && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{n.processamento_msg}</div>}
        {aConferir(n) && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-900">
            <span className="mr-auto font-semibold">Chegou a compra de {n.emitente_nome}. Conferiu?</span>
            {!leitura && <>
              <Button type="button" variant="secondary" onClick={() => conferir(true)}><CircleCheck size={15} /> Tudo ok</Button>
              <Button type="button" variant="secondary" onClick={() => conferir(false)}><TriangleAlert size={15} /> Faltou ou veio errado</Button>
            </>}
          </div>
        )}
        {n.conferencia === "divergencia" && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900"><b>Chegou com problema:</b> {n.conferencia_obs}</div>}
        {n.chegou_em && <p className="text-xs text-slate-500">Chegou em {dataBR(n.chegou_em)} · {CHEGOU_COMO[n.chegou_como ?? ""] ?? ""}{n.conferencia === "ok" ? " · conferido: tudo ok" : ""}</p>}

        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <Info rotulo="Emissão" valor={dataBR(n.data_emissao)} />
          <Info rotulo="Fornecedor" valor={n.emitente_nome} extra={docFormat(n.emitente_cnpj)} />
          <Info rotulo="Valor da nota" valor={brl(n.valor_total)} forte />
          <div className="rounded-lg border border-slate-200 p-2.5 sm:col-span-2">
            <div className="text-xs text-slate-500">Chave de acesso</div>
            <button type="button" onClick={() => navigator.clipboard?.writeText(n.chave).then(() => notify("Chave copiada"))} className="flex items-start gap-1 break-all text-left text-xs font-medium text-fg hover:text-brand"><Copy size={13} className="mt-0.5 shrink-0" /> {n.chave}</button>
          </div>
          <Field label="Manifestação">
            <select className="input py-1.5 text-sm" value={n.manifestacao ?? ""} disabled={leitura || ocupado || !ativa} onChange={(e) => e.target.value && manifestar(e.target.value)}>
              <option value="">Sem manifestação</option>
              <option value="ciencia">Ciência da operação</option>
              <option value="confirmacao">Confirmação da operação</option>
              <option value="desconhecimento">Desconhecimento</option>
              <option value="nao_realizada">Operação não realizada</option>
            </select>
          </Field>
        </div>

        {itens.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr><th className="px-3 py-2">Item</th><th className="px-3 py-2">NCM</th><th className="px-3 py-2">CFOP</th><th className="px-3 py-2 text-right">Qtd</th><th className="px-3 py-2 text-right">Unitário</th><th className="px-3 py-2 text-right">Total</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {itens.map((i) => (
                  <tr key={i.numero}>
                    <td className="px-3 py-2"><div className="font-medium text-fg">{i.descricao}</div><div className="text-xs text-slate-500">{i.codigo}</div></td>
                    <td className="px-3 py-2 text-xs">{i.ncm}</td><td className="px-3 py-2 text-xs">{i.cfop}</td>
                    <td className="px-3 py-2 text-right">{Number(i.quantidade)} {i.unidade}</td>
                    <td className="px-3 py-2 text-right">{brl(i.valor_unitario)}</td><td className="px-3 py-2 text-right">{brl(i.valor_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-slate-500">Os itens aparecem depois que o XML é lido (ciência da operação ou importação do XML).</p>}

        <Field label="Observação interna">
          <div className="flex gap-2">
            <input className="input" value={obs} disabled={leitura} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: chegou com 1 peça a menos, fornecedor avisado" />
            {!leitura && obs !== (n.observacao_interna ?? "") && <Button type="button" variant="secondary" onClick={salvarObs}>Salvar</Button>}
          </div>
        </Field>

        {leitura && n.chave && (
          <div className="flex justify-end border-t pt-3">
            <Button type="button" variant="ghost" disabled={ocupado} title="Salvar o arquivo XML no computador" onClick={baixarXml}><Download size={15} /> {ocupado ? "Baixando…" : "XML"}</Button>
          </div>
        )}
        {/* ações agrupadas (AcoesAgrupadas): o próximo passo da nota em destaque, arquivos, o resto em grupo e excluir no fim */}
        {!leitura && (() => {
          const chegou_: Acao | false = ativa && n.processamento === "a_caminho" && { chave: "chegou", rotulo: "Chegou", icone: PackageCheck, onClick: chegou, desabilitado: ocupado };
          const estoque: Acao | false = ativa && !n.estoque_lancado && { chave: "estoque", rotulo: "Entrada no estoque", icone: PackagePlus, tom: "logistica", onClick: () => irPara("itens"), desabilitado: ocupado };
          const processar: Acao | false = ativa && ["pendente", "aguardando_xml", "aguardando_vinculo", "revisao"].includes(n.processamento) && { chave: "processar", rotulo: "Processar de novo", icone: RefreshCw, tom: "fiscal", desabilitado: ocupado,
            onClick: () => executar({ acao: "processar", nfe_id: n.id }, (r) => `Situação: ${String(r.processamento).replace(/_/g, " ")}`, true) };
          const principal = chegou_ || estoque || processar;
          const fora = (a: Acao | false) => a && principal && a.chave === principal.chave ? false : a;
          return (
            <AcoesAgrupadas
              principal={principal}
              grupos={[
                { titulo: "Arquivos", acoes: [
                  { chave: "xml", rotulo: "XML", titulo: "Salvar o arquivo XML no computador", icone: Download, tom: "documento", onClick: baixarXml, desabilitado: ocupado },
                  { chave: "validar", rotulo: "Validar", titulo: "Conferir o XML com as regras oficiais da SEFAZ", icone: ShieldCheck, tom: "fiscal", onClick: () => setJanela("validar") },
                ] },
                { titulo: "Lançar", acoes: [
                  fora(chegou_), fora(estoque), fora(processar),
                  ativa && fin && !n.conta_pagar_id && n.finalidade !== "devolucao" && { chave: "pagar", rotulo: "Lançar a pagar", icone: Receipt, tom: "documento", desabilitado: ocupado,
                    onClick: () => executar({ acao: "lancar_conta", nfe_id: n.id }, (r) => `${r.contas} ${pl(r.contas, "parcela", "parcelas")} ${pl(r.contas, "lançada", "lançadas")} em contas a pagar`, true) },
                  ativa && fin && n.finalidade !== "devolucao" && { chave: "devolucao", rotulo: "Devolução ou conserto", icone: Undo2, tom: "desfazer", onClick: () => setJanela("devolucao") },
                ] },
              ]}
              perigo={[fin && !n.estoque_lancado && { chave: "excluir", rotulo: "Excluir", icone: Trash2, tom: "perigo", onClick: () => setJanela("excluir") }]}
            />
          );
        })()}
        {n.finalidade === "devolucao" && ativa && (
          <ReembolsoDevolucao tipo="recebida" id={n.id} numero={numeroDaChave(n.chave)} valor={Number(n.valor_total)} contaId={n.conta_pagar_id}
            cliente={n.emitente_nome} podeFin={!leitura && fin} />
        )}
        <EvolucaoRecebida n={n} />
        {n.chave && <EventosNota chave={n.chave} eventos={eventosNfe.get(n.chave) ?? []} podeBuscar={!leitura} />}
        <Historico tabela="nfe_recebidas" id={n.id} />
        </>}
      </div>

      {janela === "marcadores" && <AplicarMarcadores tabela="nfe_recebidas" notas={[n]} onClose={() => setJanela(null)} />}
      {janela === "validar" && <ValidarNfe situacaoErp={n.situacao} onClose={() => setJanela(null)} obterXml={async () => {
        // o XML guardado no ERP; se ainda não veio, pede à SEFAZ pela Focus (mesmo caminho do botão XML)
        const { data } = await supabase.from("nfe_recebidas").select("xml").eq("id", n.id).maybeSingle();
        if (data?.xml) return data.xml as string;
        return ((await callFunction("nfe-recebidas-sync", { acao: "xml", chave: n.chave })) as { xml?: string })?.xml ?? null;
      }} />}
      {janela === "devolucao" && <DevolucaoModal origem={{ tipo: "recebida", id: n.id }} onClose={() => { setJanela(null); onClose(); }} />}
      {janela === "excluir" && (
        <MotivoAcao titulo="Excluir nota de fornecedor" rotulo="Excluir" perigo onClose={() => setJanela(null)}
          onConfirmar={async (motivo) => {
            const { error } = await supabase.rpc("excluir_nota", { p_tabela: "nfe_recebidas", p_id: n.id, p_motivo: motivo });
            if (error) throw error;
            notify("Nota excluída (fica guardada em Excluídas)");
            invalidate("nfe_recebidas");
            onClose();
          }}>
          <p>Para notas importadas por engano, duplicadas ou que não são da MF. A nota some das listas e do pacote do contador, fica guardada com o motivo e dá para restaurar.</p>
          <p>Se já tiver contas a pagar lançadas, cancele as contas antes. A busca na SEFAZ não traz de volta uma nota excluída; importar o XML de novo, sim.</p>
        </MotivoAcao>
      )}
    </Modal>
  );
}

function Info({ rotulo, valor, extra, forte }: { rotulo: string; valor: string; extra?: string; forte?: boolean }) {
  return (
    <div className="rounded-lg border border-slate-200 p-2.5">
      <div className="text-xs text-slate-500">{rotulo}</div>
      <div className={forte ? "text-base font-bold text-fg" : "font-medium text-fg"}>{valor}</div>
      {extra && <div className="text-xs text-slate-500">{extra}</div>}
    </div>
  );
}

/** Linha do tempo da nota de fornecedor: ciência, XML, fornecedor, estoque e conta a pagar. */
function EvolucaoRecebida({ n }: { n: Recebida }) {
  const { data } = useEvolucaoRecebidas();
  const e = evolucaoRecebida(n, data?.get(n.id));
  if (!e.historico && !e.etapas.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="mb-2 text-xs font-semibold uppercase text-slate-500">Evolução</div>
      <LinhaDoTempo e={e} />
    </div>
  );
}
