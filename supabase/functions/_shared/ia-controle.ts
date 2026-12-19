// Controle das IAs do ERP: o interruptor "IA desligada" (Configurações → Inteligência artificial) e o registro de
// cada uso (tabela ia_registros: quem, quando, qual IA, o que pediu em resumo, modelo e se deu certo).
// Usado por todas as funções ia-* antes e depois de chamar a IA; o erro em português e o modelo ficam em ia-anthropic.ts.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.86.0";
import { HttpError } from "./supabase.ts";

/** Para a função com erro se um administrador desligou a IA. */
export async function conferirIaLigada(db: SupabaseClient): Promise<{ modeloLeve: boolean }> {
  const { data } = await db.from("configuracoes").select("ia_ligada, ia_desligada_motivo, ia_modelo_leve").eq("id", 1).maybeSingle();
  if (data && data.ia_ligada === false) {
    throw new HttpError(503, `A IA do ERP está desligada (Configurações → Inteligência artificial)${data.ia_desligada_motivo ? `: ${data.ia_desligada_motivo}` : ""}.`);
  }
  // "Modelo econômico nas IAs de ler e preencher" (ligado quando a coluna ainda não existe ou está nula)
  return { modeloLeve: data?.ia_modelo_leve !== false };
}

export type RegistroIa = {
  funcao: string; acao: string; resumo?: string | null; modelo?: string | null; ok: boolean; erro?: string | null;
  // tokens e custo estimado (ver ia-custo.ts); ficam vazios quando deu erro antes da resposta
  tokens_entrada?: number; tokens_cache?: number; tokens_cache_gravados?: number; tokens_saida?: number; custo_usd?: number;
};

/** Grava o uso da IA; falha ao gravar não atrapalha quem usou. */
export async function registrarIa(db: SupabaseClient, userId: string | null, r: RegistroIa) {
  try {
    const { data: u } = userId ? await db.from("usuarios_erp").select("nome").eq("user_id", userId).maybeSingle() : { data: null };
    await db.from("ia_registros").insert({
      user_id: userId, user_nome: u?.nome ?? null, funcao: r.funcao, acao: r.acao,
      resumo: r.resumo ? r.resumo.replace(/\s+/g, " ").trim().slice(0, 300) : null,
      modelo: r.modelo ?? null, ok: r.ok, erro: r.erro ? r.erro.slice(0, 300) : null,
      tokens_entrada: r.tokens_entrada ?? null, tokens_cache: r.tokens_cache ?? null, tokens_cache_gravados: r.tokens_cache_gravados ?? null,
      tokens_saida: r.tokens_saida ?? null, custo_usd: r.custo_usd ?? null,
    });
  } catch { /* o registro nunca derruba a resposta */ }
}
