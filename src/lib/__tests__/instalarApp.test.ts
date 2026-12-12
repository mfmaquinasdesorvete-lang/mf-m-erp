// Instalar o app: qual caminho cada aparelho recebe (convite do navegador ou passo a passo).
import { describe, expect, it } from "vitest";
import { comoInstalar } from "@/lib/instalarApp";

const IPHONE_SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const IPHONE_CHROME = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0 Mobile/15E148 Safari/604.1";
const IPAD = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";
const MAC_SAFARI = IPAD;
const ANDROID_FIREFOX = "Mozilla/5.0 (Android 14; Mobile; rv:128.0) Gecko/128.0 Firefox/128.0";
const PC_CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const PC_EDGE = PC_CHROME + " Edg/130.0";
const PC_FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0";
const c = (ua: string, o: Partial<{ standalone: boolean; convite: boolean; toque: number }> = {}) =>
  comoInstalar({ ua, standalone: false, convite: false, toque: 0, ...o });

describe("como instalar", () => {
  it("aberto como app: já instalado, em qualquer aparelho", () => {
    expect(c(IPHONE_SAFARI, { standalone: true })).toBe("instalado");
    expect(c(PC_CHROME, { standalone: true, convite: true })).toBe("instalado");
  });
  it("com o convite do navegador, um toque instala", () => {
    expect(c(PC_CHROME, { convite: true })).toBe("convite");
    expect(c(PC_EDGE, { convite: true })).toBe("convite");
  });
  it("iPhone e iPad: Safari ensina o Compartilhar; outro navegador manda para o Safari", () => {
    expect(c(IPHONE_SAFARI)).toBe("iphone");
    expect(c(IPHONE_CHROME)).toBe("iphone-outro");
    expect(c(IPAD, { toque: 5 })).toBe("iphone");
  });
  it("sem convite: Android pelo menu, Chrome do computador pela barra de endereço, Safari do Mac pelo Dock", () => {
    expect(c(ANDROID_FIREFOX)).toBe("android");
    expect(c(PC_CHROME)).toBe("computador");
    expect(c(MAC_SAFARI)).toBe("mac-safari");
  });
  it("Firefox no computador não instala: o botão some", () => {
    expect(c(PC_FIREFOX)).toBe("nao-da");
  });
});
