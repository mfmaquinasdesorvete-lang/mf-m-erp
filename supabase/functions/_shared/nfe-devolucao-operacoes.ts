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

/** O CFOP digitado bate com a nota? Saída 5/6/7 e entrada 1/2/3, e o estado (mesmo estado 5/1, outro 6/2). Devolve o problema ou null. */
export function problemaCfop(cfop: string, opc: { saida: boolean; interestadual: boolean }): string | null {
  if (!/^\d{4}$/.test(cfop)) return `CFOP ${cfop || "(vazio)"} inválido: são 4 números`;
  const d = cfop[0];
  if (opc.saida && !["5", "6", "7"].includes(d)) return `CFOP ${cfop} é de entrada; esta nota é de saída (começa com 5 no estado ou 6 para outro estado)`;
  if (!opc.saida && !["1", "2", "3"].includes(d)) return `CFOP ${cfop} é de saída; esta nota é de entrada (começa com 1 no estado ou 2 de outro estado)`;
  if (d === "7" || d === "3") return null; // exterior
  const certo = opc.saida ? (opc.interestadual ? "6" : "5") : (opc.interestadual ? "2" : "1");
  if (d !== certo) return `CFOP ${cfop}: ${opc.interestadual ? "o destinatário é de outro estado" : "o destinatário é do mesmo estado"}, o CFOP começa com ${certo} (${certo}${cfop.slice(1)})`;
  return null;
}
