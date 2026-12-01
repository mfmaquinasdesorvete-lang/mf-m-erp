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
function valorDoRotulo(linhas: unknown[][], l: number, c: number, rotulo: RegExp): string {
  // o texto depois do rótulo na mesma célula ("CFOP: 5202", "Natureza da operação - Devolução de compra")
  const celula = txt(linhas[l][c]);
  const m = new RegExp(rotulo.source, "i").exec(norm(celula));
  const resto = m ? celula.slice(m.index + m[0].length).replace(/^[^:\-–]*?[:\-–]\s*/, "").trim() : "";
  if (resto) return resto;
  for (let k = c + 1; k < (linhas[l]?.length ?? 0); k++) if (txt(linhas[l][k])) return txt(linhas[l][k]);
  for (let k = l + 1; k < Math.min(linhas.length, l + 4); k++) if (txt(linhas[k]?.[c])) return txt(linhas[k][c]);
  return "";
}

export function lerModeloDevolucao(linhas: unknown[][], itensNota: ItemNota[]): ModeloLido {
  // "as" para o TypeScript não fixar null: os valores são preenchidos dentro do forEach
  let cfop = null as string | null, natureza = null as string | null, informacoes = null as string | null;
  let cabecalho = null as { linha: number; codigo: number; qtd: number; descricao: number } | null;

  linhas.forEach((linha, l) => (linha ?? []).forEach((cel, c) => {
    const n = norm(cel);
    if (!n) return;
    if (!cfop && ROTULO_CFOP.test(n)) {
      // o número vem depois da palavra CFOP, na mesma célula ou ao lado ("5.202" também vale)
      const m = /\b([1-7])\.?(\d{3})\b/.exec(norm(valorDoRotulo(linhas, l, c, ROTULO_CFOP)));
      if (m) cfop = m[1] + m[2];
    }
    if (!natureza && ROTULO_NATUREZA.test(n)) natureza = valorDoRotulo(linhas, l, c, ROTULO_NATUREZA) || null;
    if (!informacoes && ROTULO_INFO.test(n)) informacoes = valorDoRotulo(linhas, l, c, ROTULO_INFO) || null;
    // cabeçalho da tabela de itens: uma linha com "código" e "quantidade"
    if (!cabecalho && /^C(O|Ó)D/.test(n)) {
      const qtd = (linha ?? []).findIndex((x) => /^(QTD|QUANT|QTDE)/.test(norm(x)));
      if (qtd >= 0) cabecalho = { linha: l, codigo: c, qtd, descricao: (linha ?? []).findIndex((x) => /^(DESCRI|PRODUTO|ITEM)/.test(norm(x))) };
    }
  }));

  const itens: ModeloLido["itens"] = [];
  const naoAchados: string[] = [];
  const porCodigo = new Map(itensNota.filter((i) => soCodigo(i.codigo)).map((i) => [soCodigo(i.codigo), i]));
  const acharItem = (codigo: unknown, descricao: unknown) => {
    const pc = porCodigo.get(soCodigo(codigo));
    if (pc) return pc;
    const d = norm(descricao);
    return d.length >= 6 ? itensNota.find((i) => norm(i.descricao) === d || norm(i.descricao).startsWith(d) || d.startsWith(norm(i.descricao))) : undefined;
  };
  const somar = (item: ItemNota, quantidade: number, linha: string) => {
    const ja = itens.find((x) => x.numero === item.numero);
    if (ja) ja.quantidade += quantidade; else itens.push({ numero: item.numero, quantidade, linha });
  };

  if (cabecalho) {
    const h = cabecalho;
    for (let l = h.linha + 1; l < linhas.length; l++) {
      const linha = linhas[l] ?? [];
      const codigo = linha[h.codigo], q = numeroPlanilha(linha[h.qtd]);
      if (!txt(codigo) && !(q > 0)) continue;
      if (!(q > 0)) continue;
      const item = acharItem(codigo, h.descricao >= 0 ? linha[h.descricao] : "");
      if (item) somar(item, q, txt(codigo));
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
  const wb = XLSX.read(new Uint8Array(await arquivo.arrayBuffer()), { type: "array" });
  for (const nome of wb.SheetNames) {
    const linhas = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[nome], { header: 1, blankrows: false, defval: "" });
    if (linhas.some((l) => l.some((c) => txt(c)))) return linhas;
  }
  return [];
}
