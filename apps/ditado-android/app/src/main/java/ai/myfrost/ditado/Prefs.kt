package ai.myfrost.ditado

import android.content.Context

/**
 * O que o app guarda no próprio celular (área privada do app, fora do backup): o login do ERP, as opções e o último
 * ditado que não conseguiu entrar no campo. Nada disso sai do celular, a não ser o login nas chamadas ao ERP.
 */
class Prefs(contexto: Context) {
    private val sp = contexto.applicationContext.getSharedPreferences("ditado", Context.MODE_PRIVATE)

    var acesso: String?
        get() = sp.getString("acesso", null)
        set(v) = sp.edit().putString("acesso", v).apply()

    var renovacao: String?
        get() = sp.getString("renovacao", null)
        set(v) = sp.edit().putString("renovacao", v).apply()

    /** Quando o login de acesso vence (milissegundos). */
    var venceEm: Long
        get() = sp.getLong("venceEm", 0L)
        set(v) = sp.edit().putLong("venceEm", v).apply()

    var email: String?
        get() = sp.getString("email", null)
        set(v) = sp.edit().putString("email", v).apply()

    var limparComIA: Boolean
        get() = sp.getBoolean("limparComIA", true)
        set(v) = sp.edit().putBoolean("limparComIA", v).apply()

    var silenciarBipe: Boolean
        get() = sp.getBoolean("silenciarBipe", true)
        set(v) = sp.edit().putBoolean("silenciarBipe", v).apply()

    /** Ditado pronto que não entrou porque o teclado fechou antes (aparece o "Colar" na próxima vez). */
    var pendente: String?
        get() = sp.getString("pendente", null)
        set(v) = sp.edit().putString("pendente", v).apply()

    val logado: Boolean get() = !renovacao.isNullOrBlank()

    fun sair() {
        sp.edit().remove("acesso").remove("renovacao").remove("venceEm").apply()
    }
}
