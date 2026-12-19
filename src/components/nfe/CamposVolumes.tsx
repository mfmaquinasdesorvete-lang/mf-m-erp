// Volumes e peso da NF-e (quantidade, espécie, peso bruto e líquido): os mesmos campos da Conferir a NF-e do pedido,
// para a nota direta e a transferência entre filiais. Vazio = a nota sai sem o bloco de volumes.
import { Field } from "@/components/ui";

export type VolumesTela = { quantidade: string; especie: string; bruto: string; liquido: string };
export const VOLUMES_VAZIOS: VolumesTela = { quantidade: "", especie: "", bruto: "", liquido: "" };

const numero = (v: string) => {
  const t = v.trim();
  if (!t) return null;
  // jeito brasileiro: 1.234,5 e 1.234 (milhar) = mil duzentos e trinta e quatro; 10.5 (sem vírgula e sem grupo de 3) = dez e meio
  const br = t.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(t);
  const n = Number(br ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) ? n : NaN;
};

/** O que vai para a função (VolumesNfe); null quando nada foi preenchido. */
export function volumesParaNfe(v: VolumesTela) {
  const out = { quantidade: numero(v.quantidade), especie: v.especie.trim() || null, peso_bruto: numero(v.bruto), peso_liquido: numero(v.liquido) };
  return out.quantidade == null && !out.especie && out.peso_bruto == null && out.peso_liquido == null ? null : out;
}

/** Mensagem de erro dos campos (número inválido ou líquido maior que o bruto), ou null. */
export function problemaVolumes(v: VolumesTela): string | null {
  const x = volumesParaNfe(v);
  if (!x) return null;
  for (const [nome, n] of [["quantidade de volumes", x.quantidade], ["peso bruto", x.peso_bruto], ["peso líquido", x.peso_liquido]] as const) {
    if (n != null && !(n >= 0)) return `Volumes: ${nome} inválido`;
  }
  if (x.quantidade != null && Number.isFinite(x.quantidade) && !Number.isInteger(x.quantidade)) return "Volumes: a quantidade de volumes é um número inteiro";
  if (x.peso_bruto != null && x.peso_liquido != null && x.peso_liquido > x.peso_bruto + 0.0005) return "Volumes: o peso líquido não pode passar do peso bruto";
  return null;
}

export function CamposVolumes({ value, onChange, disabled }: { value: VolumesTela; onChange: (v: VolumesTela) => void; disabled?: boolean }) {
  const campo = (k: keyof VolumesTela) => ({ value: value[k], disabled, onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [k]: e.target.value }) });
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Field label="Volumes (quantidade)"><input className="input text-right" inputMode="numeric" {...campo("quantidade")} /></Field>
      <Field label="Espécie"><input className="input" placeholder="Caixa, Engradado…" maxLength={60} {...campo("especie")} /></Field>
      <Field label="Peso bruto (kg)"><input className="input text-right" inputMode="decimal" {...campo("bruto")} /></Field>
      <Field label="Peso líquido (kg)"><input className="input text-right" inputMode="decimal" {...campo("liquido")} /></Field>
    </div>
  );
}
