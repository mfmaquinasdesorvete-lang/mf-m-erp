// Nota emitida aberta: dados, itens e impostos, marcadores, observação interna, histórico e as ações
// (atualizar, reenviar, corrigir e reenviar a rejeitada, carta de correção, cancelar, devolução, excluir).
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, Download, ExternalLink, Eye, FilePen, FlaskConical, Printer, RefreshCw, Search, Send, ShieldCheck, Tags, Trash2, Undo2, Wrench, XCircle } from "lucide-react";
import { AcoesAgrupadas, type Acao } from "@/components/AcoesAgrupadas";
import { Button, Field, Modal } from "@/components/ui";
import { supabase, callFunction } from "@/lib/supabase";
import { nomeArquivoXml, salvarArquivo, verPreviaDanfe, xmlDaEmitida, type NotaParaXml } from "@/lib/xmlNotas";
import { brl, dataBR, docFormat, pl } from "@/lib/format";
import { notify, notifyError } from "@/lib/notify";
import { useInvalidate, ler } from "@/lib/data";
import { usePerfil } from "@/lib/auth";
import { podeDevolverEmitida, podeExcluirEmitida, situacaoEmitida } from "@/lib/notas";
import { CartaCorrecaoModal } from "@/components/FiscalAvancado";
import { MotivoAcao } from "@/components/MotivoAcao";
import { Historico } from "@/components/Historico";
import { AplicarMarcadores, ChipsMarcadores, useMarcadores } from "./Marcadores";
import { DevolucaoModal } from "./DevolucaoModal";
import { GnreNota } from "./GnreNota";
import { ReembolsoDevolucao } from "./ReembolsoDevolucao";
import { useEtiquetas } from "@/components/etiquetas/EditorEtiquetas";
import { LinhaDoTempo, useEvolucaoEmitidas } from "./Evolucao";
import { evolucaoEmitida } from "@/lib/evolucaoNota";
import { operacaoNota } from "../../../supabase/functions/_shared/nfe-operacoes";
import { confirmar } from "@/components/Dialogos";
import { ValidarNfe } from "./ValidarNfe";
import { EventosNota, useEventosNfe } from "./PostosFiscais";
import { GuiaRejeicaoNota } from "./GuiaRejeicao";
import { buscarIe, completarPorCnpj } from "@/lib/cadastro";
import { clienteComoDestinatario, destinatarioParaCliente, editadosNaTela, indicadorDaIe, receitaParaDestinatario, ROTULO_CADASTRO } from "@/lib/destinatarioNota";
import { trocaDeContribuinte } from "../../../supabase/functions/_shared/nfe-contribuinte";

export type NotaEmitida = {
  id: string; referencia: string; status: string; numero: string | null; serie: string | null; chave: string | null; valor_total: number;
  xml_url: string | null; danfe_url: string | null; mensagem: string | null; created_at: string; updated_at?: string | null;
  origem?: "erp" | "importada"; destinatario_nome?: string | null; destinatario_doc?: string | null; ambiente?: "producao" | "homologacao";
  finalidade?: string; tipo_operacao?: string; payload?: any; resposta?: any; marcadores?: string[]; observacao_interna?: string | null;
  historico_envios?: { referencia: string; mensagem: string | null; em: string }[]; nota_referenciada_id?: string | null; chave_referenciada?: string | null;
  estoque_lancado?: boolean; pedido_id?: string | null; unidade_id?: string | null; conta_pagar_id?: string | null; cliente_id?: string | null;
  /** nota direta (sem pedido): operação e itens, para lançar a conta a receber e baixar o estoque */
  operacao?: string | null; itens?: { produto_id: string; descricao: string; quantidade: number; valor_unitario: number }[] | null;
  pedido?: { numero: number; cliente?: { nome: string; nome_fantasia?: string | null } } | null;
};

const r2 = (n: number) => Math.round(n * 100) / 100;
/** Recusa por duplicidade da mesma nota (não a de número usado por outra chave): Atualizar consulta a SEFAZ pela Focus. */
const duplicidadeSemOutraChave = (n: { status: string; mensagem: string | null }) =>
  n.status === "erro" && /duplicidade/i.test(n.mensagem ?? "") && !/diferen/i.test(n.mensagem ?? "");

/** Salva o XML da nota no computador (a do ERP vem da Focus pelo servidor; a importada, do banco). */
export async function baixarXmlEmitida(n: NotaParaXml) {
  try { await salvarArquivo(nomeArquivoXml(n), await xmlDaEmitida(n)); } catch (e) { notifyError(e); }
}

/** Nota já feita que ainda não passou pela SEFAZ e tem os dados montados: dá para ver a prévia do DANFE. */
const temPrevia = (n: NotaEmitida) =>
  !n.danfe_url && n.origem !== "importada" && !!n.payload?.items?.length && !["autorizada", "cancelada", "denegada"].includes(n.status);

async function previaDaNota(n: NotaEmitida, alteracoes?: Record<string, unknown>) {
  try {
    await verPreviaDanfe({ nota_id: n.id, ...(alteracoes ? { alteracoes } : {}) }, `PREVIA-NF-${n.numero ?? "nota"}.pdf`, "nfe-consultar");
    notify("Prévia do DANFE pronta (sem valor fiscal). A nota ainda não foi autorizada.");
  } catch (e) { notifyError(e); }
}

