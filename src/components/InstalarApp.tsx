// "Instalar o app": um bloco só para os apps do celular (aparencia "noite", fundo escuro fixo) e para o ERP completo
// (aparencia "erp", cores do tema, na janela aberta pelo rodapé do menu). Onde o navegador oferece o convite, um toque
// instala; onde não oferece (iPhone, Safari do Mac, convite já usado), mostra o passo a passo daquele aparelho.
// A regra de qual caso é qual fica em lib/instalarApp.ts (testada).
import { useState, type ReactNode } from "react";
import { Check, Download, EllipsisVertical, MonitorDown, Share, SquarePlus } from "lucide-react";
import { Button } from "@/components/ui";
import { useInstalarApp, type ComoInstalar } from "@/lib/instalarApp";

export { guardarConviteInstalar } from "@/lib/instalarApp";

type Aparencia = "noite" | "erp";

/** Os passos de cada aparelho sem convite (ou null quando o botão resolve sozinho). */
function passosDe(como: ComoInstalar): ReactNode[] | null {
  switch (como) {
    case "iphone": return [
      <>Toque em <Share size={16} className="inline align-text-bottom" aria-hidden /> <b>Compartilhar</b> (na barra do Safari).</>,
      <>Role a lista e toque em <SquarePlus size={16} className="inline align-text-bottom" aria-hidden /> <b>Adicionar à Tela de Início</b>.</>,
      <>Toque em <b>Adicionar</b>. O ícone do ERP Line aparece junto dos outros apps.</>,
    ];
    case "iphone-outro": return [
      <>Copie o endereço desta página e abra no <b>Safari</b> (só ele instala em qualquer iPhone).</>,
      <>No Safari, toque em <Share size={16} className="inline align-text-bottom" aria-hidden /> <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>.</>,
    ];
    case "android": return [
      <>Toque nos <EllipsisVertical size={16} className="inline align-text-bottom" aria-label="três pontinhos" /> <b>três pontinhos</b> do navegador (em cima, à direita).</>,
      <>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</>,
    ];
    case "computador": return [
      <>Clique no ícone <MonitorDown size={16} className="inline align-text-bottom" aria-hidden /> <b>Instalar</b>, no fim da barra de endereço.</>,
      <>Sem o ícone: menu <b>⋮</b> → <b>Transmitir, salvar e compartilhar</b> → <b>Instalar página como app</b>. Se aparecer <b>Abrir no ERP Line</b>, ele já está instalado.</>,
    ];
    case "mac-safari": return [
      <>No menu <b>Arquivo</b> do Safari, clique em <b>Adicionar ao Dock</b>.</>,
      <>Clique em <b>Adicionar</b>. O ERP Line abre numa janela própria, pelo Dock.</>,
    ];
    default: return null;
  }
}

const COR = {
  noite: { caixa: "rounded-2xl border border-white/10 p-4", texto: "text-noite-medio", fraco: "text-noite-fraco", numero: "bg-white/10 text-noite-texto",
    ok: "rounded-2xl border border-fixo-emerald-400/30 bg-fixo-emerald-400/10 p-4 text-fixo-emerald-300" },
  erp: { caixa: "", texto: "text-fg", fraco: "text-slate-600", numero: "bg-brand/10 text-brand",
    ok: "rounded-cartao border border-emerald-200 bg-emerald-50 p-3 text-emerald-800" },
} as const;

export function InstalarApp({ aparencia = "noite" }: { aparencia?: Aparencia }) {
  const { como, instalar, aberto } = useInstalarApp();
  const [desistiu, setDesistiu] = useState(false);
  const cor = COR[aparencia];

  if (como === "instalado") return (
    <p className={`flex items-start gap-2 text-sm ${cor.ok}`} role="status">
      <Check size={18} className="mt-0.5 shrink-0" aria-hidden />
      <span>{aberto ? "Você está usando o app instalado." : "App instalado. Abra pelo ícone do ERP Line na tela de início (ou no menu de apps do computador)."}</span>
    </p>
  );
  if (como === "nao-da") return aparencia === "erp"
    ? <p className={`text-sm ${cor.fraco}`}>Este navegador não instala apps. Abra o ERP no <b>Chrome</b> ou no <b>Edge</b> (no computador ou no Android), ou no <b>Safari</b> (iPhone e Mac).</p>
    : null;

  const passos = passosDe(como);
  return (
    <div className={`text-sm ${cor.caixa}`}>
      {como === "convite" && (aparencia === "erp"
        ? <Button type="button" className="w-full" onClick={async () => setDesistiu(!(await instalar()))}><Download size={18} aria-hidden /> Instalar o app</Button>
        : <button type="button" onClick={async () => setDesistiu(!(await instalar()))} className="botao-toque flex w-full items-center justify-center gap-2 rounded-xl bg-noite-texto py-3 font-bold text-noite-fundo">
            <Download size={18} aria-hidden /> Instalar o app neste aparelho
          </button>)}
      {!passos && <p className={`mt-2 text-xs ${cor.fraco}`}>Fica com ícone na tela de início, abre direto em tela cheia e avisa quando estiver sem internet.</p>}
      {passos && (
        <>
          <p className={`font-semibold ${cor.texto}`}>{desistiu ? "Instalação cancelada. Para instalar depois:" : "Para instalar neste aparelho:"}</p>
          <ol className="mt-2 space-y-2">
            {passos.map((p, i) => (
              <li key={i} className={`flex gap-2.5 ${cor.texto}`}>
                <span className={`num grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${cor.numero}`} aria-hidden>{i + 1}</span>
                <span className="pt-0.5"><span className="sr-only">Passo {i + 1}: </span>{p}</span>
              </li>
            ))}
          </ol>
          <p className={`mt-3 text-xs ${cor.fraco}`}>Depois, abra o ERP pelo ícone: fica em tela cheia, sem a barra do navegador.</p>
        </>
      )}
    </div>
  );
}
