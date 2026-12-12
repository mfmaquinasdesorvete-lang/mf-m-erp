// Geração de PDFs (orçamento/pedido e ordem de serviço) no próprio navegador.
// jsPDF é carregado só quando um PDF é gerado, para não pesar na abertura do sistema.
import type { Cliente, Config, Item, ItemChecklist } from "./types";
import type { Unidade } from "./unidade";
import { brl, dataBR, docFormat } from "./format";
import { CONDICOES_REPARO_PADRAO } from "./garantia";
import { ehUsada, textoPadrao } from "./textosPadrao";
import { formatarTelefone } from "./mascaras";
import {
  AVISOS, cepFmt, codigoTransporte, codigoVolume, medidasTxt, pesoDoVolume, pesoTxt, volumeVazio,
  type AvisoId, type EtiquetaDados, type ModeloEtiqueta,
} from "./etiquetaDados";
import qrcode from "qrcode-generator";
import logoPdf from "@/assets/logo-pdf.jpg";
import { logoDaEmpresa } from "./marca";
import { pl } from "@/lib/format";
import { agruparPorTerceiro } from "./pagarTiny";
import type { PecaFicha } from "./fichaMontagem";
import { nomeFretePorConta, type ParcelaOc, type TotaisOc } from "./ordemCompra";

const logoCache = new Map<string, Promise<string | null>>();
/**
 * Logo em PNG quadrado (a proporção é mantida, centralizada) para o jsPDF, carregada uma vez: a que a empresa enviou em
 * Configurações → Empresa ou, sem ela (ou se não abrir), a padrão.
 */
function logoDataUrl(): Promise<string | null> {
  const src = logoDaEmpresa() || logoPdf;
  if (!logoCache.has(src)) logoCache.set(src, quadradoPng(src).catch(() => (src === logoPdf ? null : quadradoPng(logoPdf).catch(() => null))));
  return logoCache.get(src)!;
}
async function quadradoPng(src: string): Promise<string> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise((ok, erro) => { img.onload = ok; img.onerror = erro; img.src = src; });
  const lado = 256, c = document.createElement("canvas");
  c.width = c.height = lado;
  const k = Math.min(lado / (img.naturalWidth || lado), lado / (img.naturalHeight || lado));
  const w = (img.naturalWidth || lado) * k, h = (img.naturalHeight || lado) * k;
  c.getContext("2d")!.drawImage(img, (lado - w) / 2, (lado - h) / 2, w, h);
  return c.toDataURL("image/png");
}

/** Foto do produto para o PDF (JPEG até 320 px, na proporção dela); sem foto ou se não abrir, nulo. */
export async function fotoParaPdf(src: string | null | undefined): Promise<{ data: string; w: number; h: number } | null> {
  if (!src) return null;
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise((ok, erro) => { img.onload = ok; img.onerror = erro; img.src = src; });
    const k = Math.min(1, 320 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext("2d")!;
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return { data: c.toDataURL("image/jpeg", 0.85), w: c.width, h: c.height };
  } catch { return null; }
}

const NAVY: [number, number, number] = [7, 13, 24];
const hexRgb = (h?: string | null): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h ?? "");
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
};
const AZUL: [number, number, number] = [214, 153, 72];
const CINZA: [number, number, number] = [100, 116, 139];

// A fonte padrão do PDF (Helvetica) só tem o alfabeto latino: setas, emojis e símbolos fora dele
// saem como lixo. Troca pelo equivalente mais próximo e tira o resto.
const TROCAS: Record<string, string> = {
  "→": "->", "←": "<-", "⇒": "=>", "≥": ">=", "≤": "<=", "≠": "<>", "✓": "v", "✔": "v", "✗": "x", "✘": "x",
  "−": "-", "‐": "-", "‑": "-", "′": "'", "″": '"', "⁄": "/", "∅": "Ø", "Ω": "ohm", "µ": "µ", "²": "²", "³": "³",
};
// Windows-1252: o que a fonte padrão consegue desenhar além do latino básico
const EXTRA_1252 = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
export function textoPdf(t: string): string {
  return t.normalize("NFC").replace(/[\s\S]/gu, (c) => {
    const n = c.codePointAt(0)!;
    if (n === 10 || n === 9 || (n >= 32 && n <= 126) || (n >= 160 && n <= 255) || EXTRA_1252.includes(c)) return c;
    return TROCAS[c] ?? (/\p{Zs}/u.test(c) ? " " : "");
  });
}

async function novoDoc(orientation: "portrait" | "landscape" = "portrait") {
  const [{ jsPDF }, { default: autoTable }, logo] = await Promise.all([import("jspdf"), import("jspdf-autotable"), logoDataUrl()]);
  const doc = new jsPDF({ compress: true, unit: "mm", format: "a4", orientation });
  // todo texto passa pela troca de caracteres (textos, quebras de linha e células das tabelas)
  const texto = doc.text.bind(doc);
  (doc as any).text = (t: string | string[], ...resto: unknown[]) => (texto as any)(Array.isArray(t) ? t.map(textoPdf) : textoPdf(String(t)), ...resto);
  const quebra = doc.splitTextToSize.bind(doc);
  // a tabela manda várias linhas de uma vez (lista): cada linha é tratada separada
  (doc as any).splitTextToSize = (t: string | string[], ...resto: unknown[]) =>
    (quebra as any)(Array.isArray(t) ? t.map((x) => textoPdf(String(x ?? ""))) : textoPdf(String(t ?? "")), ...resto);
  const tabela = ((d: any, o: any) => autoTable(d, {
    ...o,
    didParseCell: (c: any) => { c.cell.text = (c.cell.text ?? []).map((x: string) => textoPdf(String(x))); o.didParseCell?.(c); },
  })) as typeof autoTable;
  return { doc, autoTable: tabela, logo };
}

/** Dados da empresa no PDF: os da unidade do documento (CNPJ, endereço e contato de SC ou SP). */
export function comUnidade(cfg: Config, u?: Unidade | null): Config {
  if (!u) return cfg;
  const endereco = [[u.logradouro, u.numero].filter(Boolean).join(", "), u.complemento, u.bairro, u.cep && `CEP ${String(u.cep).replace(/^(\d{5})(\d{3})$/, "$1-$2")}`]
    .filter(Boolean).join(" - ");
  return {
    ...cfg,
    razao_social: u.razao_social || cfg.razao_social,
    cnpj: u.cnpj || cfg.cnpj,
    inscricao_estadual: u.inscricao_estadual || cfg.inscricao_estadual,
    endereco: endereco || cfg.endereco,
    municipio: u.municipio || cfg.municipio,
    uf: u.uf || cfg.uf,
    telefone: u.telefone || cfg.telefone,
    whatsapp: u.whatsapp || cfg.whatsapp,
    email: u.email || cfg.email,
  };
}

type Doc = Awaited<ReturnType<typeof novoDoc>>["doc"];

function cabecalho(doc: Doc, cfg: Config, titulo: string, numero: string, logo?: string | null) {
  const w = doc.internal.pageSize.getWidth();
  // estilo do cabeçalho (Configurações → Empresa): escuro (padrão), claro ou na cor principal da empresa
  const claro = cfg.pdf_cabecalho === "claro";
  const corEmpresa = hexRgb(cfg.cor_primaria);
  const fundo = cfg.pdf_cabecalho === "cor" && corEmpresa ? corEmpresa : NAVY;
  if (claro) {
    doc.setDrawColor(...(corEmpresa ?? NAVY));
    doc.setLineWidth(0.8);
    doc.line(0, 30, w, 30);
    doc.setLineWidth(0.2);
  } else {
    doc.setFillColor(...fundo);
    doc.rect(0, 0, w, 30, "F");
  }
  if (logo) {
    doc.addImage(logo, "PNG", 13, 6, 18, 18);
  } else {
    doc.setFillColor(...AZUL);
    doc.roundedRect(14, 8, 14, 14, 2, 2, "F");
  }
  if (claro) doc.setTextColor(15, 23, 42); else doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(cfg.nome_fantasia || cfg.razao_social, 34, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const linha1 = [cfg.razao_social, cfg.cnpj && `CNPJ ${docFormat(cfg.cnpj)}`, cfg.inscricao_estadual && `IE ${cfg.inscricao_estadual}`].filter(Boolean).join("  ·  ");
  const linha2 = [cfg.endereco, cfg.municipio && `${cfg.municipio}/${cfg.uf ?? ""}`].filter(Boolean).join(" - ");
  const mesmoNumero = (cfg.whatsapp ?? "").replace(/\D/g, "") === (cfg.telefone ?? "").replace(/\D/g, "");
  const linha3 = [cfg.whatsapp && `WhatsApp ${formatarTelefone(cfg.whatsapp)}`, cfg.telefone && !mesmoNumero && formatarTelefone(cfg.telefone), cfg.email]
    .filter(Boolean).join("  ·  ");
  // até onde o texto da empresa pode ir sem encostar no título (alinhado à direita)
  const tamTitulo = titulo.length > 20 ? 10.5 : 12;
  doc.setFont("helvetica", "bold"); doc.setFontSize(tamTitulo);
  const larguraTitulo = Math.max(doc.getTextWidth(titulo), 40);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8);
  const max = w - 14 - larguraTitulo - 6 - 34;
  // linha comprida: primeiro diminui a letra (até 6,5); só então corta com reticências
  const escrever = (t: string, y: number) => {
    let tam = 8;
    doc.setFontSize(tam);
    while (doc.getTextWidth(t) > max && tam > 6) { tam -= 0.25; doc.setFontSize(tam); }
    let s = t;
    if (doc.getTextWidth(s) > max) {
      while (s.length > 4 && doc.getTextWidth(`${s}…`) > max) s = s.slice(0, -1);
      s = `${s.trimEnd()}…`;
    }
    doc.text(s, 34, y);
    doc.setFontSize(8);
  };
  escrever(linha1, 19);
  if (linha2) escrever(linha2, 23);
  if (linha3) escrever(linha3, 27);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(tamTitulo);
  doc.text(titulo, w - 14, 14, { align: "right" });
  doc.setFontSize(10);
  doc.text(numero, w - 14, 20, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(`Emitido em ${new Date().toLocaleDateString("pt-BR")}`, w - 14, 26, { align: "right" });
  doc.setTextColor(30, 41, 59);
}

function blocoCliente(doc: Doc, c: Cliente | undefined, y: number) {
  if (!c) return y;
  const w = doc.internal.pageSize.getWidth();
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, w - 28, 22, 2, 2, "S");
  doc.setFontSize(7.5);
  doc.setTextColor(...CINZA);
  doc.text("CLIENTE", 18, y + 5);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(c.nome, 18, y + 10.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  const end = [c.logradouro && `${c.logradouro}, ${c.numero ?? "s/n"}`, c.bairro, c.municipio && `${c.municipio}/${c.uf ?? ""}`, c.cep && `CEP ${c.cep}`]
    .filter(Boolean).join(" - ");
  doc.text([c.cpf_cnpj ? `CPF/CNPJ ${docFormat(c.cpf_cnpj)}` : "", c.whatsapp ? `WhatsApp ${c.whatsapp}` : ""].filter(Boolean).join("   ·   "), 18, y + 15);
  if (end) doc.text(end, 18, y + 19);
  return y + 28;
}

function rodape(doc: Doc) {
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    const h = doc.internal.pageSize.getHeight();
    const w = doc.internal.pageSize.getWidth();
    doc.setFontSize(7.5);
    doc.setTextColor(...CINZA);
    doc.text(`Página ${i} de ${total}`, w - 14, h - 8, { align: "right" });
  }
}

const LIMITE_Y = 280; // abaixo disso fica o "Página x de y"

function paragrafo(doc: Doc, titulo: string, texto: string, y: number) {
  const w = doc.internal.pageSize.getWidth();
  if (y > 260) { doc.addPage(); y = 20; }
  if (titulo) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(titulo, 14, y);
    y += 5;
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const linhas: string[] = doc.splitTextToSize(texto, w - 28);
  for (const l of linhas) {
    if (y > LIMITE_Y) { doc.addPage(); y = 20; doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(51, 65, 85); }
    doc.text(l, 14, y);
    y += 4;
  }
  return y + 3;
}

/** "Pague com Pix": o QR Code desenhado em quadradinhos (nítido na impressão) e o copia e cola ao lado. */
function blocoPix(doc: Doc, pix: { copiaECola: string; valor: number; rotulo: string }, y: number) {
  const lado = 34;
  if (y + lado + 6 > LIMITE_Y) { doc.addPage(); y = 20; }
  const q = qrcode(0, "M");
  q.addData(pix.copiaECola);
  q.make();
  const n = q.getModuleCount(), m = lado / n;
  doc.setFillColor(255, 255, 255); doc.setDrawColor(203, 213, 225);
  doc.roundedRect(13, y - 2, doc.internal.pageSize.getWidth() - 26, lado + 6, 2, 2, "S");
  doc.setFillColor(15, 23, 42);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) doc.rect(15 + c * m, y + 1 + r * m, m + 0.02, m + 0.02, "F");
  const x = 15 + lado + 6, w = doc.internal.pageSize.getWidth() - x - 16;
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(15, 23, 42);
  doc.text(`Pague com Pix · ${brl(pix.valor)}`, x, y + 5);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(71, 85, 105);
  doc.text(doc.splitTextToSize(`${pix.rotulo}. Aponte a câmera do app do banco para o QR Code ou use o Pix copia e cola:`, w), x, y + 10);
  doc.setFont("courier", "normal"); doc.setFontSize(6.5); doc.setTextColor(30, 41, 59);
  doc.text(doc.splitTextToSize(pix.copiaECola, w).slice(0, 6), x, y + 19);
  doc.setFont("helvetica", "normal");
  return y + lado + 9;
}

