import { describe, expect, it } from "vitest";
import { problemaVolumes, VOLUMES_VAZIOS, volumesParaNfe } from "@/components/nfe/CamposVolumes";

describe("volumes e peso da NF-e (tela)", () => {
  it("vazio não manda o bloco", () => {
    expect(volumesParaNfe(VOLUMES_VAZIOS)).toBeNull();
    expect(problemaVolumes(VOLUMES_VAZIOS)).toBeNull();
  });
  it("aceita vírgula e milhar", () => {
    expect(volumesParaNfe({ quantidade: "2", especie: " Caixa ", bruto: "1.234,5", liquido: "10.5" }))
      .toEqual({ quantidade: 2, especie: "Caixa", peso_bruto: 1234.5, peso_liquido: 10.5 });
  });
  it("recusa número inválido e líquido maior que o bruto", () => {
    expect(problemaVolumes({ ...VOLUMES_VAZIOS, bruto: "abc" })).toMatch(/peso bruto/);
    expect(problemaVolumes({ ...VOLUMES_VAZIOS, bruto: "10", liquido: "12" })).toMatch(/líquido/);
    expect(problemaVolumes({ ...VOLUMES_VAZIOS, quantidade: "-1" })).toMatch(/quantidade/);
    expect(problemaVolumes({ ...VOLUMES_VAZIOS, quantidade: "1,5" })).toMatch(/inteiro/);
  });
  it("1.234 sem vírgula é milhar (jeito brasileiro)", () => {
    expect(volumesParaNfe({ ...VOLUMES_VAZIOS, bruto: "1.234" })?.peso_bruto).toBe(1234);
    expect(volumesParaNfe({ ...VOLUMES_VAZIOS, bruto: "12.5" })?.peso_bruto).toBe(12.5);
  });
});
