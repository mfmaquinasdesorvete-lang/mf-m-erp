package ai.myfrost.ditado

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.widget.EditText
import android.widget.Switch
import android.widget.TextView

/**
 * A tela do app: os três passos para o teclado funcionar (microfone, ligar o teclado, login do ERP), as opções e um
 * campo para testar. O primeiro passo que falta fica com o botão cheio (a ação principal da tela).
 */
class MainActivity : Activity() {

    private lateinit var prefs: Prefs
    private val linha = Handler(Looper.getMainLooper())
    private var entrando = false
    private var pediuMicrofone = false

    private lateinit var statusMic: TextView
    private lateinit var botaoMic: TextView
    private lateinit var statusTeclado: TextView
    private lateinit var botaoAtivar: TextView
    private lateinit var botaoEscolher: TextView
    private lateinit var statusLogin: TextView
    private lateinit var formLogin: View
    private lateinit var email: EditText
    private lateinit var senha: EditText
    private lateinit var erroLogin: TextView
    private lateinit var botaoEntrar: TextView
    private lateinit var botaoSair: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        prefs = Prefs(this)

        statusMic = findViewById(R.id.statusMic)
        botaoMic = findViewById(R.id.botaoMic)
        statusTeclado = findViewById(R.id.statusTeclado)
        botaoAtivar = findViewById(R.id.botaoAtivar)
        botaoEscolher = findViewById(R.id.botaoEscolher)
        statusLogin = findViewById(R.id.statusLogin)
        formLogin = findViewById(R.id.formLogin)
        email = findViewById(R.id.email)
        senha = findViewById(R.id.senha)
        erroLogin = findViewById(R.id.erroLogin)
        botaoEntrar = findViewById(R.id.botaoEntrar)
        botaoSair = findViewById(R.id.botaoSair)

