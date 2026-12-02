// Propostas do Tiny: o histórico de propostas comerciais do Tiny da MF (com valores) e da My Frost, a empresa anterior
// (com valores desde 22/10). Em Vendas → Venda de Máquinas ficam só as da MF; as da My Frost ficam guardadas em
// Retaguarda → My Frost (empresa anterior). Na ficha do cliente aparecem as duas. Filtra por situação e vendedor; abre a
// proposta; a da MF pode virar um orçamento novo.
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, FileDown, FilePlus2, Tags, Upload } from "lucide-react";
import { Button, CelulaAbrir, Modal, Table, chip } from "@/components/ui";
import { useInvalidate, useRows } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { AplicarMarcadores, BotaoMarcadores, ChipsMarcadores, SelectMarcador, useMarcadores } from "@/components/nfe/Marcadores";
import { usePerfil } from "@/lib/auth";
import { brl, dataBR, hoje, somarDias } from "@/lib/format";
import { notify, notifyError } from "@/lib/notify";
import { baixarPlanilha, celula } from "@/lib/exportar";
import { combinaBusca } from "@/lib/buscaCliente";
import type { Item } from "@/lib/types";
import {
  contatoDaProposta, EMPRESA_PROPOSTA, grupoSituacao, nomeCliente, ROTULO_ABA_SITUACAO, situacaoPadrao, SITUACOES_TINY, corSituacao,
  type EmpresaProposta, type PropostaTiny,
} from "@/lib/propostasTiny";
import { ImportarPropostasTiny } from "./ImportarPropostasTiny";
import { ListaNotasMyFrost, type NotaLegado } from "@/components/clientes/NotasMyFrost";
import { ehLicenciado, SeloLicenciado } from "@/components/clientes/Licenciado";
import { BarraFiltros, type FiltroLigado, type SugestaoFiltro } from "@/components/filtros/BarraFiltros";
import { noPeriodoOuPendente, SEM_PERIODO, type Periodo } from "@/lib/filtroLista";

const SELECT = "*, cliente:clientes(id, nome, nome_fantasia, codigo, cpf_cnpj, municipio, uf, tags)";

