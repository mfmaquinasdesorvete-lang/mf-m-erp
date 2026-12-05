import { AgradecerPagamentos } from "@/components/vendas/AgradecerPagamentos";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { SeloCidade } from "@/components/SeloCidade";
import { useLocation, useNavigate } from "react-router-dom";
import { lerDestaque } from "@/lib/destaque";
import { FaixaDestaque } from "@/components/FaixaDestaque";
import { FreteVenda } from "@/components/FreteVenda";
import { FreteRapido } from "@/components/fretes/FreteRapido";
import { OcorrenciasPedido } from "@/components/fretes/OcorrenciasPedido";
import { OcorrenciasVenda } from "@/components/vendas/OcorrenciasVenda";
import { CheckCircle2, ChevronRight, Copy, Send, Sparkles, FileCheck2, FileDown, FileText, Landmark, List, MessageCircle, Pencil, Plus, Printer, Receipt, RotateCcw, Save, SquareKanban, Tags, Trash2, Truck, Undo2, Wrench, XCircle } from "lucide-react";
import { AcoesAgrupadas, type Acao } from "@/components/AcoesAgrupadas";
import { ConciliarVendas } from "@/components/vendas/ConciliarVendas";
import { PdfViewer } from "@/components/PdfViewer";
import { comUnidade, fotoParaPdf, pdfOrcamento, pdfRelatorioVendas, type ItemFicha } from "@/lib/pdf";
import { resumoVendas } from "@/lib/relatorioVendas";
import { useConfig } from "@/lib/useConfig";
import { Badge, Button, chip, Field, MaisAcoes, Modal, PageHeader, Table, Tabs, CLASSE_BOTAO, TOM_ACAO } from "@/components/ui";
import { osDoPedido } from "@/lib/osVideo";
import { BotaoMarcadores, ChipsMarcadores, SelectMarcador, useMarcadores } from "@/components/nfe/Marcadores";
import { ItensEditor, totalItem, totalItens } from "@/components/ItensEditor";
import { limpar, useInvalidate, useRows } from "@/lib/data";
import { useUnidade, EtiquetaUnidade, CampoUnidade } from "@/lib/unidade";
import { brl, dataBR, hoje, pl, somarDias, whatsappLink } from "@/lib/format";
import { faturamentoDoPedido } from "../../supabase/functions/_shared/nfe-ajustes";
import { MEIOS_VENDA, useFormasPagamento } from "@/lib/formasPagamento";
import { notify, notifyError } from "@/lib/notify";
import { callFunction, supabase } from "@/lib/supabase";
import type { Cliente, Item, Pedido, Produto, Vendedor } from "@/lib/types";
import { usePerfil } from "@/lib/auth";
import { baixarPlanilha, celula } from "@/lib/exportar";
import { Anexos } from "@/components/Anexos";
import { PropostaPainel } from "@/components/PropostaPainel";
import { useEtiquetas } from "@/components/etiquetas/EditorEtiquetas";
import { conferirPedido, type Pendencia } from "@/lib/compliance";
import { VendedorSelect } from "@/components/VendedorSelect";
import { MotivoAcao } from "@/components/MotivoAcao";
import { ExcluirComLigados } from "@/components/ExcluirComLigados";
import { AuditoriaPedido } from "@/components/AuditoriaPedido";
import { ambienteNfe, confirmarSeTeste } from "@/lib/ambienteNfe";
import { ConferirNfe } from "@/components/nfe/ConferirNfe";
import { OndeClientePagou } from "@/components/pedidos/OndeClientePagou";
import { EmitirLote } from "@/components/nfe/EmitirLote";
import { ClienteBusca } from "@/components/ClienteBusca";
import { AtalhosCliente } from "@/components/pedidos/AtalhosCliente";
import { DevolverProdutos } from "@/components/pedidos/DevolverProdutos";
import { ClienteRapido } from "@/components/clientes/ClienteRapido";
import { arquivoPedido, pixDoPedido, tituloPedido } from "@/lib/pedidoDocs";
import { combinaBusca } from "@/lib/buscaCliente";
import { pctTexto, percentualPedido, type LinhaProduto, type RegraComissao } from "@/lib/comissao";
import { ajusteTexto, precoNaTabela, type PrecoFixo, type TabelaPreco } from "@/lib/tabelasPreco";
import { MEIOS_LINK, PagamentoPedido, useTemInfinitePay } from "@/components/financeiro/LinkPedido";
import { PropostasTiny } from "@/components/vendas/PropostasTiny";
import { AprovarDesconto } from "@/components/vendas/AprovarDesconto";
import { maximoDesconto, rotuloRegra, type RegraDesconto } from "@/lib/descontos";
import { confirmar, escolherConflito } from "@/components/Dialogos";
import { gravarSincronizado, NOME_CAMPO } from "@/lib/sincronizacao";
import { ehLicenciado, SeloLicenciado } from "@/components/clientes/Licenciado";
import { BarraFiltros, RodapeLista, useSelecao, type FiltroLigado, type SugestaoFiltro } from "@/components/filtros/BarraFiltros";
import { AplicarMarcadores } from "@/components/nfe/Marcadores";
import { diaDaVenda, diaLocal, noPeriodo, noPeriodoOuPendente, rotuloPeriodo, SEM_PERIODO, semanaAtual, somar, type Periodo } from "@/lib/filtroLista";
import { urlFotoProduto } from "@/lib/catalogo";
import {
  contasDaVenda, envioDaVenda, meioDaVenda, pagamentoDaVenda, somaDoPeriodo, ROTULO_PAGAMENTO, sinaisDaVenda,
  type ContaVenda, type Envio, type EnvioVenda, type Pagamento, type SituacaoPagamento, type TransportadoraVenda,
} from "@/lib/vendasLista";
import { COR_PAGAMENTO, EtiquetaPagamento, IconeEnvio, IconeMeio, MiniaturaVenda, SinaisVenda } from "@/components/vendas/ColunasVenda";
import { ResumoDoPeriodo } from "@/components/vendas/ResumoDoPeriodo";
import { KanbanVendas } from "@/components/vendas/KanbanVendas";
import { clonarVenda } from "@/lib/clonarVenda";
import { pedidoRepetido, type OutraVenda } from "@/lib/pedidoRepetido";
import { EnviarRastreio } from "@/components/pedidos/EnviarRastreio";
import { UltimasVendas } from "@/components/pedidos/AtalhosCliente";
import { MenuAcoes } from "@/components/MenuAcoes";
import { NfOutraModal, NfOutraPainel, SeloNfOutra } from "@/components/vendas/NfOutraEmpresa";
import { rotuloNfOutra } from "@/lib/nfOutra";
import { MontarOrcamentoIA, type OrcamentoIA } from "@/components/vendas/MontarOrcamentoIA";

/** "#12 (motivo), #15 (motivo)…" dos pedidos que a ação em lote deixou de fora. */
/** Vendas que não foram excluídas, agrupadas pelo motivo em português claro: "3 já faturadas (#36, #429, #550)…" */
const SITUACAO_PULADO: Record<string, [string, string]> = {
  aprovado: ["já aprovada", "já aprovadas"], faturado: ["já faturada (com nota)", "já faturadas (com nota)"], entregue: ["já entregue", "já entregues"],
};
const resumoPulados = (p: { numero: number; motivo: string }[]) => {
  const grupos = new Map<string, number[]>();
  for (const x of p) {
    const st = x.motivo.match(/^venda (\w+):/)?.[1];
    const chave = st && SITUACAO_PULADO[st] ? st : x.motivo;
    grupos.set(chave, [...(grupos.get(chave) ?? []), x.numero]);
  }
  const partes = [...grupos].map(([k, nums]) => {
    const nome = SITUACAO_PULADO[k] ? SITUACAO_PULADO[k]![nums.length > 1 ? 1 : 0] : k;
    return `${nums.length} ${nome} (${nums.slice(0, 5).map((n) => `#${n}`).join(", ")}${nums.length > 5 ? ` e mais ${nums.length - 5}` : ""})`;
  });
  const precisaCancelar = [...grupos.keys()].some((k) => SITUACAO_PULADO[k]);
  return `${partes.join("; ")}.${precisaCancelar ? " Para excluir, cancele a venda primeiro." : ""}`;
};

const STATUS = ["todos", "orcamento", "aprovado", "faturado", "entregue", "cancelado"] as const;
const ROTULO_STATUS: Record<(typeof STATUS)[number], string> = {
  todos: "Todos", orcamento: "Orçamentos", aprovado: "Aprovados", faturado: "Faturados", entregue: "Entregues", cancelado: "Cancelados",
};
const FORMAS = [
  { value: "boleto", label: "Boleto" },
  { value: "pix", label: "Pix" },
  { value: "cartao", label: "Cartão" },
  { value: "transferencia", label: "Transferência" },
  { value: "dinheiro", label: "Dinheiro" },
];

// com as contas a receber (do pedido e das notas dele), os envios e a transportadora: pagamento e envio na lista
const CONTA = "id,status,valor,valor_pago,vencimento,data_pagamento,forma_pagamento";
const TRANSP = "nome,nome_fantasia,tipo,rastreio_url";
const SELECT = `*, cliente:clientes(*), itens:pedido_itens(*), notas:notas_fiscais(id,status,numero,serie,chave,ambiente,valor_total,danfe_url,contas:contas_receber(${CONTA})), `
  + `contas:contas_receber(${CONTA}), envios:envios(id,status,created_at,transportadora_nome,codigo_rastreio,coletado_em,entregue_em,transportadora:transportadoras(${TRANSP})), `
  + `transportadora:transportadoras(${TRANSP})`;

type PedidoLista = Omit<Pedido, "notas"> & { notas?: (NonNullable<Pedido["notas"]>[number] & { contas?: ContaVenda[] })[]; contas?: ContaVenda[]; envios?: EnvioVenda[]; transportadora?: TransportadoraVenda | null; enviado_em?: string | null; estoque_baixado?: boolean | null };
/** O que a lista mostra de cada venda, calculado uma vez. */
type InfoVenda = { contas: ContaVenda[]; pg: Pagamento | null; meio: ReturnType<typeof meioDaVenda>; envio: Envio; sinais: ReturnType<typeof sinaisDaVenda>; nf: string | null; oc: string | null; foto: string | null };

/** Orçamento enviado pelo representante no Portal do representante. */
const SeloPortal = () => (
  <span className="ml-1.5 rounded-md bg-teal-50 px-1.5 py-0.5 text-2xs font-bold text-teal-800" title="Orçamento enviado pelo representante no portal">PORTAL</span>
);

function exportarPedidos(lista: Pedido[], infoDe?: (id: string) => InfoVenda | undefined) {
  const ped = lista.map((p: any) => {
    const i = infoDe?.(p.id);
    return {
      Número: p.numero, Data: celula(p.created_at), Situação: ROTULO_STATUS[p.status as (typeof STATUS)[number]] ?? p.status, Cliente: p.cliente?.nome ?? "",
      "CPF/CNPJ": p.cliente?.cpf_cnpj ?? "", UF: p.cliente?.uf ?? "", Origem: p.origem, "Nº no Tiny": p.numero_externo ?? "", "Nº pedido (OC)": i?.oc ?? "",
      Vendedor: p.vendedor ?? "", Produtos: Number(p.valor_produtos ?? 0),
      Desconto: Number(p.desconto ?? 0), Frete: Number(p.frete ?? 0), Total: Number(p.valor_total ?? 0),
      "Forma de pagamento": i?.meio?.rotulo ?? FORMAS.find((f) => f.value === p.forma_pagamento)?.label ?? p.forma_pagamento ?? "", Parcelas: p.parcelas,
      Pagamento: i?.pg ? ROTULO_PAGAMENTO[i.pg.situacao] : "", Recebido: i?.pg ? i.pg.recebido : "",
      "Nota fiscal": i?.nf ?? (rotuloNfOutra(p) ? `${rotuloNfOutra(p)} (outra empresa)` : ""), "Forma de envio": i?.envio.rotulo ?? "", Rastreio: i?.envio.rastreio ?? "", Observações: p.observacoes ?? "",
    };
  });
  const itens = lista.flatMap((p: any) => (p.itens ?? []).map((i: Item) => ({
    Pedido: p.numero, Cliente: p.cliente?.nome ?? "", Item: i.descricao, Quantidade: Number(i.quantidade), Unitário: Number(i.valor_unitario),
    Total: Number(i.quantidade) * Number(i.valor_unitario), "Nº de série": i.numero_serie ?? "",
  })));
  baixarPlanilha("vendas", [{ nome: "Pedidos", linhas: ped }, { nome: "Itens", linhas: itens }]).catch(notifyError);
}

// observações padrão do orçamento: Configurações → Orçamentos e garantia
const novoPedido = (observacoes?: string | null): Partial<Pedido> & { itens: Item[] } => ({
  origem: "whatsapp", status: "orcamento", forma_pagamento: "boleto", parcelas: 1, intervalo_dias: 30,
  modalidade_frete: 9, desconto: 0, frete: 0, itens: [], observacoes: observacoes?.trim() || null,
});

/** Venda de Peças (/pedidos) e Venda de Máquinas (/vendas-maquinas): a mesma lista de vendas, separada pelo que
 * foi vendido (pedido com máquina vai para Máquinas). Em Máquinas ficam também as propostas do Tiny da MF (as da My Frost ficam na Retaguarda)
 * e a OP de cada venda. */
