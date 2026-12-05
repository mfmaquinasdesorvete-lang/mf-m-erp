// Modelo de NF de devolução que o fornecedor manda em planilha (Excel/CSV): lê o CFOP, a natureza da operação,
// o texto que ele pede nas informações adicionais e os itens/quantidades, e casa os itens com os da nota original.
// É só uma prévia: a tela mostra o que achou e a pessoa confere e ajusta antes de emitir.

export type ItemNota = { numero: number; codigo: string; descricao: string; disponivel: number };
export type ModeloLido = {
  cfop: string | null; natureza: string | null; informacoes: string | null;
  itens: { numero: number; quantidade: number; linha: string }[];
  naoAchados: string[];
};

const txt = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim();
const norm = (v: unknown) => txt(v).toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const soCodigo = (v: unknown) => norm(v).replace(/[^A-Z0-9]/g, "");
/** "1.234,5" | "1234.5" | 3 → número; texto sem número → NaN. */
export function numeroPlanilha(v: unknown): number {
  if (typeof v === "number") return v;
  const s = txt(v).replace(/[^\d.,-]/g, "");
  if (!s) return NaN;
  const br = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  return Number(br);
}

const ROTULO_CFOP = /\bCFOP\b/;
const ROTULO_NATUREZA = /NATUREZA(\s+D[AE]\s+OPERACAO)?/;
const ROTULO_INFO = /(INFORMAC(OES|AO)\s+(COMPLEMENTAR|ADICIONA)\w*|DADOS\s+ADICIONAIS|OBSERVAC(OES|AO)|INF\.?\s*COMPL\w*)/;

/** Valor de um rótulo: o resto da própria célula ("CFOP: 5202") ou a próxima célula preenchida à direita ou abaixo. */
function valorDoRotulo(linhas: unknown[][], l: number, c: number, rotulo: RegExp, aceita: (s: string) => boolean = () => true, abaixo = 4): string {
  // o texto depois do rótulo na mesma célula ("CFOP: 5202", "Natureza da operação - Devolução de compra")
  const celula = txt(linhas[l][c]);
  const m = new RegExp(rotulo.source, "i").exec(norm(celula));
  const resto = m ? celula.slice(m.index + m[0].length).replace(/^[^:\-–]*?[:\-–]\s*/, "").trim() : "";
  if (resto && aceita(resto)) return resto;
  // a célula preenchida logo à direita (só a primeira: mais adiante já é outra coisa da planilha)
  for (let k = c + 1; k < (linhas[l]?.length ?? 0); k++) {
    if (!txt(linhas[l][k])) continue;
    if (aceita(txt(linhas[l][k]))) return txt(linhas[l][k]);
    break;
  }
  // embaixo: na mesma coluna e, nas 2 linhas logo abaixo, até 3 colunas para os lados (células mescladas mudam a coluna)
  for (let k = l + 1; k < Math.min(linhas.length, l + 1 + abaixo); k++) {
    const desvios = k <= l + 2 ? [0, -1, 1, -2, 2, -3, 3] : [0];
    for (const d of desvios) {
      const v = txt(linhas[k]?.[c + d]);
      if (v && aceita(v)) return v;
    }
  }
  return "";
}