export function NotaDetalhe({ nota: n, leitura, onClose }: { nota: NotaEmitida; leitura?: boolean; onClose: () => void }) {
  const { pode } = usePerfil();
  const { data: marcadores = [] } = useMarcadores();
  const invalidate = useInvalidate();
  const [ocupado, setOcupado] = useState(false);
  const [janela, setJanela] = useState<"marcadores" | "carta" | "cancelar" | "excluir" | "devolucao" | "corrigir" | "validar" | null>(null);
  const [baixandoXml, setBaixandoXml] = useState(false);
  const [gerandoPrevia, setGerandoPrevia] = useState(false);
  const [obs, setObs] = useState(n.observacao_interna ?? "");
  const sit = situacaoEmitida(n);
  const p = n.payload ?? {};
  const itens: any[] = p.items ?? [];
  const importada = n.origem === "importada";
  const teste = n.ambiente === "homologacao";
  const podeFiscal = !leitura && pode("emitir_nfe");
  const etiquetas = useEtiquetas();
  const eventosNfe = useEventosNfe();
  const podeFin = !leitura && pode("nfe_recebidas");

  const { data: relacionadas = [] } = useQuery({
    queryKey: ["notas_fiscais", "relacionadas", n.id],
    queryFn: async () => {
      const ids = [n.nota_referenciada_id].filter(Boolean) as string[];
      const [{ data: devolucoes }, { data: origem }, { data: entradas }] = await Promise.all([
        supabase.from("notas_fiscais").select("id, numero, serie, status, valor_total, created_at").eq("nota_referenciada_id", n.id),
        ids.length ? supabase.from("notas_fiscais").select("id, numero, serie, status, valor_total, created_at").in("id", ids) : Promise.resolve({ data: [] as any[] }),
        // notas de entrada (ou diretas) que citam esta pela chave, ex.: a máquina vendida que voltou para conserto
        n.chave ? supabase.from("notas_fiscais").select("id, numero, serie, status, valor_total, created_at, operacao").eq("chave_referenciada", n.chave).eq("finalidade", "normal").is("excluida_em", null) : Promise.resolve({ data: [] as any[] }),
      ]);
      return [...(origem ?? []).map((x: any) => ({ ...x, papel: "original" })), ...(devolucoes ?? []).map((x: any) => ({ ...x, papel: "devolucao" })),
        ...(entradas ?? []).filter((x: any) => x.id !== n.id).map((x: any) => ({ ...x, papel: "referencia" }))];
    },
  });

  async function acao(body: Record<string, unknown>, ok: string) {
    setOcupado(true);
    try {
      const r = await callFunction("nfe-consultar", { nota_id: n.id, ...body });
      notify(r.nota?.status === "erro" ? `Rejeitada: ${r.nota.mensagem}` : ok, r.nota?.status === "erro" ? "erro" : "ok");
      invalidate("notas_fiscais", "pedidos");
      onClose();
    } catch (e) {
      notifyError(e);
    } finally {
      setOcupado(false);
    }
  }

  async function salvarObs() {
    const { error } = await supabase.rpc("anotar_nota", { p_tabela: "notas_fiscais", p_id: n.id, p_texto: obs });
    if (error) return notifyError(error);
    notify("Observação salva");
    invalidate("notas_fiscais");
  }

  const copiar = (t: string) => navigator.clipboard?.writeText(t).then(() => notify("Chave copiada"));
  const uf = p.uf_destinatario ?? "";
  const destinatario = n.pedido?.cliente?.nome ?? n.destinatario_nome ?? p.nome_destinatario ?? "—";
  const doc = n.destinatario_doc ?? p.cnpj_destinatario ?? p.cpf_destinatario ?? "";
  const soma = (k: string) => r2(itens.reduce((s, i) => s + Number(i[k] ?? 0), 0));

  return (
    <Modal open onClose={onClose} title={`NF-e ${n.numero ? `${n.numero}/${n.serie ?? ""}` : "(sem número)"}`} wide>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${sit.cor}`}><sit.Icone size={18} aria-hidden /> {sit.rotulo}</span>
          {teste && <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-2xs font-semibold text-amber-800"><FlaskConical size={12} /> teste · sem valor fiscal</span>}
          {n.finalidade === "devolucao" && <span className="inline-flex items-center gap-1 rounded bg-purple-100 px-1.5 py-0.5 text-2xs font-semibold text-purple-800"><Undo2 size={12} /> devolução {n.tipo_operacao === "entrada" ? "de venda (entrada)" : "de compra (saída)"}</span>}
          {importada && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-2xs font-semibold text-slate-600">importada do sistema anterior</span>}
          <ChipsMarcadores ids={n.marcadores} todos={marcadores} />
          {!leitura && <Button type="button" variant="ghost" onClick={() => setJanela("marcadores")}><Tags size={15} /> Marcadores</Button>}
        </div>

        {n.status === "erro" && n.mensagem && (
          <GuiaRejeicaoNota mensagem={n.mensagem} />
        )}

        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <Info rotulo="Emissão" valor={dataBR(n.created_at)} />
          <Info rotulo="Natureza da operação" valor={p.natureza_operacao ?? "—"} />
          <Info rotulo="Valor da nota" valor={brl(n.valor_total)} forte />
          <Info rotulo={n.tipo_operacao === "entrada" && n.finalidade !== "devolucao" ? "Emitente" : "Destinatário"} valor={destinatario}
            extra={[docFormat(doc), uf || p.municipio_destinatario ? `${p.municipio_destinatario ?? ""}${uf ? `/${uf}` : ""}` : ""].filter(Boolean).join(" · ")} />
          <Info rotulo="Pedido" valor={n.pedido?.numero != null ? `#${n.pedido.numero}` : "—"} />
          <div className="rounded-lg border border-slate-200 p-2.5">
            <div className="text-xs text-slate-500">Chave de acesso</div>
            {n.chave ? <button type="button" onClick={() => copiar(n.chave!)} className="flex items-start gap-1 break-all text-left text-xs font-medium text-fg hover:text-brand"><Copy size={13} className="mt-0.5 shrink-0" /> {n.chave}</button> : <span className="text-slate-400">—</span>}
          </div>
        </div>

        <EvolucaoDaNota n={n} />

        {!importada && !teste && <GnreNota nota={n} podeFin={!!podeFin} />}
        {!teste && n.finalidade === "devolucao" && n.tipo_operacao === "entrada" && n.status === "autorizada" && (
          <ReembolsoDevolucao tipo="emitida" id={n.id} numero={n.numero} valor={Number(n.valor_total)} contaId={n.conta_pagar_id ?? null}
            cliente={destinatario !== "—" ? destinatario : null} podeFin={!!podeFin} />
        )}

        {(relacionadas.length > 0 || !!n.chave_referenciada) && (
          <div className="rounded-lg border border-purple-200 bg-purple-50 p-3 text-sm text-purple-900">
            {relacionadas.map((r: any) => (
              <div key={r.id}>{r.papel === "original" ? "Devolução da NF" : r.papel === "referencia" ? `${operacaoNota(r.operacao ?? "")?.rotulo ?? "Nota"} que cita esta: NF` : "Devolução emitida:"} {r.numero ?? "(sem número)"} · {dataBR(r.created_at)} · {brl(r.valor_total)} · {situacaoEmitida(r).rotulo}</div>
            ))}
            {n.chave_referenciada && !relacionadas.some((r: any) => r.papel === "original") && <div>Nota referenciada: <span className="break-all">{n.chave_referenciada}</span></div>}
          </div>
        )}

        {itens.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr><th className="px-3 py-2">Item</th><th className="px-3 py-2">NCM</th><th className="px-3 py-2">CFOP</th><th className="px-3 py-2 text-right">Qtd</th><th className="px-3 py-2 text-right">Total</th><th className="px-3 py-2 text-right">ICMS</th><th className="px-3 py-2 text-right">IPI</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {itens.map((i, k) => (
                  <tr key={k}>
                    <td className="px-3 py-2"><div className="font-medium text-fg">{i.descricao}</div><div className="text-xs text-slate-500">{i.codigo_produto}</div></td>
                    <td className="px-3 py-2 text-xs">{i.codigo_ncm}</td>
                    <td className="px-3 py-2 text-xs">{i.cfop}</td>
                    <td className="px-3 py-2 text-right">{Number(i.quantidade_comercial)}</td>
                    <td className="px-3 py-2 text-right">{brl(i.valor_bruto)}</td>
                    <td className="px-3 py-2 text-right text-xs">{i.icms_valor ? brl(i.icms_valor) : "—"}</td>
                    <td className="px-3 py-2 text-right text-xs">{i.ipi_valor ? brl(i.ipi_valor) : i.valor_ipi_devolvido ? `${brl(i.valor_ipi_devolvido)} dev.` : "—"}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 text-xs text-slate-600">
                <tr><td className="px-3 py-2" colSpan={7}>
                  Produtos {brl(soma("valor_bruto"))} · ICMS {brl(soma("icms_valor"))} · IPI {brl(soma("ipi_valor") + soma("valor_ipi_devolvido"))} · PIS {brl(soma("pis_valor"))} · COFINS {brl(soma("cofins_valor"))}
                  {soma("icms_valor_uf_destino") > 0 && ` · DIFAL ${brl(soma("icms_valor_uf_destino"))}`}{soma("cbs_valor") > 0 && ` · CBS ${brl(soma("cbs_valor"))} · IBS ${brl(soma("ibs_valor"))}`}
                </td></tr>
              </tfoot>
            </table>
          </div>
        )}
        {p.informacoes_adicionais_contribuinte && <div className="text-sm"><span className="text-xs font-semibold uppercase text-slate-500">Informações complementares</span><p className="text-slate-700">{p.informacoes_adicionais_contribuinte}</p></div>}
        {(n.historico_envios?.length ?? 0) > 0 && (
          <div className="text-xs text-slate-500">Tentativas anteriores: {n.historico_envios!.map((h) => `${dataBR(h.em)} · ${h.mensagem ?? "sem mensagem"}`).join(" | ")}</div>
        )}

        <Field label="Observação interna (não vai na nota)">
          <div className="flex gap-2">
            <input className="input" value={obs} disabled={leitura} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: cliente pediu 2ª via por e-mail" />
            {!leitura && obs !== (n.observacao_interna ?? "") && <Button type="button" variant="secondary" onClick={salvarObs}>Salvar</Button>}
          </div>
        </Field>

        {!n.pedido_id && n.itens?.length && !importada ? <AcoesNotaDireta n={n} leitura={!!leitura} teste={teste} /> : null}

        {/* ações agrupadas (AcoesAgrupadas): o próximo passo em destaque, arquivos, o que se faz depois da nota e cancelar no fim */}
        {(() => {
          const atualizar: Acao | false = !leitura && (n.status === "processando" || duplicidadeSemOutraChave(n)) && { chave: "atualizar", rotulo: "Atualizar", icone: RefreshCw, onClick: () => acao({}, "Situação atualizada"), desabilitado: ocupado };
          const reenviar: Acao | false = podeFiscal && n.status === "contingencia" && { chave: "reenviar", rotulo: "Reenviar", icone: Send, tom: "fiscal", onClick: () => acao({ acao: "reenviar" }, "Nota reenviada"), desabilitado: ocupado };
          const corrigir: Acao | false = podeFiscal && n.status === "erro" && !importada && { chave: "corrigir", rotulo: "Corrigir e reenviar", icone: Wrench, tom: "fiscal", onClick: () => setJanela("corrigir") };
          const principal = corrigir || reenviar || atualizar;
          const fora = (a: Acao | false) => a && principal && a.chave === principal.chave ? false : a;
          return (
            <AcoesAgrupadas
              principal={principal}
              grupos={[
                { titulo: "Arquivos", acoes: [
                  !!n.danfe_url && { chave: "danfe", rotulo: "DANFE", icone: ExternalLink, tom: "documento", href: n.danfe_url! },
                  // nota já feita e ainda não autorizada (rejeitada, na fila, processando): DANFE de prévia para mandar ao cliente/fornecedor
                  !leitura && temPrevia(n) && { chave: "previa", rotulo: gerandoPrevia ? "Gerando…" : "Ver prévia", titulo: "DANFE de prévia, sem valor fiscal, para mandar ao cliente ou ao fornecedor", icone: Eye, tom: "documento", desabilitado: gerandoPrevia,
                    onClick: async () => { setGerandoPrevia(true); try { await previaDaNota(n); } finally { setGerandoPrevia(false); } } },
                  (importada || !!n.xml_url) && { chave: "xml", rotulo: baixandoXml ? "Baixando…" : "XML", titulo: "Salvar o arquivo XML no computador", icone: Download, tom: "documento", desabilitado: baixandoXml,
                    onClick: async () => { setBaixandoXml(true); await baixarXmlEmitida(n); setBaixandoXml(false); } },
                  !!n.chave && (importada || !!n.xml_url) && { chave: "validar", rotulo: "Validar", titulo: "Conferir o XML com as regras oficiais da SEFAZ", icone: ShieldCheck, tom: "fiscal", onClick: () => setJanela("validar") },
                ] },
                { titulo: "Depois da nota", acoes: [
                  fora(atualizar), fora(reenviar), fora(corrigir),
                  // nota do pedido: etiquetas de transporte e volume pelo pedido (a nota direta tem o botão no quadro dela)
                  !leitura && !!n.pedido_id && n.status === "autorizada" && !teste && { chave: "etiquetas", rotulo: "Etiquetas", icone: Printer, tom: "logistica", onClick: () => etiquetas.abrir({ tipo: "pedido", pedido_id: n.pedido_id!, nota_id: n.id }) },
                  podeFiscal && !importada && n.status === "autorizada" && { chave: "carta", rotulo: "Carta de correção", titulo: "Corrige transportadora, endereço de entrega, descrição ou informações (não valores)", icone: FilePen, tom: "fiscal", onClick: () => setJanela("carta") },
                  podeFiscal && podeDevolverEmitida(n) && { chave: "devolucao", rotulo: "NF de devolução", icone: Undo2, tom: "desfazer", onClick: () => setJanela("devolucao") },
                ] },
              ]}
              perigo={[
                podeFiscal && !importada && n.status === "autorizada" && { chave: "cancelar", rotulo: "Cancelar nota", icone: XCircle, tom: "perigo", onClick: () => setJanela("cancelar") },
                podeFin && podeExcluirEmitida(n) && { chave: "excluir", rotulo: "Excluir", icone: Trash2, tom: "perigo", onClick: () => setJanela("excluir") },
              ]}
            />
          );
        })()}

        {n.chave && ["autorizada", "cancelada"].includes(n.status) && <EventosNota chave={n.chave} notaId={importada ? undefined : n.id} eventos={eventosNfe.get(n.chave) ?? []} podeBuscar={!leitura} />}
        <Historico tabela="notas_fiscais" id={n.id} />
      </div>

      {janela === "marcadores" && <AplicarMarcadores tabela="notas_fiscais" notas={[n]} onClose={() => setJanela(null)} />}
      {janela === "validar" && <ValidarNfe situacaoErp={n.status === "cancelada" ? "cancelada" : null} onClose={() => setJanela(null)} obterXml={async () => {
        if (importada) return (await supabase.from("notas_fiscais_xml").select("xml").eq("nota_id", n.id).maybeSingle()).data?.xml ?? null;
        // pelo servidor: o navegador não baixa direto da Focus (dava "Failed to fetch")
        return ((await callFunction("nfe-consultar", { acao: "xml", nota_id: n.id })) as { xml?: string })?.xml ?? null;
      }} />}
      {janela === "carta" && <CartaCorrecaoModal nota={n} onClose={() => setJanela(null)} />}
      {etiquetas.modal}
      {janela === "devolucao" && <DevolucaoModal origem={{ tipo: "emitida", id: n.id }} onClose={() => { setJanela(null); onClose(); }} />}
      {janela === "corrigir" && <CorrigirNota nota={n} onClose={(ok) => { setJanela(null); if (ok) onClose(); }} />}
      {janela === "cancelar" && (
        <MotivoAcao titulo={`Cancelar NF-e ${n.numero}`} rotulo="Cancelar na SEFAZ" perigo minimo={15} campo="Justificativa (vai para a SEFAZ)"
          onConfirmar={(j) => acao({ acao: "cancelar", justificativa: j }, "NF-e cancelada")} onClose={() => setJanela(null)}>
          <p>Prazo legal: até 24 horas depois da autorização. Depois disso, corrija com carta de correção ou com NF de devolução.</p>
        </MotivoAcao>
      )}
      {janela === "excluir" && (
        <MotivoAcao titulo="Excluir nota" rotulo="Excluir" perigo onClose={() => setJanela(null)}
          onConfirmar={async (motivo) => {
            const { error } = await supabase.rpc("excluir_nota", { p_tabela: "notas_fiscais", p_id: n.id, p_motivo: motivo });
            if (error) throw error;
            notify("Nota excluída (fica guardada em Excluídas)");
            invalidate("notas_fiscais", "pedidos");
            onClose();
          }}>
          <p>A nota sai das listas, do contador e dos relatórios. Fica guardada com o seu nome e o motivo, e dá para restaurar em <b>Excluídas</b>.</p>
          {n.status === "erro" && n.numero && <p>Se o número {n.numero} não for usado por outra nota, inutilize a numeração (botão <b>Inutilizar numeração</b>).</p>}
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

const CAMPOS_DEST: [string, string, string?][] = [
  ["nome_destinatario", "Nome / razão social", "sm:col-span-2"], ["indicador_inscricao_estadual_destinatario", "Indicador da IE"],
  ["inscricao_estadual_destinatario", "Inscrição estadual"], ["logradouro_destinatario", "Logradouro", "sm:col-span-2"], ["numero_destinatario", "Número"],
  ["complemento_destinatario", "Complemento"], ["bairro_destinatario", "Bairro"], ["municipio_destinatario", "Município"], ["uf_destinatario", "UF"],
  ["cep_destinatario", "CEP"], ["telefone_destinatario", "Telefone"], ["email_destinatario", "E-mail", "sm:col-span-2"],
];

/** Nota rejeitada: corrige o que não muda valores e manda de novo para a SEFAZ (nova referência, mesma nota). */
function CorrigirNota({ nota, onClose }: { nota: NotaEmitida; onClose: (ok: boolean) => void }) {
  const p = nota.payload ?? {};
  const [natureza, setNatureza] = useState<string>(p.natureza_operacao ?? "");
  const [info, setInfo] = useState<string>(p.informacoes_adicionais_contribuinte ?? "");
  const [dest, setDest] = useState<Record<string, string>>(() => Object.fromEntries(CAMPOS_DEST.map(([k]) => [k, p[k] == null ? "" : String(p[k])])));
  const [itens, setItens] = useState<any[]>(() => (p.items ?? []).map((i: any) => ({ numero_item: i.numero_item, descricao: i.descricao ?? "", codigo_ncm: i.codigo_ncm ?? "", cfop: i.cfop ?? "", cest: i.cest ?? "" })));
  const [ocupado, setOcupado] = useState(false);
  const invalidate = useInvalidate();
  const semPayload = !p.items?.length;
  // buscar e corrigir os dados do destinatário aqui mesmo (29/10: sem sair da nota para o cadastro do cliente)
  const cnpjDest = String(p.cnpj_destinatario ?? "").replace(/\D/g, "");
  const [buscando, setBuscando] = useState<"ie" | "receita" | null>(null);
  const [atualizarCadastro, setAtualizarCadastro] = useState(true);
  // o cliente da nota (ou do pedido), só quando ele é mesmo o destinatário (a nota pode ter saído em nome de outro);
  // nota de transferência ou de devolução a fornecedor não tem cliente
  const docNota = String(p.cnpj_destinatario ?? p.cpf_destinatario ?? "").replace(/\D/g, "");
  const { data: cliente } = useQuery({
    queryKey: ["clientes", "da-nota", nota.id], enabled: !!(nota.cliente_id || nota.pedido_id),
    queryFn: async () => {
      let id = nota.cliente_id ?? null;
      if (!id && nota.pedido_id) id = ((await supabase.from("pedidos").select("cliente_id").eq("id", nota.pedido_id).maybeSingle()).data?.cliente_id as string | null) ?? null;
      if (!id) return null;
      const { data } = await supabase.from("clientes").select("id, cpf_cnpj, tipo_pessoa, contribuinte_icms, nome, inscricao_estadual, logradouro, numero, complemento, bairro, municipio, uf, cep, telefone, email").eq("id", id).maybeSingle();
      return data && String(data.cpf_cnpj ?? "").replace(/\D/g, "") === docNota ? data : null;
    },
  });
  // só o que a pessoa mexeu aqui e que está diferente do cadastro (o resto da nota pode ser mais velho que o cadastro)
  const patchCadastro = cliente ? destinatarioParaCliente(editadosNaTela(dest, p), clienteComoDestinatario(cliente)) : {};
  const mudouCadastro = Object.keys(patchCadastro).length > 0;
  // trocar quem é contribuinte: o DIFAL sai sozinho; passar a não contribuinte, às vezes, pede emitir de novo pelo pedido
  const troca = trocaDeContribuinte(p, Number(dest.indicador_inscricao_estadual_destinatario || 9));
  const faltaIe = dest.indicador_inscricao_estadual_destinatario === "1" && !String(dest.inscricao_estadual_destinatario ?? "").replace(/\D/g, "");

  async function buscar(tipo: "ie" | "receita") {
    setBuscando(tipo);
    try {
      if (tipo === "ie") {
        // só a IE do estado da nota (a de outro estado a SEFAZ recusa)
        const r = await buscarIe(cnpjDest, dest.uf_destinatario, { soDoEstado: true, aviso: "o Indicador da IE ficou 1 (contribuinte). Toque em Salvar e reenviar." });
        if (r?.inscricao_estadual) setDest((d) => ({ ...d, inscricao_estadual_destinatario: String(r.inscricao_estadual), indicador_inscricao_estadual_destinatario: "1" }));
      } else {
        // telefone e e-mail do cadastro ficam (os da Receita muitas vezes são do contador)
        const campos = ["nome", "inscricao_estadual", "logradouro", "numero", "complemento", "bairro", "municipio", "uf", "cep"];
        const r = await completarPorCnpj({}, cnpjDest, campos, true, { ieSoDoEstado: true });
        if (r) setDest((d) => ({ ...d, ...receitaParaDestinatario(r, d) }));
      }
    } catch (e) { notifyError(e); } finally { setBuscando(null); }
  }

  /** O que foi corrigido no destinatário vai também para o cadastro do cliente (a próxima nota já sai certa). */
  async function gravarNoCadastro() {
    if (!cliente || !mudouCadastro) return false;
    const { data, error } = await supabase.from("clientes").update(patchCadastro).eq("id", cliente.id).select("id");
    if (error || !data?.length) { notify(`O cadastro do cliente não foi atualizado${error ? `: ${error.message}` : " (sem permissão)"}. Corrija em Clientes.`, "erro"); return false; }
    invalidate("clientes");
    return true;
  }

  /** Passar a não contribuinte com a nota montada como contribuinte: grava no cadastro e a nota sai de novo pelo pedido. */
  async function soCadastro() {
    setOcupado(true);
    try {
      if (await gravarNoCadastro()) notify("Cadastro do cliente atualizado. Agora emita a nota de novo pelo pedido (Vendas → pedido → Emitir NF-e): os impostos são refeitos.");
    } finally { setOcupado(false); }
  }

  function montarAlteracoes() {
    const alteracoes: Record<string, any> = {};
    if (natureza !== (p.natureza_operacao ?? "")) alteracoes.natureza_operacao = natureza;
    if (info !== (p.informacoes_adicionais_contribuinte ?? "")) alteracoes.informacoes_adicionais_contribuinte = info;
    const d = Object.fromEntries(Object.entries(dest).filter(([k, v]) => v !== (p[k] == null ? "" : String(p[k]))));
    if (Object.keys(d).length) alteracoes.destinatario = d;
    const its = itens.map((i, k) => {
      const o = p.items[k];
      const mud: Record<string, any> = { numero_item: i.numero_item };
      for (const c of ["descricao", "codigo_ncm", "cfop", "cest"]) if (i[c] !== (o[c] ?? "")) mud[c] = i[c];
      return mud;
    }).filter((x) => Object.keys(x).length > 1);
    if (its.length) alteracoes.itens = its;
    return alteracoes;
  }

  const [gerandoPrevia, setGerandoPrevia] = useState(false);
  async function verPrevia() {
    setGerandoPrevia(true);
    try { await previaDaNota(nota, montarAlteracoes()); } finally { setGerandoPrevia(false); }
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const alteracoes = montarAlteracoes();
    setOcupado(true);
    try {
      const r = await callFunction("nfe-consultar", { nota_id: nota.id, acao: "reenviar_corrigida", alteracoes });
      // o cadastro só muda com a nota autorizada (recusada, denegada, na fila ou processando: ficaria com o dado que a
      // SEFAZ ainda não aceitou)
      if (atualizarCadastro && mudouCadastro && r.nota?.status === "autorizada") await gravarNoCadastro();
      else if (atualizarCadastro && mudouCadastro && r.nota?.status !== "erro") notify("O cadastro do cliente fica para quando a nota for autorizada: abra a nota de novo e confira.");
      notify(r.nota?.status === "erro" ? `Rejeitada de novo: ${r.nota.mensagem}` : r.nota?.status === "autorizada" ? `NF-e ${r.nota.numero} autorizada` : "Nota reenviada para a SEFAZ", r.nota?.status === "erro" ? "erro" : "ok");
      invalidate("notas_fiscais", "pedidos");
      onClose(r.nota?.status !== "erro");
    } catch (err) {
      notifyError(err);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <Modal open onClose={() => onClose(false)} title="Corrigir e reenviar nota rejeitada" wide>
      {semPayload ? (
        <p className="text-sm text-slate-600">Esta tentativa não chegou a ser montada (faltava cadastro). Corrija o cadastro do cliente ou do produto e emita de novo pelo pedido.</p>
      ) : (
        <form onSubmit={enviar} className="space-y-4">
          {nota.mensagem && <GuiaRejeicaoNota mensagem={nota.mensagem} rotulo="Rejeição" />}
          <p className="text-sm text-slate-600">Valores, quantidades e impostos não mudam aqui (vêm do pedido). Os dados do cliente dá para buscar e corrigir aqui mesmo.</p>
          {cnpjDest.length === 14 && (
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" carregando={buscando === "receita"} disabled={!!buscando || ocupado} onClick={() => buscar("receita")}
                title="Nome, endereço e inscrição estadual pelo CNPJ (Receita e SINTEGRA)"><Search size={15} /> Buscar dados pela Receita</Button>
              <Button type="button" variant="secondary" carregando={buscando === "ie"} disabled={!!buscando || ocupado} onClick={() => buscar("ie")}
                title="Inscrição estadual ativa no estado do cliente (SINTEGRA)"><Search size={15} /> Buscar IE</Button>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Natureza da operação" className="sm:col-span-3"><input className="input" maxLength={60} value={natureza} onChange={(e) => setNatureza(e.target.value)} /></Field>
            {CAMPOS_DEST.map(([k, rotulo, classe]) => (
              <Field key={k} label={rotulo} className={classe}>
                {k === "indicador_inscricao_estadual_destinatario" ? (
                  <select className="input" value={dest[k]} onChange={(e) => setDest({ ...dest, [k]: e.target.value })}>
                    <option value="1">1 · contribuinte (tem IE)</option><option value="2">2 · isento</option><option value="9">9 · não contribuinte</option>
                  </select>
                ) : <input className="input" value={dest[k]} onChange={(e) => {
                  const v = e.target.value;
                  // IE digitada: o indicador acompanha (número → contribuinte, ISENTO → isento), como o servidor exige
                  setDest((d) => ({ ...d, [k]: v, ...(k === "inscricao_estadual_destinatario" ? { indicador_inscricao_estadual_destinatario: indicadorDaIe(v, d.indicador_inscricao_estadual_destinatario) } : {}) }));
                }} />}
              </Field>
            ))}
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="px-2 py-2">Descrição</th><th className="px-2 py-2">NCM</th><th className="px-2 py-2">CFOP</th><th className="px-2 py-2">CEST</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {itens.map((i, k) => (
                  <tr key={k}>
                    <td className="px-2 py-1.5"><input aria-label="Descrição do item" className="input py-1" value={i.descricao} onChange={(e) => setItens(itens.map((x, j) => j === k ? { ...x, descricao: e.target.value } : x))} /></td>
                    <td className="px-2 py-1.5"><input aria-label="NCM" className="input w-28 py-1" value={i.codigo_ncm} onChange={(e) => setItens(itens.map((x, j) => j === k ? { ...x, codigo_ncm: e.target.value } : x))} /></td>
                    <td className="px-2 py-1.5"><input aria-label="CFOP" className="input w-20 py-1" value={i.cfop} onChange={(e) => setItens(itens.map((x, j) => j === k ? { ...x, cfop: e.target.value } : x))} /></td>
                    <td className="px-2 py-1.5"><input aria-label="CEST" className="input w-24 py-1" value={i.cest} onChange={(e) => setItens(itens.map((x, j) => j === k ? { ...x, cest: e.target.value } : x))} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Field label="Informações complementares"><textarea className="input min-h-16" value={info} onChange={(e) => setInfo(e.target.value)} /></Field>
          {troca.reemitir && (
            <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <p><b>Não contribuinte muda os impostos desta nota</b> (consumidor final e DIFAL): ela não pode só ser reenviada.
                Grave no cadastro do cliente e emita a nota de novo pelo pedido.</p>
              {mudouCadastro && <Button type="button" variant="secondary" disabled={ocupado} onClick={soCadastro}>Salvar no cadastro do cliente</Button>}
            </div>
          )}
          {troca.tirarDifal && <p className="text-xs text-slate-500">Como o cliente passa a ter IE (ou isento), o DIFAL sai da nota (o total não muda).</p>}
          {mudouCadastro && !troca.reemitir && (
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input type="checkbox" className="mt-0.5" checked={atualizarCadastro} onChange={(e) => setAtualizarCadastro(e.target.checked)} />
              <span>Quando a SEFAZ autorizar, atualizar também o cadastro do cliente ({Object.keys(patchCadastro).map((k) => ROTULO_CADASTRO[k] ?? k).join(", ")}): a próxima nota já sai certa</span>
            </label>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => onClose(false)}>Voltar</Button>
            <Button type="button" variant="secondary" carregando={gerandoPrevia} disabled={ocupado || gerandoPrevia || troca.reemitir}
              title="DANFE de prévia com as correções desta tela, sem valor fiscal" onClick={verPrevia}><Eye size={16} /> Ver prévia</Button>
            {faltaIe && <span className="self-center text-sm text-red-700">Contribuinte (1) precisa da inscrição estadual: use Buscar IE.</span>}
            <Button disabled={ocupado || !!buscando || troca.reemitir || faltaIe} title={buscando ? "Espere a busca terminar" : troca.reemitir ? "Emita de novo pelo pedido" : undefined}><Send size={16} /> {ocupado ? "Enviando…" : "Salvar e reenviar"}</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

/** Nota direta: depois de autorizada, lançar a conta a receber e baixar o estoque (como no Tiny). */
/** Linha do tempo: o que já aconteceu com a nota depois da SEFAZ. */
function EvolucaoDaNota({ n }: { n: NotaEmitida }) {
  const { data } = useEvolucaoEmitidas();
  const e = evolucaoEmitida(n as any, data?.get(n.id), new Date().toISOString().slice(0, 10), n.pedido_id ? null : operacaoNota(n.operacao ?? "venda"));
  if (!e.historico && !e.etapas.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="mb-2 text-xs font-semibold uppercase text-slate-500">Evolução</div>
      <LinhaDoTempo e={e} />
    </div>
  );
}

function AcoesNotaDireta({ n, leitura, teste }: { n: NotaEmitida; leitura: boolean; teste: boolean }) {
  const invalidate = useInvalidate();
  const op = operacaoNota(n.operacao ?? "venda");
  // nota de entrada: o estoque entra (e o estorno tira); não há conta a receber
  const entrada = n.tipo_operacao === "entrada";
  const [form, setForm] = useState<{ parcelas: string; primeiro: string; intervalo: string; forma: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [estoque, setEstoque] = useState(!!n.estoque_lancado);
  const etiquetas = useEtiquetas();
  const { data: contas = [], refetch } = useQuery({
    queryKey: ["contas_receber", "nota", n.id],
    queryFn: async () => ((await ler(supabase.from("contas_receber").select("id, valor, status, vencimento").eq("nota_fiscal_id", n.id))) ?? []) as { id: string; valor: number; status: string; vencimento: string }[],
  });
  const validas = contas.filter((c) => c.status !== "cancelado");
  const autorizada = n.status === "autorizada";

  async function rodar(f: () => Promise<string>) {
    setOcupado(true);
    try { notify(await f()); invalidate("notas_fiscais", "contas_receber", "produtos", "estoque_movimentos"); } catch (e) { notifyError(e); } finally { setOcupado(false); }
  }

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-3 text-sm">
      <div className="font-semibold text-fg">{entrada ? "Nota de entrada" : "Nota direta"}{op ? ` · ${op.rotulo}` : ""}</div>
      {entrada ? (
        <div className="text-slate-600">
          <b>Financeiro:</b> {op?.id === "compra_usado" ? "o pagamento ao dono da máquina vai em Contas a pagar." : "não gera conta (não é compra nem venda)."}
        </div>
      ) : (
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-0 flex-1">
          <b>Conta a receber:</b>{" "}
          {validas.length ? <span className="text-emerald-700">{validas.length} {pl(validas.length, "parcela", "parcelas")} {pl(validas.length, "lançada", "lançadas")}, {brl(validas.reduce((s, c) => s + Number(c.valor), 0))}</span>
            : <span className="text-slate-500">{op?.financeiro ? "ainda não lançada" : "não precisa (não é venda), mas pode lançar"}</span>}
        </span>
        {!leitura && autorizada && !validas.length && !form && (
          <Button type="button" variant="secondary" onClick={() => setForm({ parcelas: "1", primeiro: new Date().toISOString().slice(0, 10), intervalo: "30", forma: "boleto" })}>Lançar conta a receber</Button>
        )}
      </div>
      )}
      {form && !entrada && (
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2 sm:grid-cols-5">
          <Field label="Parcelas"><input className="input" inputMode="numeric" value={form.parcelas} onChange={(e) => setForm({ ...form, parcelas: e.target.value })} /></Field>
          <Field label="1º vencimento"><input className="input" type="date" value={form.primeiro} onChange={(e) => setForm({ ...form, primeiro: e.target.value })} /></Field>
          <Field label="Intervalo (dias)"><input className="input" inputMode="numeric" value={form.intervalo} onChange={(e) => setForm({ ...form, intervalo: e.target.value })} /></Field>
          <Field label="Forma">
            <select className="input" value={form.forma} onChange={(e) => setForm({ ...form, forma: e.target.value })}>
              <option value="boleto">Boleto</option><option value="pix">Pix</option><option value="cartao">Cartão</option><option value="transferencia">Transferência</option><option value="dinheiro">Dinheiro</option>
            </select>
          </Field>
          <div className="flex items-end gap-1">
            <Button type="button" disabled={ocupado} onClick={() => rodar(async () => {
              const { data, error } = await supabase.rpc("lancar_contas_nota", { p_nota: n.id, p_parcelas: Number(form.parcelas) || 1, p_primeiro: form.primeiro, p_intervalo: Number(form.intervalo) || 30, p_forma: form.forma });
              if (error) throw error;
              setForm(null); refetch();
              return `${data} ${pl(data, "conta", "contas")} a receber ${pl(data, "lançada", "lançadas")}`;
            })}>Lançar</Button>
            <Button type="button" variant="ghost" onClick={() => setForm(null)}>×</Button>
          </div>
          <p className="col-span-2 text-xs text-slate-500 sm:col-span-5">Valor da nota: {brl(n.valor_total)}, dividido nas parcelas (os centavos vão na última).</p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-0 flex-1">
          <b>Estoque:</b>{" "}
          {teste ? <span className="text-slate-500">nota de teste não mexe no estoque</span>
            : estoque ? <span className="text-emerald-700">{entrada ? "entrada lançada" : "baixado"}</span>
            : <span className="text-slate-500">{entrada
              ? (op?.estoque ? "ainda não entrou" : "não entra no estoque da MF (o bem é do cliente)")
              : (op?.estoque ? "ainda não baixado" : "não sai do estoque da MF")}</span>}
        </span>
        {!leitura && !teste && autorizada && !estoque && (!entrada || op?.estoque !== false) && (
          <Button type="button" variant="secondary" disabled={ocupado} onClick={() => rodar(async () => {
            const { data, error } = await supabase.rpc("estoque_nota_direta", { p_nota: n.id, p_estornar: false });
            if (error) throw error;
            setEstoque(true);
            return `${entrada ? "Entrada no estoque lançada" : "Estoque baixado"} (${data} ${pl(data, "movimento", "movimentos")})`;
          })}>{entrada ? "Dar entrada no estoque" : "Baixar estoque"}</Button>
        )}
        {!leitura && !teste && estoque && (
          <Button type="button" variant="ghost" disabled={ocupado} title={entrada ? "Tira do estoque o que esta nota deu entrada (ex.: nota cancelada)" : "Devolve ao estoque o que esta nota baixou (ex.: nota cancelada)"} onClick={async () => {
            if (!(await confirmar(entrada ? "Tirar do estoque os itens que esta nota deu entrada?" : "Devolver ao estoque os itens desta nota?"))) return;
            rodar(async () => {
              const { data, error } = await supabase.rpc("estoque_nota_direta", { p_nota: n.id, p_estornar: true });
              if (error) throw error;
              setEstoque(false);
              return `${entrada ? "Entrada estornada" : "Estoque devolvido"} (${data} ${pl(data, "movimento", "movimentos")})`;
            });
          }}>{entrada ? "Estornar entrada" : "Estornar estoque"}</Button>
        )}
      </div>
      {autorizada && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 flex-1"><b>Etiquetas:</b> <span className="text-slate-500">transporte e volume, com os itens da nota</span></span>
          <Button type="button" variant="secondary" onClick={() => etiquetas.abrir({ tipo: "nota", nota_id: n.id })}><Printer size={15} /> Etiquetas</Button>
        </div>
      )}
      {etiquetas.modal}
    </div>
  );
}
