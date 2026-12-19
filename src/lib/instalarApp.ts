// Instalar o ERP Line como app (PWA). A regra de "como instalar neste aparelho" fica aqui, sem tela, para ser testada:
//  * já aberto como app → "instalado";
//  * Chrome/Edge/Samsung (Android ou computador) entregam o convite do navegador → "convite" (um toque instala);
//  * iPhone e iPad não têm convite: no Safari é Compartilhar → Adicionar à Tela de Início ("iphone");
//    nos outros navegadores do iPhone o mesmo menu existe só a partir do iOS 16.4, então mandamos abrir no Safari ("iphone-outro");
//  * Android sem convite (Firefox, convite já usado) → menu do navegador ("android");
//  * Chrome/Edge no computador sem convite (já instalado ou convite recusado) → ícone da barra de endereço ("computador");
//  * Safari do Mac (17 ou mais) → Arquivo → Adicionar ao Dock ("mac-safari");
//  * computador sem jeito de instalar (Firefox) → "nao-da" (o botão nem aparece).
// O convite chega antes da tela abrir, por isso é guardado logo no início (guardarConviteInstalar, no main.tsx).
import { useEffect, useState } from "react";

export type ComoInstalar = "instalado" | "convite" | "iphone" | "iphone-outro" | "android" | "computador" | "mac-safari" | "nao-da";

export function comoInstalar(a: { ua: string; standalone: boolean; convite: boolean; toque: number }): ComoInstalar {
  if (a.standalone) return "instalado";
  if (a.convite) return "convite";
  const ipad = /Macintosh/.test(a.ua) && a.toque > 1; // iPad novo se apresenta como Mac
  if (/iPhone|iPad|iPod/.test(a.ua) || ipad) return /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(a.ua) ? "iphone-outro" : "iphone";
  if (/Android/.test(a.ua)) return "android";
  if (/Chrome|Chromium|Edg\//.test(a.ua) && !/Mobile/.test(a.ua)) return "computador";
  if (/Macintosh/.test(a.ua) && /Version\/(1[7-9]|[2-9]\d)/.test(a.ua) && /Safari/.test(a.ua) && !/Chrome|Chromium|Edg|Firefox/.test(a.ua)) return "mac-safari";
  return "nao-da";
}

type Convite = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
let convite: Convite | null = null;
let acabouDeInstalar = false;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

export function guardarConviteInstalar() {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); convite = e as Convite; avisar(); });
  window.addEventListener("appinstalled", () => { convite = null; acabouDeInstalar = true; avisar(); });
}

function abertoComoApp() {
  return !!window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** Situação deste aparelho; muda sozinha quando o convite chega ou o app é instalado. */
export function useInstalarApp() {
  const [, render] = useState(0);
  useEffect(() => { const f = () => render((n) => n + 1); ouvintes.add(f); return () => { ouvintes.delete(f); }; }, []);
  const como = acabouDeInstalar ? "instalado" : comoInstalar({
    ua: navigator.userAgent, standalone: abertoComoApp(), convite: !!convite, toque: navigator.maxTouchPoints ?? 0,
  });
  /** Abre o convite do navegador. true = instalou; false = a pessoa desistiu (o convite só vale uma vez). */
  async function instalar() {
    if (!convite) return false;
    const c = convite;
    convite = null;
    await c.prompt();
    const { outcome } = await c.userChoice;
    if (outcome === "accepted") acabouDeInstalar = true;
    avisar();
    return outcome === "accepted";
  }
  return { como, instalar, aberto: abertoComoApp() };
}