// ---------------------------------------------------------------------
// Orçamento / pedido
// ---------------------------------------------------------------------
export async function pdfOrcamento(p: {
  numero?: number; status?: string; cliente?: Cliente; itens: Item[]; desconto: number; frete: number;
  forma_pagamento: string; parcelas: number; observacoes?: string | null; vendedor?: string | null;
  garantias: Record<string, number>; // produto_id -> meses (só máquinas)
  validade?: string | null;
  /** Pix copia e cola (com o valor) para o QR Code "Pague com Pix" */
  pix?: { copiaECola: string; valor: number; rotulo: string } | null;
  /** título do arquivo (aparece no leitor de PDF) */
  titulo?: string;
  /** Proposta Comercial de máquina (pedido de 26/10): a tabela mostra foto, descrição e ficha técnica, SKU/NCM,
   *  preço de lista e desconto de cada item, como a proposta antiga do Tiny, e fecha com a assinatura do vendedor */
  comercial?: boolean;
  ficha?: Record<string, ItemFicha>;
  /** e-mail de quem gerou a proposta ("Enviado por") */
  enviadoPor?: string | null;
}, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc();
  if (p.titulo) doc.setProperties({ title: p.titulo });
  const ehOrcamento = !p.status || p.status === "orcamento";
  if (p.comercial) return propostaComercial(doc, autoTable, logo, p, cfg, ehOrcamento);
  // Layout da proposta (Configurações → Proposta comercial)
  const cor = hexRgb(cfg.proposta_cor) ?? NAVY;
  cabecalho(doc, cfg, ehOrcamento ? (cfg.proposta_titulo || "Proposta comercial").toUpperCase() : "PEDIDO DE VENDA", p.numero ? `Nº ${p.numero}` : "Rascunho", logo);
  if (ehOrcamento) { doc.setFillColor(...cor); doc.rect(0, 30, doc.internal.pageSize.getWidth(), 1.6, "F"); }
  let y = blocoCliente(doc, p.cliente, 36);
  if (ehOrcamento && cfg.proposta_apresentacao) {
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(51, 65, 85);
    y = paragrafo(doc, "", cfg.proposta_apresentacao, y) + 1;
  }

  const subtotal = p.itens.reduce((s, i) => s + i.quantidade * i.valor_unitario, 0);
  const total = Math.max(subtotal - Number(p.desconto || 0) + Number(p.frete || 0), 0);

  autoTable(doc, {
    startY: y,
    head: [["Item", "Qtd", "Unitário", "Total"]],
    body: p.itens.map((i) => [
      i.descricao + (p.garantias[i.produto_id] ? `\nGarantia de ${p.garantias[i.produto_id]} meses` : "") + (i.numero_serie ? `\nNº de série: ${i.numero_serie}` : ""),
      String(i.quantidade), brl(i.valor_unitario), brl(i.quantidade * i.valor_unitario),
    ]),
    styles: { font: "helvetica", fontSize: 9, cellPadding: 2.5, textColor: [30, 41, 59] },
    headStyles: { fillColor: ehOrcamento ? cor : NAVY, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [246, 248, 251] },
    columnStyles: { 1: { halign: "center", cellWidth: 16 }, 2: { halign: "right", cellWidth: 32 }, 3: { halign: "right", cellWidth: 34 } },
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 6;
  if (y > 255) { doc.addPage(); y = 20; }

  const w = doc.internal.pageSize.getWidth();
  const linhaTotal = (rotulo: string, valor: string, forte = false) => {
    doc.setFont("helvetica", forte ? "bold" : "normal");
    doc.setFontSize(forte ? 12 : 9);
    doc.setTextColor(forte ? 15 : 71, forte ? 23 : 85, forte ? 42 : 105);
    doc.text(rotulo, w - 60, y);
    doc.text(valor, w - 14, y, { align: "right" });
    y += forte ? 7 : 5;
  };
  linhaTotal("Subtotal", brl(subtotal));
  if (Number(p.desconto)) linhaTotal("Desconto", `- ${brl(p.desconto)}`);
  if (Number(p.frete)) linhaTotal("Frete", brl(p.frete));
  y += 1;
  linhaTotal("TOTAL", brl(total), true);
  y += 4;

  const formas: Record<string, string> = { boleto: "Boleto bancário", pix: "Pix", cartao: "Cartão", transferencia: "Transferência", dinheiro: "Dinheiro" };
  const condicao = `${formas[p.forma_pagamento] ?? p.forma_pagamento}${p.parcelas > 1 ? ` em ${p.parcelas}x de ${brl(total / p.parcelas)}` : " à vista"}.`;
  y = paragrafo(doc, "Condições de pagamento", condicao, y);
  if (p.pix) y = blocoPix(doc, p.pix, y);
  if (ehOrcamento) y = paragrafo(doc, "Validade", p.validade
    ? `Proposta válida até ${dataBR(p.validade)}. Preços sujeitos a disponibilidade de estoque.`
    : `Esta proposta é válida por ${cfg.validade_orcamento_dias} dias a partir da data de emissão. Preços sujeitos a disponibilidade de estoque.`, y);
  if (ehOrcamento && cfg.orcamento_prazo_entrega) y = paragrafo(doc, "Prazo de entrega", cfg.orcamento_prazo_entrega, y);
  if (Object.keys(p.garantias).length) y = paragrafo(doc, "Garantia", cfg.termo_garantia, y);
  // máquina usada/seminova: as condições próprias (Configurações → Textos dos documentos)
  if (p.itens.some((i) => ehUsada(i.descricao))) y = paragrafo(doc, "Máquina usada", textoPadrao(cfg, "usada_termo"), y);
  if (!ehOrcamento && textoPadrao(cfg, "pedido_condicoes")) y = paragrafo(doc, "Condições do pedido", textoPadrao(cfg, "pedido_condicoes"), y);
  if (p.observacoes) y = paragrafo(doc, "Observações", p.observacoes, y);
  if (p.vendedor) y = paragrafo(doc, "Atendimento", `${p.vendedor}${cfg.whatsapp ? ` - WhatsApp ${cfg.whatsapp}` : ""}`, y);

  rodape(doc);
  return doc.output("blob");
}

/** O que a Proposta Comercial mostra de cada produto (vem do cadastro). */
export type ItemFicha = {
  foto?: { data: string; w: number; h: number } | null; sku?: string | null; ncm?: string | null; unidade?: string | null;
  preco_lista?: number | null; texto?: string | null; especificacoes?: { nome: string; valor: string }[] | null;
};

/** Proposta Comercial de máquina: o layout da proposta antiga do Tiny, mais limpo (pedido de 26/10). */
function propostaComercial(doc: Doc, autoTable: Awaited<ReturnType<typeof novoDoc>>["autoTable"], logo: string | null,
  p: Parameters<typeof pdfOrcamento>[0], cfg: Config, ehOrcamento: boolean) {
  const w = doc.internal.pageSize.getWidth();
  const cor = hexRgb(cfg.proposta_cor) ?? NAVY;
  cabecalho(doc, cfg, ehOrcamento ? "PROPOSTA COMERCIAL" : "PEDIDO DE VENDA", p.numero ? `Nº ${p.numero}` : "Rascunho", logo);
  doc.setFillColor(...cor); doc.rect(0, 30, w, 1.6, "F");
  let y = blocoCliente(doc, p.cliente, 36);
  if (cfg.proposta_apresentacao) y = paragrafo(doc, "", cfg.proposta_apresentacao, y) + 1;
  const quem = [p.vendedor && `Vendedor(a): ${p.vendedor}`, p.enviadoPor && `Enviado por: ${p.enviadoPor}`].filter(Boolean).join("     ");
  if (quem) { doc.setFontSize(8.5); doc.setTextColor(71, 85, 105); doc.text(quem, 14, y); y += 6; }

  const ficha = p.ficha ?? {};
  const desc = (i: Item) => {
    const f = ficha[i.produto_id];
    const lista = Number(f?.preco_lista || 0);
    return lista > i.valor_unitario + 0.004 ? Math.round((1 - i.valor_unitario / lista) * 10000) / 100 : 0;
  };
  const comFoto = p.itens.some((i) => ficha[i.produto_id]?.foto);
  const pct = (v: number) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
  const qtd = (v: number) => Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  const detalhes = (i: Item) => {
    const f = ficha[i.produto_id];
    const specs = (f?.especificacoes ?? []).filter((e) => e.nome?.trim() || e.valor?.trim()).map((e) => `• ${[e.nome?.trim(), e.valor?.trim()].filter(Boolean).join(": ")}`);
    return [[f?.sku && `SKU ${f.sku}`, f?.ncm && `NCM ${f.ncm}`].filter(Boolean).join("  ·  "), f?.texto?.trim() || "", specs.join("\n"),
      p.garantias[i.produto_id] ? `Garantia de ${p.garantias[i.produto_id]} meses` : "", i.numero_serie ? `Nº de série: ${i.numero_serie}` : ""]
      .filter(Boolean).join("\n\n");
  };
  const num = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // cada item ocupa duas linhas da tabela: o nome em negrito e, embaixo, a descrição e a ficha técnica; as outras
  // colunas juntam as duas linhas (rowSpan)
  const linhaDoItem: number[] = [];
  const body = p.itens.flatMap((i, k) => {
    const f = ficha[i.produto_id];
    const junto = (content: string, extra: Record<string, unknown> = {}) => ({ content, rowSpan: 2, ...extra });
    const det = detalhes(i);
    linhaDoItem.push(k, k);
    return [
      [junto(String(k + 1)), ...(comFoto ? [junto("", f?.foto ? { styles: { minCellHeight: 32 } } : {})] : []),
        { content: i.descricao, styles: { fontStyle: "bold", fontSize: 8.5, cellPadding: { top: 2, right: 2, bottom: det ? 0.5 : 2, left: 2 } } },
        junto(`${qtd(i.quantidade)}${f?.unidade ? ` ${f.unidade}` : ""}`),
        junto(num(Number(f?.preco_lista || i.valor_unitario))), junto(desc(i) ? pct(desc(i)) : "-"), junto(num(i.valor_unitario)),
        junto(num(i.quantidade * i.valor_unitario))],
      [{ content: det, styles: { textColor: [71, 85, 105], cellPadding: { top: 0.5, right: 2, bottom: 2.5, left: 2 } } }],
    ];
  });
  const head = ["Nº", ...(comFoto ? [""] : []), "Item", "Qtd", "Preço lista", "Desc.", "Preço un.", "Total (R$)"];
  const dinheiro = { halign: "right" as const, cellWidth: 21 };
  autoTable(doc, {
    startY: y,
    head: [head],
    body: body as any,
    theme: "grid",
    styles: { font: "helvetica", fontSize: 8, cellPadding: 2, textColor: [30, 41, 59], valign: "top", lineColor: [226, 232, 240], lineWidth: 0.2 },
    headStyles: { fillColor: cor, textColor: 255, fontStyle: "bold", fontSize: 7.5, lineColor: cor },
    columnStyles: comFoto
      ? { 0: { cellWidth: 7, halign: "center" }, 1: { cellWidth: 26 }, 2: { cellWidth: "auto" }, 3: { cellWidth: 12, halign: "center" },
          4: dinheiro, 5: { cellWidth: 14, halign: "right" }, 6: dinheiro, 7: { ...dinheiro, cellWidth: 23, fontStyle: "bold" as const } }
      : { 0: { cellWidth: 7, halign: "center" }, 1: { cellWidth: "auto" }, 2: { cellWidth: 12, halign: "center" },
          3: dinheiro, 4: { cellWidth: 14, halign: "right" }, 5: dinheiro, 6: { ...dinheiro, cellWidth: 23, fontStyle: "bold" as const } },
    // a foto desenhada dentro da célula (proporção mantida)
    didDrawCell: (c: any) => {
      if (c.section !== "body" || !comFoto || c.column.index !== 1) return;
      const item = p.itens[linhaDoItem[c.row.index]];
      const f = item && ficha[item.produto_id]?.foto;
      if (!f) return;
      const maxW = c.cell.width - 4, maxH = Math.min(c.cell.height - 4, 32);
      const k = Math.min(maxW / f.w, maxH / f.h);
      try { doc.addImage(f.data, "JPEG", c.cell.x + 2 + (maxW - f.w * k) / 2, c.cell.y + 2, f.w * k, f.h * k); } catch { /* foto inválida */ }
    },
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 5;
  if (y > 250) { doc.addPage(); y = 20; }

  const subtotal = p.itens.reduce((s, i) => s + i.quantidade * i.valor_unitario, 0);
  const total = Math.max(subtotal - Number(p.desconto || 0) + Number(p.frete || 0), 0);
  const somaQtd = p.itens.reduce((s, i) => s + Number(i.quantidade), 0);
  doc.setFontSize(8.5); doc.setTextColor(71, 85, 105); doc.setFont("helvetica", "normal");
  doc.text(`Número de itens: ${p.itens.length}   ·   Soma das quantidades: ${qtd(somaQtd)}`, 14, y);

  // totais em caixa, à direita
  const linhas: [string, string, boolean][] = [["Total dos itens", brl(subtotal), false]];
  if (Number(p.desconto)) linhas.push(["Desconto", `- ${brl(p.desconto)}`, false]);
  linhas.push(["Frete", Number(p.frete) ? brl(p.frete) : "a cotar", false]);
  linhas.push(["Total da proposta", brl(total), true]);
  const bx = w - 14 - 78, bh = linhas.length * 6 + 5;
  doc.setDrawColor(226, 232, 240); doc.setFillColor(248, 250, 252);
  doc.roundedRect(bx, y + 3, 78, bh, 2, 2, "FD");
  let ty = y + 9;
  for (const [r, v, forte] of linhas) {
    doc.setFont("helvetica", forte ? "bold" : "normal"); doc.setFontSize(forte ? 11 : 8.5);
    doc.setTextColor(forte ? 15 : 71, forte ? 23 : 85, forte ? 42 : 105);
    doc.text(r, bx + 4, ty); doc.text(v, bx + 74, ty, { align: "right" });
    ty += 6;
  }
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(71, 85, 105);
  doc.text(`Data: ${new Date().toLocaleDateString("pt-BR")}`, 14, y + 9);
  y += bh + 9;

  const formas: Record<string, string> = { boleto: "Boleto bancário", pix: "Pix", cartao: "Cartão", transferencia: "Transferência", dinheiro: "Dinheiro" };
  y = paragrafo(doc, "Condições comerciais",
    `${formas[p.forma_pagamento] ?? p.forma_pagamento}${p.parcelas > 1 ? ` em ${p.parcelas}x de ${brl(total / p.parcelas)}` : " à vista"}.`, y);
  if (p.observacoes) y = paragrafo(doc, "Plano de pagamento e observações", p.observacoes, y);
  if (p.pix) y = blocoPix(doc, p.pix, y);
  if (ehOrcamento) y = paragrafo(doc, "Validade da proposta", p.validade
    ? `Até ${dataBR(p.validade)}.` : `${cfg.validade_orcamento_dias} dias a partir da data de emissão.`, y);
  if (cfg.orcamento_prazo_entrega) y = paragrafo(doc, "Prazo de entrega", cfg.orcamento_prazo_entrega, y);
  // condições gerais e rodapé (Configurações → Proposta comercial): só na proposta de máquina; o pedido de venda e o
  // orçamento de peças saem sem eles (decisão da usuária, 07/12)
  if (ehOrcamento && cfg.proposta_condicoes) y = paragrafo(doc, "", cfg.proposta_condicoes, y);
  if (Object.keys(p.garantias).length) y = paragrafo(doc, "Garantia", cfg.termo_garantia, y);
  if (p.itens.some((i) => ehUsada(i.descricao))) y = paragrafo(doc, "Máquina usada", textoPadrao(cfg, "usada_termo"), y);
  if (!ehOrcamento && textoPadrao(cfg, "pedido_condicoes")) y = paragrafo(doc, "Condições do pedido", textoPadrao(cfg, "pedido_condicoes"), y);
  if (ehOrcamento && cfg.proposta_rodape) y = paragrafo(doc, "", cfg.proposta_rodape, y);

  // assinatura de quem vendeu
  if (y > 262) { doc.addPage(); y = 20; }
  y += 4;
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(30, 41, 59);
  doc.text("Atenciosamente,", 14, y);
  doc.setFont("helvetica", "bold");
  doc.text(p.vendedor || cfg.nome_fantasia || cfg.razao_social || "", 14, y + 5);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(71, 85, 105);
  doc.text(["Departamento de vendas", cfg.whatsapp ? `WhatsApp ${formatarTelefone(cfg.whatsapp)}` : ""].filter(Boolean).join("  ·  "), 14, y + 10);

  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Ordem de serviço (comprovante de entrada ou laudo/entrega)
// ---------------------------------------------------------------------
export async function pdfOS(o: {
  numero?: number; tipo: "entrada" | "laudo"; cliente?: Cliente; equipamento: string; numero_serie?: string | null;
  defeito_relatado: string; diagnostico?: string | null; solucao?: string | null; checklist: ItemChecklist[];
  itens: Item[]; valor_mao_obra: number; em_garantia: boolean; garantia_ate?: string | null; data_entrada?: string;
  previsao?: string | null; tecnico?: string | null; assinatura?: string | null; recebido_por?: string | null;
  // máquina vendida por outra empresa (ex.: My Frost): a MF responde só pelo serviço e pelas peças desta OS
  condicao_entrada?: string | null; maquina_origem?: string | null; aviso_outra_empresa?: string | null;
  orcamento_aprovado_em?: string | null; orcamento_aprovado_por?: string | null;
  garantia_reparo_dias?: number | null; garantia_reparo_condicoes?: string | null;
}, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc();
  const w = doc.internal.pageSize.getWidth();
  cabecalho(doc, cfg, o.tipo === "entrada" ? "COMPROVANTE DE ENTRADA" : "LAUDO TÉCNICO / ENTREGA", o.numero ? `OS Nº ${o.numero}` : "OS", logo);
  let y = blocoCliente(doc, o.cliente, 36);
  const diasReparo = o.garantia_reparo_dias ?? cfg.garantia_servico_dias ?? 90;
  const aprovado = o.orcamento_aprovado_em
    ? `${new Date(o.orcamento_aprovado_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}${o.orcamento_aprovado_por ? ` - ${o.orcamento_aprovado_por}` : ""}`
    : null;

  autoTable(doc, {
    startY: y,
    body: [
      ["Equipamento", o.equipamento],
      ["Nº de série", o.numero_serie || "-"],
      ...(o.maquina_origem ? [["Vendida por", `${o.maquina_origem} (outra empresa)`]] : []),
      ["Garantia", o.maquina_origem
        ? (o.em_garantia ? "Retorno na garantia do reparo feito pela MF - sem custo" : "Sem garantia de fábrica pela MF - atendimento com orçamento")
        : o.em_garantia ? `Em garantia${o.garantia_ate ? ` até ${dataBR(o.garantia_ate)}` : ""} - serviço sem custo` : "Fora da garantia"],
      ["Entrada", dataBR(o.data_entrada) + (o.previsao ? `   ·   Previsão de entrega: ${dataBR(o.previsao)}` : "")],
      ...(o.condicao_entrada ? [["Condição de entrada", o.condicao_entrada]] : []),
      ...(o.tecnico ? [["Técnico", o.tecnico]] : []),
      ["Defeito relatado", o.defeito_relatado],
      ...(o.tipo === "laudo" && o.diagnostico ? [["Diagnóstico", o.diagnostico]] : []),
      ...(o.tipo === "laudo" && o.solucao ? [["Serviço executado", o.solucao]] : []),
      ...(o.tipo === "laudo" && aprovado ? [["Orçamento aprovado", aprovado]] : []),
      ...(o.tipo === "laudo" ? [["Garantia do reparo", `${diasReparo} dias para as peças trocadas e a mão de obra desta OS`]] : []),
    ],
    styles: { fontSize: 9, cellPadding: 1.7, textColor: [30, 41, 59] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 38, textColor: [71, 85, 105] } },
    theme: "plain",
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 5;
  if (o.aviso_outra_empresa) y = paragrafo(doc, "Máquina vendida por outra empresa", o.aviso_outra_empresa, y);

  if (o.checklist.length) {
    autoTable(doc, {
      startY: y,
      head: [["Checklist de recebimento", "Situação", "Observação"]],
      body: o.checklist.map((c) => [c.item, c.ok ? "OK" : "Atenção", c.obs ?? ""]),
      styles: { fontSize: 8.5, cellPadding: 1.5 },
      headStyles: { fillColor: NAVY, textColor: 255 },
      columnStyles: { 1: { cellWidth: 22, halign: "center" } },
      margin: { left: 14, right: 14 },
    });
    y = (doc as any).lastAutoTable.finalY + 5;
  }

  if (o.tipo === "laudo" && (o.itens.length || o.valor_mao_obra)) {
    autoTable(doc, {
      startY: y,
      head: [["Peças e serviços", "Qtd", "Unitário", "Total"]],
      body: [
        ...o.itens.map((i) => [i.descricao, String(i.quantidade), brl(i.valor_unitario), brl(i.quantidade * i.valor_unitario)]),
        ...(o.valor_mao_obra ? [["Mão de obra", "1", brl(o.valor_mao_obra), brl(o.valor_mao_obra)]] : []),
      ],
      foot: [["", "", "Total", o.em_garantia ? "Garantia (R$ 0,00)" : brl(o.itens.reduce((s, i) => s + i.quantidade * i.valor_unitario, 0) + Number(o.valor_mao_obra || 0))]],
      styles: { fontSize: 8.5, cellPadding: 2 },
      headStyles: { fillColor: NAVY, textColor: 255 },
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold" },
      columnStyles: { 1: { halign: "center", cellWidth: 14 }, 2: { halign: "right", cellWidth: 30 }, 3: { halign: "right", cellWidth: 34 } },
      margin: { left: 14, right: 14 },
    });
    y = (doc as any).lastAutoTable.finalY + 6;
  }

  y = paragrafo(doc, "Condições", o.tipo === "entrada"
    ? textoPadrao(cfg, "os_condicoes_entrada", { dias: cfg.os_armazenagem_dias ?? 90 })
    : `Garantia do serviço executado: ${diasReparo} dias para as peças trocadas e a mão de obra. ${o.garantia_reparo_condicoes || (o.maquina_origem ? CONDICOES_REPARO_PADRAO : cfg.termo_garantia)}`, y);

  if (y > 250) { doc.addPage(); y = 20; }
  y += 4;
  if (o.assinatura) {
    try { doc.addImage(o.assinatura, "PNG", 14, y, 60, 22); } catch { /* assinatura inválida: segue sem imagem */ }
  }
  doc.setDrawColor(148, 163, 184);
  doc.line(14, y + 24, 84, y + 24);
  doc.line(w - 84, y + 24, w - 14, y + 24);
  doc.setFontSize(8);
  doc.setTextColor(...CINZA);
  doc.text(o.recebido_por ? `Cliente: ${o.recebido_por}` : "Assinatura do cliente", 14, y + 28);
  doc.text(cfg.nome_fantasia || cfg.razao_social, w - 14, y + 28, { align: "right" });

  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Ficha de montagem da OP: uma folha por máquina, para o montador conferir as peças, marcar as etapas e assinar
// ---------------------------------------------------------------------
export async function pdfFichaMontagem(f: {
  op: number | null | undefined; maquina: string; folhas: (string | null)[]; pecas: PecaFicha[]; etapas: string[];
  cliente?: string | null; pedido?: number | null; previsao?: string | null; responsavel?: string | null;
}, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc();
  const w = doc.internal.pageSize.getWidth();
  const campo = (rotulo: string, x: number, y: number, larg: number) => {
    doc.setFontSize(7.5); doc.setTextColor(...CINZA); doc.text(rotulo, x, y);
    doc.setDrawColor(148, 163, 184); doc.line(x, y + 6, x + larg, y + 6);
  };
  f.folhas.forEach((serie, i) => {
    if (i > 0) doc.addPage();
    cabecalho(doc, cfg, "FICHA DE MONTAGEM", f.op ? `OP Nº ${f.op}` : "OP", logo);
    autoTable(doc, {
      startY: 36,
      body: [
        ["Máquina", f.maquina],
        ["Nº de série", serie || "____________________  (anotar o da placa)"],
        ["Folha", `máquina ${i + 1} de ${f.folhas.length}`],
        ...(f.pedido ? [["Venda", `Pedido #${f.pedido}${f.cliente ? ` - ${f.cliente}` : ""}`]] : []),
        ...(f.previsao ? [["Previsão", dataBR(f.previsao)]] : []),
        ...(f.responsavel ? [["Responsável", f.responsavel]] : []),
      ],
      styles: { fontSize: 9.5, cellPadding: 1.6, textColor: [30, 41, 59] },
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 34, textColor: [71, 85, 105] } },
      theme: "plain",
      margin: { left: 14, right: 14 },
    });
    let y = (doc as any).lastAutoTable.finalY + 4;
    if (f.pecas.length) {
      autoTable(doc, {
        startY: y,
        head: [["Peça (ficha técnica)", "Código", "Qtd", "Conferido"]],
        body: f.pecas.map((p) => [p.descricao, p.codigo ?? "", `${p.quantidade.toLocaleString("pt-BR")}${p.unidade ? ` ${p.unidade}` : ""}`, "[   ]"]),
        styles: { fontSize: 8.5, cellPadding: 1.5 },
        headStyles: { fillColor: NAVY, textColor: 255 },
        columnStyles: { 1: { cellWidth: 28 }, 2: { cellWidth: 20, halign: "center" }, 3: { cellWidth: 22, halign: "center" } },
        margin: { left: 14, right: 14 },
      });
      y = (doc as any).lastAutoTable.finalY + 5;
    } else {
      y = paragrafo(doc, "Peças", "Esta máquina ainda não tem ficha técnica cadastrada (Produção → Ficha técnica).", y);
    }
    autoTable(doc, {
      startY: y,
      head: [["Etapa de montagem", "Feito", "Por", "Data"]],
      body: (f.etapas.length ? f.etapas : ["Montagem", "Teste no giga", "Limpeza e embalagem"]).map((e) => [e, "[   ]", "", ""]),
      styles: { fontSize: 8.5, cellPadding: 2.2 },
      headStyles: { fillColor: NAVY, textColor: 255 },
      columnStyles: { 1: { cellWidth: 18, halign: "center" }, 2: { cellWidth: 42 }, 3: { cellWidth: 26 } },
      margin: { left: 14, right: 14 },
    });
    y = (doc as any).lastAutoTable.finalY + 7;
    if (y > 235) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(15, 23, 42);
    doc.text("Teste no giga", 14, y);
    doc.setFont("helvetica", "normal");
    y += 5;
    const col = (w - 28 - 8) / 3;
    campo("Data do teste", 14, y, col);
    campo("Resultado (aprovada / reprovada)", 14 + col + 4, y, col);
    campo("Lançado no ERP (Teste giga) por", 14 + 2 * (col + 4), y, col);
    y += 12;
    campo("Observações da montagem", 14, y, w - 28);
    y += 9;
    doc.setDrawColor(148, 163, 184); doc.line(14, y + 6, w - 14, y + 6);
    y += 22;
    doc.line(14, y, 84, y);
    doc.line(w - 84, y, w - 14, y);
    doc.setFontSize(8); doc.setTextColor(...CINZA);
    doc.text("Montador (nome e assinatura)", 14, y + 4);
    doc.text("Conferente / qualidade", w - 14, y + 4, { align: "right" });
  });
  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Pedido de compra / solicitação de cotação ao fornecedor
// ---------------------------------------------------------------------
export async function pdfPedidoCompra(pc: {
  numero?: number; status: string; fornecedor?: { nome: string; cnpj: string | null } | null;
  itens: { descricao: string; quantidade: number; custo_unitario: number; unidade?: string; ipi_aliquota?: number | null; icms_st_valor?: number | null; informacoes?: string | null }[];
  frete: number; previsao_entrega?: string | null; condicao_pagamento?: string | null; observacoes?: string | null;
  /** campos da OC como no Tiny */
  data?: string | null; numero_fornecedor?: string | null; totais?: TotaisOc; parcelas?: ParcelaOc[]; frete_por_conta?: string | null; transportadora?: string | null;
}, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc();
  const cotacao = pc.status === "cotacao";
  cabecalho(doc, cfg, cotacao ? "SOLICITAÇÃO DE COTAÇÃO" : "PEDIDO DE COMPRA", pc.numero ? `Nº ${pc.numero}` : "Rascunho", logo);
  let y = 38;
  const w = doc.internal.pageSize.getWidth();
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, w - 28, 14, 2, 2, "S");
  doc.setFontSize(7.5); doc.setTextColor(...CINZA); doc.text("FORNECEDOR", 18, y + 5);
  doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.setTextColor(15, 23, 42);
  doc.text(`${pc.fornecedor?.nome ?? "A definir"}${pc.fornecedor?.cnpj ? `  ·  CNPJ ${docFormat(pc.fornecedor.cnpj)}` : ""}`, 18, y + 10.5);
  doc.setFont("helvetica", "normal");
  // data da OC e o nº do pedido/orçamento no fornecedor, à direita
  const extra = [pc.data ? `Data ${dataBR(pc.data)}` : "", pc.numero_fornecedor ? `Seu nº ${pc.numero_fornecedor}` : ""].filter(Boolean).join("  ·  ");
  if (extra) { doc.setFontSize(8.5); doc.setTextColor(...CINZA); doc.text(extra, w - 18, y + 5, { align: "right" }); doc.setTextColor(15, 23, 42); }
  y += 20;

  // IPI e ICMS ST só aparecem quando algum item tem
  const comIpi = pc.itens.some((i) => Number(i.ipi_aliquota) > 0), comSt = pc.itens.some((i) => Number(i.icms_st_valor) > 0);
  const totalItem = (i: (typeof pc.itens)[number]) => i.quantidade * i.custo_unitario * (1 + Number(i.ipi_aliquota || 0) / 100) + Number(i.icms_st_valor || 0);
  autoTable(doc, {
    startY: y,
    head: [[ "Item", "Qtd", cotacao ? "Preço unitário" : "Custo unitário", ...(comIpi ? ["IPI %"] : []), ...(comSt ? ["ICMS ST"] : []), "Total"]],
    body: pc.itens.map((i) => [i.informacoes ? `${i.descricao}\n${i.informacoes}` : i.descricao, `${i.quantidade} ${i.unidade ?? ""}`.trim(),
      cotacao && !i.custo_unitario ? "" : brl(i.custo_unitario),
      ...(comIpi ? [Number(i.ipi_aliquota) ? `${Number(i.ipi_aliquota).toLocaleString("pt-BR")}%` : ""] : []),
      ...(comSt ? [Number(i.icms_st_valor) ? brl(Number(i.icms_st_valor)) : ""] : []),
      cotacao && !i.custo_unitario ? "" : brl(totalItem(i))]),
    styles: { fontSize: 9, cellPadding: 2.5, textColor: [30, 41, 59], minCellHeight: cotacao ? 9 : 0 },
    headStyles: { fillColor: NAVY, textColor: 255 },
    alternateRowStyles: { fillColor: [246, 248, 251] },
    columnStyles: { 1: { halign: "center", cellWidth: 22 }, 2: { halign: "right", cellWidth: 30 }, 3: { halign: "right" }, 4: { halign: "right" }, 5: { halign: "right" } },
    margin: { left: 14, right: 14 },
  });
  y = (doc as any).lastAutoTable.finalY + 6;
  if (y > 250) { doc.addPage(); y = 20; }
  if (!cotacao) {
    const t = pc.totais ?? { produtos: pc.itens.reduce((s, i) => s + i.quantidade * i.custo_unitario, 0), ipi: 0, st: 0, frete: Number(pc.frete || 0), outras: 0, desconto: 0,
      total: pc.itens.reduce((s, i) => s + i.quantidade * i.custo_unitario, 0) + Number(pc.frete || 0) };
    const partes: [string, number][] = [["Produtos", t.produtos], ["IPI", t.ipi], ["ICMS ST", t.st], ["Frete", t.frete], ["Outras despesas", t.outras], ["Desconto", -t.desconto]];
    doc.setFontSize(9); doc.setTextColor(...CINZA);
    for (const [rotulo, v] of partes.filter(([r, v]) => r === "Produtos" || v)) {
      doc.text(`${rotulo}: ${v < 0 ? "− " : ""}${brl(Math.abs(v))}`, w - 14, y, { align: "right" }); y += 4.5;
    }
    doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(`Total da OC: ${brl(t.total)}`, w - 14, y + 1, { align: "right" });
    doc.setFont("helvetica", "normal");
    y += 9;
  }
  if (cotacao) y = paragrafo(doc, "Pedimos", textoPadrao(cfg, "oc_cotacao"), y);
  if (pc.previsao_entrega) y = paragrafo(doc, "Entrega desejada", dataBR(pc.previsao_entrega), y);
  if (pc.condicao_pagamento) y = paragrafo(doc, "Condição de pagamento", pc.condicao_pagamento, y);
  if (!cotacao && pc.parcelas?.length) y = paragrafo(doc, "Parcelas", pc.parcelas.map((x, k) => `${k + 1}ª ${dataBR(x.vencimento)}: ${brl(x.valor)}${x.observacao ? ` (${x.observacao})` : ""}`).join("   ·   "), y);
  if (pc.transportadora || pc.frete_por_conta) y = paragrafo(doc, "Transporte", [pc.transportadora, nomeFretePorConta(pc.frete_por_conta)].filter(Boolean).join(" · "), y);
  if (pc.observacoes) y = paragrafo(doc, "Observações", pc.observacoes, y);
  if (textoPadrao(cfg, "oc_condicoes")) y = paragrafo(doc, "Condições de fornecimento", textoPadrao(cfg, "oc_condicoes"), y);
  paragrafo(doc, "Entregar em", [cfg.razao_social, cfg.endereco, cfg.municipio && `${cfg.municipio}/${cfg.uf ?? ""}`].filter(Boolean).join(" - "), y);
  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Relatório do financeiro (contas a receber ou a pagar) para imprimir
// ---------------------------------------------------------------------
export async function pdfFinanceiro(r: {
  titulo: string; filtros: string; terceiro: string;
  linhas: { vencimento: string; descricao: string; terceiro: string; situacao: string; pagamento: string | null; valor: number; pago: number | null }[];
  /** Agrupado por fornecedor/cliente (como no Tiny): o nome em cima de cada grupo, com o subtotal. */
  agrupar?: boolean;
}, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc();
  cabecalho(doc, cfg, r.titulo.toUpperCase(), `${r.linhas.length} ${pl(r.linhas.length, "conta", "contas")}`, logo);
  doc.setFontSize(8.5);
  doc.setTextColor(...CINZA);
  doc.text(r.filtros, 14, 37);

  const soma = (f: (l: (typeof r.linhas)[number]) => boolean) => r.linhas.filter(f).reduce((s, l) => s + Number(l.valor), 0);
  const ROTULO: Record<string, string> = { aberto: "Em aberto", vencido: "Vencida", pago: "Paga", cancelado: "Cancelada" };
  // agrupado: sem a coluna do fornecedor/cliente, que vira a linha de cima de cada grupo
  const g = !!r.agrupar;
  const linha = (l: (typeof r.linhas)[number]) => [dataBR(l.vencimento), l.descricao, ...(g ? [] : [l.terceiro]), ROTULO[l.situacao] ?? l.situacao,
    l.pagamento ? dataBR(l.pagamento) : "", brl(l.pago ?? l.valor)];
  const FUNDO_GRUPO: [number, number, number] = [226, 232, 240];
  const body = g
    ? agruparPorTerceiro(r.linhas, `Sem ${r.terceiro.toLowerCase()}`).flatMap((x) => {
      const subtotal = x.linhas.filter((l) => l.situacao !== "cancelado").reduce((s, l) => s + Number(l.valor), 0);
      return [[
        { content: `${x.terceiro} · ${x.linhas.length} ${pl(x.linhas.length, "conta", "contas")}`, colSpan: 4, styles: { fontStyle: "bold" as const, fillColor: FUNDO_GRUPO } },
        { content: brl(subtotal), styles: { halign: "right" as const, fontStyle: "bold" as const, fillColor: FUNDO_GRUPO } },
      ], ...x.linhas.map(linha)];
    })
    : r.linhas.map(linha);
  const colSituacao = g ? 2 : 3;
  autoTable(doc, {
    startY: 41,
    head: [["Vencimento", "Descrição", ...(g ? [] : [r.terceiro]), "Situação", "Pago em", "Valor"]],
    body,
    styles: { font: "helvetica", fontSize: 8, cellPadding: 1.8, textColor: [30, 41, 59] },
    headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [246, 248, 251] },
    columnStyles: { 0: { cellWidth: 20 }, [colSituacao]: { cellWidth: 19 }, [colSituacao + 1]: { cellWidth: 19 }, [colSituacao + 2]: { halign: "right", cellWidth: 27 } },
    didParseCell: (d: any) => { if (d.section === "body" && d.column.index === colSituacao && d.cell.raw === "Vencida") d.cell.styles.textColor = [200, 30, 30]; },
    margin: { left: 14, right: 14 },
  });
  let y = (doc as any).lastAutoTable.finalY + 7;
  if (y > 255) { doc.addPage(); y = 20; }
  const w = doc.internal.pageSize.getWidth();
  const total = (rotulo: string, valor: number, forte = false) => {
    doc.setFont("helvetica", forte ? "bold" : "normal");
    doc.setFontSize(forte ? 11 : 9);
    doc.setTextColor(30, 41, 59);
    doc.text(rotulo, w - 75, y);
    doc.text(brl(valor), w - 14, y, { align: "right" });
    y += forte ? 7 : 5;
  };
  total("Em aberto (a vencer)", soma((l) => l.situacao === "aberto"));
  total("Vencidas", soma((l) => l.situacao === "vencido"));
  total("Pagas", r.linhas.filter((l) => l.situacao === "pago").reduce((s, l) => s + Number(l.pago ?? l.valor), 0));
  total("TOTAL", soma((l) => l.situacao !== "cancelado"), true);
  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Relatório de comissões
// ---------------------------------------------------------------------
export async function pdfComissoes(r: {
  filtros: string;
  linhas: { data: string; vendedor: string; pedido: number | null; cliente: string; descricao: string; base: number; percentual: number; valor: number; status: string }[];
}, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc();
  cabecalho(doc, cfg, "COMISSÕES", `${r.linhas.length} ${pl(r.linhas.length, "lançamento", "lançamentos")}`, logo);
  doc.setFontSize(8.5); doc.setTextColor(...CINZA); doc.text(r.filtros, 14, 37);
  autoTable(doc, {
    startY: 41,
    head: [["Data", "Vendedor", "Pedido / cliente", "Base", "%", "Comissão", "Situação"]],
    body: r.linhas.map((l) => [dataBR(l.data), l.vendedor, `${l.pedido ? `#${l.pedido} ` : ""}${l.cliente}\n${l.descricao}`, brl(l.base),
      `${l.percentual.toLocaleString("pt-BR")}%`, brl(l.valor), l.status]),
    styles: { font: "helvetica", fontSize: 8, cellPadding: 1.8, textColor: [30, 41, 59] },
    headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [246, 248, 251] },
    columnStyles: { 0: { cellWidth: 19 }, 3: { halign: "right", cellWidth: 24 }, 4: { halign: "right", cellWidth: 12 }, 5: { halign: "right", cellWidth: 24 }, 6: { cellWidth: 18 } },
    margin: { left: 14, right: 14 },
  });
  let y = (doc as any).lastAutoTable.finalY + 7;
  if (y > LIMITE_Y - 6) { doc.addPage(); y = 20; }
  const w = doc.internal.pageSize.getWidth();
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(30, 41, 59);
  doc.text("TOTAL", w - 75, y);
  doc.text(brl(r.linhas.filter((l) => l.status !== "cancelada").reduce((s, l) => s + l.valor, 0)), w - 14, y, { align: "right" });
  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Relatório de vendas do período (pedido de 27/10): resumo, gráfico por dia, por vendedor e todas as vendas com o lucro
// ---------------------------------------------------------------------
export async function pdfRelatorioVendas(r: { titulo: string; filtros: string; resumo: import("./relatorioVendas").ResumoVendas; rotuloStatus: (s: string) => string }, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc();
  const s = r.resumo;
  cabecalho(doc, cfg, r.titulo.toUpperCase(), `${s.qtd} ${pl(s.qtd, "venda", "vendas")}`, logo);
  doc.setFontSize(8.5); doc.setTextColor(...CINZA); doc.text(r.filtros, 14, 37);
  const w = doc.internal.pageSize.getWidth();
  const TEXTO: [number, number, number] = [30, 41, 59];
  const VERDE: [number, number, number] = [5, 120, 85];
  const VERMELHO: [number, number, number] = [200, 30, 30];

  // cartões do resumo
  const cartoes: [string, string, string, [number, number, number]][] = [
    ["Faturamento", brl(s.total), `${s.qtd} ${pl(s.qtd, "venda", "vendas")}`, TEXTO],
    ["Lucro", brl(s.lucro), `margem ${s.margem.toLocaleString("pt-BR")}%`, s.lucro < 0 ? VERMELHO : VERDE],
    ["Custo dos produtos", brl(s.custo), `frete ${brl(s.frete)}`, TEXTO],
    ["Ticket médio", brl(s.ticket), "por venda", TEXTO],
  ];
  const gap = 3, cw = (w - 28 - gap * 3) / 4;
  let y = 42;
  cartoes.forEach(([rot, val, sub, cor], i) => {
    const x = 14 + i * (cw + gap);
    doc.setFillColor(246, 248, 251); doc.setDrawColor(226, 232, 240); doc.roundedRect(x, y, cw, 19, 2, 2, "FD");
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...CINZA); doc.text(rot.toUpperCase(), x + 3, y + 5);
    doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(...cor); doc.text(val, x + 3, y + 11.5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...CINZA); doc.text(sub, x + 3, y + 16.5);
  });
  y += 27;

  // gráfico: vendas por dia (barras)
  doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...TEXTO); doc.text("Vendas por dia", 14, y);
  y += 3;
  const gx = 24, gw = w - 14 - gx, gh = 42, base = y + gh;
  const max = Math.max(...s.porDia.map((d) => d.valor), 0);
  doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.2);
  doc.setFont("helvetica", "normal"); doc.setFontSize(6.5); doc.setTextColor(...CINZA);
  for (let k = 0; k <= 4; k++) {
    const ly = base - (gh * k) / 4;
    doc.line(gx, ly, gx + gw, ly);
    if (max > 0) doc.text(brl((max * k) / 4).replace(/,\d{2}$/, ""), gx - 1.5, ly + 1, { align: "right" });
  }
  if (s.porDia.length) {
    const passo = gw / s.porDia.length;
    const bw = Math.min(passo * 0.7, 12);
    const cada = Math.ceil(s.porDia.length / 16); // no máximo uns 16 rótulos embaixo
    s.porDia.forEach((d, i) => {
      const h = max > 0 ? (d.valor / max) * gh : 0;
      const x = gx + i * passo + (passo - bw) / 2;
      doc.setFillColor(...AZUL); doc.rect(x, base - h, bw, h, "F");
      if (i % cada === 0) { doc.setTextColor(...CINZA); doc.text(d.dia.slice(8, 10) + "/" + d.dia.slice(5, 7), x + bw / 2, base + 3.5, { align: "center" }); }
    });
  } else {
    doc.text("Nenhuma venda no período.", gx + gw / 2, base - gh / 2, { align: "center" });
  }
  y = base + 9;

  // por vendedor
  if (s.porVendedor.length > 1) {
    autoTable(doc, {
      startY: y,
      head: [["Vendedor", "Vendas", "Total", "% do total"]],
      body: s.porVendedor.map((v) => [v.nome, String(v.qtd), brl(v.total), s.total > 0 ? `${((v.total / s.total) * 100).toFixed(1).replace(".", ",")}%` : "-"]),
      styles: { font: "helvetica", fontSize: 8, cellPadding: 1.5, textColor: TEXTO },
      headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
      columnStyles: { 1: { halign: "right", cellWidth: 18 }, 2: { halign: "right", cellWidth: 30 }, 3: { halign: "right", cellWidth: 22 } },
      margin: { left: 14, right: 14 },
    });
    y = (doc as any).lastAutoTable.finalY + 6;
  }

  // todas as vendas
  autoTable(doc, {
    startY: y,
    head: [["Data", "Nº", "Cliente", "Vendedor", "Situação", "Total", "Lucro"]],
    body: s.linhas.map((l) => [dataBR(l.dia), String(l.numero), l.cliente, l.vendedor, r.rotuloStatus(l.status), brl(l.total), brl(l.lucro) + (l.semCusto ? " *" : "")]),
    foot: [[{ content: `TOTAL · ${s.qtd} ${pl(s.qtd, "venda", "vendas")}`, colSpan: 5 }, brl(s.total), brl(s.lucro)]],
    showFoot: "lastPage",
    styles: { font: "helvetica", fontSize: 7.5, cellPadding: 1.5, textColor: TEXTO },
    headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
    footStyles: { fillColor: [226, 232, 240], textColor: TEXTO, fontStyle: "bold", halign: "right" },
    alternateRowStyles: { fillColor: [246, 248, 251] },
    columnStyles: { 0: { cellWidth: 17 }, 1: { cellWidth: 11 }, 3: { cellWidth: 24 }, 4: { cellWidth: 18 }, 5: { halign: "right", cellWidth: 25 }, 6: { halign: "right", cellWidth: 25 } },
    didParseCell: (d: any) => {
      if (d.section === "head" && d.column.index >= 5) d.cell.styles.halign = "right";
      if (d.section === "body" && d.column.index === 6 && String(d.cell.raw).startsWith("-")) d.cell.styles.textColor = VERMELHO;
    },
    margin: { left: 14, right: 14 },
  });
  if (s.itensSemCusto) {
    let yn = (doc as any).lastAutoTable.finalY + 5;
    if (yn > LIMITE_Y - 4) { doc.addPage(); yn = 20; }
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...CINZA);
    doc.text(`* ${s.itensSemCusto} ${pl(s.itensSemCusto, "item sem custo", "itens sem custo")} no cadastro do produto: o lucro dessas vendas está maior do que o real.`, 14, yn);
  }
  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Tudo do cliente (Ficha 360°): cadastro, números e cada bloco (vendas, notas, contas, extrato, OS, máquinas…)
// ---------------------------------------------------------------------
export async function pdfTudoCliente(r: {
  nome: string; sub: string;
  cadastro: [string, string][];
  resumo: [string, string, string][];
  blocos: { titulo: string; linhas: { data: string | null; titulo: string; detalhe?: string; valor?: number | null }[] }[];
}, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc();
  const total = r.blocos.reduce((s, b) => s + b.linhas.length, 0);
  cabecalho(doc, cfg, "FICHA 360° DO CLIENTE", `${total} ${pl(total, "registro", "registros")}`, logo);
  const w = doc.internal.pageSize.getWidth();
  doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(15, 23, 42);
  doc.text(doc.splitTextToSize(textoPdf(r.nome), w - 28).slice(0, 2), 14, 40);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...CINZA);
  doc.text(doc.splitTextToSize(textoPdf(r.sub), w - 28).slice(0, 2), 14, 46);

  // números em 4 caixas
  const larg = (w - 28 - 9) / 4;
  r.resumo.slice(0, 4).forEach(([rot, val, sub], i) => {
    const x = 14 + i * (larg + 3);
    doc.setFillColor(241, 245, 249); doc.roundedRect(x, 51, larg, 19, 2, 2, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.setTextColor(...CINZA); doc.text(textoPdf(rot.toUpperCase()), x + 3, 56);
    doc.setFontSize(11.5); doc.setTextColor(15, 23, 42); doc.text(textoPdf(val), x + 3, 62.5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...CINZA); doc.text(doc.splitTextToSize(textoPdf(sub), larg - 6)[0] ?? "", x + 3, 67.3);
  });

  const estilo = { font: "helvetica", fontSize: 8, cellPadding: 1.6, textColor: [30, 41, 59] as [number, number, number] };
  autoTable(doc, {
    startY: 75, margin: { left: 14, right: 14 },
    head: [[{ content: "CADASTRO", colSpan: 2 }]],
    body: r.cadastro.filter(([, v]) => v).map(([k, v]) => [k, textoPdf(v)]),
    styles: estilo, headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
    columnStyles: { 0: { cellWidth: 38, fontStyle: "bold", textColor: [71, 85, 105] } },
  });
  for (const b of r.blocos) {
    if (!b.linhas.length) continue;
    const ord = [...b.linhas].sort((x, y) => String(y.data ?? "").localeCompare(String(x.data ?? "")));
    const soma = ord.reduce((s, l) => s + (l.valor != null ? Number(l.valor) : 0), 0);
    const temValor = ord.some((l) => l.valor != null);
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 6, margin: { left: 14, right: 14 },
      head: [[{ content: `${b.titulo.toUpperCase()} · ${ord.length}`, colSpan: 3 }], ["Data", "Descrição", "Valor"]],
      body: ord.map((l) => [l.data ? dataBR(String(l.data).slice(0, 10)) : "", textoPdf([l.titulo, l.detalhe].filter(Boolean).join("\n")), l.valor != null ? brl(Number(l.valor)) : ""]),
      foot: temValor ? [[{ content: "Total", colSpan: 2 }, brl(soma)]] : undefined,
      styles: estilo, headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
      footStyles: { fillColor: [226, 232, 240], textColor: [15, 23, 42], fontStyle: "bold", halign: "right" },
      alternateRowStyles: { fillColor: [246, 248, 251] },
      columnStyles: { 0: { cellWidth: 20 }, 2: { halign: "right", cellWidth: 28 } },
      showHead: "everyPage",
    });
  }
  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Necessidades de compra (Compras): a lista filtrada, em folha deitada (são muitas colunas)
// ---------------------------------------------------------------------
export async function pdfNecessidadesCompra(r: {
  filtros: string; periodo: number;
  linhas: {
    produto: string; codigos: string; fornecedor: string; unidade: string; custo: number; entradas: number; saidas: number; fisico: number;
    virtual: number; minimo: number; maximo: number; saidasPeriodo: number; mediaMes: number; cobertura: number | null; prazo: number;
    /** produzir = máquina ou peça fabricada: vai por OP, não entra no valor da compra */
    comprar: number; valor: number; critico: boolean; produzir?: boolean;
  }[];
}, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc("landscape");
  cabecalho(doc, cfg, "NECESSIDADES DE COMPRA", `${r.linhas.length} ${pl(r.linhas.length, "produto", "produtos")}`, logo);
  doc.setFontSize(8.5); doc.setTextColor(...CINZA); doc.text(r.filtros, 14, 37);
  const q = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  autoTable(doc, {
    startY: 41,
    head: [["Produto", "Fornecedor", "Un", "Custo médio", "Entradas prev.", "Saídas prev.", "Físico", "Virtual", "Mín.", "Máx.",
      `Saídas ${r.periodo}d`, "Média/mês", "Cobertura", "Prazo", "Comprar", "Valor"]],
    body: r.linhas.map((l) => [`${l.produto}${l.codigos ? `\n${l.codigos}` : ""}`, l.fornecedor, l.unidade, brl(l.custo), q(l.entradas), q(l.saidas), q(l.fisico),
      q(l.virtual), q(l.minimo), q(l.maximo), q(l.saidasPeriodo), q(l.mediaMes), l.cobertura === null ? "-" : `${l.cobertura} d`, `${l.prazo} d`,
      l.comprar ? `${q(l.comprar)}${l.produzir ? " (OP)" : ""}` : "", l.comprar && !l.produzir ? brl(l.valor) : ""]),
    styles: { font: "helvetica", fontSize: 7, cellPadding: 1.4, textColor: [30, 41, 59] },
    headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold", fontSize: 6.5 },
    alternateRowStyles: { fillColor: [246, 248, 251] },
    columnStyles: {
      0: { cellWidth: 58 }, 1: { cellWidth: 32 }, 2: { cellWidth: 8 },
      ...Object.fromEntries([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((i) => [i, { halign: "right" }])),
      14: { halign: "right", fontStyle: "bold" },
    },
    // estoque negativo e item crítico em vermelho
    didParseCell: (c: any) => {
      if (c.section !== "body") return;
      const l = r.linhas[c.row.index];
      if ((c.column.index === 6 && l.fisico < 0) || (c.column.index === 7 && l.virtual < 0) || (c.column.index === 0 && l.critico)) c.cell.styles.textColor = [200, 30, 30];
    },
    margin: { left: 14, right: 14 },
  });
  let y = (doc as any).lastAutoTable.finalY + 7;
  const h = doc.internal.pageSize.getHeight();
  if (y > h - 18) { doc.addPage(); y = 20; }
  const w = doc.internal.pageSize.getWidth();
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(30, 41, 59);
  doc.text("COMPRA SUGERIDA", w - 80, y);
  doc.text(brl(r.linhas.reduce((s, l) => s + (l.comprar && !l.produzir ? l.valor : 0), 0)), w - 14, y, { align: "right" });
  rodape(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Etiquetas de transporte (endereçamento, uma por volume) e de volume (identificação: nº grande, conteúdo,
// peso, medidas e avisos de manuseio). 10 x 15 cm ou 10 x 10 cm (térmica) ou A4 com guia de corte.
// ---------------------------------------------------------------------

/** Código de barras CODE128 como imagem (gerado no navegador). */
async function codigoBarras(texto: string) {
  const { default: JsBarcode } = await import("jsbarcode");
  const c = document.createElement("canvas");
  JsBarcode(c, texto, { format: "CODE128", displayValue: false, margin: 0, height: 80, width: 2, background: "#ffffff", lineColor: "#000000" });
  return { png: c.toDataURL("image/png"), modulos: c.width / 2 };
}

type Barras = Map<string, Awaited<ReturnType<typeof codigoBarras>> | null>;
async function barraDe(barras: Barras, texto: string) {
  if (!barras.has(texto)) barras.set(texto, await codigoBarras(texto).catch(() => null));
  return barras.get(texto) ?? null;
}

/** Desenha o código centralizado: largura proporcional ao tamanho do código (curto não estica a etiqueta toda). */
function desenharBarra(doc: Doc, b: { png: string; modulos: number }, xCentro: number, y: number, largMax: number, altura: number) {
  const bw = Math.min(largMax, Math.max(45, b.modulos * 0.42));
  doc.addImage(b.png, "PNG", xCentro - bw / 2, y, bw, altura);
}

const corta = (doc: Doc, s: string, larg: number) => (s ? String(doc.splitTextToSize(s, larg)[0] ?? "") : "");
const altLinha = (pt: number) => pt * 1.15 * 0.3528;

/** Avisos de manuseio em tarjas pretas (quebra em linhas). Devolve a altura ocupada. */
function avisosLinhas(doc: Doc, ids: AvisoId[], larg: number) {
  doc.setFont("helvetica", "bold"); doc.setFontSize(7);
  const linhas: { t: string; w: number }[][] = [];
  let atual: { t: string; w: number }[] = [], usado = 0;
  for (const id of ids) {
    const t = AVISOS.find((a) => a.id === id)?.texto;
    if (!t) continue;
    const w = doc.getTextWidth(t) + 3;
    if (atual.length && usado + w > larg) { linhas.push(atual); atual = []; usado = 0; }
    atual.push({ t, w }); usado += w + 1.5;
  }
  if (atual.length) linhas.push(atual);
  return { linhas, altura: linhas.length ? linhas.length * 5 + (linhas.length - 1) * 1.2 : 0 };
}
function desenharAvisos(doc: Doc, l: ReturnType<typeof avisosLinhas>, x: number, y: number) {
  doc.setFont("helvetica", "bold"); doc.setFontSize(7);
  l.linhas.forEach((linha, k) => {
    let xx = x;
    const yy = y + k * 6.2;
    for (const a of linha) {
      doc.setFillColor(0, 0, 0); doc.roundedRect(xx, yy, a.w, 5, 0.8, 0.8, "F");
      doc.setTextColor(255, 255, 255); doc.text(a.t, xx + 1.5, yy + 3.55);
      xx += a.w + 1.5;
    }
  });
  doc.setTextColor(0, 0, 0);
}

const docTipo = (d: string) => `${d.length === 14 ? "CNPJ" : "CPF"} ${docFormat(d)}`;

async function etiquetaTransporte(doc: Doc, d: EtiquetaDados, i: number, x0: number, y0: number, W: number, H: number,
  m: ModeloEtiqueta, logo: string | null, barras: Barras) {
  const X = (mm: number) => x0 + mm, Y = (mm: number) => y0 + mm;
  const total = d.volumes.length;
  doc.setTextColor(0, 0, 0); doc.setDrawColor(0, 0, 0); doc.setLineWidth(0.3);

  // Remetente
  const r = d.remetente;
  let xr = 4;
  if (logo) { doc.addImage(logo, "PNG", X(3.5), Y(3.5), 13, 13); xr = 19.5; }
  doc.setFont("helvetica", "bold"); doc.setFontSize(6.5); doc.text("REMETENTE", X(xr), Y(5.2));
  doc.setFontSize(8); doc.text(corta(doc, r.nome, W - xr - 4), X(xr), Y(9));
  doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
  [
    [r.endereco, r.bairro].filter(Boolean).join(" - "),
    [r.municipio && `${r.municipio}/${r.uf}`, r.cep && `CEP ${cepFmt(r.cep)}`].filter(Boolean).join("   "),
    [m.mostrar_cnpj && r.documento && docTipo(r.documento), m.mostrar_telefone && r.telefone && `Tel. ${r.telefone}`].filter(Boolean).join("  ·  "),
  ].filter(Boolean).forEach((l, k) => doc.text(corta(doc, l, W - xr - 4), X(xr), Y(12.6 + k * 3.4)));
  doc.line(X(3), Y(22), X(W - 3), Y(22));

  // Destinatário
  const c = d.destinatario;
  doc.setFont("helvetica", "bold"); doc.setFontSize(6.5); doc.text("DESTINATÁRIO", X(4), Y(26.5));
  const fNome = m.destinatario_grande ? 15 : 13;
  doc.setFontSize(fNome);
  const nomeL = doc.splitTextToSize(c.nome || "—", W - 8).slice(0, 2);
  let y = 32.5;
  doc.text(nomeL, X(4), Y(y)); y += nomeL.length * altLinha(fNome);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9);
  if (c.ac) { doc.text(corta(doc, `A/C ${c.ac}`, W - 8), X(4), Y(y)); y += altLinha(9) + 0.3; }
  doc.setFontSize(10);
  const end = [`${c.logradouro}${c.logradouro ? (c.numero ? `, ${c.numero}` : ", s/n") : ""}`, c.complemento].filter(Boolean).join(" - ");
  if (end) { const l = doc.splitTextToSize(end, W - 8).slice(0, 2); doc.text(l, X(4), Y(y)); y += l.length * altLinha(10); }
  const bairro = [c.bairro, c.referencia && `Ref.: ${c.referencia}`].filter(Boolean).join(" · ");
  if (bairro) doc.text(corta(doc, bairro, W - 8), X(4), Y(y));
  doc.setFont("helvetica", "bold"); doc.setFontSize(14);
  doc.text(corta(doc, [c.municipio, c.uf].filter(Boolean).join("/"), W - 8), X(4), Y(64));
  doc.text(`CEP ${cepFmt(c.cep)}`, X(4), Y(70.5));
  doc.setFont("helvetica", "normal"); doc.setFontSize(9);
  if (m.mostrar_telefone && c.telefone) doc.text(`Tel. ${c.telefone}`, X(W - 4), Y(70.5), { align: "right" });
  doc.line(X(3), Y(74), X(W - 3), Y(74));

  // Pedido, nota e volume
  doc.setFont("helvetica", "bold"); doc.setFontSize(6.5);
  doc.text("PEDIDO", X(4), Y(78.5)); doc.text("NF-E", X(36), Y(78.5)); doc.text("VOLUME", X(70), Y(78.5));
  doc.setFontSize(16);
  doc.text(d.pedido ? `#${d.pedido}` : "—", X(4), Y(86));
  doc.text(d.nota.numero ? `${d.nota.numero}${d.nota.serie ? `/${d.nota.serie}` : ""}` : "—", X(36), Y(86));
  doc.text(`${i + 1}/${total}`, X(70), Y(86));

  // Transporte, rastreio, peso e medidas do volume, observação
  let yi = 91.5;
  const info = (t: string, negrito = false) => {
    if (!t) return;
    doc.setFont("helvetica", negrito ? "bold" : "normal"); doc.setFontSize(8.5);
    doc.text(corta(doc, t, W - 8), X(4), Y(yi)); yi += 4.1;
  };
  info([d.transportadora && `Transp.: ${d.transportadora}`, d.cte && `CT-e ${d.cte}`].filter(Boolean).join("   "));
  if (d.rastreio) info(`Rastreio: ${d.rastreio}`, true);
  const pv = pesoDoVolume(d, i), med = medidasTxt(d.volumes[i] ?? volumeVazio());
  info([
    m.mostrar_peso && pv && `Peso: ${pesoTxt(pv)}`, m.mostrar_medidas && med && `Medidas: ${med}`,
    m.mostrar_peso && total > 1 && d.peso_total_kg && `Total: ${pesoTxt(d.peso_total_kg)}`,
  ].filter(Boolean).join("   "));
  if (d.observacao) info(d.observacao);

  const av = avisosLinhas(doc, d.avisos, W - 8);
  const yAv = yi - 1.6;
  if (av.altura) desenharAvisos(doc, av, X(4), Y(yAv));
  const topo = (av.altura ? yAv + av.altura : yi - 3) + 2;

  // Rodapé e código de barras
  let base = H - 2;
  if (m.rodape) {
    doc.setFont("helvetica", "normal"); doc.setFontSize(6); doc.setTextColor(60, 60, 60);
    doc.text(corta(doc, m.rodape, W - 6), X(W / 2), Y(H - 1.8), { align: "center" });
    doc.setTextColor(0, 0, 0);
    base = H - 4.6;
  }
  const cod = codigoTransporte(d, m);
  const b = cod ? await barraDe(barras, cod.valor) : null;
  if (cod && b) {
    const yTxt = base - 3.2;
    const fundo = yTxt - 3.3;
    const alt = Math.min(22, fundo - topo);
    if (alt >= 7) {
      desenharBarra(doc, b, X(W / 2), Y(fundo - alt), W - 10, alt);
      doc.setFont("helvetica", "normal"); doc.setFontSize(cod.valor.length > 30 ? 7 : 9);
      doc.text(cod.valor.length === 44 ? cod.valor.replace(/(\d{4})/g, "$1 ").trim() : cod.valor, X(W / 2), Y(yTxt), { align: "center" });
      doc.setFontSize(6); doc.setTextColor(100, 100, 100);
      doc.text(cod.rotulo, X(W / 2), Y(base), { align: "center" });
      doc.setTextColor(0, 0, 0);
    }
  }
}

async function etiquetaVolume(doc: Doc, d: EtiquetaDados, i: number, x0: number, y0: number, W: number, H: number,
  m: ModeloEtiqueta, barras: Barras) {
  const X = (mm: number) => x0 + mm, Y = (mm: number) => y0 + mm;
  const g = H >= 140;
  const total = d.volumes.length, vol = d.volumes[i] ?? volumeVazio();
  doc.setTextColor(0, 0, 0); doc.setDrawColor(0, 0, 0); doc.setLineWidth(0.3);

  doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.text("VOLUME", X(W / 2), Y(6), { align: "center" });
  const yNum = g ? 30 : 22.5;
  doc.setFontSize(g ? 64 : 46); doc.text(`${i + 1}/${total}`, X(W / 2), Y(yNum), { align: "center" });
  let y = yNum + 4;
  doc.line(X(3), Y(y), X(W - 3), Y(y));

  // Pedido, NF-e e peso
  const pv = pesoDoVolume(d, i);
  const cols: [string, string][] = [["PEDIDO", d.pedido ? `#${d.pedido}` : "—"], ["NF-E", d.nota.numero ? `${d.nota.numero}${d.nota.serie ? `/${d.nota.serie}` : ""}` : "—"]];
  if (m.mostrar_peso) cols.push(["PESO", pv ? pesoTxt(pv) : "—"]);
  const cw = (W - 8) / cols.length;
  doc.setFontSize(6.5); cols.forEach(([rot], k) => doc.text(rot, X(4 + k * cw), Y(y + 4)));
  doc.setFontSize(g ? 14 : 12); cols.forEach(([, t], k) => doc.text(corta(doc, t, cw - 2), X(4 + k * cw), Y(y + (g ? 10.5 : 9.5))));
  y += g ? 14 : 12.5;
  doc.line(X(3), Y(y), X(W - 3), Y(y));

  // Destino
  const c = d.destinatario;
  doc.setFontSize(6.5); doc.text("DESTINO", X(4), Y(y + 4));
  doc.setFontSize(g ? 12 : 10.5); doc.text(corta(doc, c.nome || "—", W - 8), X(4), Y(y + (g ? 9.5 : 8.5)));
  doc.setFont("helvetica", "normal"); doc.setFontSize(g ? 10.5 : 9.5);
  doc.text(corta(doc, [[c.municipio, c.uf].filter(Boolean).join("/"), c.cep && `CEP ${cepFmt(c.cep)}`].filter(Boolean).join("   "), W - 8), X(4), Y(y + (g ? 14.5 : 12.8)));
  y += g ? 18 : 15.5;
  doc.line(X(3), Y(y), X(W - 3), Y(y));

  // Embaixo: código do volume (para conferir na saída) e avisos
  const cod = codigoVolume(d, i + 1, total);
  const bh = g ? 16 : 10;
  const yTxt = H - 2.5, yBar = yTxt - 3 - bh;
  const b = await barraDe(barras, cod);
  if (b) desenharBarra(doc, b, X(W / 2), Y(yBar), W - 16, bh);
  doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.text(cod, X(W / 2), Y(yTxt), { align: "center" });
  const av = avisosLinhas(doc, d.avisos, W - 8);
  const yAv = yBar - 2 - av.altura;
  if (av.altura) desenharAvisos(doc, av, X(4), Y(yAv));
  const limite = (av.altura ? yAv : yBar) - 1.5;

  // Meio: conteúdo e medidas
  const med = m.mostrar_medidas ? medidasTxt(vol) : "";
  const fC = g ? 10.5 : 9.5, lh = altLinha(fC);
  if (m.mostrar_conteudo && vol.descricao) {
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.5); doc.text("CONTEÚDO", X(4), Y(y + 4));
    doc.setFont("helvetica", "normal"); doc.setFontSize(fC);
    const y1 = y + 8.3;
    const cabem = Math.max(1, Math.floor((limite - y1 - (med ? lh : 0)) / lh) + 1);
    const linhas = doc.splitTextToSize(vol.descricao, W - 8).slice(0, cabem);
    doc.text(linhas, X(4), Y(y1));
    y = y1 + linhas.length * lh;
  } else y += 5;
  if (med) { doc.setFont("helvetica", "bold"); doc.setFontSize(fC); doc.text(corta(doc, `Medidas: ${med}`, W - 8), X(4), Y(Math.min(y, limite))); }
}

type FormatoFolha = { pagina: "a4" | [number, number]; w: number; h: number; slots: [number, number][] };
const FOLHAS: Record<string, FormatoFolha> = {
  "10x15": { pagina: [100, 150], w: 100, h: 150, slots: [[0, 0]] },
  "10x10": { pagina: [100, 100], w: 100, h: 100, slots: [[0, 0]] },
  "a4-transporte": { pagina: "a4", w: 100, h: 143, slots: [[5, 5], [105, 5], [5, 150], [105, 150]] },
  "a4-volume": { pagina: "a4", w: 100, h: 95, slots: [[5, 5], [105, 5], [5, 100], [105, 100], [5, 195], [105, 195]] },
};

/**
 * PDF das etiquetas. Cada volume ganha a sua etiqueta de transporte e/ou de volume (conforme o modelo).
 * Na mesma bobina (10x15 nas duas), as duas de cada caixa saem em seguida; em formatos diferentes, cada tipo sai junto.
 * `soVolume` limita a um volume (pré-visualização do editor).
 */
export async function pdfEtiquetas(lista: EtiquetaDados[], m: ModeloEtiqueta, soVolume?: number) {
  const [{ jsPDF }, logo] = await Promise.all([import("jspdf"), m.mostrar_logo ? logoDataUrl() : Promise.resolve(null)]);
  const quer = (t: "transporte" | "volume") => m.imprimir === "ambas" || m.imprimir === t;
  const fT = m.formato_transporte === "a4" ? "a4-transporte" : "10x15";
  const fV = m.formato_volume === "a4" ? "a4-volume" : m.formato_volume;
  const juntas = quer("transporte") && quer("volume") && fT === fV;
  const paginas: { tipo: "transporte" | "volume"; d: EtiquetaDados; i: number }[] = [];
  const idx = (d: EtiquetaDados) => (soVolume != null ? [Math.min(soVolume, d.volumes.length - 1)] : d.volumes.map((_, i) => i)).filter((i) => i >= 0);
  for (const d of lista) for (const i of idx(d)) {
    if (quer("transporte")) paginas.push({ tipo: "transporte", d, i });
    if (juntas) paginas.push({ tipo: "volume", d, i });
  }
  if (quer("volume") && !juntas) for (const d of lista) for (const i of idx(d)) paginas.push({ tipo: "volume", d, i });

  const barras: Barras = new Map();
  let doc: Doc | null = null, atual = "", slot = 0;
  for (const p of paginas) {
    const chave = p.tipo === "transporte" ? fT : fV;
    const F = FOLHAS[chave];
    if (!doc) doc = new jsPDF({ compress: true, unit: "mm", format: F.pagina }) as unknown as Doc;
    else if (chave !== atual || slot >= F.slots.length) { doc.addPage(F.pagina); slot = 0; }
    atual = chave;
    const [x0, y0] = F.slots[slot++];
    if (F.slots.length > 1) { doc.setDrawColor(170, 170, 170); doc.setLineWidth(0.15); doc.rect(x0, y0, F.w, F.h); }
    if (p.tipo === "transporte") await etiquetaTransporte(doc, p.d, p.i, x0, y0, F.w, F.h, m, logo, barras);
    else await etiquetaVolume(doc, p.d, p.i, x0, y0, F.w, F.h, m, barras);
  }
  doc ??= new jsPDF({ compress: true, unit: "mm", format: [100, 150] }) as unknown as Doc;
  return { blob: doc.output("blob") as Blob, paginas: paginas.length };
}

// ---------------------------------------------------------------------
// Recibo (A4 com duas vias: a de quem paga e a de quem recebe, com linha de corte)
// ---------------------------------------------------------------------
export type ReciboPdf = {
  numero: number; tipo: "recebimento" | "pagamento";
  pagador_nome: string; pagador_doc: string | null; recebedor_nome: string; recebedor_doc: string | null;
  valor: number; referente: string; forma_pagamento: string | null; data_pagamento: string; cidade: string | null;
  observacoes: string | null; cancelado_em?: string | null; cancelado_motivo?: string | null;
  emitente: { nome: string; razao_social?: string | null; cnpj?: string | null; endereco?: string | null; contato?: string | null };
};

/** Um recibo (ou vários, um por página, para assinar em lote) com 1 ou 2 vias. */
export async function pdfRecibo(recibos: ReciboPdf | ReciboPdf[], vias: 1 | 2 = 2) {
  const [{ doc, logo }, { valorPorExtenso, dataPorExtenso }] = await Promise.all([novoDoc(), import("./extenso")]);
  const w = doc.internal.pageSize.getWidth();
  const metade = doc.internal.pageSize.getHeight() / 2;
  const lista = Array.isArray(recibos) ? recibos : [recibos];
  lista.forEach((r, pagina) => {
  if (pagina) doc.addPage();
    const numero = `Nº ${String(r.numero).padStart(6, "0")}`;
    const plural = (d: string | null) => String(d ?? "").replace(/\D/g, "").length === 14;   // empresa assina no plural
    const nos = plural(r.recebedor_doc) || (r.tipo === "recebimento" && !r.recebedor_doc);
    const docTxt = (d: string | null) => (d ? `${String(d).replace(/\D/g, "").length === 14 ? "CNPJ" : "CPF"} ${docFormat(d)}` : "");
  
    const via = (y0: number, rotuloVia: string) => {
      // faixa do emitente
      doc.setFillColor(...NAVY);
      doc.rect(0, y0, w, 24, "F");
      if (logo) doc.addImage(logo, "PNG", 12, y0 + 4, 16, 16);
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold"); doc.setFontSize(12);
      doc.text(r.emitente.nome, 32, y0 + 9.5);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7);
      const larg = w - 32 - 50;   // não encosta no "RECIBO Nº"
      const linhaCab = (t: string | null | undefined, yy: number) => { if (t) doc.text(doc.splitTextToSize(t, larg)[0], 32, yy); };
      linhaCab([r.emitente.razao_social, r.emitente.cnpj && `CNPJ ${docFormat(r.emitente.cnpj)}`].filter(Boolean).join("  ·  "), y0 + 14);
      linhaCab(r.emitente.endereco, y0 + 17.8);
      linhaCab(r.emitente.contato, y0 + 21.6);
      doc.setFont("helvetica", "bold"); doc.setFontSize(20);
      doc.text("RECIBO", w - 12, y0 + 12, { align: "right" });
      doc.setFontSize(10);
      doc.setTextColor(...AZUL);
      doc.text(numero, w - 12, y0 + 19, { align: "right" });
  
      // tipo, via e o valor em destaque
      let y = y0 + 31;
      doc.setTextColor(...CINZA);
      doc.setFont("helvetica", "bold"); doc.setFontSize(8);
      doc.text((r.tipo === "recebimento" ? "RECIBO DE RECEBIMENTO" : "RECIBO DE PAGAMENTO") + `   ·   ${rotuloVia.toUpperCase()}`, 12, y + 3);
      doc.setFillColor(...AZUL);
      doc.roundedRect(w - 72, y - 3, 60, 15, 2.5, 2.5, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(7); doc.text("VALOR", w - 68, y + 1.5);
      doc.setFontSize(15); doc.text(brl(r.valor), w - 15, y + 8.5, { align: "right" });
  
      // quadro: de quem, quanto (por extenso) e referente a quê
      y += 16;
      const extenso = valorPorExtenso(r.valor);
      const textos: [string, string, number][] = [
        [nos ? "RECEBEMOS DE" : "RECEBI DE", [r.pagador_nome, docTxt(r.pagador_doc)].filter(Boolean).join("   ·   "), 10.5],
        ["A IMPORTÂNCIA DE", `${brl(r.valor)} (${extenso})`, 10],
        ["REFERENTE A", r.referente, 10],
      ];
      // altura do quadro pelo que vai dentro (cada texto até 2 linhas)
      const linhasDe = (t: string, tam: number) => { doc.setFontSize(tam); doc.setFont("helvetica", "bold"); return Math.min(2, doc.splitTextToSize(t, w - 34).length); };
      const altura = 6 + textos.reduce((s2, [, t, tam]) => s2 + 5 + linhasDe(t, tam) * tam * 0.42 + 2.5, 0);
      doc.setDrawColor(226, 232, 240); doc.setFillColor(248, 250, 252);
      doc.roundedRect(12, y, w - 24, altura, 2.5, 2.5, "FD");
      const campo = (rotulo: string, texto: string, yy: number, tam = 10.5) => {
        doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.setTextColor(...CINZA);
        doc.text(rotulo, 17, yy);
        doc.setFont("helvetica", "bold"); doc.setFontSize(tam); doc.setTextColor(15, 23, 42);
        const linhas = doc.splitTextToSize(texto, w - 34).slice(0, 2);
        doc.text(linhas, 17, yy + 5);
        return yy + 5 + linhas.length * (tam * 0.42);
      };
      let yy = y + 6;
      for (const [k, [rot, txt, tam]] of textos.entries()) yy = campo(rot, txt, k ? yy + 2.5 : yy, tam);
  
      // detalhes do pagamento
      y += altura + 6;
      doc.setFontSize(8.5); doc.setFont("helvetica", "normal"); doc.setTextColor(51, 65, 85);
      const det = [r.forma_pagamento && `Forma de pagamento: ${r.forma_pagamento}`, `Data do pagamento: ${dataBR(r.data_pagamento)}`].filter(Boolean).join("      ");
      doc.text(det, 12, y);
      if (r.observacoes) { doc.text(doc.splitTextToSize(`Obs.: ${r.observacoes}`, w - 24).slice(0, 1), 12, y + 4.5); }
      y += r.observacoes ? 10 : 6;
      doc.setFontSize(8.5);
      doc.text(doc.splitTextToSize(`Para maior clareza, ${nos ? "firmamos" : "firmo"} o presente recibo, dando plena, geral e irrevogável quitação do valor acima.`, w - 24), 12, y);
  
      // local, data e assinatura
      y += 10;
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(15, 23, 42);
      doc.text(`${r.cidade ? `${r.cidade}, ` : ""}${dataPorExtenso(r.data_pagamento)}.`, w - 12, y, { align: "right" });
      y = Math.max(y + 16, y0 + metade - 26);
      doc.setDrawColor(100, 116, 139); doc.setLineWidth(0.3);
      doc.line(w / 2 - 45, y, w / 2 + 45, y);
      doc.setFont("helvetica", "bold"); doc.setFontSize(9);
      doc.text(r.recebedor_nome, w / 2, y + 4.5, { align: "center" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...CINZA);
      if (r.recebedor_doc) doc.text(docTxt(r.recebedor_doc), w / 2, y + 8.5, { align: "center" });
  
      // rodapé da via
      doc.setFontSize(6.5);
      doc.text(`Recibo ${numero} · emitido pelo ERP Line em ${new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })} · ${rotuloVia}`, 12, y0 + metade - 5);
  
      if (r.cancelado_em) {
        doc.saveGraphicsState?.();
        doc.setTextColor(220, 38, 38); doc.setFont("helvetica", "bold"); doc.setFontSize(46);
        doc.text("CANCELADO", w / 2, y0 + metade / 2 + 12, { align: "center", angle: 18 });
        doc.setFontSize(9);
        if (r.cancelado_motivo) doc.text(`Motivo: ${r.cancelado_motivo}`, w / 2, y0 + metade / 2 + 26, { align: "center" });
        doc.restoreGraphicsState?.();
      }
      doc.setTextColor(30, 41, 59); doc.setLineWidth(0.2);
    };
  
    via(0, vias === 2 ? "1ª via · quem pagou" : "via única");
    if (vias === 2) {
      // linha de corte
      doc.setDrawColor(148, 163, 184);
      (doc as any).setLineDashPattern?.([2, 1.5], 0);
      doc.line(8, metade, w - 8, metade);
      (doc as any).setLineDashPattern?.([], 0);
      doc.setFontSize(6.5); doc.setTextColor(...CINZA);
      doc.text("recorte aqui", w / 2, metade - 1.2, { align: "center" });
      via(metade, "2ª via · quem recebeu");
    }
  });
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Ficha cadastral assinada (comprovante da assinatura eletrônica)
// ---------------------------------------------------------------------
export type FichaAssinadaPdf = {
  canal: "link" | "presencial"; termo: string; dados: Record<string, any> | null; nome: string | null; cpf: string | null;
  assinatura_png: string | null; ip: string | null; user_agent: string | null; assinado_em: string | null; hash: string | null;
  alteracoes: Record<string, { antes: string | null; depois: string | null }> | null;
};

/** CPF de quem assinou com o meio à mostra: ***.456.789-** */
export const cpfMascarado = (cpf: string | null | undefined) => {
  const d = String(cpf ?? "").replace(/\D/g, "");
  return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : "";
};

/** Navegador e sistema em poucas palavras ("Chrome no Android"). */
export function navegadorCurto(ua: string | null | undefined) {
  const s = String(ua ?? "");
  if (!s) return "";
  const nav = /Edg\//.test(s) ? "Edge" : /OPR\//.test(s) ? "Opera" : /Chrome\//.test(s) ? "Chrome" : /Firefox\//.test(s) ? "Firefox" : /Safari\//.test(s) ? "Safari" : "";
  const so = /Android/.test(s) ? "Android" : /iPhone|iPad/.test(s) ? "iPhone/iPad" : /Windows/.test(s) ? "Windows" : /Mac OS X/.test(s) ? "Mac" : /Linux/.test(s) ? "Linux" : "";
  return [nav, so].filter(Boolean).join(" no ") || s.slice(0, 60);
}

export async function pdfFichaCadastral(a: FichaAssinadaPdf, cfg: Config, rotulos: Record<string, string>) {
  const { doc, autoTable, logo } = await novoDoc();
  const w = doc.internal.pageSize.getWidth();
  const d = a.dados ?? {};
  cabecalho(doc, cfg, "FICHA CADASTRAL", d.codigo ? `Cliente nº ${d.codigo}` : "Cliente", logo);
  const tel = (v: string | null | undefined) => (v ? formatarTelefone(v) : "");
  const endereco = (p = "") => [[d[`${p}logradouro`], d[`${p}numero`]].filter(Boolean).join(", "), d[`${p}complemento`], d[`${p}bairro`],
    d[`${p}municipio`] && `${d[`${p}municipio`]}/${d[`${p}uf`] ?? ""}`, d[`${p}cep`] && `CEP ${cepFmt(d[`${p}cep`])}`].filter(Boolean).join(" - ");
  const pj = d.tipo_pessoa === "PJ";
  const linhas: [string, string][] = [
    [pj ? "Razão social" : "Nome", d.nome ?? ""],
    ["Nome fantasia", d.nome_fantasia ?? ""],
    [pj ? "CNPJ" : "CPF", d.cpf_cnpj ? docFormat(d.cpf_cnpj) : ""],
    ["Inscrição estadual", d.inscricao_estadual ?? ""],
    ["Inscrição municipal", d.inscricao_municipal ?? ""],
    [pj ? "Data de abertura" : "Data de nascimento", d.data_nascimento ? dataBR(d.data_nascimento) : ""],
    ["WhatsApp", tel(d.whatsapp)],
    ["Telefone", [tel(d.telefone), tel(d.telefone_adicional)].filter(Boolean).join("  ·  ")],
    ["E-mail", d.email ?? ""],
    ["E-mail para nota fiscal", d.email_nfe ?? ""],
    ["Site", d.website ?? ""],
    [d.endereco_etiqueta ? `Endereço (${d.endereco_etiqueta})` : "Endereço", endereco()],
    // endereços 2 e 3, cada um com a sua etiqueta (Loja, Residência…)
    ...((Array.isArray(d.enderecos_extras) ? d.enderecos_extras : []) as Record<string, any>[]).map((e, i): [string, string] => [
      `Endereço ${i + 2}${e.etiqueta ? ` (${e.etiqueta})` : ""}`,
      [[e.logradouro, e.numero].filter(Boolean).join(", "), e.complemento, e.bairro, e.municipio && `${e.municipio}/${e.uf ?? ""}`, e.cep && `CEP ${cepFmt(e.cep)}`].filter(Boolean).join(" - "),
    ]),
    ["Endereço de cobrança", d.cobranca_diferente ? endereco("cobranca_") : ""],
  ];
  autoTable(doc, {
    startY: 36,
    head: [["Dados do cliente", ""]],
    body: linhas.filter(([, v]) => v),
    styles: { fontSize: 9, cellPadding: 1.6, textColor: [30, 41, 59] },
    headStyles: { fillColor: NAVY, textColor: 255 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 46, textColor: [71, 85, 105] } },
    theme: "striped",
    margin: { left: 14, right: 14 },
  });
  let y = (doc as any).lastAutoTable.finalY + 5;
  const pessoas: any[] = Array.isArray(d.pessoas) ? d.pessoas : [];
  if (pessoas.length) {
    autoTable(doc, {
      startY: y,
      head: [["Pessoas de contato", "Setor", "E-mail", "Telefone"]],
      body: pessoas.map((p) => [p.nome, p.setor ?? "", p.email ?? "", [tel(p.telefone), p.ramal && `ramal ${p.ramal}`].filter(Boolean).join(" ")]),
      styles: { fontSize: 8.5, cellPadding: 1.5 },
      headStyles: { fillColor: NAVY, textColor: 255 },
      margin: { left: 14, right: 14 },
    });
    y = (doc as any).lastAutoTable.finalY + 5;
  }
  y = paragrafo(doc, "Declaração", a.termo, y + 1);

  // assinatura
  if (y > 222) { doc.addPage(); y = 20; }
  if (a.assinatura_png) {
    try { doc.addImage(a.assinatura_png, "PNG", 14, y, 70, 26); } catch { /* desenho inválido: segue sem imagem */ }
  }
  doc.setDrawColor(148, 163, 184);
  doc.line(14, y + 27, 94, y + 27);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(a.nome ?? "", 14, y + 31.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...CINZA);
  doc.text([cpfMascarado(a.cpf) && `CPF ${cpfMascarado(a.cpf)}`, "Assinatura eletrônica"].filter(Boolean).join("  ·  "), 14, y + 35.5);

  // registro da assinatura (prova)
  const x = 104, larg = w - 14 - x;
  const quando = a.assinado_em ? new Date(a.assinado_em) : null;
  const registro: [string, string][] = [
    ["Assinado em", quando ? `${quando.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })} às ${quando.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" })} (Brasília)` : ""],
    ["Forma", a.canal === "presencial" ? "Presencial, no aparelho da empresa" : "Pelo link enviado ao cliente"],
    ["Endereço IP", a.ip ?? "não registrado"],
    ["Navegador", navegadorCurto(a.user_agent)],
  ].filter(([, v]) => v) as [string, string][];
  const hashLinhas = (a.hash ?? "").match(/.{1,32}/g) ?? [];
  const altura = 8 + registro.length * 4.2 + 5 + hashLinhas.length * 3.8 + 2;
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(x, y - 2, larg, altura, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text("REGISTRO DA ASSINATURA ELETRÔNICA", x + 3, y + 3);
  let yy = y + 7.5;
  doc.setFontSize(7.5);
  for (const [k, v] of registro) {
    doc.setFont("helvetica", "bold"); doc.setTextColor(71, 85, 105); doc.text(k, x + 3, yy);
    doc.setFont("helvetica", "normal"); doc.setTextColor(30, 41, 59); doc.text(corta(doc, v, larg - 30), x + 27, yy);
    yy += 4.2;
  }
  doc.setFont("helvetica", "bold"); doc.setTextColor(71, 85, 105); doc.text("Código de verificação (SHA-256)", x + 3, yy + 0.5);
  doc.setFont("courier", "normal"); doc.setFontSize(7.5); doc.setTextColor(30, 41, 59);
  hashLinhas.forEach((l, i) => doc.text(l.replace(/(.{4})/g, "$1 ").trim(), x + 3, yy + 4.3 + i * 3.8));
  doc.setFont("helvetica", "normal");
  y = Math.max(y + 40, y - 2 + altura + 6);

  const alt = Object.entries(a.alteracoes ?? {});
  if (alt.length) {
    y = paragrafo(doc, "Dados atualizados pelo cliente ao assinar",
      alt.map(([k, v]) => `${rotulos[k] ?? k}: ${v.antes || "(vazio)"} -> ${v.depois || "(vazio)"}`).join("\n"), y);
  }
  paragrafo(doc, "", "Este documento foi assinado eletronicamente. O código de verificação é calculado sobre o termo, os dados da ficha, o nome, o CPF, o desenho da assinatura, o IP, o navegador e a data/hora: qualquer alteração posterior gera um código diferente.", y);
  rodape(doc);
  return doc.output("blob");
}

/** Comprovante de venda de balcão (PDV) em bobina de 80 mm: não é documento fiscal. */
export type CupomPdf = {
  numero: number; data: string; vendedor?: string | null; unidade?: string | null;
  cliente?: { nome: string; doc?: string | null } | null;
  itens: { descricao: string; quantidade: number; valor_unitario: number }[];
  desconto: number; total: number;
  pagamentos: { rotulo: string; valor: number; pendente?: boolean }[];
  recebido_dinheiro?: number | null; troco?: number | null; observacoes?: string | null;
};

export async function pdfCupom(c: CupomPdf, cfg: Config): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const L = 80, M = 4, W = L - 2 * M;
  const qtd = (n: number) => Number(n).toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  // duas passadas: a primeira mede a altura, a segunda desenha numa bobina do tamanho certo
  const desenhar = (doc: InstanceType<typeof jsPDF>) => {
    let y = M + 2;
    const t = (s: string, x: number, opts?: Record<string, unknown>) => doc.text(textoPdf(s), x, y, opts as any);
    const linhas = (s: string, tam: number, estilo: "normal" | "bold" = "normal", alinhar: "left" | "center" = "left") => {
      doc.setFont("helvetica", estilo); doc.setFontSize(tam);
      for (const l of doc.splitTextToSize(textoPdf(s), W) as string[]) { t(l, alinhar === "center" ? L / 2 : M, { align: alinhar }); y += tam * 0.42; }
    };
    const par = (esq: string, dir: string, tam = 8, estilo: "normal" | "bold" = "normal") => {
      doc.setFont("helvetica", estilo); doc.setFontSize(tam);
      t(esq, M); t(dir, L - M, { align: "right" }); y += tam * 0.45;
    };
    const tracejado = () => { y += 1; doc.setLineDashPattern([1, 1], 0); doc.setLineWidth(0.2); doc.line(M, y, L - M, y); doc.setLineDashPattern([], 0); y += 3.5; };

    linhas(cfg.nome_fantasia || cfg.razao_social || "MF Máquinas", 11, "bold", "center");
    if (cfg.nome_fantasia && cfg.razao_social) linhas(cfg.razao_social, 7, "normal", "center");
    if (cfg.cnpj) linhas(`CNPJ ${docFormat(cfg.cnpj)}`, 7, "normal", "center");
    if (cfg.endereco) linhas([cfg.endereco, [cfg.municipio, cfg.uf].filter(Boolean).join("/")].filter(Boolean).join(" - "), 7, "normal", "center");
    const contato = [cfg.telefone && formatarTelefone(cfg.telefone), cfg.whatsapp && `WhatsApp ${formatarTelefone(cfg.whatsapp)}`].filter(Boolean).join(" · ");
    if (contato) linhas(contato, 7, "normal", "center");
    tracejado();
    linhas("COMPROVANTE DE VENDA", 10, "bold", "center");
    linhas("Não é documento fiscal", 7, "normal", "center");
    y += 1;
    par(`Pedido nº ${c.numero}`, new Date(c.data).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }));
    if (c.vendedor) linhas(`Vendedor: ${c.vendedor}`, 8);
    if (c.unidade) linhas(`Loja: ${c.unidade}`, 8);
    linhas(`Cliente: ${c.cliente?.nome ?? "Consumidor final"}${c.cliente?.doc ? ` · ${docFormat(c.cliente.doc)}` : ""}`, 8);
    tracejado();
    for (const i of c.itens) {
      linhas(i.descricao, 8, "bold");
      par(`${qtd(i.quantidade)} x ${brl(i.valor_unitario)}`, brl(r2Cupom(i.quantidade * i.valor_unitario)));
      y += 0.8;
    }
    tracejado();
    const subtotal = c.itens.reduce((s, i) => s + r2Cupom(i.quantidade * i.valor_unitario), 0);
    if (c.desconto > 0) { par("Subtotal", brl(subtotal)); par("Desconto", `- ${brl(c.desconto)}`); }
    par("TOTAL", brl(c.total), 11, "bold");
    y += 1.5;
    for (const p of c.pagamentos) par(p.pendente ? `${p.rotulo} (a pagar)` : p.rotulo, brl(p.valor));
    if (c.recebido_dinheiro && c.troco) { par("Recebido em dinheiro", brl(c.recebido_dinheiro)); par("Troco", brl(c.troco), 9, "bold"); }
    if (c.observacoes) { tracejado(); linhas(c.observacoes, 7); }
    tracejado();
    linhas("Obrigado pela preferência!", 8, "bold", "center");
    linhas("Guarde este comprovante para troca e garantia.", 7, "normal", "center");
    return y + M;
  };
  const altura = desenhar(new jsPDF({ compress: true, unit: "mm", format: [L, 1000] }));
  const doc = new jsPDF({ compress: true, unit: "mm", format: [L, Math.max(altura, 60)] });
  desenhar(doc);
  return doc.output("blob");
}
const r2Cupom = (n: number) => Math.round(n * 100) / 100;

// Bobina do caixa do PDV: cupom de abertura, relatório de movimentação e fechamento (mesma largura do cupom de venda).
export type CaixaPdf = {
  titulo: string; info: string[];
  blocos: { titulo: string; linhas: { rotulo: string; valor: string; forte?: boolean }[] }[];
  assinaturas?: string[];
};

export async function pdfCaixa(c: CaixaPdf, cfg: Config): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const L = 80, M = 4, W = L - 2 * M;
  const desenhar = (doc: InstanceType<typeof jsPDF>) => {
    let y = M + 2;
    const t = (s: string, x: number, opts?: Record<string, unknown>) => doc.text(textoPdf(s), x, y, opts as any);
    const linhas = (s: string, tam: number, estilo: "normal" | "bold" = "normal", alinhar: "left" | "center" = "left") => {
      doc.setFont("helvetica", estilo); doc.setFontSize(tam);
      for (const l of doc.splitTextToSize(textoPdf(s), W) as string[]) { t(l, alinhar === "center" ? L / 2 : M, { align: alinhar }); y += tam * 0.42; }
    };
    const par = (esq: string, dir: string, tam = 8, estilo: "normal" | "bold" = "normal") => {
      doc.setFont("helvetica", estilo); doc.setFontSize(tam);
      t(esq, M); t(dir, L - M, { align: "right" }); y += tam * 0.45;
    };
    const tracejado = () => { y += 1; doc.setLineDashPattern([1, 1], 0); doc.setLineWidth(0.2); doc.line(M, y, L - M, y); doc.setLineDashPattern([], 0); y += 3.5; };

    linhas(cfg.nome_fantasia || cfg.razao_social || "MF Máquinas", 11, "bold", "center");
    if (cfg.cnpj) linhas(`CNPJ ${docFormat(cfg.cnpj)}`, 7, "normal", "center");
    tracejado();
    linhas(c.titulo, 10, "bold", "center");
    linhas("Não é documento fiscal", 7, "normal", "center");
    y += 1;
    for (const i of c.info) linhas(i, 8);
    for (const b of c.blocos) {
      tracejado();
      linhas(b.titulo, 8, "bold");
      y += 0.5;
      for (const l of b.linhas) par(l.rotulo, l.valor, l.forte ? 9 : 8, l.forte ? "bold" : "normal");
    }
    for (const a of c.assinaturas ?? []) {
      y += 10;
      doc.setLineWidth(0.2); doc.line(M + 6, y, L - M - 6, y); y += 3.5;
      linhas(a, 7, "normal", "center");
    }
    tracejado();
    linhas(`Impresso em ${new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}`, 7, "normal", "center");
    return y + M;
  };
  const altura = desenhar(new jsPDF({ compress: true, unit: "mm", format: [L, 2000] }));
  const doc = new jsPDF({ compress: true, unit: "mm", format: [L, Math.max(altura, 60)] });
  desenhar(doc);
  return doc.output("blob");
}

// ---------------------------------------------------------------------
// Registro de qualidade REG-006 · Teste do giga: as mesmas colunas do formulário de papel (folha deitada), com o
// quadro de cabeçalho (empresa · TESTE DO GIGA · código, revisão e página) repetido em todas as folhas.
// ---------------------------------------------------------------------
export type LinhaPdfGiga = {
  data: string; maquina: string; ns: string; operador: string; funcional: string; aterramento: string; tensao: string; observacoes: string;
  /** testes reprovados (saem em vermelho) */
  reprovados: string[]; anulado: boolean;
};

export async function pdfRegistroGiga(r: { codigo: string; titulo: string; revisao: string; filtros: string; linhas: LinhaPdfGiga[] }, cfg: Config) {
  const { doc, autoTable, logo } = await novoDoc("landscape");
  const w = doc.internal.pageSize.getWidth(), h = doc.internal.pageSize.getHeight();
  const M = 10, TOPO = 8, ALT = 21;
  const xMeio = M + 70, xDir = w - M - 50;
  const COL_TESTE: Record<number, string> = { 4: "funcional", 5: "aterramento", 6: "tensao" };

  autoTable(doc, {
    startY: TOPO + ALT + 9,
    margin: { left: M, right: M, top: TOPO + ALT + 9, bottom: 14 },
    head: [
      [{ content: "Data", rowSpan: 2 }, { content: "Máquina", rowSpan: 2 }, { content: "NS", rowSpan: 2 }, { content: "Operador", rowSpan: 2 },
        { content: "Funcional", rowSpan: 2 }, { content: "Giga de Testes", colSpan: 2 }, { content: "Observações", rowSpan: 2 }],
      ["Cont. Aterram.", "Tensão Suport."],
    ],
    body: r.linhas.length
      ? r.linhas.map((l) => [l.data, l.maquina, l.ns, l.operador, l.funcional, l.aterramento, l.tensao, l.observacoes])
      : [[{ content: "Nenhum teste no período escolhido.", colSpan: 8, styles: { halign: "center", textColor: [100, 116, 139] } }]],
    theme: "grid",
    // uma máquina não se divide entre duas folhas
    rowPageBreak: "avoid",
    styles: { font: "helvetica", fontSize: 8, cellPadding: 1.6, textColor: [30, 41, 59], lineColor: [148, 163, 184], lineWidth: 0.2, valign: "middle" },
    headStyles: { fillColor: [226, 232, 240], textColor: [15, 23, 42], fontStyle: "bold", halign: "center", valign: "middle" },
    columnStyles: {
      0: { cellWidth: 24 }, 1: { cellWidth: 44 }, 2: { cellWidth: 26, fontStyle: "bold" }, 3: { cellWidth: 32 },
      4: { cellWidth: 20, halign: "center" }, 5: { cellWidth: 30, halign: "center" }, 6: { cellWidth: 34, halign: "center" },
    },
    // reprovado em vermelho; lançamento anulado apagado (fica no histórico)
    didParseCell: (c: any) => {
      if (c.section !== "body") return;
      const l = r.linhas[c.row.index];
      if (!l) return;
      if (l.anulado) { c.cell.styles.textColor = [148, 163, 184]; return; }
      const teste = COL_TESTE[c.column.index];
      if (teste && l.reprovados.includes(teste)) { c.cell.styles.textColor = [200, 30, 30]; c.cell.styles.fontStyle = "bold"; }
    },
  });

  let y = (doc as any).lastAutoTable.finalY + 12;
  if (y > h - 22) { doc.addPage(); y = TOPO + ALT + 18; }
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(30, 41, 59);
  doc.text("Verificado por: ________________________________________", M, y);
  doc.text("Data: ____/____/________", M + 130, y);

  // quadro do cabeçalho e rodapé em todas as folhas
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(71, 85, 105); doc.setLineWidth(0.3);
    doc.rect(M, TOPO, w - 2 * M, ALT);
    doc.line(xMeio, TOPO, xMeio, TOPO + ALT);
    doc.line(xDir, TOPO, xDir, TOPO + ALT);
    doc.line(xDir, TOPO + ALT / 3, w - M, TOPO + ALT / 3);
    doc.line(xDir, TOPO + (2 * ALT) / 3, w - M, TOPO + (2 * ALT) / 3);
    if (logo) doc.addImage(logo, "PNG", M + 2, TOPO + 2.5, 16, 16);
    doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold"); doc.setFontSize(10);
    const nome = (doc.splitTextToSize(cfg.nome_fantasia || cfg.razao_social || "", xMeio - M - 23) as string[]).slice(0, 2);
    doc.text(nome, M + 20, TOPO + (nome.length > 1 ? 9 : 12));
    doc.setFontSize(17);
    doc.text(r.titulo, (xMeio + xDir) / 2, TOPO + ALT / 2 + 2.2, { align: "center" });
    doc.setFontSize(9);
    doc.text(`Código: ${r.codigo}`, xDir + 3, TOPO + 4.9);
    doc.setFont("helvetica", "normal");
    doc.text(r.revisao, xDir + 3, TOPO + ALT / 3 + 4.9);
    doc.text(`Página ${i} de ${total}`, xDir + 3, TOPO + (2 * ALT) / 3 + 4.9);
    doc.setFont("helvetica", "bold"); doc.setFontSize(10);
    doc.text("Resultados", M, TOPO + ALT + 6);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...CINZA);
    doc.text(r.filtros, M, h - 6);
    doc.text(`Emitido em ${new Date().toLocaleString("pt-BR")} pelo ERP`, w - M, h - 6, { align: "right" });
  }
  return doc.output("blob");
}

