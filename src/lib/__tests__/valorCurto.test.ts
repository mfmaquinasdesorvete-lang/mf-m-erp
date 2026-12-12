// Rodapé das listas no celular: valores curtos para caber sem cortar.
import { describe, expect, it } from "vitest";
import { valorCurto } from "@/components/filtros/BarraFiltros";

describe("valor curto", () => {
  it("até 10 mil fica inteiro; depois em mil e em milhão", () => {
    expect(valorCurto(1239).replace(/\s/g, " ")).toBe("R$ 1.239,00");
    expect(valorCurto(30675.04)).toBe("R$ 30,7 mil");
    expect(valorCurto(218369.9)).toBe("R$ 218 mil");
    expect(valorCurto(1_250_000)).toBe("R$ 1,3 mi");
  });
});