export function SeloSituacao({ s }: { s: string | null }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${corSituacao(s)}`}>{s || "sem situação"}</span>;
}
export function SeloEmpresa({ e }: { e: EmpresaProposta }) {
  return e === "mf"
    ? <span className="whitespace-nowrap rounded-md bg-sky-100 px-1.5 py-0.5 text-2xs font-bold text-sky-800">MF</span>
    : <span className="whitespace-nowrap rounded-md bg-amber-100 px-1.5 py-0.5 text-2xs font-bold text-amber-800" title="Empresa anterior">MY FROST</span>;
}
/** Proposta com valores: as da MF e as da My Frost importadas depois de 22/10 (as antigas da My Frost vieram sem). */
const comValor = (p: PropostaTiny) => p.empresa === "mf" || p.total != null;
const resumoItens = (p: PropostaTiny) => p.itens.map((i) => `${Number(i.quantidade) !== 1 ? `${Number(i.quantidade).toLocaleString("pt-BR")} × ` : ""}${i.descricao}`).join(" · ");

function exportar(lista: PropostaTiny[]) {
  const props = lista.map((p) => ({
    Empresa: EMPRESA_PROPOSTA[p.empresa], Número: p.numero ?? "", Data: celula(p.data), Situação: p.situacao ?? "", Cliente: nomeCliente(p),
    "CPF/CNPJ": p.cliente?.cpf_cnpj ?? "", Cidade: [p.cliente?.municipio, p.cliente?.uf].filter(Boolean).join("/"), Vendedor: p.vendedor ?? "",
    "Próximo contato": celula(p.proximo_contato), Itens: resumoItens(p),
    Desconto: comValor(p) ? Number(p.desconto ?? 0) : "", Frete: comValor(p) ? Number(p.frete ?? 0) : "", Total: comValor(p) ? Number(p.total ?? 0) : "",
  }));
  const itens = lista.flatMap((p) => p.itens.map((i) => ({
    Empresa: EMPRESA_PROPOSTA[p.empresa], Proposta: p.numero ?? "", Cliente: nomeCliente(p), Item: i.descricao, Quantidade: Number(i.quantidade),
    Unitário: comValor(p) ? Number(i.valor_unitario ?? 0) : "", Total: comValor(p) ? Number(i.quantidade) * Number(i.valor_unitario ?? 0) : "",
  })));
  baixarPlanilha("propostas-tiny", [{ nome: "Propostas", linhas: props }, { nome: "Itens", linhas: itens }]).catch(notifyError);
}

type Aba = "todas" | "contatar" | string;
// bolinha de cada situação na "Visão" da barra
const COR_VISAO_PROPOSTA: Record<string, string> = {
  contatar: "bg-amber-500", "Em aberto": "bg-sky-500", Pendente: "bg-sky-500", Aguardando: "bg-sky-500",
  Aprovado: "bg-emerald-500", Concluído: "bg-emerald-500", "Não aprovado": "bg-red-500", Rascunho: "bg-slate-400", Modelo: "bg-slate-400",
};
const COR_CONTATO = { atrasado: "text-red-600 font-semibold", hoje: "text-amber-700 font-semibold", futuro: "text-slate-600" } as const;

export function PropostasTiny({ onNovoOrcamento, empresaFixa }: {
  onNovoOrcamento?: (clienteId: string, itens: Item[]) => void;
  /** Só as propostas desta empresa (MF em Vendas; My Frost na Retaguarda), sem o filtro de empresa. */
  empresaFixa?: EmpresaProposta;
}) {
  const { papel } = usePerfil();
  const { data: todas = [], isLoading, error } = useRows<PropostaTiny>("propostas_tiny", {
    select: SELECT, order: "data", ascending: false, key: [empresaFixa ?? "todas"],
    filtro: empresaFixa ? (q) => q.eq("empresa", empresaFixa) : undefined,
  });
  const { data: marcadores = [] } = useMarcadores();
  const [empresa, setEmpresa] = useState<EmpresaProposta | "todas">(empresaFixa ?? "todas");
  const [aba, setAba] = useState<Aba>("todas");
  const [vendedor, setVendedor] = useState("");
  const [marcador, setMarcador] = useState("");
  // só os clientes licenciados da My Frost Sorveterias (etiqueta do cadastro)
  const [soLicenciados, setSoLicenciados] = useState(false);
  const [busca, setBusca] = useState("");
  // abre com todas: é o histórico do Tiny (nenhuma proposta nova entra mais por lá), aberto na semana a lista vinha
  // vazia e as concluídas pareciam ter sumido; o período continua no filtro para quem quiser recortar
  const [periodo, setPeriodo] = useState<Periodo>(SEM_PERIODO);
  const [abertaId, setAbertaId] = useState<string | null>(null);
  const [importar, setImportar] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [marcando, setMarcando] = useState(false);
  const dia = hoje();

  const vendedores = useMemo(() => [...new Set(todas.map((p) => p.vendedor).filter(Boolean) as string[])].sort(), [todas]);
  const daEmpresa = todas.filter((p) => (empresa === "todas" || p.empresa === empresa) && (!soLicenciados || ehLicenciado(p.cliente))
    && noPeriodoOuPendente(p.data, periodo, grupoSituacao(p.situacao) === "aberta"));
  const contatar = (p: PropostaTiny) => { const c = contatoDaProposta(p, dia); return c === "atrasado" || c === "hoje"; };
  const abas = useMemo(() => {
    const n = (s: string) => daEmpresa.filter((p) => situacaoPadrao(p.situacao) === s).length;
    return [
      { id: "todas", rotulo: "Todas", n: daEmpresa.length },
      { id: "contatar", rotulo: "Contatar hoje", n: daEmpresa.filter(contatar).length },
      ...SITUACOES_TINY.map((s) => ({ id: s as string, rotulo: ROTULO_ABA_SITUACAO[s], n: n(s) })),
    ].filter((x) => x.n > 0 || x.id === "todas" || x.id === aba);
  }, [daEmpresa, aba, dia, soLicenciados, periodo]); // eslint-disable-line react-hooks/exhaustive-deps
  const lista = useMemo(() => {
    const l = daEmpresa.filter((p) =>
      (aba === "todas" || (aba === "contatar" ? contatar(p) : situacaoPadrao(p.situacao) === aba)) &&
      (!vendedor || p.vendedor === vendedor) && (!marcador || (p.marcadores ?? []).includes(marcador)) &&
      (!busca || combinaBusca([p.numero, nomeCliente(p), p.contato_nome, p.cliente?.cpf_cnpj, p.cliente?.municipio, p.vendedor, ...p.itens.map((i) => i.descricao)], busca)));
    // na aba "Contatar hoje", o contato mais atrasado primeiro
    return aba === "contatar" ? [...l].sort((x, y) => String(x.proximo_contato).localeCompare(String(y.proximo_contato))) : l;
  }, [daEmpresa, aba, vendedor, marcador, busca, dia, soLicenciados, periodo]); // eslint-disable-line react-hooks/exhaustive-deps
  const mf = lista.filter((p) => p.empresa === "mf");
  const fechadasMf = mf.filter((p) => grupoSituacao(p.situacao) === "fechada");
  const abertasMf = mf.filter((p) => grupoSituacao(p.situacao) === "aberta");
  const aberta = abertaId ? todas.find((p) => p.id === abertaId) ?? null : null;
  const alternar = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const todosMarcados = lista.length > 0 && lista.every((p) => sel.has(p.id));

  const ProxContato = ({ p }: { p: PropostaTiny }) => {
    if (!p.proximo_contato) return <span className="text-slate-400">—</span>;
    const c = contatoDaProposta(p, dia);
    return <span className={`whitespace-nowrap ${c ? COR_CONTATO[c] : "text-slate-500"}`}>{dataBR(p.proximo_contato)}{c === "hoje" ? " · hoje" : c === "atrasado" ? " · atrasado" : ""}</span>;
  };

  return (
    <div>
      <div className="mb-4 space-y-3">
        <BarraFiltros busca={busca} onBusca={setBusca} placeholder="Buscar nº, cliente, CPF/CNPJ, cidade ou item…" periodo={periodo} onPeriodo={setPeriodo} rotuloData="Data"
          filtros={<>
            {vendedores.length > 1 && (
              <label className="text-sm"><span className="mb-1 block text-xs font-semibold text-slate-600">Vendedor</span>
                <select className="input w-auto" value={vendedor} onChange={(e) => setVendedor(e.target.value)}>
                  <option value="">Todos os vendedores</option>
                  {vendedores.map((v) => <option key={v} value={v}>{v}</option>)}
                </select></label>
            )}
            <SelectMarcador valor={marcador} onChange={setMarcador} todos={marcadores} />
          </>}
          nFiltros={(vendedor ? 1 : 0) + (marcador ? 1 : 0)}
          // barra nova (31/10): as abas de situação viram "Visão", vendedor e marcador em pílulas, a busca sugere
          visoes={{
            lista: abas.map((x) => ({ id: x.id, nome: x.id === "todas" ? "Todas as propostas" : x.rotulo, n: x.n, cor: COR_VISAO_PROPOSTA[x.id] })),
            ativa: aba, escolher: (v) => { setAba(v); setSel(new Set()); },
            pagina: `propostas-tiny-${empresaFixa ?? "todas"}`,
            estado: { aba, vendedor, marcador, empresa, soLicenciados },
            aplicar: (e) => { setAba(String(e.aba ?? "todas")); setVendedor(String(e.vendedor ?? "")); setMarcador(String(e.marcador ?? "")); setEmpresa(empresaFixa ?? ((e.empresa as EmpresaProposta | "todas") || "todas")); setSoLicenciados(!!e.soLicenciados); setSel(new Set()); },
          }}
          ligados={[
            ...(vendedor ? [{ rotulo: "Vendedor", valor: vendedor, tirar: () => setVendedor("") }] : []),
            ...(marcador ? [{ rotulo: "Marcador", valor: marcadores.find((m) => m.id === marcador)?.nome ?? "marcador", tirar: () => setMarcador("") }] : []),
          ] satisfies FiltroLigado[]}
          sugestoes={[
            { tipo: "Situação", rotulo: "Contatar hoje", aplicar: () => { setAba("contatar"); setSel(new Set()); } },
            ...SITUACOES_TINY.map((s) => ({ tipo: "Situação", rotulo: ROTULO_ABA_SITUACAO[s], aplicar: () => { setAba(s); setSel(new Set()); } })),
            ...(vendedores.length > 1 ? vendedores.map((v) => ({ tipo: "Vendedor", rotulo: v, aplicar: () => setVendedor(v) })) : []),
            ...marcadores.map((m) => ({ tipo: "Marcador", rotulo: m.nome, aplicar: () => setMarcador(m.id) })),
          ] satisfies SugestaoFiltro[]}
          resultado={<><b className="num text-fg">{lista.length}</b> {lista.length === 1 ? "proposta" : "propostas"}</>}
          onLimpar={() => { setBusca(""); setVendedor(""); setMarcador(""); setPeriodo(SEM_PERIODO); setEmpresa(empresaFixa ?? "todas"); setSoLicenciados(false); setAba("todas"); setSel(new Set()); }}
          direita={<>
            <Button variant="secondary" disabled={!lista.length} onClick={() => exportar(lista)}><FileDown size={16} /> Exportar</Button>
            {papel === "admin" && <Button variant="secondary" onClick={() => setImportar(true)}><Upload size={16} /> Importar do Tiny</Button>}
          </>} />
        <div className="flex gap-2 overflow-x-auto pb-1">
          {!empresaFixa && (["todas", "mf", "my_frost"] as const).map((e) => (
            <button key={e} type="button" className={chip(empresa === e)} onClick={() => setEmpresa(e)}>
              {e === "todas" ? "Todas as empresas" : e === "mf" ? "MF" : "My Frost"} <span className="num ml-1 opacity-90">{e === "todas" ? todas.length : todas.filter((p) => p.empresa === e).length}</span>
            </button>
          ))}
          <button type="button" aria-pressed={soLicenciados} onClick={() => { setSoLicenciados((v) => !v); setSel(new Set()); }}
            title="Clientes com a etiqueta Licenciado My Frost (marque em Clientes: selecione e use a ação em lote)"
            className={chip(soLicenciados, "border-purple-500 bg-purple-100 text-purple-800 ring-1 ring-purple-500")}>
            Licenciados <span className="num ml-1 opacity-90">{todas.filter((p) => (empresa === "todas" || p.empresa === empresa) && ehLicenciado(p.cliente)).length}</span>
          </button>
        </div>
        {mf.length > 0 && (
          <p className="text-sm text-slate-600">
            MF nesta lista: {fechadasMf.length} viraram venda ({brl(fechadasMf.reduce((s, p) => s + Number(p.total ?? 0), 0))}) e {abertasMf.length} em aberto ({brl(abertasMf.reduce((s, p) => s + Number(p.total ?? 0), 0))}).
          </p>
        )}
        {sel.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 text-sm">
            <span className="font-semibold text-fg">{sel.size} {sel.size === 1 ? "proposta selecionada" : "propostas selecionadas"}</span>
            <Button variant="secondary" onClick={() => setMarcando(true)}><Tags size={15} /> Marcadores</Button>
            <Button variant="ghost" onClick={() => setSel(new Set())}>Limpar seleção</Button>
          </div>
        )}
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">Não foi possível carregar as propostas: {(error as Error).message}</p>}
      {!isLoading && !error && !todas.length && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
          <p className="font-semibold text-fg">Nenhuma proposta do Tiny ainda.</p>
          <p className="mt-1 text-sm">{papel === "admin" ? "Use \"Importar do Tiny\" com a planilha de propostas exportada do Tiny." : "O administrador importa a planilha de propostas exportada do Tiny."}</p>
        </div>
      )}

      {/* Celular: cartões */}
      <div className="space-y-2 md:hidden">
        {lista.map((p) => (
          <div key={p.id} className={`relative rounded-xl border bg-surface shadow-card ${sel.has(p.id) ? "border-brand" : "border-slate-200"}`}>
            <input type="checkbox" className="absolute right-3 top-3 h-5 w-5" checked={sel.has(p.id)} onChange={() => alternar(p.id)} aria-label={`Selecionar proposta ${p.numero ?? ""}`} />
            <button type="button" onClick={() => setAbertaId(p.id)} className="w-full p-4 pr-11 text-left active:bg-slate-50">
              <div className="flex items-start justify-between gap-2">
                <span className="min-w-0 font-bold text-fg [overflow-wrap:anywhere]">#{p.numero ?? "—"} <SeloEmpresa e={p.empresa} /> · {nomeCliente(p)}<SeloLicenciado cliente={p.cliente} /></span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5"><SeloSituacao s={p.situacao} /><ChipsMarcadores ids={p.marcadores} todos={marcadores} pequeno /></div>
              <div className="mt-1 text-sm text-slate-600 [overflow-wrap:anywhere]">{resumoItens(p)}</div>
              <div className="mt-1 flex items-center justify-between gap-2 text-sm text-slate-500">
                <span>{dataBR(p.data)}{p.vendedor ? ` · ${p.vendedor}` : ""}</span>
                {comValor(p) ? <span className="num text-base font-bold text-fg">{brl(p.total)}</span> : <span className="text-xs">sem valores</span>}
              </div>
              {p.proximo_contato && <div className="mt-1 text-sm">Próximo contato: <ProxContato p={p} /></div>}
            </button>
            {/* o cartão abre ao tocar: só a seta, sem a linha "Ver" */}
            <ChevronRight size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand" aria-hidden />
          </div>
        ))}
      </div>

      <div className="hidden md:block">
        {todas.length > 0 && (
          <Table empty={!isLoading && !lista.length}
            head={<>
              <th className="th w-10"><input type="checkbox" className="h-4 w-4" checked={todosMarcados} aria-label="Selecionar todas"
                onChange={() => setSel(todosMarcados ? new Set() : new Set(lista.map((p) => p.id)))} /></th>
              <th className="th">Nº</th><th className="th">Data</th><th className="th">Próx. contato</th><th className="th">Cliente</th><th className="th">Itens</th>
              <th className="th text-right">Valor</th><th className="th">Marcadores</th><th className="th">Situação</th><th className="th" />
            </>}>
            {lista.map((p) => (
              <tr key={p.id} className={`cursor-pointer focus-visible:bg-slate-50 hover:bg-slate-50 ${sel.has(p.id) ? "bg-brand-light/30" : ""}`} onClick={() => setAbertaId(p.id)} tabIndex={0} onKeyDown={(ev) => { if (ev.target === ev.currentTarget && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); setAbertaId(p.id); } }}>
                <td className="td" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="h-4 w-4" checked={sel.has(p.id)} onChange={() => alternar(p.id)} aria-label={`Selecionar proposta ${p.numero ?? ""}`} /></td>
                <td className="td whitespace-nowrap font-medium">#{p.numero ?? "—"} <SeloEmpresa e={p.empresa} /></td>
                <td className="td whitespace-nowrap">{dataBR(p.data)}</td>
                <td className="td"><ProxContato p={p} /></td>
                <td className="td">{nomeCliente(p)}<SeloLicenciado cliente={p.cliente} /><div className="text-xs text-slate-500">{[p.cliente?.municipio, p.cliente?.uf].filter(Boolean).join("/")}{p.vendedor ? ` · ${p.vendedor}` : ""}</div></td>
                <td className="td max-w-[260px] text-sm text-slate-600"><span className="line-clamp-2">{resumoItens(p)}</span></td>
                <td className="td whitespace-nowrap text-right font-medium">{comValor(p) ? brl(p.total) : <span className="text-xs font-normal text-slate-500">sem valores</span>}</td>
                <td className="td"><ChipsMarcadores ids={p.marcadores} todos={marcadores} pequeno /></td>
                <td className="td"><SeloSituacao s={p.situacao} /></td>
                <CelulaAbrir texto="Ver" />
              </tr>
            ))}
          </Table>
        )}
      </div>

      {aberta && <DetalheProposta p={aberta} onClose={() => setAbertaId(null)} notasMyFrost={empresaFixa === "my_frost"}
        onNovoOrcamento={onNovoOrcamento && aberta.empresa === "mf" && aberta.cliente_id ? (itens) => { setAbertaId(null); onNovoOrcamento(aberta.cliente_id!, itens); } : undefined} />}
      {importar && <ImportarPropostasTiny onClose={() => setImportar(false)} />}
      {marcando && <AplicarMarcadores tabela="propostas_tiny" notas={todas.filter((p) => sel.has(p.id))} nome={["proposta", "propostas"]} onClose={() => setMarcando(false)} />}
    </div>
  );
}

/** Próximo contato e situação da proposta, mudados no ERP (o resto continua como veio do Tiny). */
function AcompanharProposta({ p }: { p: PropostaTiny }) {
  const { tem } = usePerfil();
  const invalidate = useInvalidate();
  const [data, setData] = useState(p.proximo_contato?.slice(0, 10) ?? "");
  const [situacao, setSituacao] = useState(situacaoPadrao(p.situacao));
  const [salvando, setSalvando] = useState(false);
  const pode = tem("vendas", "financeiro");
  const mudou = data !== (p.proximo_contato?.slice(0, 10) ?? "") || situacao !== situacaoPadrao(p.situacao);
  const opcoes = [...new Set([...SITUACOES_TINY, situacaoPadrao(p.situacao)])];
  async function salvar() {
    setSalvando(true);
    try {
      const { error } = await supabase.from("propostas_tiny").update({ proximo_contato: data || null, situacao }).eq("id", p.id);
      if (error) throw error;
      notify("Proposta atualizada");
      invalidate("propostas_tiny");
    } catch (e) { notifyError(e); } finally { setSalvando(false); }
  }
  const mais = (d: number) => setData(somarDias(d));
  return (
    <div className="flex flex-wrap items-end gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Próximo contato</span>
        <input type="date" className="input w-auto" value={data} disabled={!pode} onChange={(e) => setData(e.target.value)} />
      </label>
      {pode && (
        <span className="flex gap-1 pb-1">
          {[1, 3, 7, 15].map((d) => <Button key={d} type="button" tamanho="mini" variant="secondary" onClick={() => mais(d)}>+{d}d</Button>)}
        </span>
      )}
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Situação</span>
        <select className="input w-auto" value={situacao} disabled={!pode} onChange={(e) => setSituacao(e.target.value)}>
          {opcoes.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <span className="flex-1" />
      <BotaoMarcadores tabela="propostas_tiny" registro={p} nome={["proposta", "propostas"]} />
      {pode && <Button type="button" disabled={!mudou || salvando} onClick={salvar}>{salvando ? "Salvando…" : "Salvar"}</Button>}
    </div>
  );
}

/** `notasMyFrost`: só na Retaguarda → My Frost; fora dela as notas da My Frost não aparecem (ficam isoladas lá). */
export function DetalheProposta({ p, onClose, onNovoOrcamento, notasMyFrost = false }: {
  p: PropostaTiny; onClose: () => void; onNovoOrcamento?: (itens: Item[]) => void; notasMyFrost?: boolean;
}) {
  const mf = p.empresa === "mf";
  const valores = comValor(p);
  const comProduto = p.itens.filter((i) => i.produto_id);
  return (
    <Modal open onClose={onClose} title={`Proposta ${p.numero ?? ""} do Tiny · ${mf ? "MF" : "My Frost"}`} wide>
      <div className="space-y-4 text-sm [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-center gap-2">
          <SeloSituacao s={p.situacao} />
          <span className="text-slate-600">{dataBR(p.data)}{p.vendedor ? ` · ${p.vendedor}` : ""}</span>
          <MarcadoresDaProposta ids={p.marcadores} />
        </div>
        <AcompanharProposta p={p} />
        <div>
          <div className="font-semibold text-fg">{nomeCliente(p)}<SeloLicenciado cliente={p.cliente} /></div>
          <div className="text-sm text-slate-600">{[p.cliente?.municipio, p.cliente?.uf].filter(Boolean).join("/")}{p.aos_cuidados ? ` · aos cuidados de ${p.aos_cuidados}` : ""}</div>
        </div>
        {!mf && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Proposta da My Frost (empresa anterior): fica como histórico de atendimento{valores ? ", com os valores e as condições da My Frost na época" : ", sem valores nem condições"}. A MF não responde por ela.
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-200 text-left text-xs text-slate-500">
              <th className="py-1.5 pr-2">Item</th><th className="whitespace-nowrap py-1.5 pr-2 text-right">Qtd</th>
              {valores && <><th className="py-1.5 pr-2 text-right">Unitário</th><th className="py-1.5 text-right">Total</th></>}
            </tr></thead>
            <tbody>
              {p.itens.map((i, k) => (
                <tr key={k} className="border-b border-slate-100">
                  <td className="py-1.5 pr-2">{i.descricao}{mf && !i.produto_id && <span className="ml-1 text-xs text-slate-400">(sem cadastro no ERP)</span>}</td>
                  <td className="num py-1.5 pr-2 text-right">{Number(i.quantidade).toLocaleString("pt-BR")}</td>
                  {valores && <><td className="num py-1.5 pr-2 text-right">{brl(i.valor_unitario)}</td><td className="num py-1.5 text-right">{brl(Number(i.quantidade) * Number(i.valor_unitario ?? 0))}</td></>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {valores && (
          <div className="ml-auto max-w-xs space-y-0.5 text-sm">
            {Number(p.desconto) > 0 && <div className="flex justify-between"><span>Desconto</span><span className="num">- {brl(p.desconto)}</span></div>}
            {Number(p.frete) > 0 && <div className="flex justify-between"><span>Frete</span><span className="num">{brl(p.frete)}</span></div>}
            <div className="flex justify-between text-base font-bold text-fg"><span>Total</span><span className="num">{brl(p.total)}</span></div>
          </div>
        )}
        {valores && (p.prazo_entrega || p.validade_dias) && (
          <p className="text-sm text-slate-700">{[p.prazo_entrega && `Prazo de entrega: ${p.prazo_entrega}`, p.validade_dias ? `Validade: ${p.validade_dias} dias` : ""].filter(Boolean).join(" · ")}</p>
        )}
        {valores && p.observacoes && (
          <details className="rounded-xl border border-slate-200 p-3 text-sm">
            <summary className="cursor-pointer font-semibold text-fg">Condições e observações</summary>
            <p className="mt-2 whitespace-pre-wrap text-slate-700">{p.observacoes}</p>
          </details>
        )}
        {(p.documentos ?? []).length > 0 && (
          <div className="rounded-xl border border-slate-200 p-3 text-sm">
            <div className="font-semibold text-fg">Proposta assinada pelo cliente</div>
            <ul className="mt-1 space-y-1">
              {(p.documentos ?? []).map((d) => (
                <li key={d.url} className="flex flex-wrap items-center gap-2">
                  <a href={d.url} target="_blank" rel="noopener noreferrer" className="link-acao">{d.titulo}</a>
                  <span className="text-xs text-slate-500">{d.origem === "zapsign" ? "ZapSign" : "Drive"}{d.data ? ` · ${dataBR(d.data)}` : ""}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <DocumentosLigados p={p} notasMyFrost={notasMyFrost} />
        <div className="flex flex-wrap justify-end gap-2">
          {onNovoOrcamento && comProduto.length > 0 && (
            <Button variant="secondary" title="Abre um orçamento novo com os itens e os preços desta proposta (confira os preços)"
              onClick={() => onNovoOrcamento(comProduto.map((i) => ({ produto_id: i.produto_id!, descricao: i.descricao, quantidade: Number(i.quantidade), valor_unitario: Number(i.valor_unitario ?? 0) })))}>
              <FilePlus2 size={16} /> Novo orçamento com estes itens
            </Button>
          )}
          <Button onClick={onClose}>Fechar</Button>
        </div>
      </div>
    </Modal>
  );
}

/** Proposta → Pedido → OP → NF: os documentos do ERP deste cliente a partir da data da proposta (até 8 meses depois).
 *  Na proposta da My Frost aberta na Retaguarda, também as notas fiscais dela no mesmo período, com o valor da nota. */
function DocumentosLigados({ p, notasMyFrost }: { p: PropostaTiny; notasMyFrost: boolean }) {
  const doc = (p.cliente?.cpf_cnpj ?? "").replace(/\D/g, "");
  const base = p.data ? new Date(`${p.data.slice(0, 10)}T12:00:00Z`) : null;
  const de = base ? somarDias(-15, base) : null;
  const ate = base ? somarDias(240, base) : null;
  const { data, isLoading } = useQuery({
    queryKey: ["propostas_tiny", "documentos", p.id, notasMyFrost], enabled: !!p.cliente_id && !!de,
    queryFn: async () => {
      // NF-e da MF ligada ao cliente pelo cadastro ou pelo CPF/CNPJ (as importadas do Tiny vêm só com o documento)
      const notasPor = (campo: string, valor: string) => supabase.from("notas_fiscais")
        .select("id, numero, serie, status, valor_total, created_at, finalidade, tipo_operacao, excluida_em, emissao:payload->>data_emissao")
        .eq(campo, valor).eq("status", "autorizada").eq("finalidade", "normal").eq("tipo_operacao", "saida");
      const [{ data: pedsTodos }, { data: n1 }, { data: n2 }, { data: nMyFrost }] = await Promise.all([
        supabase.from("pedidos").select("id, numero, status, created_at").eq("cliente_id", p.cliente_id!)
          .gte("created_at", de!).lte("created_at", `${ate}T23:59:59`).order("created_at"),
        notasPor("cliente_id", p.cliente_id!),
        doc ? notasPor("destinatario_doc", doc) : Promise.resolve({ data: [] as any[] }),
        p.empresa === "my_frost" && notasMyFrost
          ? supabase.from("notas_legado").select("id, numero, data, valor, natureza").eq("cliente_id", p.cliente_id!)
            .gte("data", de!).lte("data", ate!).order("data")
          : Promise.resolve({ data: [] as any[] }),
      ]);
      const peds = (pedsTodos ?? []).filter((x: any) => x.status !== "cancelado");
      const notas = [...new Map([...(n1 ?? []), ...(n2 ?? [])].filter((n: any) => !n.excluida_em).map((n: any) => [n.id, n])).values()];
      const ids = peds.map((x: any) => x.id);
      const { data: ops } = ids.length
        ? await supabase.from("ordens_producao").select("id, numero, status, pedido_id, excluida_em").in("pedido_id", ids)
        : { data: [] as any[] };
      const dia = (n: any) => String(n.emissao ?? n.created_at).slice(0, 10);
      return {
        pedidos: peds as { id: string; numero: number; status: string; created_at: string }[],
        ops: ((ops ?? []) as any[]).filter((o) => !o.excluida_em) as { id: string; numero: number; status: string; pedido_id: string }[],
        notas: (notas as any[]).filter((n) => dia(n) >= de! && dia(n) <= ate!).map((n) => ({ ...n, dia: dia(n) }))
          .sort((a, b) => a.dia.localeCompare(b.dia)) as { id: string; numero: string | null; valor_total: number; dia: string }[],
        notasMyFrost: (nMyFrost ?? []) as NotaLegado[],
      };
    },
  });
  if (!p.cliente_id || !p.data) return null;
  const vazio = data && !data.pedidos.length && !data.ops.length && !data.notas.length;
  return (<>
    {p.empresa === "my_frost" && data && data.notasMyFrost.length > 0 && (
      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-sm">
        <div className="font-semibold text-fg">Notas fiscais da My Frost</div>
        <p className="text-xs text-slate-500">Deste cliente, de {dataBR(de)} a {dataBR(ate)}, com o valor de cada nota: é por quanto ele comprou.</p>
        <ListaNotasMyFrost notas={data.notasMyFrost} />
      </div>
    )}
    <div className="rounded-xl border border-slate-200 p-3 text-sm">
      <div className="font-semibold text-fg">Pedido, OP e NF-e no ERP</div>
      <p className="text-xs text-slate-500">Deste cliente, de {dataBR(de)} a {dataBR(ate)}.</p>
      {isLoading ? <p className="mt-2 text-slate-500">Procurando…</p> : vazio ? (
        <p className="mt-2 text-slate-600">Nenhum pedido, OP ou NF-e da MF no ERP neste período.</p>
      ) : data && (
        <ul className="mt-2 space-y-1">
          {data.pedidos.map((x) => (
            <li key={x.id}>Pedido <b>#{x.numero}</b> · {dataBR(x.created_at)} · {x.status === "orcamento" ? "orçamento" : x.status}
              {data.ops.filter((o) => o.pedido_id === x.id).map((o) => <span key={o.id}> · OP <b>#{o.numero}</b> ({o.status})</span>)}</li>
          ))}
          {data.notas.map((n) => <li key={n.id}>NF-e <b>{n.numero ?? "—"}</b> · {dataBR(n.dia)} · {brl(n.valor_total)}</li>)}
        </ul>
      )}
    </div>
  </>);
}

function MarcadoresDaProposta({ ids }: { ids?: string[] | null }) {
  const { data: todos = [] } = useMarcadores();
  return <ChipsMarcadores ids={ids} todos={todos} />;
}