/** Declaração de conteúdo no modelo dos Correios (sem NF) e a etiqueta com destinatário e remetente.
 *  Com nota fiscal sai só a etiqueta com o número da NF (a DANFE vai junto e substitui a declaração). */
export async function pdfEnvioCorreios(d: import("./correios").Declaracao) {
  const { TEXTO_DECLARACAO, cepFormatado, linhaEndereco, totaisDeclaracao } = await import("./correios");
  const { doc, autoTable } = await novoDoc();
  const w = doc.internal.pageSize.getWidth();
  const docTxt = (x: string | null) => (x ? docFormat(x) : "");
  const preto = () => doc.setTextColor(15, 23, 42);

  if (!d.notaFiscal) {
    doc.setFont("helvetica", "bold"); doc.setFontSize(15); preto();
    doc.text("DECLARAÇÃO DE CONTEÚDO", w / 2, 16, { align: "center" });
    // remetente e destinatário lado a lado
    const caixa = (titulo: string, e: import("./correios").Endereco, x: number, larg: number) => {
      doc.setDrawColor(100, 116, 139); doc.rect(x, 22, larg, 44);
      doc.setFillColor(226, 232, 240); doc.rect(x, 22, larg, 6, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); preto(); doc.text(titulo, x + 2, 26.2);
      const linhas: [string, string][] = [["NOME", e.nome], ["ENDEREÇO", linhaEndereco(e)], ["CIDADE / UF", [e.municipio, e.uf].filter(Boolean).join(" / ")],
        ["CEP", cepFormatado(e.cep)], ["CPF/CNPJ", docTxt(e.doc)]];
      let y = 32;
      for (const [rot, val] of linhas) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(6.5); doc.setTextColor(...CINZA); doc.text(rot, x + 2, y);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); preto();
        const t = doc.splitTextToSize(val || "", larg - 4).slice(0, 2); doc.text(t, x + 2, y + 3.4);
        y += t.length > 1 ? 10.5 : 7;
      }
    };
    const larg = (w - 24 - 4) / 2;
    caixa("REMETENTE", d.remetente, 12, larg);
    caixa("DESTINATÁRIO", d.destinatario, 12 + larg + 4, larg);

    const itens = d.itens.filter((i) => i.conteudo.trim());
    const tot = totaisDeclaracao(itens);
    autoTable(doc, {
      startY: 72, margin: { left: 12, right: 12 },
      head: [[{ content: "IDENTIFICAÇÃO DOS BENS", colSpan: 4, styles: { halign: "center" } }], ["ITEM", "CONTEÚDO", "QUANT.", "VALOR (R$)"]],
      body: [...itens.map((i, k) => [String(k + 1), i.conteudo, String(i.quantidade), brl((Number(i.quantidade) || 0) * (Number(i.valor) || 0))]),
        ...Array.from({ length: Math.max(0, 6 - itens.length) }, () => ["", "", "", ""])],
      foot: [[{ content: "TOTAIS", colSpan: 2 }, String(tot.quantidade), brl(tot.valor)],
        [{ content: "PESO TOTAL (kg)", colSpan: 2 }, { content: d.pesoKg ? String(d.pesoKg).replace(".", ",") : "", colSpan: 2 }]],
      theme: "grid", styles: { fontSize: 8.5, cellPadding: 1.6, lineColor: [100, 116, 139], textColor: [15, 23, 42] },
      headStyles: { fillColor: [226, 232, 240], textColor: [15, 23, 42], fontStyle: "bold" },
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold" },
      columnStyles: { 0: { cellWidth: 14, halign: "center" }, 2: { cellWidth: 22, halign: "center" }, 3: { cellWidth: 32, halign: "right" } },
    });
    let y = (doc as any).lastAutoTable.finalY + 6;
    doc.setFillColor(226, 232, 240); doc.rect(12, y, w - 24, 6, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(9); preto(); doc.text("DECLARAÇÃO", w / 2, y + 4.2, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.3);
    const texto = doc.splitTextToSize(TEXTO_DECLARACAO, w - 28);
    doc.text(texto, 14, y + 11);
    y += 12 + texto.length * 3.7 + 8;
    doc.text(d.cidadeData, 14, y);
    doc.line(w - 100, y + 12, w - 14, y + 12);
    doc.setFontSize(7.5); doc.text("Assinatura do Declarante/Remetente", w - 57, y + 16, { align: "center" });
    doc.setFontSize(7); doc.setTextColor(...CINZA);
    doc.text(doc.splitTextToSize("OBSERVAÇÃO: Constitui crime contra a ordem tributária suprimir ou reduzir tributo, ou contribuição social e qualquer acessório (Lei 8.137/90, art. 1º, V).", w - 28), 14, y + 24);
    doc.addPage();
  }

  // etiqueta: destinatário grande, remetente embaixo
  const bloco = (titulo: string, e: import("./correios").Endereco, y: number, grande: boolean) => {
    doc.setDrawColor(15, 23, 42); doc.setLineWidth(grande ? 0.6 : 0.3); doc.rect(12, y, w - 24, grande ? 62 : 42);
    doc.setFont("helvetica", "bold"); doc.setFontSize(grande ? 11 : 8); doc.setTextColor(...CINZA); doc.text(titulo, 17, y + 7);
    preto(); doc.setFontSize(grande ? 17 : 11); doc.text(doc.splitTextToSize(e.nome, w - 34).slice(0, 2), 17, y + (grande ? 16 : 13));
    doc.setFont("helvetica", "normal"); doc.setFontSize(grande ? 13 : 9.5);
    const base = y + (grande ? 28 : 21), passo = grande ? 7 : 5;
    doc.text(doc.splitTextToSize(linhaEndereco(e), w - 34).slice(0, 2), 17, base);
    doc.text([e.municipio, e.uf].filter(Boolean).join(" / "), 17, base + passo * 1.6);
    doc.setFont("helvetica", "bold"); doc.text(`CEP ${cepFormatado(e.cep)}`, 17, base + passo * 2.8);
    doc.setFont("helvetica", "normal"); doc.setFontSize(grande ? 10 : 8.5);
    doc.text([e.telefone && `Tel. ${formatarTelefone(e.telefone)}`, e.doc && docTxt(e.doc)].filter(Boolean).join("   ·   "), 17, base + passo * 3.9);
  };
  bloco("DESTINATÁRIO", d.destinatario, 14, true);
  bloco("REMETENTE", d.remetente, 82, false);
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); preto();
  doc.text(d.notaFiscal ? `Vai com a NF-e nº ${d.notaFiscal} (DANFE dentro do pacote)` : "Vai com a declaração de conteúdo (fora do pacote)", 12, 134);
  doc.setLineDashPattern([2, 2], 0); doc.setDrawColor(...CINZA); doc.line(0, 142, w, 142); doc.setLineDashPattern([], 0);
  return doc.output("blob");
}
