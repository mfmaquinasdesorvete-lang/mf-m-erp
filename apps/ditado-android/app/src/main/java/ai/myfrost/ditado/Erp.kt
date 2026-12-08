package ai.myfrost.ditado

import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * Conversa com o ERP (Supabase): entrar com o e-mail e a senha do ERP, renovar o login e chamar a função ia-ditado,
 * que limpa o texto com o Claude. A chave da IA fica só no Supabase; o celular guarda apenas o login.
 * Tudo aqui bloqueia: rode na [fila], nunca na tela.
 */
object Erp {
    /** Uma fila só para o app inteiro (teclado e tela): o login nunca é renovado duas vezes ao mesmo tempo. */
    val fila: ExecutorService = Executors.newSingleThreadExecutor()

    class Falha(mensagem: String, val status: Int = 0) : Exception(mensagem)

    data class Limpo(val texto: String, val aviso: String?)
    data class SituacaoIA(val configurada: Boolean, val ligada: Boolean)

    private val url = BuildConfig.ERP_URL.trimEnd('/')
    private val chavePublica = BuildConfig.ERP_ANON_KEY

    fun entrar(prefs: Prefs, email: String, senha: String) {
        val r = post("$url/auth/v1/token?grant_type=password", JSONObject().put("email", email).put("password", senha), null)
        guardar(prefs, r)
        prefs.email = r.optJSONObject("user")?.optString("email")?.takeIf { it.isNotBlank() } ?: email
    }

    fun limpar(prefs: Prefs, texto: String, app: String?, antes: String?): Limpo {
        val corpo = JSONObject().put("texto", texto)
        if (!app.isNullOrBlank()) corpo.put("app", app)
        if (!antes.isNullOrEmpty()) corpo.put("antes", antes)
        val r = funcao(prefs, "ia-ditado", corpo)
        val limpo = r.optString("texto").trim()
        val aviso = if (r.isNull("aviso")) null else r.optString("aviso").takeIf { it.isNotBlank() }
        return Limpo(limpo.ifEmpty { texto }, aviso)
    }

    fun situacao(prefs: Prefs): SituacaoIA {
        val r = funcao(prefs, "ia-ditado", JSONObject().put("acao", "situacao"))
        return SituacaoIA(r.optBoolean("configurada"), r.optBoolean("ligada", true))
    }

    /** Chama uma função do ERP com o login; se o login venceu, renova uma vez e tenta de novo. */
    private fun funcao(prefs: Prefs, nome: String, corpo: JSONObject): JSONObject {
        if (!prefs.logado) throw Falha("Entre com o login do ERP no app Ditado.", 401)
        if (prefs.acesso.isNullOrBlank() || System.currentTimeMillis() > prefs.venceEm - 60_000) renovar(prefs)
        return try {
            post("$url/functions/v1/$nome", corpo, prefs.acesso)
        } catch (e: Falha) {
            if (e.status != 401) throw e
            renovar(prefs)
            post("$url/functions/v1/$nome", corpo, prefs.acesso)
        }
    }

    private fun renovar(prefs: Prefs) {
        val r = try {
            post("$url/auth/v1/token?grant_type=refresh_token", JSONObject().put("refresh_token", prefs.renovacao), null)
        } catch (e: Falha) {
            // login derrubado no ERP ou vencido: pede para entrar de novo
            if (e.status in 400..499) {
                prefs.sair()
                throw Falha("Seu login do ERP venceu: abra o app Ditado e entre de novo.", 401)
            }
            throw e
        }
        guardar(prefs, r)
    }

    private fun guardar(prefs: Prefs, r: JSONObject) {
        val acesso = r.optString("access_token")
        val renovacao = r.optString("refresh_token")
        if (acesso.isBlank() || renovacao.isBlank()) throw Falha("O ERP não devolveu o login: tente de novo.")
        prefs.acesso = acesso
        prefs.renovacao = renovacao
        prefs.venceEm = System.currentTimeMillis() + r.optLong("expires_in", 3600) * 1000
    }

    private fun post(endereco: String, corpo: JSONObject, acesso: String?): JSONObject {
        if (url.isBlank() || chavePublica.isBlank()) throw Falha("O app foi montado sem o endereço do ERP.")
        val c = (URL(endereco).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 10_000
            readTimeout = 45_000
            doOutput = true
            setRequestProperty("Content-Type", "application/json")
            setRequestProperty("apikey", chavePublica)
            setRequestProperty("Authorization", "Bearer ${acesso ?: chavePublica}")
        }
        try {
            c.outputStream.use { it.write(corpo.toString().toByteArray(Charsets.UTF_8)) }
            val status = c.responseCode
            val texto = (if (status in 200..299) c.inputStream else c.errorStream)?.bufferedReader(Charsets.UTF_8)?.use { it.readText() } ?: ""
            val json = try { JSONObject(texto) } catch (_: Exception) { JSONObject() }
            if (status !in 200..299) throw Falha(mensagemDeErro(status, json), status)
            return json
        } catch (e: IOException) {
            throw Falha("Sem internet para falar com o ERP.")
        } finally {
            c.disconnect()
        }
    }

    private fun mensagemDeErro(status: Int, j: JSONObject): String {
        val bruto = listOf("error", "msg", "error_description", "message").map { j.optString(it) }.firstOrNull { it.isNotBlank() } ?: ""
        return when {
            bruto.contains("Invalid login credentials", true) || j.optString("error_code") == "invalid_credentials" -> "E-mail ou senha errados."
            bruto.contains("Email not confirmed", true) -> "Este e-mail ainda não foi confirmado no ERP."
            bruto == "usuário sem acesso ao ERP" -> "Este login não tem acesso ao ERP."
            status == 401 -> "Seu login do ERP venceu: abra o app Ditado e entre de novo."
            status == 429 && bruto.isBlank() -> "Muitas tentativas: espere um minuto."
            bruto.isNotBlank() -> bruto
            else -> "O ERP respondeu com erro $status."
        }
    }
}
