// Operações a partir da nota original (tela "NF de devolução"): devolução, remessa para conserto e retorno de conserto.
// Sem dependências: a tela (DevolucaoModal) e o servidor (nfe-devolucao-emissao) usam as mesmas regras.
/** O que dá para fazer a partir da nota: devolver, mandar para conserto (5915) ou devolver o que veio para conserto (5916). */
export type OperacaoDevolucao = "devolucao" | "conserto" | "retorno_conserto";

export const OPERACOES_DEVOLUCAO: Record<OperacaoDevolucao, { rotulo: string; natureza: string | null; cfop: string | null; ajuda: string }> = {
  devolucao: { rotulo: "Devolução", natureza: null, cfop: null,
    ajuda: "Devolve a mercadoria (toda ou parte): os impostos acompanham a nota original na proporção devolvida e o estoque acerta sozinho." },
  conserto: { rotulo: "Remessa para conserto", natureza: "Remessa para conserto", cfop: "915",
    ajuda: "Manda a peça para o fornecedor consertar (CFOP 5915 no estado, 6915 fora). A peça volta com a nota de retorno do fornecedor (5916/6916)." },
  retorno_conserto: { rotulo: "Retorno de conserto", natureza: "Retorno de mercadoria recebida para conserto", cfop: "916",
    ajuda: "Devolve o que a MF recebeu para consertar (CFOP 5916 no estado, 6916 fora), referenciando a nota de remessa recebida." },
};

/** Operações que a nota permite: a de venda só tem devolução; a de compra também conserto; retorno só se ela veio para conserto. */
export function operacoesDaNota(tipo: "venda" | "compra", cfopsOriginais: string[]): OperacaoDevolucao[] {
  if (tipo === "venda") return ["devolucao"];
  const veioParaConserto = cfopsOriginais.some((c) => /^[567]915$/.test(c));
  return veioParaConserto ? ["retorno_conserto", "devolucao", "conserto"] : ["devolucao", "conserto"];
}

/** CFOP da operação de conserto pelo destino (5 no estado, 6 fora). */
export const cfopConserto = (op: Exclude<OperacaoDevolucao, "devolucao">, interestadual: boolean) =>
  (interestadual ? "6" : "5") + OPERACOES_DEVOLUCAO[op].cfop;

/** Final do CFOP (sem o 1º dígito) que cada operação aceita. Devolução: qualquer um menos os de conserto. */
const FINAIS_CONSERTO = ["915", "916"];

/**
 * O CFOP digitado bate com a nota? Confere: 4 números; saída (5/6/7) ou entrada (1/2/3); o 1º dígito pelo destino
 * (mesmo estado 5/1, outro 6/2) ou, na devolução de venda, pelo CFOP da venda original (5→1, 6→2, 7→3); e o final pela
 * operação (conserto x915, retorno x916, devolução nenhum dos dois). Devolve o problema ou null.
 */
export function problemaCfop(cfop: string, opc: { saida: boolean; interestadual: boolean; operacao?: OperacaoDevolucao; cfopOriginal?: string | null }): string | null {
  if (!/^\d{4}$/.test(cfop)) return `CFOP ${cfop || "(vazio)"} inválido: são 4 números`;
  const d = cfop[0];
  if (opc.saida && !["5", "6", "7"].includes(d)) return `CFOP ${cfop} é de entrada; esta nota é de saída (começa com 5 no estado ou 6 para outro estado)`;
  if (!opc.saida && !["1", "2", "3"].includes(d)) return `CFOP ${cfop} é de saída; esta nota é de entrada (começa com 1 no estado ou 2 de outro estado)`;
  const op = opc.operacao ?? "devolucao";
  const fim = cfop.slice(1);
  if (op !== "devolucao" && fim !== OPERACOES_DEVOLUCAO[op].cfop) {
    return `CFOP ${cfop} não é de ${OPERACOES_DEVOLUCAO[op].rotulo.toLowerCase()}: use ${d === "7" ? d : opc.interestadual ? "6" : "5"}${OPERACOES_DEVOLUCAO[op].cfop}`;
  }
  if (op === "devolucao" && FINAIS_CONSERTO.includes(fim)) return `CFOP ${cfop} é de conserto: para mandar ou devolver conserto escolha a opção de conserto`;
  if (d === "7" || d === "3") return null; // exterior
  // devolução de venda espelha a venda: o 1º dígito segue o CFOP original (5→1, 6→2), não o endereço de hoje
  const daOriginal = !opc.saida && opc.cfopOriginal ? ({ "5": "1", "6": "2", "7": "3" } as Record<string, string>)[opc.cfopOriginal[0]] : undefined;
  if (daOriginal) return d === daOriginal ? null : `CFOP ${cfop}: a venda original saiu com ${opc.cfopOriginal}, a devolução começa com ${daOriginal} (${daOriginal}${fim})`;
  const certo = opc.saida ? (opc.interestadual ? "6" : "5") : (opc.interestadual ? "2" : "1");
  if (d !== certo) return `CFOP ${cfop}: ${opc.interestadual ? "o destinatário é de outro estado" : "o destinatário é do mesmo estado"}, o CFOP começa com ${certo} (${certo}${fim})`;
  return null;
}
