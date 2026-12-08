// Configurações → Inteligência artificial: o interruptor que desliga todas as IAs do ERP na hora (incidente), o modelo
// econômico nas IAs que só leem e preenchem, quanto a IA custou neste mês (estimado pela tabela da Anthropic) e o
// registro de cada uso da IA (quem, quando, qual IA, o que pediu e se deu certo). Requisitos da pesquisa da Lynn.
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Power, PowerOff } from "lucide-react";
import { Button, Carregando, Vazio } from "@/components/ui";
import { callFunction, supabase } from "@/lib/supabase";
import { useConfig } from "@/lib/useConfig";
import { dataHoraBR } from "@/lib/format";
import { notify, notifyError } from "@/lib/notify";
import { porcentagemReaproveitada } from "../../../supabase/functions/_shared/ia-custo";
import { Bloco, CabecalhoSecao, secaoPorId } from "./comum";

type Registro = {
  id: number; criado_em: string; user_nome: string | null; funcao: string; acao: string; resumo: string | null; modelo: string | null; ok: boolean; erro: string | null;
  tokens_entrada: number | null; tokens_cache: number | null; tokens_cache_gravados: number | null; tokens_saida: number | null; custo_usd: number | null;
};
type CustoFuncao = { funcao: string; usos: number; erros: number; custo_usd: number; tokens_entrada: number; tokens_cache: number; tokens_cache_gravados: number; tokens_saida: number; modelos: string | null };
const NOME_IA: Record<string, string> = {
  "ia-voz": "Anotar por voz", "ia-busca": "Perguntar à IA", "ia-manutencao": "Dúvida de manutenção", "ia-acao": "Pedir uma ação",
  "ia-cliente": "Preencher cliente", "ia-produto": "Preencher produto e notas", "ia-orcamento": "Montar orçamento", "ia-texto": "Escrever no WhatsApp",
  "ia-titulos": "Analisar contas a pagar", "ia-resumo": "Resumir documento", "ia-busca-docs": "Achar pelo assunto",
  "ia-ditado": "Teclado de ditado",
};
/** IAs que só leem e preenchem: usam o modelo econômico quando o interruptor está ligado. */
const IAS_LEVES = ["ia-cliente", "ia-produto", "ia-orcamento", "ia-resumo", "ia-busca-docs", "ia-ditado"];
const usd = (v: number | null | undefined) => `US$ ${Number(v ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: Math.abs(Number(v ?? 0)) < 0.1 ? 4 : 2 })}`;

