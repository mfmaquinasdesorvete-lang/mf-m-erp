// Ações no pé de uma ficha (pedido, OS…), agrupadas por assunto em vez de uma fileira colorida de botões:
//  * uma ação principal (botão cheio, largura toda no celular) — o próximo passo do registro;
//  * grupos com título ("Enviar ao cliente", "Nota fiscal"…): botões iguais, contorno neutro, a cor do tipo de ação
//    só no ícone (TOM_ICONE); no celular em 2 colunas alinhadas;
//  * o que desfaz ou cancela fica separado, no fim, como texto vermelho (não compete com a ação principal).
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Button, CLASSE_BOTAO, type TomAcao } from "@/components/ui";

/** Cor do ícone de cada tipo de ação (as mesmas famílias de TOM_ACAO, só no ícone). */
export const TOM_ICONE: Record<TomAcao, string> = {
  enviar: "text-emerald-600", fiscal: "text-sky-600", logistica: "text-amber-600", servico: "text-purple-600",
  documento: "text-slate-500", desfazer: "text-orange-600", perigo: "text-red-600",
};

export type Acao = {
  chave: string; rotulo: ReactNode; icone: LucideIcon; tom?: TomAcao; titulo?: string;
  onClick?: () => void; href?: string; submit?: boolean; desabilitado?: boolean;
};
type Talvez<T> = T | false | null | undefined | "";
export type GrupoAcoes = { titulo: string; acoes: Talvez<Acao>[] };

const SECUNDARIO = "border border-slate-300 bg-surface text-slate-700 shadow-sm";

function BotaoAcao({ a, className = "" }: { a: Acao; className?: string }) {
  const Icone = a.icone;
  const conteudo = <><Icone size={16} className={`shrink-0 ${a.tom ? TOM_ICONE[a.tom] : "text-slate-500"}`} aria-hidden /><span className="min-w-0 text-center leading-tight">{a.rotulo}</span></>;
  if (a.href) return <a href={a.href} target="_blank" rel="noreferrer" title={a.titulo} className={`${CLASSE_BOTAO} ${SECUNDARIO} ${className}`}>{conteudo}</a>;
  return (
    <button type={a.submit ? "submit" : "button"} onClick={a.onClick} disabled={a.desabilitado} title={a.titulo}
      className={`${CLASSE_BOTAO} ${SECUNDARIO} ${className}`}>{conteudo}</button>
  );
}

export function AcoesAgrupadas({ principal, grupos, perigo = [] }: { principal?: Talvez<Acao>; grupos: GrupoAcoes[]; perigo?: Talvez<Acao>[] }) {
  const cheios = grupos.map((g) => ({ ...g, acoes: g.acoes.filter(Boolean) as Acao[] })).filter((g) => g.acoes.length);
  const riscos = perigo.filter(Boolean) as Acao[];
  if (!cheios.length && !riscos.length && !principal) return null;
  return (
    <div className="space-y-4 border-t pt-4">
      {cheios.length > 0 && (
        <div className="grid gap-4 md:flex md:flex-wrap md:justify-end md:gap-x-6">
          {cheios.map((g) => (
            <div key={g.titulo} role="group" aria-label={g.titulo} className="min-w-0">
              <p className="mb-1.5 text-2xs font-semibold uppercase tracking-wide text-slate-500">{g.titulo}</p>
              <div className="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
                {g.acoes.map((a) => <BotaoAcao key={a.chave} a={a} className="w-full md:w-auto" />)}
              </div>
            </div>
          ))}
        </div>
      )}
      {(principal || riscos.length > 0) && (
        <div className="flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-2">
            {riscos.map((a) => {
              const Icone = a.icone;
              return (
                <Button key={a.chave} type="button" variant="ghost" onClick={a.onClick} disabled={a.desabilitado} title={a.titulo}
                  className={a.tom === "perigo" ? "!text-red-700" : "!text-orange-700"}>
                  <Icone size={16} aria-hidden /> {a.rotulo}
                </Button>
              );
            })}
          </div>
          {principal && (
            <Button type={principal.submit ? "submit" : "button"} onClick={principal.onClick} disabled={principal.desabilitado} title={principal.titulo}
              className="w-full md:w-auto">
              <principal.icone size={16} aria-hidden /> {principal.rotulo}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