        botaoMic.setOnClickListener { pedirMicrofone() }
        botaoAtivar.setOnClickListener { startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)) }
        botaoEscolher.setOnClickListener { imm().showInputMethodPicker() }
        botaoEntrar.setOnClickListener { entrar() }
        senha.setOnEditorActionListener { _, acao, _ ->
            if (acao == EditorInfo.IME_ACTION_DONE) { entrar(); true } else false
        }
        botaoSair.setOnClickListener {
            prefs.sair()
            atualizar()
        }

        val opcaoIA = findViewById<Switch>(R.id.opcaoIA)
        opcaoIA.isChecked = prefs.limparComIA
        opcaoIA.setOnCheckedChangeListener { _, ligado -> prefs.limparComIA = ligado }
        val opcaoBipe = findViewById<Switch>(R.id.opcaoBipe)
        opcaoBipe.isChecked = prefs.silenciarBipe
        opcaoBipe.setOnCheckedChangeListener { _, ligado -> prefs.silenciarBipe = ligado }

        email.setText(prefs.email ?: "")
        findViewById<TextView>(R.id.versao).text = "Ditado ${BuildConfig.VERSION_NAME}"
    }

    override fun onResume() {
        super.onResume()
        atualizar()
        if (prefs.logado) conferirIA()
    }

    // a lista de teclados ligados muda quando a pessoa volta das configurações ou escolhe no seletor
    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) atualizar()
    }

    private fun imm() = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager

    private fun temMicrofone() = checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED

    private fun tecladoLigado() = imm().enabledInputMethodList.any { it.packageName == packageName }

    private fun tecladoEmUso() =
        (Settings.Secure.getString(contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD) ?: "").startsWith("$packageName/")

    private fun atualizar() {
        val mic = temMicrofone()
        val ligado = tecladoLigado()
        val emUso = tecladoEmUso()
        val logado = prefs.logado

        statusMic.text = if (mic) "✓ Pronto: o Ditado pode ouvir." else "O Ditado precisa do microfone para ouvir você."
        statusMic.setTextColor(getColor(if (mic) R.color.sucesso else R.color.texto_suave))
        botaoMic.visibility = if (mic) View.GONE else View.VISIBLE

        statusTeclado.text = when {
            emUso -> "✓ Pronto: o Ditado é o teclado em uso agora."
            ligado -> "✓ Ligado. Para falar, troque para o Ditado (toque no ícone de teclado ou no globo do seu teclado)."
            else -> "Ligue o Ditado na lista de teclados do Android. O Android vai avisar que o teclado pode ler o que você digita: é o aviso padrão de todo teclado."
        }
        statusTeclado.setTextColor(getColor(if (ligado) R.color.sucesso else R.color.texto_suave))
        botaoAtivar.visibility = if (ligado) View.GONE else View.VISIBLE
        botaoEscolher.visibility = if (ligado && !emUso) View.VISIBLE else View.GONE

        formLogin.visibility = if (logado) View.GONE else View.VISIBLE
        botaoSair.visibility = if (logado) View.VISIBLE else View.GONE
        if (logado) {
            statusLogin.text = "✓ Entrou como ${prefs.email ?: "usuário do ERP"}."
            statusLogin.setTextColor(getColor(R.color.sucesso))
        } else {
            statusLogin.text = "Com o login do ERP, a IA deixa o texto limpo. Sem ele, o texto entra como foi falado."
            statusLogin.setTextColor(getColor(R.color.texto_suave))
        }
        botaoEntrar.text = if (entrando) "Entrando…" else "Entrar"
        botaoEntrar.isEnabled = !entrando

        // a ação principal é o primeiro passo que falta
        val principal = when {
            !mic -> botaoMic
            !ligado -> botaoAtivar
            !logado -> botaoEntrar
            !emUso -> botaoEscolher
            else -> null
        }
        for (b in listOf(botaoMic, botaoAtivar, botaoEscolher, botaoEntrar)) {
            val cheio = b == principal
            b.setBackgroundResource(if (cheio) R.drawable.botao_cheio else R.drawable.botao_contorno)
            b.setTextColor(getColor(if (cheio) R.color.marca_texto else R.color.texto))
        }
    }

    private fun pedirMicrofone() {
        // se a pessoa já negou de vez, o Android não pergunta mais: abre a página do app nas configurações
        if (pediuMicrofone && !shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO)) {
            startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", packageName, null)))
            return
        }
        pediuMicrofone = true
        requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 1)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        atualizar()
        if (!temMicrofone()) {
            statusMic.text = "Sem o microfone o Ditado não ouve. Toque de novo para permitir nas configurações do Android."
        }
    }

    private fun entrar() {
        if (entrando) return
        val e = email.text.toString().trim()
        val s = senha.text.toString()
        if (e.isEmpty() || s.isEmpty()) {
            mostrarErro("Preencha o e-mail e a senha do ERP.")
            return
        }
        erroLogin.visibility = View.GONE
        entrando = true
        atualizar()
        Erp.fila.execute {
            val erro = try {
                Erp.entrar(prefs, e, s)
                null
            } catch (x: Exception) {
                x.message ?: "Não deu para entrar."
            }
            linha.post {
                entrando = false
                if (erro != null) mostrarErro(erro) else {
                    senha.setText("")
                    conferirIA()
                }
                atualizar()
            }
        }
    }

    /** Mostra se a IA do ERP está pronta (chave cadastrada e não desligada em Configurações). */
    private fun conferirIA() {
        Erp.fila.execute {
            val texto = try {
                val s = Erp.situacao(prefs)
                when {
                    !s.configurada -> "A IA do ERP ainda não tem a chave: o texto vai entrar como foi falado."
                    !s.ligada -> "A IA está desligada no ERP (Configurações → Inteligência artificial): o texto vai entrar como foi falado."
                    else -> null
                }
            } catch (x: Exception) {
                x.message
            }
            linha.post {
                atualizar()
                if (texto != null && prefs.logado) {
                    statusLogin.text = "✓ Entrou como ${prefs.email ?: "usuário do ERP"}.\n$texto"
                    statusLogin.setTextColor(getColor(R.color.alerta))
                } else if (texto != null) {
                    mostrarErro(texto)
                }
            }
        }
    }

    private fun mostrarErro(t: String) {
        erroLogin.text = t
        erroLogin.visibility = View.VISIBLE
    }
}