export function ConfigIa() {
  const s = secaoPorId("ia")!;
  const qc = useQueryClient();
  const { data: cfg } = useConfig();
  const [motivo, setMotivo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const ligada = cfg?.ia_ligada !== false;
  const leve = cfg?.ia_modelo_leve !== false;
  const chave = useQuery({ queryKey: ["ia", "situacao"], queryFn: () => callFunction<{ configurada: boolean }>("ia-produto", { acao: "situacao" }), retry: false });
  const { data: registros = [], isLoading } = useQuery({
    queryKey: ["ia_registros"],
    queryFn: async () => {
      const { data, error } = await supabase.from("ia_registros").select("*").order("criado_em", { ascending: false }).limit(200);
      if (error) throw error;
      return data as Registro[];
    },
  });
  const custo = useQuery({
    queryKey: ["ia_custo_mes"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("ia_custo_mes");
      if (error) throw error;
      return (data ?? []) as CustoFuncao[];
    },
  });
  const linhas = custo.data ?? [];
  const total = linhas.reduce((a, l) => a + Number(l.custo_usd), 0);
  const somaEntrada = linhas.reduce((a, l) => a + Number(l.tokens_entrada), 0);
  const somaCache = linhas.reduce((a, l) => a + Number(l.tokens_cache), 0);
  const somaGravado = linhas.reduce((a, l) => a + Number(l.tokens_cache_gravados), 0);

  async function alternar() {
    setSalvando(true);
    const { error } = await supabase.rpc("ia_ligar", { p_ligada: !ligada, p_motivo: ligada ? motivo : null });
    setSalvando(false);
    if (error) { notifyError(error); return; }
    setMotivo("");
    qc.invalidateQueries({ queryKey: ["configuracoes"] });
    notify(ligada ? "IA desligada: nenhuma IA do ERP responde até ligar de novo" : "IA ligada");
  }

  async function alternarLeve(v: boolean) {
    setSalvando(true);
    const { error } = await supabase.from("configuracoes").update({ ia_modelo_leve: v, updated_at: new Date().toISOString() }).eq("id", 1);
    setSalvando(false);
    if (error) { notifyError(error); return; }
    qc.invalidateQueries({ queryKey: ["configuracoes"] });
    notify(v ? "Modelo econômico ligado nas IAs de ler e preencher" : "Todas as IAs voltam ao modelo padrão");
  }

  return (
    <div className="max-w-4xl space-y-5">
      <CabecalhoSecao s={s} />
      <Bloco titulo="IA do ERP" descricao="Em caso de problema (resposta estranha, suspeita de vazamento), desligue aqui: todas as IAs do ERP param na hora, para todos. O resto do ERP continua funcionando; o Anotar por voz passa a anotar escrevendo.">
        <div className={`mb-3 rounded-xl border p-3 text-sm ${ligada ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`}>
          {ligada
            ? <><b>Ligada.</b> {chave.data ? (chave.data.configurada ? "A chave da IA está cadastrada." : "Falta cadastrar a chave ANTHROPIC_API_KEY no Supabase.") : ""}</>
            : <><b>Desligada</b> por {cfg?.ia_desligada_por ?? "—"} em {dataHoraBR(cfg?.ia_desligada_em)}{cfg?.ia_desligada_motivo ? ` · ${cfg.ia_desligada_motivo}` : ""}</>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ligada && <input aria-label="Motivo para desligar" className="input min-w-0 flex-1 basis-60" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Motivo para desligar (obrigatório)" />}
          <Button tom={ligada ? "perigo" : undefined} onClick={alternar} disabled={salvando || (ligada && !motivo.trim())}>
            {ligada ? <><PowerOff className="h-4 w-4" /> Desligar a IA</> : <><Power className="h-4 w-4" /> Ligar a IA</>}
          </Button>
        </div>
      </Bloco>

      <Bloco titulo="Modelo econômico" descricao="As IAs que só leem e preenchem (cliente, produto e notas, orçamento, resumir documento, achar pelo assunto) usam um modelo cerca de 40 vezes mais barato. As que precisam pensar (Perguntar à IA, dúvida de manutenção, contas a pagar, ações, WhatsApp, voz) ficam no modelo padrão. Se uma resposta vier pior, desligue aqui: volta tudo ao padrão na hora.">
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1" checked={leve} disabled={salvando} onChange={(e) => alternarLeve(e.target.checked)} />
          <span><b className="text-fg">Usar o modelo econômico nas IAs de ler e preencher</b>
            <span className="block text-xs text-slate-500">{IAS_LEVES.map((f) => NOME_IA[f]).join(" · ")}</span></span>
        </label>
      </Bloco>

      <Bloco titulo="Quanto a IA custou neste mês" descricao="Estimado pela tabela de preços da Anthropic a cada uso; o valor certo é o da fatura deles (console.anthropic.com). Reaproveitado = parte do pedido que a Anthropic já tinha lido (as instruções de cada IA) e cobra 10 vezes menos: o esperado é alto quando a IA é usada com frequência.">
        {custo.isLoading ? <Carregando linhas={3} />
          : custo.error ? <p className="text-sm text-amber-800">Ainda sem o cálculo: {(custo.error as Error).message}</p>
          : !linhas.length ? <Vazio titulo="Sem uso da IA neste mês." texto="Assim que alguém usar uma IA, o custo aparece aqui." />
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="py-1.5 pr-3">IA</th><th className="py-1.5 pr-3 text-right">Usos</th><th className="py-1.5 pr-3 text-right">Custo</th><th className="py-1.5 pr-3 text-right">Reaproveitado</th><th className="py-1.5">Modelo</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {linhas.map((l) => (
                    <tr key={l.funcao}>
                      <td className="py-1.5 pr-3 font-semibold text-fg">{NOME_IA[l.funcao] ?? l.funcao}</td>
                      <td className="num py-1.5 pr-3 text-right">{l.usos}{Number(l.erros) > 0 && <span className="ml-1 text-xs text-rose-700">({l.erros} com erro)</span>}</td>
                      <td className="num py-1.5 pr-3 text-right">{usd(l.custo_usd)}</td>
                      <td className="num py-1.5 pr-3 text-right">{porcentagemReaproveitada(Number(l.tokens_entrada), Number(l.tokens_cache), Number(l.tokens_cache_gravados))}%</td>
                      <td className="py-1.5 text-xs text-slate-500">{(l.modelos ?? "").replace(/claude-/g, "")}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-semibold text-fg"><td className="py-1.5 pr-3">Total do mês</td><td className="num py-1.5 pr-3 text-right">{linhas.reduce((a, l) => a + Number(l.usos), 0)}</td>
                    <td className="num py-1.5 pr-3 text-right">{usd(total)}</td><td className="num py-1.5 pr-3 text-right">{porcentagemReaproveitada(somaEntrada, somaCache, somaGravado)}%</td><td /></tr>
                </tfoot>
              </table>
            </div>
          )}
      </Bloco>

      <Bloco titulo="Registro de uso da IA" descricao="Cada vez que alguém usa uma IA do ERP fica registrado: quem, quando, qual IA, o que pediu, se deu certo e quanto custou (os últimos 200).">
        {isLoading ? <Carregando />
          : !registros.length ? <Vazio titulo="Sem uso da IA registrado ainda." />
          : (
            <ul className="divide-y divide-slate-100 text-sm">
              {registros.map((r) => (
                <li key={r.id} className="flex flex-wrap items-start gap-x-3 gap-y-0.5 py-2">
                  <span className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${r.ok ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>{r.ok ? "ok" : "erro"}</span>
                  <span className="min-w-0 flex-1 basis-64">
                    <b className="text-fg">{NOME_IA[r.funcao] ?? r.funcao}</b> · {r.user_nome ?? "—"} · <span className="text-slate-500">{dataHoraBR(r.criado_em)}</span>
                    {r.custo_usd != null && <span className="num ml-2 text-xs text-slate-500">{usd(r.custo_usd)} · {porcentagemReaproveitada(r.tokens_entrada ?? 0, r.tokens_cache ?? 0, r.tokens_cache_gravados ?? 0)}% reaproveitado</span>}
                    {r.resumo && <span className="block text-slate-600">{r.resumo}</span>}
                    {r.erro && <span className="block text-xs text-rose-700">{r.erro}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
      </Bloco>
    </div>
  );
}