export function lerModeloDevolucao(linhas: unknown[][], itensNota: ItemNota[]): ModeloLido {
  // "as" para o TypeScript não fixar null: os valores são preenchidos dentro do forEach
  let cfop = null as string | null, natureza = null as string | null, informacoes = null as string | null;
  let cabecalho = null as { linha: number; codigo: number; qtd: number; descricao: number } | null;

  linhas.forEach((linha, l) => (linha ?? []).forEach((cel, c) => {
    const n = norm(cel);
    // rótulo é célula curta: um parágrafo que cita "informações complementares" não é o campo
    if (!n || n.length > 100) return;
    if (!cfop && ROTULO_CFOP.test(n)) {
      // o número vem depois da palavra CFOP, na mesma célula ou ao lado ("5.202" também vale)
      // ao lado ou abaixo (rótulos em cima e valores embaixo, ou CFOP como coluna da tabela de itens)
      const ehCfop = (v: string) => /\b[1-7]\.?\d{3}\b/.test(norm(v));
      const m = /\b([1-7])\.?(\d{3})\b/.exec(norm(valorDoRotulo(linhas, l, c, ROTULO_CFOP, ehCfop, 50)));
      if (m) cfop = m[1] + m[2];
    }
    // a célula ao lado pode ser outro rótulo (rótulos numa linha, valores embaixo): aí o valor está embaixo
    const naoRotulo = (v: string) => ![ROTULO_CFOP, ROTULO_NATUREZA, ROTULO_INFO].some((r) => r.test(norm(v)));
    // a natureza é texto (pelo menos 3 letras): um número ao lado é de outra tabela da planilha
    if (!natureza && ROTULO_NATUREZA.test(n)) natureza = valorDoRotulo(linhas, l, c, ROTULO_NATUREZA, (v) => naoRotulo(v) && /[A-Z]{3}/.test(norm(v))) || null;
    if (!informacoes && ROTULO_INFO.test(n)) informacoes = valorDoRotulo(linhas, l, c, ROTULO_INFO, naoRotulo) || null;
    // cabeçalho da tabela de itens: uma linha com "código" e "quantidade"
    if (!cabecalho && /^C(O|Ó)D/.test(n)) {
      // a coluna da quantidade que volta ("Qtd a devolver"), não a da nota original ("Qtd NF")
      const cab = (linha ?? []).map((x) => norm(x));
      const ehQtd = (h: string) => /^(QTD|QUANT|QTDE)/.test(h);
      let qtd = cab.findIndex((h) => ehQtd(h) && /(DEVOLV|RETORN|REMESS|ENVIA|CONSERT)/.test(h));
      if (qtd < 0) qtd = cab.findIndex((h) => ehQtd(h) && !/\b(NF|NFE|NOTA|ORIGINAL|FATURAD|COMPRAD|VENDID)\b/.test(h));
      if (qtd < 0) qtd = cab.findIndex(ehQtd);
      if (qtd >= 0) cabecalho = { linha: l, codigo: c, qtd, descricao: (linha ?? []).findIndex((x) => /^(DESCRI|PRODUTO|ITEM)/.test(norm(x))) };
    }
  }));

  const itens: ModeloLido["itens"] = [];
  const naoAchados: string[] = [];
  // o mesmo produto pode estar em mais de uma linha da nota (preço ou lote diferente): a quantidade é repartida
  const porCodigo = new Map<string, ItemNota[]>();
  for (const i of itensNota) { const k = soCodigo(i.codigo); if (k) porCodigo.set(k, [...(porCodigo.get(k) ?? []), i]); }
  const acharItens = (codigo: unknown, descricao: unknown): ItemNota[] => {
    const pc = porCodigo.get(soCodigo(codigo));
    if (pc) return pc;
    const d = norm(descricao);
    return d.length >= 6 ? itensNota.filter((i) => norm(i.descricao) === d || norm(i.descricao).startsWith(d) || d.startsWith(norm(i.descricao))) : [];
  };
  const somar = (lista: ItemNota[], quantidade: number, linha: string) => {
    let resto = quantidade;
    lista.forEach((item, k) => {
      const ja = itens.find((x) => x.numero === item.numero);
      const posto = ja?.quantidade ?? 0;
      // cada linha recebe até o disponível dela; o que sobrar fica na última (a tela avisa que passou)
      const q = k === lista.length - 1 ? resto : Math.max(0, Math.min(resto, item.disponivel - posto));
      if (q <= 0) return;
      resto -= q;
      if (ja) ja.quantidade += q; else itens.push({ numero: item.numero, quantidade: q, linha });
    });
  };

  if (cabecalho) {
    const h = cabecalho;
    for (let l = h.linha + 1; l < linhas.length; l++) {
      const linha = linhas[l] ?? [];
      const codigo = linha[h.codigo], q = numeroPlanilha(linha[h.qtd]);
      if (!txt(codigo) && !(q > 0)) continue;
      if (!(q > 0)) continue;
      const lista = acharItens(codigo, h.descricao >= 0 ? linha[h.descricao] : "");
      if (lista.length) somar(lista, q, txt(codigo));
      else naoAchados.push([txt(codigo), h.descricao >= 0 ? txt(linha[h.descricao]) : ""].filter(Boolean).join(" · "));
    }
  } else {
    // sem cabeçalho: linha que tem o código de um item da nota e um número depois dele
    for (const linha of linhas) {
      const cels = linha ?? [];
      const k = cels.findIndex((x) => porCodigo.has(soCodigo(x)));
      if (k < 0) continue;
      const q = cels.slice(k + 1).map(numeroPlanilha).find((x) => x > 0 && x < 1e6);
      if (q) somar(porCodigo.get(soCodigo(cels[k]))!, q, txt(cels[k]));
    }
  }
  return { cfop, natureza: natureza ? natureza.slice(0, 60) : null, informacoes: informacoes ? informacoes.slice(0, 1000) : null, itens, naoAchados };
}

/** Lê a planilha (xlsx, xls, csv) e devolve as linhas da primeira aba que tem conteúdo. */
export async function linhasDaPlanilha(arquivo: File): Promise<unknown[][]> {
  const XLSX = await import("xlsx");
  // raw: o CSV chega como texto (sem trocar vírgula decimal por milhar nem código por número); xlsx/ods não mudam
  const wb = XLSX.read(new Uint8Array(await arquivo.arrayBuffer()), { type: "array", raw: true });
  for (const nome of wb.SheetNames) {
    const linhas = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[nome], { header: 1, blankrows: false, defval: "" });
    if (linhas.some((l) => l.some((c) => txt(c)))) return linhas;
  }
  return [];
}