export default function Pedidos({ area = "pecas" }: { area?: "pecas" | "maquinas" }) {
  const { pode, tem } = usePerfil();
  const { filtrar } = useUnidade();
  const invalidate = useInvalidate();
  const { data: pedidosTodos = [], isLoading } = useRows<PedidoLista>("pedidos", { select: SELECT });
  const { data: tiposProduto = [] } = useRows<{ id: string; tipo: string; foto_caminho: string | null }>("produtos", { select: "id, tipo, foto_caminho", order: "id", ascending: true, key: ["tipos"] });
  // pedidos do Tiny: nº do pedido do cliente (ordem de compra) e a forma de pagamento que vieram de lá (só o administrador lê)
  const { data: docsTiny = [] } = useRows<{ tiny_id: string; oc: string | null; fp: string | null }>("tiny_documentos", {
    select: "tiny_id, oc:dados->>numero_ordem_compra, fp:dados->>forma_pagamento", order: "tiny_id", ascending: true, key: ["vendas"],
    filtro: (q) => q.eq("tipo", "pedido"),
  });
  // a situação do pagamento vem das contas a receber: só para quem vê o financeiro ou as vendas
  const vePagamento = tem("financeiro", "vendas");
  const { data: ops = [] } = useRows<{ id: string; numero: number; status: string; pedido_id: string | null }>("ordens_producao", {
    select: "id, numero, status, pedido_id", order: "numero", ascending: true, key: ["vendas"],
  });
  const maquinas = useMemo(() => new Set(tiposProduto.filter((x) => x.tipo === "maquina").map((x) => x.id)), [tiposProduto]);
  const ehMaquina = (p: Pedido) => (p.itens ?? []).some((i) => maquinas.has(i.produto_id));
  const opsDe = (id: string) => ops.filter((o) => o.pedido_id === id);
  const { data: cfgPedidos } = useConfig();
  const [filtro, setFiltro] = useState<(typeof STATUS)[number]>("todos");
  const [busca, setBusca] = useState("");
  const [marcador, setMarcador] = useState("");
  // abre na semana; venda aprovada ou faturada de antes (ainda por entregar) continua aparecendo
  const [periodo, setPeriodo] = useState<Periodo>(() => semanaAtual(hoje()));
  // situação do pedido no Tiny (os que vieram do histórico do Tiny guardam a situação de lá)
  const [situacaoTiny, setSituacaoTiny] = useState("");
  const selecao = useSelecao();
  const [marcandoLote, setMarcandoLote] = useState(false);
  const [lancando, setLancando] = useState(false);
  const [emitindoLote, setEmitindoLote] = useState(false);
  const [conciliando, setConciliando] = useState(false);
  // Máquinas: só as vendas para os licenciados da My Frost Sorveterias (etiqueta do cadastro do cliente)
  const [soLicenciados, setSoLicenciados] = useState(false);
  const { data: marcadores = [] } = useMarcadores();
  const [aberto, setAberto] = useState<(Partial<Pedido> & { itens: Item[] }) | null>(null);
  const [ultimasDe, setUltimasDe] = useState<Cliente | null>(null);
  /** Menu "…" de cada venda, como no Tiny: abrir, PDF, DANFE da nota, rastreio, clonar, últimas vendas e WhatsApp do cliente. */
  const menuVenda = (p: Pedido) => {
    const abrir = (acao?: string) => setAberto({ ...p, itens: p.itens ?? [], ...(acao ? { __acao: acao } : {}) } as any);
    const zap = p.cliente?.whatsapp || p.cliente?.telefone;
    return <MenuAcoes rotulo={`Ações da venda ${p.numero}`} itens={[
      { rotulo: "Abrir", icone: ChevronRight, onClick: () => abrir() },
      { rotulo: p.status === "orcamento" ? "PDF do orçamento" : "PDF do pedido", icone: FileDown, onClick: () => abrir("pdf") },
      ...((p as PedidoLista).notas ?? []).filter((n: any) => n.status === "autorizada" && n.danfe_url)
        .map((n: any) => ({ rotulo: `DANFE da NF ${n.numero}`, icone: FileText, onClick: () => window.open(n.danfe_url, "_blank", "noopener") })),
      ["aprovado", "faturado", "entregue"].includes(p.status) && { rotulo: "Enviar rastreio", icone: Send, onClick: () => abrir("rastreio") },
      pode("editar_pedidos") && ["aprovado", "faturado", "entregue"].includes(p.status) && { rotulo: "Devolver produtos", icone: Undo2, onClick: () => abrir("devolver") },
      pode("editar_pedidos") && (p.itens?.length ?? 0) > 0 && { rotulo: "Clonar venda", icone: Copy, onClick: () => setAberto({ ...clonarVenda({ ...p, itens: p.itens ?? [] }), __clone: Date.now() } as any) },
      p.cliente && { rotulo: "Últimas vendas do cliente", icone: List, onClick: () => setUltimasDe(p.cliente!) },
      !!zap && { rotulo: "WhatsApp do cliente", icone: MessageCircle, onClick: () => window.open(whatsappLink(zap, `Olá! Aqui é da MF Máquinas, sobre o pedido #${p.numero}.`), "_blank", "noopener") },
    ]} />;
  };
  // Máquinas: vendas do ERP ou o histórico de propostas do Tiny da MF
  const [vista, setVista] = useState<"erp" | "tiny">("erp");
  const location = useLocation();
  const navigate = useNavigate();
  // vindo do Analista fiscal: só os pedidos apontados (ex.: vendas sem NF-e)
  const [destaque, setDestaque] = useState(() => lerDestaque(location.state));
  // quadro (Kanban) ou lista; a escolha fica guardada no aparelho, separada para peças e máquinas
  const chaveVisual = `erp:vendas:visual:${area}`;
  const [visual, setVisualState] = useState<"quadro" | "lista">(() => { try { return localStorage.getItem(chaveVisual) === "lista" ? "lista" : "quadro"; } catch { return "quadro"; } });
  const setVisual = (v: "quadro" | "lista") => { setVisualState(v); selecao.limpar(); try { localStorage.setItem(chaveVisual, v); } catch { /* sem armazenamento */ } };
  // vindo de um destaque (aviso, painel), a lista mostra só aqueles pedidos
  const quadro = visual === "quadro" && !destaque;
  // cada tela mostra só a sua área (a lista apontada por outra tela aparece inteira)
  const pedidos = filtrar(pedidosTodos).filter((p) => !!destaque || ehMaquina(p) === (area === "maquinas"));
  useEffect(() => {
    // vindo do painel de vendas: já abre na situação clicada
    const status = (location.state as any)?.status;
    if (status && (STATUS as readonly string[]).includes(status)) {
      setFiltro(status);
      navigate(location.pathname, { replace: true, state: null });
      return;
    }
    const abrirId = (location.state as any)?.abrir;
    if (abrirId) {
      const p = pedidosTodos.find((x) => x.id === abrirId);
      if (!p) return;
      setAberto({ ...p, itens: p.itens ?? [] });
      navigate(location.pathname, { replace: true, state: null });
      return;
    }
    if ((location.state as any)?.novo) {
      setAberto({ ...novoPedido(cfgPedidos?.orcamento_observacoes), ...((location.state as any).cliente_id ? { cliente_id: (location.state as any).cliente_id } : {}) });
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, pedidosTodos.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // pagamento, forma de pagamento, envio, NF, nº do pedido do cliente e foto de cada venda
  const fotos = useMemo(() => new Map(tiposProduto.filter((x) => x.foto_caminho).map((x) => [x.id, x.foto_caminho!])), [tiposProduto]);
  const tinyPorId = useMemo(() => new Map(docsTiny.map((d) => [`tiny:${d.tiny_id}`, d])), [docsTiny]);
  const dia = hoje();
  const info = useMemo(() => {
    const m = new Map<string, InfoVenda>();
    for (const p of pedidosTodos) {
      const contas = contasDaVenda(p);
      const doc = p.id_externo ? tinyPorId.get(p.id_externo) : undefined;
      const nf = (p.notas ?? []).find((n) => n.status === "autorizada" && n.ambiente !== "homologacao")?.numero ?? null;
      const comFoto = (p.itens ?? []).find((i) => i.produto_id && fotos.has(i.produto_id));
      m.set(p.id, {
        contas, pg: pagamentoDaVenda(p, contas, dia), meio: meioDaVenda(p, contas, doc?.fp), envio: envioDaVenda(p, p.envios ?? [], nf),
        sinais: sinaisDaVenda(p, contas), nf, oc: doc?.oc?.trim() || null, foto: comFoto ? urlFotoProduto(fotos.get(comFoto.produto_id!)) : null,
      });
    }
    return m;
  }, [pedidosTodos, tinyPorId, fotos, dia]);
  const [pagamento, setPagamento] = useState<SituacaoPagamento | "">("");
  // forma de envio (como no Tiny): pela transportadora/serviço que a venda mostra (Correios, Rodonaves, retira…)
  const [formaEnvio, setFormaEnvio] = useState("");
  const formasEnvio = useMemo(() => {
    const n = new Map<string, number>();
    for (const p of pedidos) { const r = info.get(p.id)?.envio?.rotulo; if (r) n.set(r, (n.get(r) ?? 0) + 1); }
    return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
  }, [pedidos, info]);

  // tudo menos a situação e o pagamento: as contagens dos botões seguem a busca, o período e os outros filtros
  const filtrados = useMemo(() => pedidos.filter((p) =>
    (!destaque || destaque.ids.includes(p.id)) &&
    (!marcador || !!p.marcadores?.includes(marcador)) &&
    (!soLicenciados || ehLicenciado(p.cliente)) &&
    (!situacaoTiny || (situacaoTiny === "-" ? !p.situacao_origem : p.situacao_origem === situacaoTiny)) &&
    (!formaEnvio || info.get(p.id)?.envio?.rotulo === formaEnvio) &&
    // orçamento pelo dia em que foi feito; venda pelo dia da venda (aprovação), não do lançamento (31/10)
    (!!destaque || noPeriodoOuPendente(p.status === "orcamento" ? p.created_at : diaDaVenda(p), periodo, p.status === "aprovado" || p.status === "faturado")) &&
    (!busca || combinaBusca([p.numero, p.numero_externo, info.get(p.id)?.oc, info.get(p.id)?.nf, p.codigo_rastreio, p.cliente?.codigo, p.cliente?.nome, p.cliente?.nome_fantasia, p.cliente?.cpf_cnpj, p.cliente?.municipio], busca)),
  ), [pedidos, busca, destaque, marcador, soLicenciados, situacaoTiny, formaEnvio, periodo, info]); // eslint-disable-line react-hooks/exhaustive-deps
  const doPagamento = (p: Pedido) => !pagamento || info.get(p.id)?.pg?.situacao === pagamento;
  const semSituacao = useMemo(() => filtrados.filter(doPagamento), [filtrados, pagamento, info]); // eslint-disable-line react-hooks/exhaustive-deps
  const lista = useMemo(() => semSituacao.filter((p) => filtro === "todos" || p.status === filtro), [semSituacao, filtro]);
  const semPagamento = useMemo(() => filtrados.filter((p) => filtro === "todos" || p.status === filtro), [filtrados, filtro]);
  const situacoesTiny = useMemo(() => [...new Set(pedidos.map((p) => p.situacao_origem).filter((s): s is string => !!s))].sort(), [pedidos]);
  const selecionados = useMemo(() => pedidos.filter((p) => selecao.tem(p.id)), [pedidos, selecao]);
  const nFiltros = (marcador ? 1 : 0) + (situacaoTiny ? 1 : 0) + (soLicenciados ? 1 : 0) + (formaEnvio ? 1 : 0);
  const limparFiltros = () => { setBusca(""); setMarcador(""); setSituacaoTiny(""); setSoLicenciados(false); setFormaEnvio(""); setPeriodo(SEM_PERIODO); setFiltro("todos"); setPagamento(""); };
  const infoDe = (id: string) => info.get(id);
  // no rodapé: quanto da lista já entrou e quanto falta receber (pelas contas, valor da venda)
  // no quadro as situações são as colunas: valem todas as vendas dos filtros
  const naTela = quadro ? semSituacao : lista;
  const recebidoLista = somar(naTela, (p) => info.get(p.id)?.pg?.recebido ?? 0);
  const aReceberLista = somar(naTela, (p) => { const pg = info.get(p.id)?.pg; return pg && pg.situacao !== "sem_conta" ? pg.total - pg.recebido : 0; });
  // resumo para mostrar ao sócio (pedido de 31/10): as vendas fechadas no período (pela data da venda, sem os pendentes
  // de antes), com os filtros da tela; e o total com a outra área (peças + máquinas) no mesmo período e unidade
  const doPeriodo = (p: PedidoLista) => p.status !== "orcamento" && noPeriodo(diaDaVenda(p), periodo);
  const resumo = useMemo(() => somaDoPeriodo(filtrados.filter(doPeriodo)), [filtrados, periodo]); // eslint-disable-line react-hooks/exhaustive-deps
  const resumoOutra = useMemo(() => somaDoPeriodo(filtrar(pedidosTodos).filter((p) => ehMaquina(p) !== (area === "maquinas") && doPeriodo(p))),
    [pedidosTodos, filtrar, area, periodo]); // eslint-disable-line react-hooks/exhaustive-deps

  // excluir em lote: abre a janela com o que sai junto (OS, separações, envios e contas em aberto dos pedidos)
  const [excluindo, setExcluindo] = useState(false);
  const excluirSelecionados = () => setExcluindo(true);

  // relatório para imprimir (pedido de 27/10): as vendas do período com o gráfico por dia, o total e o lucro
  const [relatorio, setRelatorio] = useState<Blob | null>(null);
  const [gerandoRel, setGerandoRel] = useState(false);
  async function imprimirRelatorio() {
    if (!cfgPedidos) return;
    setGerandoRel(true);
    try {
      const ids = [...new Set(semSituacao.flatMap((p) => (p.itens ?? []).map((i) => i.produto_id)).filter((x): x is string => !!x))];
      const custos = new Map<string, number>();
      for (let i = 0; i < ids.length; i += 300) {
        const { data, error } = await supabase.from("produtos").select("id, preco_custo").in("id", ids.slice(i, i + 300));
        if (error) throw error;
        for (const c of data ?? []) custos.set(c.id, Number(c.preco_custo ?? 0));
      }
      const resumo = resumoVendas(semSituacao.map((p) => ({
        numero: p.numero, created_at: p.created_at, status: p.status, cliente: p.cliente?.nome ?? "", vendedor: p.vendedor ?? null,
        valor_total: Number(p.valor_total ?? 0), frete: Number(p.frete ?? 0),
        itens: (p.itens ?? []).map((i) => ({ produto_id: i.produto_id ?? null, quantidade: Number(i.quantidade) })),
      })), periodo, (id) => custos.get(id) ?? null);
      const filtros = [rotuloPeriodo(periodo, hoje()), "aprovadas, faturadas e entregues", busca && `busca "${busca}"`, marcador && "com marcador"].filter(Boolean).join(" · ");
      setRelatorio(await pdfRelatorioVendas({ titulo: area === "maquinas" ? "Vendas de máquinas" : "Vendas de peças", filtros, resumo,
        rotuloStatus: (st) => ROTULO_STATUS[st as (typeof STATUS)[number]] ?? st }, cfgPedidos));
    } catch (e) { notifyError(e); } finally { setGerandoRel(false); }
  }

  return (
    <div>
      <PageHeader title={area === "maquinas" ? "Venda de Máquinas" : "Venda de Peças"}
        subtitle={area === "maquinas" ? "Propostas e vendas de máquinas: proposta, pedido, OP e nota fiscal. Com o histórico do Tiny da MF."
          : "Orçamentos e vendas de peças, do WhatsApp à entrega, com frete e nota fiscal."}
        // topo enxuto (27/10, auditoria de design): a ação principal à vista; quadro/lista ao lado; Relatório e Exportar no "Mais"
        actions={vista === "erp" ? <>
          {!destaque && (
            <div className="hidden rounded-lg border border-slate-300 bg-surface p-0.5 shadow-sm sm:inline-flex" role="group" aria-label="Ver as vendas em">
              {([["quadro", SquareKanban, "Quadro"], ["lista", List, "Lista"]] as const).map(([m, Icone, rotulo]) => (
                <button key={m} aria-label={rotulo} type="button" aria-pressed={visual === m} onClick={() => setVisual(m)} title={m === "quadro" ? "Quadro Kanban: uma coluna por passo da venda" : "Lista com seleção e ações em lote"}
                  className={`inline-flex min-h-9 items-center gap-1 rounded-md px-2.5 text-sm font-semibold ${visual === m ? "bg-modulo-escuro text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                  <Icone size={15} aria-hidden /><span className="hidden lg:inline">{rotulo}</span>
                </button>
              ))}
            </div>
          )}
          <MaisAcoes>
            {/* celular: quadro ou lista aqui dentro, para o título caber numa linha */}
            {!destaque && <Button variant="secondary" className="sm:hidden" onClick={() => setVisual(visual === "quadro" ? "lista" : "quadro")}>
              {visual === "quadro" ? <><List size={16} /> Ver em lista</> : <><SquareKanban size={16} /> Ver em quadro</>}</Button>}
            <Button variant="secondary" disabled={!semSituacao.length || gerandoRel} onClick={imprimirRelatorio}
              title="Relatório para imprimir: todas as vendas do período com o gráfico por dia, o total e o lucro"><Printer size={16} /> {gerandoRel ? "Montando…" : "Relatório"}</Button>
            <Button variant="secondary" disabled={!lista.length} onClick={() => exportarPedidos(lista, infoDe)}><FileDown size={16} /> Exportar</Button>
          </MaisAcoes>
          {pode("editar_pedidos") && <Button onClick={() => setAberto(novoPedido(cfgPedidos?.orcamento_observacoes))}><Plus size={16} />
            <span className="sm:hidden">Novo</span><span className="hidden sm:inline">{area === "maquinas" ? "Nova proposta comercial" : "Novo orçamento"}</span></Button>}
        </> : undefined} />
      {relatorio && <PdfViewer blob={relatorio} nome={`relatorio-vendas-${periodo.de || "tudo"}.pdf`} titulo="Relatório de vendas" onClose={() => setRelatorio(null)} />}

      {area === "maquinas" && <Tabs value={vista} onChange={setVista} options={[{ value: "erp", label: "Propostas e vendas" }, { value: "tiny", label: "Propostas do Tiny (MF)" }]} />}
      {area === "maquinas" && vista === "tiny" ? (
        <PropostasTiny empresaFixa="mf" onNovoOrcamento={pode("editar_pedidos") ? (cliente_id, itens) => {
          setVista("erp");
          setAberto({ ...novoPedido(cfgPedidos?.orcamento_observacoes), cliente_id, itens });
        } : undefined} />
      ) : <>

      {vePagamento && !destaque && <AgradecerPagamentos />}
      {destaque && <FaixaDestaque destaque={destaque} mostrando={lista.length}
        onLimpar={() => { setDestaque(null); navigate(location.pathname, { replace: true, state: null }); }} />}
      <BarraFiltros busca={busca} onBusca={setBusca} placeholder="Buscar nº, cliente, CPF ou CNPJ…"
        periodo={periodo} onPeriodo={setPeriodo} rotuloData="Data" nFiltros={nFiltros} onLimpar={limparFiltros}
        // barra nova (31/10): situação vira "Visão" na lista (no quadro as colunas já são as situações), filtros em pílulas
        visoes={quadro ? undefined : {
          lista: STATUS.map((st) => ({ id: st, nome: st === "todos" ? "Todas as vendas" : area === "maquinas" && st === "orcamento" ? "Propostas" : ROTULO_STATUS[st],
            n: st === "todos" ? semSituacao.length : semSituacao.filter((x) => x.status === st).length, cor: COR_VISAO_STATUS[st] })),
          ativa: filtro, escolher: (v) => setFiltro(v as (typeof STATUS)[number]),
          pagina: `vendas-${area ?? "pecas"}`,
          estado: { filtro, marcador, formaEnvio, situacaoTiny, soLicenciados },
          aplicar: (e) => { setFiltro((e.filtro as (typeof STATUS)[number]) ?? "todos"); setMarcador(String(e.marcador ?? "")); setFormaEnvio(String(e.formaEnvio ?? "")); setSituacaoTiny(String(e.situacaoTiny ?? "")); setSoLicenciados(!!e.soLicenciados); },
        }}
        ligados={[
          ...(marcador ? [{ rotulo: "Marcador", valor: marcadores.find((m) => m.id === marcador)?.nome ?? "marcador", tirar: () => setMarcador("") }] : []),
          ...(formaEnvio ? [{ rotulo: "Envio", valor: formaEnvio, tirar: () => setFormaEnvio("") }] : []),
          ...(situacaoTiny ? [{ rotulo: "Tiny", valor: situacaoTiny === "-" ? "feitos no ERP" : situacaoTiny, tirar: () => setSituacaoTiny("") }] : []),
          ...(soLicenciados ? [{ rotulo: "Clientes", valor: "Licenciados My Frost", tirar: () => setSoLicenciados(false) }] : []),
        ] satisfies FiltroLigado[]}
        sugestoes={[
          ...(quadro ? [] : STATUS.filter((st) => st !== "todos").map((st) => ({ tipo: "Situação", rotulo: ROTULO_STATUS[st], aplicar: () => setFiltro(st) }))),
          ...marcadores.map((m) => ({ tipo: "Marcador", rotulo: m.nome, aplicar: () => setMarcador(m.id) })),
          ...formasEnvio.map(([r]) => ({ tipo: "Envio", rotulo: r, aplicar: () => setFormaEnvio(r) })),
        ] satisfies SugestaoFiltro[]}
        filtros={<>
          <SelectMarcador valor={marcador} onChange={setMarcador} todos={marcadores} />
          {formasEnvio.length > 0 && (
            <select className="input w-auto" aria-label="Forma de envio" value={formaEnvio} onChange={(e) => setFormaEnvio(e.target.value)}>
              <option value="">Forma de envio: todas</option>
              {formasEnvio.map(([r, n]) => <option key={r} value={r}>Envio: {r} ({n})</option>)}
            </select>
          )}
          {situacoesTiny.length > 0 && (
            <select className="input w-auto" aria-label="Situação no Tiny" value={situacaoTiny} onChange={(e) => setSituacaoTiny(e.target.value)}>
              <option value="">Situação no Tiny: todas</option>
              {situacoesTiny.map((s) => <option key={s} value={s}>Tiny: {s}</option>)}
              <option value="-">Feitos no ERP (sem Tiny)</option>
            </select>
          )}
          {area === "maquinas" && (
            <button type="button" aria-pressed={soLicenciados} onClick={() => setSoLicenciados((v) => !v)}
              title="Clientes com a etiqueta Licenciado My Frost (marque em Clientes: selecione e use a ação em lote)"
              className={`${chip(soLicenciados, "border-purple-500 bg-purple-100 text-purple-800 ring-1 ring-purple-500")} h-10`}>
              Licenciados My Frost <span className="num ml-1 opacity-90">{pedidos.filter((x) => ehLicenciado(x.cliente)).length}</span>
            </button>
          )}
        </>} />
      {vePagamento && <ChipsPagamento valor={pagamento} onChange={setPagamento} lista={quadro ? filtrados : semPagamento} info={info} />}
      {vePagamento && !destaque && <ResumoDoPeriodo r={resumo} outra={resumoOutra} area={area} periodo={rotuloPeriodo(periodo, dia)} />}

      {quadro && (
        <KanbanVendas vendas={semSituacao} onAbrir={(p) => setAberto({ ...p, itens: p.itens ?? [] })} rotulos={area === "maquinas" ? { orcamento: "Propostas comerciais" } : undefined}
          onVerNaLista={(c) => { setFiltro(c); setVisual("lista"); }}
          extras={(p) => <>
            {vePagamento && <span className="flex items-center gap-1.5"><IconeMeio meio={info.get(p.id)?.meio ?? null} /><EtiquetaPagamento pg={info.get(p.id)?.pg ?? null} compacta /></span>}
            {info.get(p.id) && <IconeEnvio envio={info.get(p.id)!.envio} compacto />}
            <SeloNfOutra p={p} />
          </>} />
      )}

      {!quadro && <>
      {/* Celular: cartões */}
      <div className="space-y-2 md:hidden">
        {/* "Marcar todos" só depois de marcar o primeiro (no celular era uma linha a mais antes da lista) */}
        {lista.length > 0 && selecionados.length > 0 && (
          <label className="flex items-center gap-2 px-1 text-sm text-slate-600">
            <input type="checkbox" className="h-5 w-5" checked={lista.every((p) => selecao.tem(p.id))} onChange={() => selecao.alternarTodos(lista.map((p) => p.id))} />
            Marcar todos da lista
          </label>
        )}
        {lista.map((p) => (
          <div key={p.id} className={`relative rounded-xl border bg-surface shadow-card ${selecao.tem(p.id) ? "border-brand" : "border-slate-200"}`}>
          <input type="checkbox" className="absolute right-3 top-3 z-acima h-5 w-5" checked={selecao.tem(p.id)} onChange={() => selecao.alternar(p.id)} aria-label={`Marcar o pedido ${p.numero}`} />
          {/* celular: nº e etiquetas numa linha, o cliente na linha de baixo (até 2 linhas), a situação em fila e o valor à direita da data */}
          <button type="button" onClick={() => setAberto({ ...p, itens: p.itens ?? [] })}
            className="linha-clicavel flex w-full gap-3 p-3 pb-2 text-left active:bg-slate-50">
            <MiniaturaVenda url={info.get(p.id)?.foto ?? null} nItens={(p.itens ?? []).length} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 pr-8 text-sm">
                <b className="text-fg">#{p.numero}</b><EtiquetaUnidade id={(p as any).unidade_id} />
                {p.origem === "loja" && <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-2xs font-bold text-sky-700">LOJA</span>}
                {p.via_portal && <SeloPortal />}
                {p.numero_externo && <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-2xs font-bold text-slate-600" title={`Pedido nº ${p.numero_externo} do Tiny${p.situacao_origem ? ` (${p.situacao_origem})` : ""}`}>TINY {p.numero_externo}</span>}
              </div>
              <div className="mt-0.5 line-clamp-2 pr-6 text-sm font-semibold leading-snug text-fg" title={p.cliente?.nome ?? undefined}>
                {p.cliente?.nome ?? "—"}<SeloCidade cliente={p.cliente} /><SeloLicenciado cliente={p.cliente} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Badge value={p.status} forte />{p.status === "orcamento" && p.proposta_status && <Badge value={p.proposta_status} />}{p.situacao_origem && <SituacaoTiny s={p.situacao_origem} />}
                <span className="num ml-auto whitespace-nowrap pl-1 text-base font-bold text-fg">{brl(p.valor_total)}</span>
              </div>
              <div className="mt-1 text-xs leading-snug text-slate-500">
                {dataBR(p.created_at).replace(/\/(\d{2})(\d{2})$/, "/$2")} · {(p.itens ?? []).length} {(p.itens ?? []).length === 1 ? "item" : "itens"}{opsDe(p.id).map((o) => ` · OP #${o.numero}`).join("")}{info.get(p.id)?.nf && ` · NF ${info.get(p.id)!.nf}`}
              </div>
              {!!p.marcadores?.length && <div className="mt-1.5"><ChipsMarcadores ids={p.marcadores} todos={marcadores} pequeno /></div>}
            </div>
          </button>
          {/* pagamento e envio (como no Tiny) na mesma linha das ações: marcadores e o menu "…"; o cartão inteiro abre a venda
              (sem o "Abrir" repetido, que ocupava uma linha a mais em cada venda) */}
          <div className="flex items-center gap-1 pb-2 pl-16 pr-2">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5">
              {vePagamento && <span className="flex items-center gap-1.5"><IconeMeio meio={info.get(p.id)?.meio ?? null} /><EtiquetaPagamento pg={info.get(p.id)?.pg ?? null} compacta /></span>}
              {info.get(p.id) && <IconeEnvio envio={info.get(p.id)!.envio} compacto />}
            </div>
            <BotaoMarcadores tabela="pedidos" registro={p} nome={["venda", "vendas"]} />
            {menuVenda(p)}
          </div>
          </div>
        ))}
        {!isLoading && !lista.length && <p className="py-8 text-center text-sm text-slate-500">{area === "maquinas" ? "Nenhuma proposta ou venda de máquina." : "Nenhum pedido encontrado."}</p>}
      </div>

      {/* colunas mais justas: a lista inteira cabe no notebook sem rolar para o lado */}
      <div className="hidden md:block [&_.td]:px-2 [&_.th]:px-2 2xl:[&_.td]:px-3 2xl:[&_.th]:px-3">
      <Table
        empty={!isLoading && lista.length === 0}
        head={<><th className="th w-10"><input type="checkbox" className="h-4 w-4" aria-label="Marcar todos da lista" checked={lista.length > 0 && lista.every((p) => selecao.tem(p.id))} onChange={() => selecao.alternarTodos(lista.map((p) => p.id))} /></th>
          <th className="th w-12"><span className="sr-only">Produto</span></th><th className="th">Nº e data</th><th className="th">Cliente</th><th className="th">Situação</th>
          {area === "maquinas" && <th className="th">OP</th>}{vePagamento && <th className="th">Pagamento</th>}<th className="th text-right">Total</th>
          <th className="th"><span title="Embaixo do número: E estoque baixado · C contas lançadas · N NF-e autorizada · P proposta enviada">NF e feito</span></th><th className="th">Envio</th><th className="th"><span className="sr-only">Marcadores e abrir</span></th></>}
      >
        {lista.map((p) => (
          <tr key={p.id} className={`cursor-pointer focus-visible:bg-slate-50 hover:bg-slate-50 ${selecao.tem(p.id) ? "bg-brand/5" : ""}`} onClick={() => setAberto({ ...p, itens: p.itens ?? [] })} tabIndex={0} onKeyDown={(ev) => { if (ev.target === ev.currentTarget && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); setAberto({ ...p, itens: p.itens ?? [] }); } }}>
            <td className="td sel w-10" onClick={(e) => e.stopPropagation()}><span className="flex flex-col items-center gap-1.5"><input type="checkbox" className="h-4 w-4" checked={selecao.tem(p.id)} onChange={() => selecao.alternar(p.id)} aria-label={`Marcar o pedido ${p.numero}`} />{menuVenda(p)}</span></td>
            <td className="td w-12 py-1.5 pr-0"><MiniaturaVenda url={info.get(p.id)?.foto ?? null} nItens={(p.itens ?? []).length} descricao={(p.itens ?? []).map((x) => x.descricao).join(" · ")} /></td>
            <td className="td whitespace-nowrap font-medium">#{p.numero}<EtiquetaUnidade id={(p as any).unidade_id} />{p.origem === "loja" && <span className="ml-1.5 rounded-md bg-sky-50 px-1.5 py-0.5 text-2xs font-bold text-sky-700">LOJA</span>}{p.via_portal && <SeloPortal />}
              {p.numero_externo && <div><span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-2xs font-bold text-slate-600" title={`Pedido nº ${p.numero_externo} do Tiny${p.situacao_origem ? ` (${p.situacao_origem})` : ""}`}>TINY {p.numero_externo}</span></div>}
              <div className="text-xs font-normal text-slate-500">{dataBR(p.created_at)}</div>
              {info.get(p.id)?.oc && <div className="text-2xs font-normal text-slate-500" title="Nº do pedido do cliente (ordem de compra ou pedido da loja), como veio do Tiny">Ped. {info.get(p.id)!.oc}</div>}</td>
            <td className="td">{p.cliente?.nome}<SeloCidade cliente={p.cliente} /><SeloLicenciado cliente={p.cliente} /><div className="mt-1"><ChipsMarcadores ids={p.marcadores} todos={marcadores} pequeno /></div></td>
            <td className="td"><Badge value={p.status} forte />{p.status === "orcamento" && p.proposta_status && <div className="mt-1"><Badge value={p.proposta_status} /></div>}{p.situacao_origem && <div className="mt-1"><SituacaoTiny s={p.situacao_origem} /></div>}</td>
            {area === "maquinas" && <td className="td text-sm">{opsDe(p.id).length ? opsDe(p.id).map((o) => <div key={o.id}>#{o.numero} <span className="text-xs text-slate-500">{o.status}</span></div>) : <span className="text-slate-400">—</span>}</td>}
            {vePagamento && <td className="td"><span className="flex items-start gap-2"><IconeMeio meio={info.get(p.id)?.meio ?? null} /><EtiquetaPagamento pg={info.get(p.id)?.pg ?? null} /></span></td>}
            <td className="td whitespace-nowrap text-right font-medium">{brl(p.valor_total)}</td>
            <td className="td whitespace-nowrap">{info.get(p.id)?.nf ? <span className="num font-semibold text-fg" title="NF-e autorizada">{info.get(p.id)!.nf}</span>
              : p.nf_outra_numero ? <SeloNfOutra p={p} /> : <NotaDaLista p={p} />}
              {info.get(p.id) && <div className="mt-1"><SinaisVenda s={info.get(p.id)!.sinais} /></div>}</td>
            <td className="td min-w-[7.5rem] max-w-48">{info.get(p.id) && <IconeEnvio envio={info.get(p.id)!.envio} />}</td>
            {/* marcadores e a seta de abrir na mesma coluna (a linha inteira abre a venda) */}
            <td className="td whitespace-nowrap pl-0 text-right"><span className="inline-flex items-center gap-1">
              <span onClick={(e) => e.stopPropagation()}><BotaoMarcadores tabela="pedidos" registro={p} nome={["venda", "vendas"]} /></span>
              <ChevronRight size={18} className="text-brand" aria-hidden /></span></td>
          </tr>
        ))}
      </Table>
      </div>
      </>}

      {/* quantidade e soma do que está na lista (valor da venda, não o da NF), como no Tiny; com seleção, as ações em lote */}
      <RodapeLista quantidade={naTela.length} nome={["pedido", "pedidos"]} total={somar(naTela.filter((p) => p.status !== "cancelado"), (p) => p.valor_total)} rotuloTotal={naTela.some((p) => p.status === "cancelado") ? "valor das vendas (sem os cancelados)" : "valor das vendas"} dica={quadro ? null : undefined}
        extras={vePagamento ? [{ valor: recebidoLista, rotulo: "recebido", cor: "text-emerald-700" }, { valor: aReceberLista, rotulo: "a receber", cor: "text-sky-700" }].filter((x) => x.valor > 0) : undefined}
        selecionados={selecionados.length} totalSelecionados={somar(selecionados, (p) => p.valor_total)} onLimparSelecao={selecao.limpar}
        acoes={<>
          {tem("financeiro") && <Button title="Procura no extrato do banco o Pix ou depósito de cada venda marcada e concilia (como no Tiny)"
            onClick={() => selecionados.length > 500 ? notify("Marque no máximo 500 vendas por vez", "erro") : setConciliando(true)}><Landmark size={15} /> Conciliar</Button>}
          {tem("vendas", "financeiro") && <Button variant="secondary" title="Emite a NF-e das vendas marcadas que estão prontas (sem exceção), uma após a outra" onClick={() => setEmitindoLote(true)}><FileText size={15} className="text-brand" /> Emitir NF-e</Button>}
          {tem("financeiro") && <Button variant="secondary" onClick={() => setLancando(true)}><Receipt size={15} className="text-sky-600" /> Lançar contas</Button>}
          <Button variant="secondary" onClick={() => setMarcandoLote(true)}><Tags size={15} className="text-violet-600" /> Marcadores</Button>
          <Button variant="secondary" onClick={() => exportarPedidos(selecionados, infoDe)}><FileDown size={15} className="text-emerald-600" /> Exportar</Button>
          {pode("editar_pedidos") && tem("vendas", "financeiro") && <Button variant="secondary" className="!text-red-600" onClick={excluirSelecionados}><Trash2 size={15} /> Excluir</Button>}
        </>} />
      </>}

      {marcandoLote && <AplicarMarcadores tabela="pedidos" notas={selecionados} nome={["venda", "vendas"]} onClose={() => setMarcandoLote(false)} />}
      {emitindoLote && <EmitirLote pedidos={selecionados as any} onClose={(ok) => { setEmitindoLote(false); if (ok) { selecao.limpar(); invalidate("pedidos", "notas_fiscais"); } }} />}
      {lancando && <LancarContasLote pedidos={selecionados} onClose={(ok) => { setLancando(false); if (ok) selecao.limpar(); }} />}
      {conciliando && <ConciliarVendas ids={selecionados.map((p) => p.id)} onClose={(ok) => { setConciliando(false); if (ok) selecao.limpar(); }} />}
      {excluindo && (
        <ExcluirComLigados tabela="pedidos" ids={selecionados.map((p) => p.id)} titulo={`Excluir ${selecionados.length} ${pl(selecionados.length, "pedido", "pedidos")}`}
          onClose={() => setExcluindo(false)}
          onFeito={(r) => {
            const x = r.pedidos ?? { excluidos: 0, pulados: [] };
            notify(`${x.excluidos} ${pl(x.excluidos, "pedido excluído", "pedidos excluídos")}${r.ligados ? ` (+${r.ligados} ${pl(r.ligados, "documento ligado", "documentos ligados")})` : ""}.`
              + (x.pulados.length ? ` ${x.pulados.length} não ${pl(x.pulados.length, "foi excluído", "foram excluídos")}: ${resumoPulados(x.pulados)}` : ""), x.pulados.length ? "erro" : undefined);
            selecao.limpar();
            invalidate("pedidos", "auditoria", "ordens_servico", "contas_receber", "envios", "expedicoes");
          }}>
          <p>Só orçamentos e vendas canceladas são excluídos (venda aprovada, faturada ou entregue: cancele antes). O pedido some das listas e fica na auditoria.</p>
        </ExcluirComLigados>
      )}
      {ultimasDe && <UltimasVendas cliente={ultimasDe} onClose={() => setUltimasDe(null)} />}
      {aberto && <PedidoModal key={(aberto as any).id ?? (aberto as any).__clone ?? "novo"} pedido={aberto} onClose={() => setAberto(null)}
        onClonar={pode("editar_pedidos") ? (base) => setAberto({ ...clonarVenda(base), __clone: Date.now() } as any) : undefined} />}
    </div>
  );
}

const ORDEM_PAGAMENTO: SituacaoPagamento[] = ["recebido", "a_receber", "parcial", "vencido", "sem_conta"];
const CHIP_PAGAMENTO: Record<SituacaoPagamento, string> = { recebido: "Recebidas", a_receber: "A receber", parcial: "Recebidas em parte", vencido: "Vencidas", sem_conta: "Sem conta a receber" };

/** Filtro pelo pagamento (pelas contas a receber), com a contagem: o que já foi pago e o que não foi. */
function ChipsPagamento({ valor, onChange, lista, info }: {
  valor: SituacaoPagamento | ""; onChange: (v: SituacaoPagamento | "") => void; lista: Pedido[]; info: Map<string, InfoVenda>;
}) {
  const n = (s: SituacaoPagamento) => lista.filter((p) => info.get(p.id)?.pg?.situacao === s).length;
  return (
    <div className="faixa-chips -mt-1 mb-3 items-center" role="group" aria-label="Pagamento">
      <span className="mr-0.5 text-xs font-semibold text-slate-500">Pagamento:</span>
      {ORDEM_PAGAMENTO.map((s) => {
        const qtd = n(s);
        if (!qtd && valor !== s) return null;
        const ativo = valor === s;
        return (
          <button key={s} type="button" aria-pressed={ativo} onClick={() => onChange(ativo ? "" : s)}
            title={s === "sem_conta" ? "A venda não tem conta a receber (parcela) lançada no financeiro, então o ERP não sabe se foi paga. As do Tiny vieram sem as contas: marque e use Conciliar (acha o Pix no extrato) ou Lançar contas." : undefined}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${ativo ? "ring-2 ring-brand " : ""}${COR_PAGAMENTO[s]}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />{CHIP_PAGAMENTO[s]} <span className="num opacity-80">{qtd}</span>
          </button>
        );
      })}
      {valor && <button type="button" onClick={() => onChange("")} className="link-discreto px-1 text-xs">Todas</button>}
    </div>
  );
}

/** Cor de cada situação nos filtros (a mesma dos selos da lista); fundo sólido não muda com o tema. */
/** Bolinha de cada situação na lista de visões (a mesma cor das colunas do quadro). */
const COR_VISAO_STATUS: Partial<Record<(typeof STATUS)[number], string>> = {
  orcamento: "bg-purple-500", aprovado: "bg-sky-500", faturado: "bg-indigo-500", entregue: "bg-emerald-500", cancelado: "bg-red-500",
};

/** Cor da situação que veio do Tiny, pelo nome (entregue, faturado, cancelado…). */
const corTiny = (s: string) => {
  const t = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return /cancel/.test(t) ? "bg-red-100 text-red-800 ring-red-200"
    : /entreg/.test(t) ? "bg-emerald-100 text-emerald-800 ring-emerald-200"
    : /fatur|emitid/.test(t) ? "bg-indigo-100 text-indigo-800 ring-indigo-200"
    : /envi|transit|pronto|prepar/.test(t) ? "bg-orange-100 text-orange-800 ring-orange-200"
    : /aprov|andamento/.test(t) ? "bg-sky-100 text-sky-800 ring-sky-200"
    : /aberto|aguard/.test(t) ? "bg-amber-100 text-amber-800 ring-amber-200"
    : "bg-slate-100 text-slate-700 ring-slate-200";
};

/** Situação que o pedido tinha no Tiny (histórico importado). */
function SituacaoTiny({ s }: { s: string }) {
  return <span className={`inline-block rounded px-1.5 py-0.5 text-2xs font-semibold ring-1 ring-inset ${corTiny(s)}`} title="Situação do pedido no Tiny">Tiny: {s}</span>;
}

/** Coluna NF da lista sem nota autorizada. Nota cancelada mostra o número e, se a venda segue aprovada, "emitir de novo"
 *  (antes aparecia só "cancelada", que parecia o pedido cancelado). */
function NotaDaLista({ p }: { p: PedidoLista }) {
  const nota = p.notas?.find((n) => n.status !== "erro" && n.status !== "autorizada");
  if (nota?.status !== "cancelada") return <Badge value={nota?.status ?? null} />;
  const refaturar = (p.status === "aprovado" || p.status === "entregue") && !p.notas?.some((n) => n.ambiente !== "homologacao" && ["autorizada", "processando", "contingencia"].includes(n.status));
  return (
    <span className="inline-flex flex-col items-start gap-0.5" title="Só a NF-e foi cancelada: a venda continua valendo">
      <Badge value="cancelada" />
      <span className="text-2xs text-slate-500">{nota.numero ? `NF ${nota.numero}` : "NF-e"}{refaturar && <b className="text-amber-700"> · emitir de novo</b>}</span>
    </span>
  );
}

/** Lança as contas a receber das vendas marcadas que ainda não têm conta (valor e parcelas da venda, não os da NF). */
function LancarContasLote({ pedidos, onClose }: { pedidos: Pedido[]; onClose: (ok: boolean) => void }) {
  const [modo, setModo] = useState<"recebidas" | "aberto">("recebidas");
  const [data, setData] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [resultado, setResultado] = useState<{ pedidos: number; contas: number; total: number; pulados: { numero: number; motivo: string }[] } | null>(null);
  const invalidate = useInvalidate();
  const aptas = pedidos.filter((p) => ["aprovado", "faturado", "entregue"].includes(p.status));
  async function lancar(e: FormEvent) {
    e.preventDefault();
    setOcupado(true);
    try {
      const { data: r, error } = await supabase.rpc("lancar_contas_pedidos", { p_ids: pedidos.map((p) => p.id), p_recebidas: modo === "recebidas", p_data: data || null });
      if (error) throw error;
      setResultado(r as typeof resultado);
      invalidate("contas_receber", "pedidos", "auditoria");
    } catch (err) { notifyError(err); } finally { setOcupado(false); }
  }
  if (resultado) return (
    <Modal open onClose={() => onClose(true)} title="Contas lançadas">
      <p className="text-sm"><b>{resultado.contas}</b> {pl(resultado.contas, "conta lançada", "contas lançadas")} de <b>{resultado.pedidos}</b> {pl(resultado.pedidos, "venda", "vendas")} · total <b>{brl(resultado.total)}</b>.</p>
      {resultado.pulados.length > 0 && (
        <div className="mt-3"><p className="text-sm font-semibold">Ficaram de fora ({resultado.pulados.length}):</p>
          <ul className="mt-1 max-h-60 space-y-0.5 overflow-auto text-sm text-slate-600">{resultado.pulados.map((x) => <li key={x.numero}>#{x.numero}: {x.motivo}</li>)}</ul>
        </div>
      )}
      <div className="mt-4 flex justify-end"><Button onClick={() => onClose(true)}>Fechar</Button></div>
    </Modal>
  );
  return (
    <Modal open onClose={() => onClose(false)} title="Lançar contas a receber">
      <form onSubmit={lancar} className="space-y-3 text-sm">
        <p>{pedidos.length} {pl(pedidos.length, "venda marcada", "vendas marcadas")}; {aptas.length} {pl(aptas.length, "pode", "podem")} ter conta (aprovada, faturada ou entregue). As que já têm conta a receber ficam de fora.
          O valor é o <b>da venda</b> (não o da NF), nas parcelas da venda.</p>
        <fieldset className="space-y-2">
          <legend className="mb-1 font-semibold">Como lançar</legend>
          <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-2.5">
            <input type="radio" name="modo" className="mt-0.5" checked={modo === "recebidas"} onChange={() => setModo("recebidas")} />
            <span><b>Já recebidas</b> (histórico): entram pagas, sem aviso ao cliente, sem comissão e sem ir para a aprovação.</span>
          </label>
          <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-2.5">
            <input type="radio" name="modo" className="mt-0.5" checked={modo === "aberto"} onChange={() => setModo("aberto")} />
            <span><b>Em aberto</b> (a receber): entram na cobrança. A régua manda lembrete ao cliente 3 dias antes, no dia e 5 dias depois do vencimento; a comissão segue a regra do vendedor quando a conta for recebida.</span>
          </label>
        </fieldset>
        <Field label={modo === "recebidas" ? "Data do recebimento (vazio: o vencimento de cada parcela)" : "Primeiro vencimento (vazio: o prazo da própria venda)"}>
          <input type="date" className="input" value={data} max={modo === "recebidas" ? hoje() : undefined} onChange={(e) => setData(e.target.value)} />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={() => onClose(false)}>Cancelar</Button>
          <Button disabled={ocupado || !aptas.length}>{ocupado ? "Lançando…" : "Lançar contas"}</Button>
        </div>
      </form>
    </Modal>
  );
}

function PedidoModal({ pedido: inicial, onClose, onClonar }: { pedido: Partial<Pedido> & { itens: Item[] }; onClose: () => void; onClonar?: (base: Partial<Pedido> & { itens: Item[] }) => void }) {
  const { padrao, unidades } = useUnidade();
  const { data: ufsIcms = [] } = useRows<{ uf: string }>("icms_uf", { order: "uf", ascending: true });
  const [pendencias, setPendencias] = useState<Pendencia[] | null>(null);
  const [conferirNfe, setConferirNfe] = useState(false);
  const etiquetas = useEtiquetas();
  const [p, setP] = useState({ ...inicial, unidade_id: (inicial as any).unidade_id ?? padrao });
  // foto do pedido como estava no banco quando abriu (e depois de cada gravação): salvar manda só o que mudou desde ela
  const baseRef = useRef<Record<string, unknown>>(inicial as Record<string, unknown>);
  const [ocupado, setOcupado] = useState(false);
  const { data: clientesBanco = [] } = useRows<Cliente>("clientes", { order: "nome", ascending: true });
  // cliente cadastrado agora (cadastro rápido): entra na lista antes de a busca do banco atualizar
  const [novosClientes, setNovosClientes] = useState<Cliente[]>([]);
  const [cadastrarCliente, setCadastrarCliente] = useState<string | null>(null);
  const clientes = useMemo(() => (novosClientes.length ? [...novosClientes, ...clientesBanco.filter((c) => !novosClientes.some((n) => n.id === c.id))] : clientesBanco), [novosClientes, clientesBanco]);
  const { data: produtos = [] } = useRows<Produto & { garantia_meses?: number | null }>("produtos", { order: "descricao", ascending: true });
  const { data: cfg } = useConfig();
  // aberto pelo menu "…" da lista com uma ação: já faz (PDF espera as configurações para montar o cabeçalho)
  const acaoFeita = useRef(false);
  useEffect(() => {
    const acao = (inicial as any).__acao as string | undefined;
    if (!acao || acaoFeita.current) return;
    if (acao === "rastreio") { acaoFeita.current = true; setRastreio(true); }
    if (acao === "devolver") { acaoFeita.current = true; setDevolver(true); }
    if (acao === "pdf" && cfg) { acaoFeita.current = true; void gerarPdf(); }
  }, [cfg]); // eslint-disable-line react-hooks/exhaustive-deps
  const navigate = useNavigate();
  const { data: vendedores = [] } = useRows<Vendedor>("vendedores", { order: "nome", ascending: true });
  const { data: regrasComissao = [] } = useRows<RegraComissao>("comissao_regras");
  const { data: linhasProduto = [] } = useRows<LinhaProduto>("linhas_produto", { order: "nome", ascending: true });
  const { data: tabelas = [] } = useRows<TabelaPreco>("tabelas_preco", { order: "nome", ascending: true });
  const { data: precosFixos = [] } = useRows<PrecoFixo>("tabela_preco_itens");
  // formas de pagamento cadastradas que a venda aceita (a já escolhida aparece mesmo se for inativada depois)
  const { data: formas = [] } = useFormasPagamento();
  const formasVenda = formas.filter((f) => MEIOS_VENDA.includes(f.meio) && f.uso !== "pagar" && (f.ativo || f.id === (p as any).forma_pagamento_id));
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [aba, setAba] = useState<"pedido" | "frete" | "auditoria">("pedido");
  const [acaoMotivo, setAcaoMotivo] = useState<"editar" | "reabrir" | null>(null);
  // a venda saiu com a NF de outra empresa (ex.: empresa ligada): registrar a nota no pedido
  const [nfOutra, setNfOutra] = useState(false);
  const [rastreio, setRastreio] = useState(false);
  const [montarIA, setMontarIA] = useState(false);
  // devolução de produtos: NF de devolução (com NF-e) ou volta ao estoque pelo pedido (sem NF)
  const [devolver, setDevolver] = useState(false);
  const invalidate = useInvalidate();
  const { pode, tem, papel, user_id, email: meuEmail } = usePerfil();
  const podeEditar = pode("editar_pedidos");
  // link de pagamento (InfinitePay): vendas e financeiro veem; ao aprovar por Pix ou cartão, já sai pronto
  const verPagamento = tem("vendas", "financeiro");
  const temInfinitePay = useTemInfinitePay((p as any).unidade_id);
  const [linkAgora, setLinkAgora] = useState(false);
  // desconto acima do máximo (Configurações → Descontos): precisa da senha de aprovação de um administrador
  const { data: regrasDesc = [] } = useRows<RegraDesconto>("regras_desconto", { order: "canal", ascending: true });
  const [aprovarDesc, setAprovarDesc] = useState<string | null>(null);
  const editavel = podeEditar && (!p.id || p.status === "orcamento");
  // pedido aprovado: vendedor, comissão, origem e observações mudam com motivo; itens e valores só reabrindo
  const ajustavel = podeEditar && !!p.id && ["aprovado", "faturado", "entregue"].includes(p.status ?? "");
  const livre = editavel || ajustavel;
  const [salvo, setSalvo] = useState(() => ({ vendedor_id: inicial.vendedor_id ?? null, comissao_percentual: inicial.comissao_percentual ?? null, origem: inicial.origem, observacoes: inicial.observacoes ?? null }));
  // dia da venda (aprovação): pedido lançado depois fica no dia em que a venda fechou (só o administrador muda)
  const [diaVendaSalvo, setDiaVendaSalvo] = useState(() => diaLocal(inicial.aprovado_em));
  const [diaVenda, setDiaVenda] = useState(diaVendaSalvo);
  const alterado = ajustavel && ((["vendedor_id", "comissao_percentual", "origem", "observacoes"] as const).some((k) => ((p as any)[k] ?? null) !== ((salvo as any)[k] ?? null))
    || (!!diaVenda && diaVenda !== diaVendaSalvo));
  // orçamento novo já vem com quem está vendendo (se a pessoa tem cadastro de vendedor)
  const vendedorPadrao = useRef(false);
  useEffect(() => {
    if (vendedorPadrao.current || p.id || p.vendedor_id || !vendedores.length) return;
    vendedorPadrao.current = true;
    const meu = vendedores.find((v) => v.user_id === user_id && v.ativo);
    if (meu) setP((x) => ({ ...x, vendedor_id: meu.id, vendedor: meu.nome }));
  }, [vendedores, p.id, p.vendedor_id, user_id]);
  const cliente = clientes.find((c) => c.id === p.cliente_id);
  // orçamento novo: vendedor e forma de pagamento padrão do cadastro do cliente
  function escolherCliente(id: string, novo?: Cliente) {
    const c = novo ?? clientes.find((x) => x.id === id);
    const patch: Record<string, unknown> = { cliente_id: id };
    if (c && !p.id) {
      const v = c.vendedor_id && vendedores.find((x) => x.id === c.vendedor_id && x.ativo);
      if (v) Object.assign(patch, { vendedor_id: v.id, vendedor: v.nome, comissao_percentual: null });
      const f = c.forma_pagamento_id && formasVenda.find((x) => x.id === c.forma_pagamento_id && x.ativo);
      if (f) Object.assign(patch, { forma_pagamento_id: f.id, forma_pagamento: f.meio, parcelas: f.parcelas, intervalo_dias: f.intervalo_dias, primeiro_vencimento: somarDias(f.primeiro_em_dias) });
    }
    // tabela de preço do cliente (revendedor → Revenda), em orçamento ainda aberto
    const tabCliente = (c as any)?.tabela_preco_id as string | null | undefined;
    if (c && editavel && tabCliente && tabelaDe(tabCliente)?.ativo && tabCliente !== (p as any).tabela_preco_id) return usarTabela(tabCliente, true, patch as Partial<Pedido>);
    set(patch as Partial<Pedido>);
  }
  // tabela de preço: novos itens entram com o preço dela; trocar a tabela reprecifica os itens do orçamento
  // (antes da comissão prevista, que usa o preço da tabela na mesma montagem da tela)
  const tabelaDe = (id: string | null | undefined) => tabelas.find((t) => t.id === id) ?? null;
  const subtotal = totalItens(p.itens);
  const pctDesc = subtotal > 0 ? Math.round((Number(p.desconto || 0) / subtotal) * 10000) / 100 : 0;
  const limiteDesc = maximoDesconto(regrasDesc, p.origem, p.forma_pagamento);
  const descAcima = !!limiteDesc && pctDesc > limiteDesc.max + 0.005;
  const descAprovado = Number(p.desconto_aprovado_pct ?? 0);
  const precisaAprovarDesc = descAcima && descAprovado + 0.005 < pctDesc;
  const total = Math.max(subtotal - Number(p.desconto || 0) + Number(p.frete || 0), 0);
  // comissão prevista: % por categoria de cada item (o % digitado no pedido vale acima de tudo)
  const comissaoPrevista = percentualPedido(regrasComissao, vendedores.find((v) => v.id === p.vendedor_id), p.itens,
    (id) => produtos.find((x) => x.id === id)?.categoria, p.comissao_percentual, {
      // linha do produto e desconto de cada item (preço da tabela do pedido x preço cobrado)
      linhaDe: (id) => linhasProduto.find((l) => l.id === produtos.find((x) => x.id === id)?.linha_id),
      precoListaDe: (id) => { const prod = produtos.find((x) => x.id === id); return prod ? precoNaTabela(tabelaDe((p as any).tabela_preco_id), prod, precosFixos).preco : null; },
      descontoPedido: Number(p.desconto || 0),
    });
  // mesma base do banco (lancar_comissao): o total, sem o frete só quando o vendedor tem "descontar frete"
  const baseComissao = vendedores.find((v) => v.id === p.vendedor_id)?.descontar_frete === false ? total : Math.max(total - Number(p.frete || 0), 0);
  const set = (patch: Partial<Pedido>) => setP((x) => ({ ...x, ...patch }));
  const tabelaAtual = tabelaDe((p as any).tabela_preco_id);
  const precoDe = (prod: Produto, tabela = tabelaAtual) => precoNaTabela(tabela, prod, precosFixos).preco;
  function usarTabela(id: string | null, avisar = true, base: Partial<Pedido> = {}) {
    const t = tabelaDe(id);
    setP((x) => {
      const itens = (x.itens ?? []).map((i: Item) => {
        const prod = produtos.find((y) => y.id === i.produto_id);
        return prod ? { ...i, valor_unitario: precoNaTabela(t, prod, precosFixos).preco } : i;
      });
      if (avisar && itens.length) notify(`Preços dos itens: ${t ? t.nome : "preço de venda"}`);
      return { ...x, ...base, tabela_preco_id: id, itens } as typeof x;
    });
  }
  // "Montar com IA": itens com o preço da tabela do pedido (a IA não dá preço), observações juntas e o cliente por último
  // (a tabela do cliente, se tiver, reprecifica os itens)
  function usarOrcamentoIA(o: OrcamentoIA) {
    const novos = o.itens.flatMap((i) => {
      const prod = produtos.find((x) => x.id === i.produto_id);
      return prod ? [{ produto_id: prod.id, descricao: prod.descricao, quantidade: i.quantidade, valor_unitario: precoDe(prod) } as Item] : [];
    });
    setP((x) => ({
      ...x, itens: [...(x.itens ?? []), ...novos],
      observacoes: o.observacao ? [x.observacoes, o.observacao].filter(Boolean).join("\n") : x.observacoes,
    }));
    if (o.cliente_id && !p.cliente_id) escolherCliente(o.cliente_id);
    if (novos.length) notify(`${novos.length} ${pl(novos.length, "item entrou", "itens entraram")} com o preço ${tabelaAtual ? `da tabela ${tabelaAtual.nome}` : "de venda"}: confira`);
  }
  // desconto digitado em %; o pedido guarda o valor em R$. Pedido já salvo só muda se o % for digitado
  // (e aí acompanha a troca de itens).
  const [descPct, setDescPct] = useState(() => {
    const st = totalItens(inicial.itens), d = Number(inicial.desconto || 0);
    return d > 0 && st > 0 ? String(Math.round((d / st) * 10000) / 100).replace(".", ",") : "";
  });
  const pctDigitado = useRef(false);
  useEffect(() => {
    if (!pctDigitado.current) return;
    const pct = Math.min(100, Math.max(0, Number(descPct.replace(",", ".")) || 0));
    const v = Math.round(subtotal * pct) / 100;
    if (v !== Number(p.desconto || 0)) set({ desconto: v });
  }, [subtotal, descPct]); // eslint-disable-line react-hooks/exhaustive-deps

  // trava imediata (o "ocupado" só desabilita o botão no próximo desenho da tela: o clique duplo passava)
  const gravando = useRef(false);
  async function executar(acao: () => Promise<unknown>, ok: string | (() => string), fechar = true, jaTravado = false) {
    if (gravando.current && !jaTravado) return;
    gravando.current = true;
    setOcupado(true);
    try {
      await acao();
      notify(typeof ok === "function" ? ok() : ok);
      invalidate("pedidos", "produtos", "contas_receber", "notas_fiscais");
      if (fechar) onClose();
    } catch (e) {
      notifyError(e);
    } finally {
      gravando.current = false;
      setOcupado(false);
    }
  }

  /** Grava o pedido e substitui os itens. Retorna o id. */
  async function gravar(): Promise<string> {
    if (!p.cliente_id) throw new Error("Selecione o cliente");
    if (!p.itens.length) throw new Error("Adicione ao menos um item");
    if (p.itens.some((i) => !(Number(i.quantidade) > 0))) throw new Error("Quantidade dos itens deve ser maior que zero");
    const parcelas = Number(p.parcelas);
    if (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > 24) throw new Error("Parcelas: de 1 a 24");
    if (Number(p.desconto || 0) < 0) throw new Error("O desconto não pode ser negativo");
    if (Number(p.desconto || 0) > subtotal) throw new Error(`O desconto (${brl(p.desconto)}) é maior que o valor dos itens (${brl(subtotal)})`);
    // o que veio junto da lista (contas, envios, transportadora) não é campo do pedido
    const { itens, cliente: _c, notas: _n, contas: _cr, envios: _en, transportadora: _tr, numero: _num, valor_produtos: _vp, valor_total: _vt, created_at: _ca,
      proposta_token: _pt, proposta_status: _ps, proposta_enviada_em: _pe, proposta_visualizada_em: _pv, proposta_respondida_em: _pr,
      proposta_validade: _pval, proposta_resposta_nome: _pn, desconto_aprovado_pct: _dap, desconto_aprovado_por: _dapp, desconto_aprovado_em: _dae,
      __clone: _clone, __acao: _acao, ...cab } = p as any; // __clone e __acao são marcas da tela (clonar, ação do menu), não colunas
    const dados = limpar({
      ...cab,
      parcelas: Number(cab.parcelas), intervalo_dias: Number(cab.intervalo_dias),
      desconto: Number(cab.desconto || 0), frete: Number(cab.frete || 0), modalidade_frete: Number(cab.modalidade_frete),
    });
    let data: { id: string; numero: number };
    if (dados.id) {
      // pedido já gravado: operação com versão; se outra pessoa mudou um campo crítico ao mesmo tempo, a pessoa escolhe
      const r = await gravarSincronizado({ tabela: "pedidos", id: dados.id, versaoBase: baseRef.current.versao as number | undefined,
        antes: baseRef.current, depois: dados, escolher: escolherConflito });
      const { data: atual, error } = await supabase.from("pedidos").select("*").eq("id", dados.id).single();
      if (error) throw error;
      baseRef.current = atual;
      const mantidos = Object.fromEntries((r.mantidos ?? []).map((c) => [c, atual[c]]));
      setP((x) => ({ ...x, ...mantidos, versao: atual.versao }));
      if (r.mantidos?.length) notify("Ficou o que a outra pessoa gravou nos campos em conflito; o resto foi salvo.");
      else if (r.sobrescritos?.length) notify(`Outra pessoa também tinha mudado ${r.sobrescritos.map((c) => NOME_CAMPO[c.campo] ?? c.campo).join(", ")}: ficou o seu.`);
      data = atual;
    } else {
      const res = await supabase.from("pedidos").insert(dados).select("*").single();
      if (res.error) throw res.error;
      data = res.data;
      baseRef.current = res.data;
    }
    if (!p.id) setP((x) => ({ ...x, id: data.id, numero: data.numero, status: x.status ?? "orcamento" }));

    // Grava só o que mudou nos itens (o histórico do pedido mostra o que foi incluído, alterado e removido)
    const linha = (i: Item) => ({
      pedido_id: data.id, produto_id: i.produto_id, descricao: i.descricao,
      quantidade: i.quantidade, valor_unitario: i.valor_unitario, numero_serie: i.numero_serie || null,
      kit_escolha: i.kit_escolha?.length ? i.kit_escolha : null,
    });
    const { data: atuais, error: lerErr } = await supabase.from("pedido_itens").select("id").eq("pedido_id", data.id);
    if (lerErr) throw lerErr;
    const manter = new Set(itens.filter((i: Item) => i.id).map((i: Item) => i.id));
    const remover = (atuais ?? []).map((x: { id: string }) => x.id).filter((id: string) => !manter.has(id));
    // ordem segura: primeiro entra o que é novo, depois o que mudou e só no fim sai o que foi tirado
    // (se a internet cair no meio, o pedido nunca fica sem itens)
    const novos = itens.filter((i: Item) => !i.id || !(atuais ?? []).some((x: { id: string }) => x.id === i.id));
    if (novos.length) {
      const { data: criados, error } = await supabase.from("pedido_itens").insert(novos.map(linha)).select("id");
      if (error) throw error;
      // os itens novos ganham o id (salvar de novo não duplica)
      let k = 0;
      const comId = itens.map((i: Item) => (!i.id || !(atuais ?? []).some((x: { id: string }) => x.id === i.id) ? { ...i, id: criados?.[k++]?.id } : i));
      setP((x) => ({ ...x, itens: comId }));
    }
    for (const i of itens.filter((i: Item) => i.id && (atuais ?? []).some((x: { id: string }) => x.id === i.id))) {
      const { error } = await supabase.from("pedido_itens").update(linha(i)).eq("id", i.id!);
      if (error) throw error;
    }
    if (remover.length) {
      const { error } = await supabase.from("pedido_itens").delete().in("id", remover);
      if (error) throw error;
    }
    return data.id;
  }

  const salvar = (e: FormEvent) => { e.preventDefault(); executar(gravar, "Pedido salvo"); };

  const aprovar = async () => {
    // trava já no clique: a checagem de "venda repetida" abaixo demora e um 2º clique aprovaria a venda duas vezes
    if (gravando.current) return;
    gravando.current = true;
    let passou = false;
    try { passou = await aprovarAgora(); } finally { if (!passou) gravando.current = false; }
  };
  const aprovarAgora = async (): Promise<boolean> => {
    if (precisaAprovarDesc && limiteDesc) {
      notify(`Desconto de ${pctTexto(pctDesc)} passa do máximo de ${pctTexto(limiteDesc.max)}: use "Aprovar desconto" (senha do administrador) antes de aprovar a venda.`, "erro");
      return false;
    }
    // venda repetida (mesmo cliente e valor nas últimas 24 h): pergunta antes de aprovar
    if (p.cliente_id) {
      const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: outras } = await supabase.from("pedidos").select("id, numero, valor_total, status, created_at")
        .eq("cliente_id", p.cliente_id).gte("created_at", desde);
      const igual = pedidoRepetido({ id: p.id, total }, (outras ?? []) as OutraVenda[]);
      if (igual && !(await confirmar(`Parece repetido do pedido #${igual.numero}: mesmo cliente e mesmo valor (${brl(total)}) nas últimas 24 horas. Aprovar mesmo assim?`))) return false;
    }
    // link na aprovação: InfinitePay ou, na venda no cartão com o Mercado Pago escolhido em Recebimentos, o Checkout dele
    const cartaoNoMP = cfg?.link_cartao_provedor === "mercadopago" && p.forma_pagamento === "cartao";
    const comLink = verPagamento && (temInfinitePay || cartaoNoMP) && cfg?.link_pagamento_ao_aprovar !== false && MEIOS_LINK.includes(p.forma_pagamento ?? "");
    // a mensagem final só fala da NF-e quando ela foi mesmo enviada (falha ou bloqueio já aparece em vermelho)
    let nfeEnviada = false;
    await executar(async () => {
      const id = await gravar();
      const { error } = await supabase.rpc("aprovar_pedido", { p_pedido: id });
      if (error) throw error;
      // NF-e automática: emite já, se o cadastro estiver ok (senão o aviso aparece e dá para emitir depois)
      if (cfg?.nfe_automatica) {
        const lista = conferirPedido({ cliente, unidade: unidades.find((u) => u.id === (p as any).unidade_id), produtos, itens: p.itens, aliquotasUf: ufsIcms.map((u) => u.uf) });
        if (lista.some((x) => x.nivel === "erro")) notify(`NF-e automática não enviada: ${lista.find((x) => x.nivel === "erro")!.texto}`, "erro");
        // em homologação a nota automática sairia só como teste: não emite sozinha
        else if ((await ambienteNfe().catch(() => "producao")) !== "producao") notify("NF-e automática não enviada: o ERP está em homologação (teste). Ajuste o FOCUS_NFE_ENV para producao.", "erro");
        else await callFunction("nfe-emitir", { pedido_id: id }).then(() => { nfeEnviada = true; }, (e) => notify(`NF-e automática: ${(e as Error).message}`, "erro"));
      }
      // venda por Pix ou cartão: fica na tela com o link de pagamento pronto para mandar ao cliente
      if (comLink) {
        const { data } = await supabase.from("pedidos").select(SELECT).eq("id", id).single();
        if (data) setP({ ...(data as any), itens: (data as any).itens ?? [] });
        setLinkAgora(true);
      }
    }, () => (nfeEnviada ? "Venda aprovada: estoque baixado, parcelas geradas e NF-e enviada" : "Pedido aprovado: estoque baixado e parcelas geradas no financeiro"), !comLink, true);
    return true; // o executar já soltou a trava no fim
  };

  const cancelar = async () => {
    if (!(await confirmar("Cancelar este pedido? O estoque será devolvido e as parcelas em aberto canceladas."))) return;
    executar(async () => {
      const { error } = await supabase.rpc("cancelar_pedido", { p_pedido: p.id });
      if (error) throw error;
    }, "Pedido cancelado");
  };

  async function editarAprovado(motivo: string) {
    const dados = { vendedor_id: p.vendedor_id ?? "", comissao_percentual: p.comissao_percentual ?? "", origem: p.origem, observacoes: p.observacoes ?? "",
      ...(diaVenda && diaVenda !== diaVendaSalvo ? { data_venda: diaVenda } : {}) };
    const { error } = await supabase.rpc("editar_pedido_aprovado", { p_pedido: p.id, p_dados: dados, p_motivo: motivo });
    if (error) throw error;
    setSalvo({ vendedor_id: p.vendedor_id ?? null, comissao_percentual: p.comissao_percentual ?? null, origem: p.origem, observacoes: p.observacoes ?? null });
    setDiaVendaSalvo(diaVenda);
    notify("Pedido alterado (comissões refeitas, se mudou o vendedor ou o %)");
    invalidate("pedidos", "comissoes", "auditoria");
  }

  async function reabrir(motivo: string) {
    const { error } = await supabase.rpc("reabrir_pedido", { p_pedido: p.id, p_motivo: motivo });
    if (error) throw error;
    const { data } = await supabase.from("pedidos").select(SELECT).eq("id", p.id!).single();
    if (data) setP({ ...(data as any), itens: (data as any).itens ?? [] });
    notify("Pedido reaberto: agora é orçamento. Altere e aprove de novo.");
    invalidate("pedidos", "produtos", "contas_receber", "comissoes", "auditoria", "expedicoes");
  }

  const entregar = () => executar(async () => {
    const { error } = await supabase.from("pedidos").update({ status: "entregue" }).eq("id", p.id!);
    if (error) throw error;
  }, "Pedido marcado como entregue");

  const emitirNfe = (conferido = false) => {
    if (!conferido) {
      // Compliance: confere cadastro antes de mandar para a SEFAZ (evita rejeição)
      const lista = conferirPedido({ cliente, unidade: unidades.find((u) => u.id === (p as any).unidade_id), produtos, itens: p.itens, aliquotasUf: ufsIcms.map((u) => u.uf) });
      if (lista.length) return setPendencias(lista);
    }
    setPendencias(null);
    // a nota não vai direto: abre a conferência (itens, valores, desconto, frete e texto) e só emite no botão de lá
    setConferirNfe(true);
  };

  // OS a partir do pedido (como no Tiny): cliente, máquina e pedido já preenchidos na Assistência
  const abrirOS = () => {
    // pedido só de peças: vídeo chamada para instalar a peça (a peça vai no defeito, não no equipamento)
    navigate("/assistencia", { state: { novaOS: osDoPedido(p as any, (id) => produtos.find((x) => x.id === id)?.tipo === "maquina") } });
  };

  const mensagemWhats = () => {
    const linhas = p.itens.map((i) => `• ${i.quantidade}x ${i.descricao} — ${brl(totalItem(i))}`);
    return [
      `Olá ${cliente?.nome.split(" ")[0] ?? ""}! Segue ${p.status === "orcamento" ? "o orçamento" : "o pedido"}${p.numero ? ` #${p.numero}` : ""} da *MF Máquinas*:`,
      "", ...linhas, "",
      Number(p.desconto) ? `Desconto: ${brl(p.desconto)}` : "",
      Number(p.frete) ? `Frete: ${brl(p.frete)}` : "",
      `*Total: ${brl(total)}*`,
      `Pagamento: ${FORMAS.find((f) => f.value === p.forma_pagamento)?.label}${Number(p.parcelas) > 1 ? ` em ${p.parcelas}x` : ""}`,
      pixPedido ? `\n*Pix copia e cola* (${pixPedido.rotulo.toLowerCase()}, ${brl(pixPedido.valor)}):\n${pixPedido.copiaECola}` : "",
    ].filter((l) => l !== "").join("\n");
  };
  // Pix do pedido (chave da unidade): vai no PDF e no WhatsApp quando a forma de pagamento é Pix
  const unidadePedido = unidades.find((u) => u.id === p.unidade_id);
  const pixPedido = p.forma_pagamento === "pix" ? pixDoPedido(unidadePedido, { numero: p.numero, valor_total: total, parcelas: Number(p.parcelas || 1) }) : null;
  // venda de máquina: o documento é a Proposta Comercial (pedido de 26/10), com foto e ficha técnica de cada máquina
  const comercial = p.itens.some((i) => produtos.find((x) => x.id === i.produto_id)?.tipo === "maquina");
  const tituloPdf = tituloPedido(p, cliente, comercial ? "Proposta Comercial" : cfg?.proposta_titulo || "Proposta");

  async function montarPdf(): Promise<Blob | null> {
    if (!cfg || !p.itens.length) return null;
    const garantias: Record<string, number> = {};
    for (const i of p.itens) {
      const prod = produtos.find((x) => x.id === i.produto_id);
      if (prod?.tipo === "maquina") garantias[i.produto_id] = prod.garantia_meses ?? cfg.garantia_meses_padrao;
    }
    const ficha: Record<string, ItemFicha> = {};
    if (comercial) {
      await Promise.all(p.itens.map(async (i) => {
        const prod = produtos.find((x) => x.id === i.produto_id);
        if (!prod || ficha[i.produto_id]) return;
        ficha[i.produto_id] = {
          sku: prod.sku, ncm: prod.ncm, unidade: prod.unidade, preco_lista: Number(prod.preco_venda) || null,
          texto: prod.descricao_catalogo || prod.subtitulo || null, especificacoes: prod.especificacoes ?? null,
          foto: cfg.proposta_fotos !== false ? await fotoParaPdf(urlFotoProduto(prod.foto_caminho)) : null,
        };
      }));
    }
    return pdfOrcamento({
      numero: p.numero, status: p.status, cliente, itens: p.itens, desconto: Number(p.desconto || 0), frete: Number(p.frete || 0),
      forma_pagamento: p.forma_pagamento ?? "boleto", parcelas: Number(p.parcelas || 1), observacoes: p.observacoes,
      vendedor: vendedores.find((v) => v.id === p.vendedor_id)?.nome ?? p.vendedor, garantias, validade: p.proposta_validade,
      pix: pixPedido, titulo: tituloPdf, comercial, ficha, enviadoPor: comercial ? meuEmail : null,
    }, comUnidade(cfg, unidadePedido));
  }
  async function gerarPdf() {
    if (!p.itens.length) return notify("Adicione itens antes de gerar o PDF", "erro");
    try { setPdf(await montarPdf()); } catch (e) { notifyError(e); }
  }
  async function pdfBase64() {
    const b = await montarPdf();
    if (!b) return null;
    const bytes = new Uint8Array(await b.arrayBuffer());
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  // depois de registrar ou tirar a nota de outra empresa: o pedido de novo (situação e nota) e as telas que dependem dele
  async function recarregarNfOutra() {
    setNfOutra(false);
    const { data } = await supabase.from("pedidos").select(SELECT).eq("id", p.id!).single();
    if (data) setP((x) => ({ ...x, ...(data as any), itens: (data as any).itens ?? x.itens }));
    invalidate("pedidos", "equipamentos", "expedicoes", "auditoria");
  }
  async function recarregar() {
    invalidate("pedidos");
    const id = p.id ?? (await supabase.from("pedidos").select("id").eq("proposta_token", p.proposta_token ?? "").maybeSingle()).data?.id;
    if (!id) return;
    const { data } = await supabase.from("pedidos").select("*").eq("id", id).single();
    if (data) setP((x) => ({ ...x, ...data, itens: x.itens }));
  }

  const temNotaValida = p.notas?.some((n) => n.ambiente !== "homologacao" && (n.status === "autorizada" || n.status === "processando"));
  // entrega parcial: já tem NF-e, mas de menos que o pedido; o restante sai em outra NF-e
  const fat = faturamentoDoPedido(Number(p.valor_total ?? 0), (p.notas ?? []) as { status: string; ambiente?: string | null; valor_total?: number | null }[]);
  const faltaFaturar = temNotaValida && !fat.emAndamento && fat.jaEmitido > 0 && fat.restante > 0.009;
  // NF-e cancelada com a venda ainda aprovada: o pedido não se perdeu, só falta faturar de novo
  const notaCancelada = !temNotaValida && (p.status === "aprovado" || p.status === "entregue")
    ? p.notas?.filter((n) => n.ambiente !== "homologacao" && n.status === "cancelada").slice(-1)[0] : undefined;

  return (
    <Modal open onClose={onClose} title={!p.status || p.status === "orcamento"
      ? (comercial ? (p.id ? `Proposta Comercial #${p.numero}` : "Nova Proposta Comercial") : p.id ? `Orçamento #${p.numero}` : "Novo orçamento")
      : `Pedido #${p.numero}`} wide>
      <form onSubmit={salvar} className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          {p.status && <Badge value={p.status} />}
          {p.via_portal && <span className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-800">Veio do portal do representante{p.status === "orcamento" ? ": confira e aprove pelo fluxo normal" : ""}</span>}
          {p.id && <Tabs value={aba} onChange={setAba} options={[{ value: "pedido", label: "Pedido" }, { value: "frete", label: "Frete e envio" }, { value: "auditoria", label: "Conferências" }]} />}
        </div>

        {aba === "frete" && p.id && (
          <FreteVenda pedido={{ ...(p as any), cliente, itens: p.itens }} onAlterado={(patch) => set(patch as Partial<Pedido>)} />
        )}

        {aba === "auditoria" && p.id && (
          <AuditoriaPedido pedido={{ ...(p as any), itens: p.itens }} produtos={produtos}
            baseComissao={vendedores.find((v) => v.id === p.vendedor_id)?.base ?? null} />
        )}

        {aba === "pedido" && ajustavel && (
          <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
            Pedido {p.status}: vendedor, comissão, origem e observações podem ser alterados (pede o motivo, que fica na auditoria).
            {temNotaValida
              ? " Itens, valores e pagamento já estão na NF-e autorizada: para mudar, cancele a nota ou use Devolver produtos (NF de devolução)."
              : <> Para mudar itens, valores ou pagamento, use <b>Reabrir pedido</b>: o estoque volta, as parcelas em aberto são canceladas e o pedido vira orçamento de novo.</>}
            {papel === "admin" && (
              <label className="mt-2 flex flex-wrap items-center gap-2">
                <span className="font-semibold">Data da venda</span>
                <input type="date" className="input w-auto" value={diaVenda} max={hoje()} onChange={(e) => setDiaVenda(e.target.value)} />
                <span className="text-xs">Venda antiga lançada agora: ponha o dia em que ela fechou (o Início e os relatórios contam por esse dia).</span>
              </label>
            )}
          </div>
        )}

        {aba === "pedido" && p.id && (
          <NfOutraPainel p={p as any} podeEditar={podeEditar} onAlterar={() => setNfOutra(true)} onFeito={recarregarNfOutra} />
        )}

        {aba === "pedido" && notaCancelada && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            A NF-e {notaCancelada.numero ?? ""} foi cancelada, mas a venda continua valendo: o pedido, as parcelas e a baixa do estoque ficaram como estavam.
            {pode("emitir_nfe") ? <> Para faturar de novo, confira os dados e clique em <b>Emitir NF-e</b> (a nota sai com número novo).</> : " Para faturar de novo, peça a quem emite notas para clicar em Emitir NF-e."}
          </div>
        )}

        {aba === "pedido" && (<>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Field label="Cliente" className="sm:col-span-2">
            <ClienteBusca clientes={clientes} value={p.cliente_id} disabled={!editavel} required onChange={(id) => escolherCliente(id)} onNovo={(t) => setCadastrarCliente(t)} />
            {cadastrarCliente !== null && (
              <ClienteRapido inicial={cadastrarCliente} clientes={clientes} onClose={() => setCadastrarCliente(null)}
                onCriado={(c) => { setNovosClientes((l) => [c, ...l.filter((x) => x.id !== c.id)]); escolherCliente(c.id, c); setCadastrarCliente(null); invalidate("clientes"); }} />
            )}
            {cliente && <AtalhosCliente cliente={cliente} pedidoId={p.id} podeEditar={pode("editar_clientes")} />}
            {cliente && (cliente.condicao_pagamento || cliente.limite_credito != null || cliente.desconto_padrao) && (
              <span className="mt-1 block text-xs text-slate-500">
                {[cliente.condicao_pagamento && `Condição: ${cliente.condicao_pagamento}`,
                  cliente.desconto_padrao ? `desconto padrão ${String(cliente.desconto_padrao).replace(".", ",")}%` : null,
                  cliente.limite_credito != null && `limite de crédito ${brl(Number(cliente.limite_credito))}`].filter(Boolean).join(" · ")}
              </span>
            )}
          </Field>
          <div className="sm:col-span-2"><CampoUnidade value={(p as any).unidade_id} disabled={!editavel} onChange={(v) => set({ unidade_id: v } as Partial<Pedido>)} /></div>
          <Field label="Origem">
            <select className="input" value={p.origem} disabled={!livre} onChange={(e) => {
              const origem = e.target.value;
              // venda de marketplace usa a tabela do marketplace (se houver e ainda não tiver tabela)
              const tm = origem === "marketplace" && editavel && !(p as any).tabela_preco_id ? tabelas.find((t) => t.ativo && t.canal === "marketplace") : null;
              if (tm) usarTabela(tm.id, true, { origem }); else set({ origem });
            }}>
              <option value="whatsapp">WhatsApp</option>
              <option value="telefone">Telefone</option>
              <option value="presencial">Presencial</option>
              <option value="representante">Representante</option>
              <option value="loja">Loja virtual</option>
              <option value="marketplace">Marketplace</option>
            </select>
          </Field>
          {(tabelas.some((t) => t.ativo) || tabelaAtual) && (
            <Field label="Tabela de preço">
              <select className="input" value={(p as any).tabela_preco_id ?? ""} disabled={!editavel} onChange={(e) => usarTabela(e.target.value || null)}>
                <option value="">Preço de venda</option>
                {tabelas.filter((t) => t.ativo || t.id === (p as any).tabela_preco_id).map((t) => <option key={t.id} value={t.id}>{t.nome} ({ajusteTexto(t.ajuste_percentual)})</option>)}
              </select>
            </Field>
          )}
          <Field label="Vendedor / representante">
            <VendedorSelect value={p.vendedor_id} textoAntigo={p.vendedor} disabled={!livre}
              onChange={(id, nome) => set({ vendedor_id: id, vendedor: nome, comissao_percentual: null })} />
          </Field>
          {p.vendedor_id && (
            <Field label="Comissão (%)">
              <input className="input" inputMode="decimal" disabled={!livre} value={p.comissao_percentual ?? ""} placeholder={comissaoPrevista ? `automática ${pctTexto(comissaoPrevista.pct)}` : ""}
                onChange={(e) => set({ comissao_percentual: e.target.value === "" ? null : Number(e.target.value.replace(",", ".")) })} />
              {comissaoPrevista && subtotal > 0 && (
                <span className="mt-1 block text-xs text-slate-600" title="Em branco: % por categoria de cada item (regras em Comissões)">
                  ≈ {brl(baseComissao * comissaoPrevista.pct / 100)}
                  {comissaoPrevista.faixas.length > 1 && ` · ${comissaoPrevista.faixas.map((f) => `${f.categorias.slice(0, 2).join(", ") || "outros"} ${pctTexto(f.pct)}`).join(" · ")}`}
                </span>
              )}
            </Field>
          )}
        </div>

        {editavel && (
          <div className="flex justify-end">
            <Button type="button" variant="secondary" onClick={() => setMontarIA(true)}><Sparkles className="h-4 w-4" /> Montar com IA</Button>
          </div>
        )}
        {montarIA && <MontarOrcamentoIA temCliente={!!p.cliente_id} onClose={() => setMontarIA(false)} onAplicar={usarOrcamentoIA} />}
        <ItensEditor itens={p.itens} onChange={(itens) => set({ itens } as any)} disabled={!editavel} comSerie filtro={(x) => x.vendavel !== false} precoDe={(x) => precoDe(x)} />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
          <Field label="Pagamento" className="col-span-2">
            <select className="input" value={(p as any).forma_pagamento_id ?? `meio:${p.forma_pagamento}`} disabled={!editavel} onChange={(e) => {
              const v = e.target.value;
              if (v.startsWith("meio:")) return set({ forma_pagamento: v.slice(5), forma_pagamento_id: null } as any);
              const f = formasVenda.find((x) => x.id === v);
              if (f) set({ forma_pagamento_id: f.id, forma_pagamento: f.meio, parcelas: f.parcelas, intervalo_dias: f.intervalo_dias, primeiro_vencimento: somarDias(f.primeiro_em_dias) } as any);
            }}>
              {formasVenda.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
              {(!(p as any).forma_pagamento_id || !formasVenda.length) && <option value={`meio:${p.forma_pagamento}`}>{FORMAS.find((f) => f.value === p.forma_pagamento)?.label ?? p.forma_pagamento}</option>}
              {!formasVenda.length && FORMAS.filter((f) => f.value !== p.forma_pagamento).map((f) => <option key={f.value} value={`meio:${f.value}`}>{f.label}</option>)}
            </select>
          </Field>
          <Field label="Parcelas">
            <input className="input" type="number" min={1} max={24} value={p.parcelas} disabled={!editavel} onChange={(e) => set({ parcelas: Number(e.target.value) })} />
          </Field>
          <Field label="1º vencimento">
            <input className="input" type="date" value={p.primeiro_vencimento ?? ""} disabled={!editavel} onChange={(e) => set({ primeiro_vencimento: e.target.value })} />
          </Field>
          <Field label="Desconto (%)">
            <span className="relative block">
              <input className="input pr-8 text-right" inputMode="decimal" placeholder="0" value={descPct} disabled={!editavel}
                onChange={(e) => { pctDigitado.current = true; setDescPct(e.target.value.replace(/[^\d,.]/g, "").slice(0, 6)); }} />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500" aria-hidden>%</span>
            </span>
            {Number(p.desconto) > 0 && <span className="mt-1 block text-xs text-slate-600">= {brl(p.desconto)} de desconto</span>}
            {descAcima && limiteDesc && (precisaAprovarDesc ? (
              <span className="mt-1 block text-xs text-amber-800">
                Passa do máximo de {pctTexto(limiteDesc.max)} ({rotuloRegra(p.origem ?? "todos", p.forma_pagamento)}).
                {editavel && <button type="button" className="link-acao ml-1" disabled={ocupado}
                  onClick={() => executar(async () => setAprovarDesc(await gravar()), "Orçamento salvo: falta a senha do administrador", false)}>Aprovar desconto</button>}
              </span>
            ) : <span className="mt-1 block text-xs font-semibold text-emerald-700">Desconto aprovado (até {pctTexto(descAprovado)})</span>)}
          </Field>
          <FreteRapido pedido={p as any} cliente={cliente} produtos={produtos} disabled={!editavel} podeCotar={pode("cotar_frete")}
            onChange={(patch) => set(patch as Partial<Pedido>)} />
          <Field label="Observações" className="col-span-2 sm:col-span-4">
            <input className="input" value={p.observacoes ?? ""} disabled={!livre} onChange={(e) => set({ observacoes: e.target.value })} />
          </Field>
        </div>

        <div className="text-right text-sm text-slate-600">
          Subtotal {brl(subtotal)} · <span className="num text-xl font-bold text-fg">Total {brl(total)}</span>
        </div>

        {p.id && verPagamento && ["aprovado", "faturado", "entregue"].includes(p.status ?? "") && (
          <PagamentoPedido pedido={p as any} cliente={cliente} gerarAgora={linkAgora} />
        )}
        {p.id && tem("financeiro") && ["aprovado", "faturado", "entregue"].includes(p.status ?? "") && (
          <OndeClientePagou pedido={{ id: p.id, numero: p.numero!, valor_total: p.valor_total ?? total, notas: (p as any).notas }} />
        )}
        {p.itens.length > 0 && (p.status === "orcamento" || !p.id || p.proposta_status) && (
          <PropostaPainel pedido={p} cliente={cliente} podeEditar={podeEditar} gravar={gravar} pdfBase64={pdfBase64} onAlterado={recarregar} />
        )}
        {p.id && <OcorrenciasVenda pedidoId={p.id} podeExcluir={!!cfg?.pedido_ocorrencias_excluir} />}
        {p.id && <OcorrenciasPedido pedidoId={p.id} statusPedido={p.status ?? ""} />}
        {p.id && <Anexos entidade="pedido" id={p.id} />}

        </>)}

        {(() => {
          // ações no pé do pedido agrupadas por assunto (AcoesAgrupadas): uma principal, o resto em grupos, cancelar no fim
          const vivo = ["aprovado", "faturado", "entregue"].includes(p.status ?? "");
          const nfe: Acao | false = pode("emitir_nfe") && p.origem !== "marketplace" && (p.status === "aprovado" || p.status === "entregue") && !temNotaValida && !p.nf_outra_numero
            && { chave: "nfe", rotulo: "Emitir NF-e", icone: FileText, tom: "fiscal", onClick: () => emitirNfe(), desabilitado: ocupado };
          const restante: Acao | false = !!pode("emitir_nfe") && p.origem !== "marketplace" && !!faltaFaturar && vivo && !p.nf_outra_numero
            && { chave: "restante", rotulo: `Emitir NF-e do restante (${brl(fat.restante)})`, icone: FileText, tom: "fiscal", titulo: `Já tem NF-e de ${brl(fat.jaEmitido)}; falta ${brl(fat.restante)}`, onClick: () => setConferirNfe(true), desabilitado: ocupado };
          const principal: Acao | false = editavel ? { chave: "aprovar", rotulo: "Aprovar venda", icone: CheckCircle2, onClick: aprovar, desabilitado: ocupado }
            : ajustavel && alterado ? { chave: "salvar", rotulo: "Salvar alterações", icone: Pencil, onClick: () => setAcaoMotivo("editar"), desabilitado: ocupado }
            : nfe || restante;
          const fora = (a: Acao | false) => a && principal && a.chave === principal.chave ? false : a;
          return (
            <AcoesAgrupadas
              principal={principal}
              grupos={[
                { titulo: "Enviar ao cliente", acoes: [
                  p.itens.length > 0 && { chave: "pdf", rotulo: "PDF", titulo: `PDF ${p.status && p.status !== "orcamento" ? "do pedido" : "do orçamento"}`, icone: FileDown, tom: "documento", onClick: gerarPdf },
                  !!cliente?.whatsapp && p.itens.length > 0 && { chave: "zap", rotulo: "WhatsApp", icone: MessageCircle, tom: "enviar", href: whatsappLink(cliente!.whatsapp, mensagemWhats()), titulo: "Enviar o pedido no WhatsApp do cliente" },
                  !!p.id && vivo && tem("vendas", "financeiro") && { chave: "rastreio", rotulo: "Rastreio", icone: Send, tom: "logistica", titulo: "Mandar o código de rastreio ao cliente pelo WhatsApp ou e-mail", onClick: () => setRastreio(true) },
                ] },
                { titulo: "Nota fiscal", acoes: [
                  fora(nfe), fora(restante),
                  podeEditar && !!p.id && vivo && !temNotaValida && !p.nf_outra_numero && { chave: "nf-outra", rotulo: "NF de outra empresa", icone: FileCheck2, tom: "fiscal", desabilitado: ocupado,
                    titulo: "A venda saiu com a nota de outra empresa (ex.: a empresa ligada emitiu): registrar a nota sem o ERP emitir NF-e", onClick: () => setNfOutra(true) },
                ] },
                { titulo: "Entrega e serviço", acoes: [
                  !!p.id && vivo && { chave: "etiquetas", rotulo: "Etiquetas", icone: Printer, tom: "logistica", titulo: "Conferir, editar e imprimir as etiquetas de transporte e de volume", onClick: () => etiquetas.abrir({ tipo: "pedido", pedido_id: p.id! }) },
                  podeEditar && (p.status === "aprovado" || p.status === "faturado") && { chave: "entregue", rotulo: "Marcar entregue", icone: Truck, tom: "logistica", onClick: entregar, desabilitado: ocupado },
                  pode("editar_os") && !!p.id && vivo && { chave: "os", rotulo: "Abrir OS", icone: Wrench, tom: "servico", titulo: "Abrir uma ordem de serviço (instalação, entrega técnica, garantia) ligada a este pedido", onClick: abrirOS },
                ] },
                { titulo: "Mais", acoes: [
                  editavel && { chave: "salvar-orc", rotulo: "Salvar", titulo: "Salvar o orçamento sem aprovar", icone: Save, tom: "documento", submit: true, desabilitado: ocupado },
                  !!onClonar && !!p.id && (p.itens?.length ?? 0) > 0 && { chave: "clonar", rotulo: "Clonar venda", icone: Copy, tom: "documento", titulo: "Abrir um orçamento novo com o mesmo cliente, itens, pagamento e frete",
                    onClick: () => { onClonar!(p as Partial<Pedido> & { itens: Item[] }); notify(`Cópia da venda #${p.numero}: confira e salve o orçamento novo`); } },
                  ajustavel && { chave: "devolver", rotulo: "Devolver", icone: Undo2, tom: "desfazer", desabilitado: ocupado,
                    titulo: "Cliente devolveu tudo ou parte: com NF-e emite a NF de devolução; sem NF o estoque volta pelo pedido", onClick: () => setDevolver(true) },
                ] },
              ]}
              perigo={[
                ajustavel && !temNotaValida && { chave: "reabrir", rotulo: "Reabrir pedido", icone: RotateCcw, tom: "desfazer", onClick: () => setAcaoMotivo("reabrir"), desabilitado: ocupado },
                podeEditar && !!p.id && p.status !== "cancelado" && !temNotaValida && { chave: "cancelar", rotulo: "Cancelar pedido", icone: XCircle, tom: "perigo", onClick: cancelar, desabilitado: ocupado },
              ]}
            />
          );
        })()}
      </form>
      {devolver && p.id && <DevolverProdutos pedido={{ id: p.id, numero: p.numero!, itens: p.itens, notas: p.notas as any }} onClose={() => setDevolver(false)} />}
      {nfOutra && p.id && <NfOutraModal p={p as any} onClose={() => setNfOutra(false)} onFeito={recarregarNfOutra} />}
      {conferirNfe && p.id && <ConferirNfe pedidoId={p.id} onClose={() => setConferirNfe(false)} onEmitida={() => invalidate("pedidos", "notas_fiscais")} />}
      {pendencias && (
        <Modal open onClose={() => setPendencias(null)} title="Conferência fiscal antes de emitir">
          <ul className="space-y-1.5 text-sm">
            {pendencias.map((x, i) => (
              <li key={i} className="flex gap-2"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${x.nivel === "erro" ? "bg-red-500" : "bg-amber-500"}`} />{x.texto}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-600">
            {pendencias.some((x) => x.nivel === "erro") ? "Corrija os itens em vermelho (no cadastro do cliente, do produto ou da unidade) e tente de novo: a SEFAZ rejeitaria a nota." : "São só alertas. Confira e, se estiver certo, emita assim mesmo."}
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setPendencias(null)}>Voltar</Button>
            {!pendencias.some((x) => x.nivel === "erro") && <Button type="button" onClick={() => emitirNfe(true)}>Emitir mesmo assim</Button>}
          </div>
        </Modal>
      )}
      {etiquetas.modal}
      {rastreio && p.id && <EnviarRastreio pedido={p as any} cliente={cliente} onClose={() => setRastreio(false)} onSalvo={(c) => setP((x) => ({ ...x, codigo_rastreio: c }))} />}
      {aprovarDesc && limiteDesc && (
        <AprovarDesconto percentual={pctDesc} maximo={limiteDesc.max} contexto="pedido" pedidoId={aprovarDesc} canal={p.origem ?? "todos"} forma={p.forma_pagamento ?? null}
          onClose={() => setAprovarDesc(null)}
          onAprovado={(r) => { setP((x) => ({ ...x, desconto_aprovado_pct: r.percentual })); setAprovarDesc(null); notify(`Desconto aprovado por ${r.aprovado_por}`); }} />
      )}
      {acaoMotivo === "editar" && (
        <MotivoAcao titulo={`Alterar pedido #${p.numero}`} rotulo="Salvar alterações" onConfirmar={editarAprovado} onClose={() => setAcaoMotivo(null)}>
          <p>O pedido já foi aprovado. A alteração fica na auditoria do pedido com o seu nome e o motivo.</p>
          {(p.vendedor_id ?? null) !== (salvo.vendedor_id ?? null) || (p.comissao_percentual ?? null) !== (salvo.comissao_percentual ?? null)
            ? <p>As comissões deste pedido que ainda não foram pagas são refeitas com o vendedor e o percentual novos.</p> : null}
          {diaVenda && diaVenda !== diaVendaSalvo ? <p>A venda passa a contar no dia {dataBR(diaVenda)} (Início, relatórios e metas).</p> : null}
        </MotivoAcao>
      )}
      {acaoMotivo === "reabrir" && (
        <MotivoAcao titulo={`Reabrir pedido #${p.numero}`} rotulo="Reabrir pedido" perigo onConfirmar={reabrir} onClose={() => setAcaoMotivo(null)}>
          <p>O pedido volta a ser orçamento para você mudar itens, valores e pagamento. Ao reabrir:</p>
          <ul className="list-disc pl-5">
            <li>o estoque que saiu volta;</li>
            <li>as parcelas em aberto no contas a receber são canceladas (novas são geradas ao aprovar de novo);</li>
            <li>as comissões ainda não pagas são canceladas.</li>
          </ul>
          <p>Não reabre se houver NF-e válida, parcela recebida ou comissão já paga.</p>
        </MotivoAcao>
      )}
      {pdf && (
        <PdfViewer blob={pdf} nome={arquivoPedido(p, cliente, cfg?.proposta_titulo || "Proposta")} titulo={tituloPdf} onClose={() => setPdf(null)} />
      )}
    </Modal>
  );
}