// ---------------------------------------------------------------------
// Modelo de nota inteira (nota direta: garantia, remessa…), sem nota original para casar os itens
// ---------------------------------------------------------------------
export type LinhaModeloNota = {
  codigo: string; descricao: string; ncm: string | null; quantidade: number; valor_unitario: number;
  origem: number | null; icms_cst: string | null; icms_aliquota: number | null; icms_base: number | null;
};
export type ModeloNota = { cfop: string | null; natureza: string | null; informacoes: string | null; cnpj: string | null; itens: LinhaModeloNota[] };

const CSTS_ICMS = ["00", "10", "20", "30", "40", "41", "50", "51", "60", "70", "90"];
/** "200/2900" → origem 2, CST 00; "00" → CST 00; "041" → origem 0, CST 41. CSOSN (Simples) não serve para a MF. */
export function cstDaPlanilha(v: unknown): { origem: number | null; cst: string | null } {
  const s = txt(v).split(/[/\s]/)[0].replace(/\D/g, "");
  if (s.length === 2 && CSTS_ICMS.includes(s)) return { origem: null, cst: s };
  if (s.length === 3 && CSTS_ICMS.includes(s.slice(1)) && Number(s[0]) <= 8) return { origem: Number(s[0]), cst: s.slice(1) };
  return { origem: null, cst: null };
}

/** Lê a planilha-modelo de uma nota (CFOP, natureza, texto, CNPJ do destinatário e a tabela de itens). */
export function lerModeloNota(linhas: unknown[][]): ModeloNota {
  const base = lerModeloDevolucao(linhas, []);
  let cnpj = null as string | null;
  let cab = null as { linha: number; col: Record<string, number> } | null;
  linhas.forEach((linha, l) => (linha ?? []).forEach((cel, c) => {
    const n = norm(cel);
    if (!cnpj && /\bCNPJ\b/.test(n)) {
      const v = valorDoRotulo(linhas, l, c, /\bCNPJ\b/, (x) => x.replace(/\D/g, "").length === 14, 6);
      if (v) cnpj = v.replace(/\D/g, "");
    }
    if (!cab && /^C(O|Ó)D/.test(n)) {
      const h = (linha ?? []).map((x) => norm(x));
      const achar = (re: RegExp) => h.findIndex((x) => re.test(x));
      const qtd = achar(/^(QTD|QUANT|QTDE)/);
      if (qtd >= 0) cab = { linha: l, col: {
        codigo: c, qtd, descricao: achar(/^(DESCRI|PRODUTO)/), ncm: achar(/NCM/), cst: achar(/^(CST|CSOSN)/),
        unit: achar(/(UNIT|PRECO|PREÇO)/), base: achar(/^(BC|BASE)\b.*ICMS|^BC\s*ICMS|^BC$/), aliq: achar(/AL[IÍ]Q.*ICMS/),
      } };
    }
  }));
  const itens: LinhaModeloNota[] = [];
  if (cab) {
    const { linha: h, col } = cab;
    for (let l = h + 1; l < linhas.length; l++) {
      const r = linhas[l] ?? [];
      const codigo = txt(r[col.codigo]);
      if (/^TOTAL/.test(norm(codigo))) break;
      const q = numeroPlanilha(r[col.qtd]);
      const descricao = col.descricao >= 0 ? txt(r[col.descricao]) : "";
      if (!(q > 0) || (!codigo && !descricao)) continue;
      const cst = col.cst >= 0 ? cstDaPlanilha(r[col.cst]) : { origem: null, cst: null };
      const aliqBruta = col.aliq >= 0 ? numeroPlanilha(r[col.aliq]) : NaN;
      const base = col.base >= 0 ? numeroPlanilha(r[col.base]) : NaN;
      const ncm = col.ncm >= 0 ? txt(r[col.ncm]).replace(/\D/g, "") : "";
      itens.push({
        codigo, descricao, ncm: ncm.length === 8 ? ncm : null, quantidade: q,
        valor_unitario: col.unit >= 0 && numeroPlanilha(r[col.unit]) >= 0 ? numeroPlanilha(r[col.unit]) : 0,
        origem: cst.origem, icms_cst: cst.cst,
        // 0,17 na planilha é 17%
        icms_aliquota: Number.isFinite(aliqBruta) ? (aliqBruta > 0 && aliqBruta < 1 ? Math.round(aliqBruta * 10000) / 100 : aliqBruta) : null,
        icms_base: Number.isFinite(base) && base > 0 ? base : null,
      });
    }
  }
  return { cfop: base.cfop, natureza: base.natureza, informacoes: base.informacoes, cnpj, itens };
}
