package ai.myfrost.ditado

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.inputmethodservice.InputMethodService
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.view.HapticFeedbackConstants
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.widget.ImageButton
import android.widget.ProgressBar
import android.widget.TextView

/**
 * O teclado de ditado. Toque no microfone, fale (pode pausar), toque de novo: o texto vai para o ERP, o Claude limpa e
 * o resultado entra no campo. Sem internet ou sem IA, entra como foi falado. "Desfazer" tira o que entrou e
 * "Como falei" troca pelo texto sem a limpeza.
 */
class DitadoIME : InputMethodService(), Fala.Ouvinte {

    private enum class Estado { PARADO, OUVINDO, ARRUMANDO }

    private lateinit var prefs: Prefs
    private var fala: Fala? = null
    private val linha = Handler(Looper.getMainLooper())
    private var estado = Estado.PARADO
    /** Muda a cada ditado: resposta de um ditado antigo não entra depois que outro começou. */
    private var rodada = 0

    private var ultimoInserido: String? = null
    private var ultimoComoFalei: String? = null

    private var raiz: View? = null
    private lateinit var status: TextView
    private lateinit var previa: TextView
    private lateinit var microfone: ImageButton
    private lateinit var onda: View
    private lateinit var arrumando: ProgressBar
    private lateinit var desfazer: TextView
    private lateinit var original: TextView

    override fun onCreate() {
        super.onCreate()
        prefs = Prefs(this)
    }

    override fun onCreateInputView(): View {
        val v = layoutInflater.inflate(R.layout.teclado, null)
        status = v.findViewById(R.id.status)
        previa = v.findViewById(R.id.previa)
        microfone = v.findViewById(R.id.microfone)
        onda = v.findViewById(R.id.onda)
        arrumando = v.findViewById(R.id.arrumando)
        desfazer = v.findViewById(R.id.desfazer)
        original = v.findViewById(R.id.original)

        microfone.setOnClickListener { toque(it); tocarMicrofone() }
        v.findViewById<View>(R.id.config).setOnClickListener { toque(it); abrirApp() }
        v.findViewById<View>(R.id.trocar).setOnClickListener { toque(it); voltarAoOutroTeclado() }
        v.findViewById<View>(R.id.virgula).setOnClickListener { toque(it); escrever(",") }
        v.findViewById<View>(R.id.ponto).setOnClickListener { toque(it); escrever(".") }
        v.findViewById<View>(R.id.interrogacao).setOnClickListener { toque(it); escrever("?") }
        v.findViewById<View>(R.id.espaco).setOnClickListener { toque(it); escrever(" ") }
        v.findViewById<View>(R.id.enter).setOnClickListener { toque(it); enter() }
        configurarApagar(v.findViewById(R.id.apagar))
        desfazer.setOnClickListener { toque(it); desfazerUltimo() }
        original.setOnClickListener { toque(it); trocarPeloComoFalei() }
        raiz = v
        return v
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        if (estado != Estado.PARADO) return
        esconderAcoes()
        mostrarParado()
        val pendente = prefs.pendente
        when {
            info != null && campoDeSenha(info) -> mostrarStatus("Campo de senha: o Ditado não ouve aqui. Toque no globo e use o outro teclado.")
            !temMicrofone() -> mostrarStatus("Falta permitir o microfone: toque na engrenagem.")
            !pendente.isNullOrBlank() -> {
                mostrarStatus("O último ditado não entrou no campo.")
                original.text = "Colar"
                original.visibility = View.VISIBLE
                original.setOnClickListener {
                    toque(it)
                    prefs.pendente = null
                    inserir(pendente, null)
                    original.setOnClickListener { v -> toque(v); trocarPeloComoFalei() }
                }
            }
            !prefs.logado && prefs.limparComIA -> mostrarStatus("Toque e fale. Para a limpeza com IA, entre com o login do ERP (engrenagem).")
            else -> mostrarStatus("Toque no microfone e fale")
        }
    }

    override fun onFinishInputView(finishingInput: Boolean) {
        super.onFinishInputView(finishingInput)
        if (estado == Estado.OUVINDO) {
            fala?.cancelar()
            estado = Estado.PARADO
            rodada++
        }
    }

    override fun onDestroy() {
        fala?.destruir()
        fala = null
        super.onDestroy()
    }

    // ---------- falar ----------

    private fun tocarMicrofone() {
        when (estado) {
            Estado.PARADO -> comecar()
            Estado.OUVINDO -> {
                estado = Estado.ARRUMANDO
                mostrarArrumando("Terminando de ouvir…")
                fala?.parar()
            }
            Estado.ARRUMANDO -> {}
        }
    }

    private fun comecar() {
        val info = currentInputEditorInfo
        if (info != null && campoDeSenha(info)) {
            mostrarStatus("Campo de senha: o Ditado não ouve aqui.")
            return
        }
        if (!temMicrofone()) {
            abrirApp()
            return
        }
        val f = fala ?: Fala(this, this).also { fala = it }
        if (!f.disponivel()) {
            mostrarStatus("Este celular não tem reconhecimento de fala. Instale o app Google.")
            return
        }
        prefs.pendente = null
        esconderAcoes()
        f.silenciarBipe = prefs.silenciarBipe
        rodada++
        estado = Estado.OUVINDO
        microfone.setBackgroundResource(R.drawable.circulo_parar)
        microfone.setImageResource(R.drawable.ic_parar)
        microfone.contentDescription = "Parar e escrever"
        previa.text = ""
        previa.visibility = View.GONE
        mostrarStatus("Abrindo o microfone…")
        f.comecar()
    }

    override fun comecouAOuvir() {
        if (estado == Estado.OUVINDO) mostrarStatus("Ouvindo… pode falar com calma. Toque para terminar.")
    }

    override fun parcial(texto: String) {
        if (estado == Estado.PARADO) return
        previa.visibility = View.VISIBLE
        previa.text = texto
    }

    override fun nivel(rms: Float) {
        if (estado != Estado.OUVINDO) return
        // rms vai de uns -2 (silêncio) a 10 (voz alta): o círculo cresce com a voz
        val escala = 1f + ((rms + 2f) / 12f).coerceIn(0f, 1f) * 0.45f
        onda.visibility = View.VISIBLE
        onda.animate().scaleX(escala).scaleY(escala).setDuration(90).start()
    }

    override fun terminou(texto: String) {
        val minhaRodada = rodada
        val falado = texto.trim()
        if (falado.isEmpty()) {
            estado = Estado.PARADO
            mostrarParado()
            mostrarStatus("Não ouvi nada. Toque e fale de novo.")
            return
        }
        if (!prefs.limparComIA || !prefs.logado) {
            entregar(arrumarSemIA(falado), null, minhaRodada)
            if (prefs.limparComIA) mostrarStatus("Entrou como foi falado. Entre no ERP (engrenagem) para a limpeza com IA.")
            return
        }
        estado = Estado.ARRUMANDO
        mostrarArrumando("Arrumando o texto…")
        val app = currentInputEditorInfo?.packageName
        val antes = currentInputConnection?.getTextBeforeCursor(200, 0)?.toString()
        Erp.fila.execute {
            val resultado = try {
                val r = Erp.limpar(prefs, falado, app, antes)
                Triple(r.texto, falado, r.aviso)
            } catch (e: Exception) {
                Triple(arrumarSemIA(falado), null, "Sem IA (${e.message ?: "erro"}): entrou como foi falado.")
            }
            linha.post {
                if (minhaRodada != rodada) return@post
                entregar(resultado.first, resultado.second, minhaRodada)
                resultado.third?.let { mostrarStatus(it) }
            }
        }
    }

    override fun falhou(mensagem: String, texto: String) {
        estado = Estado.PARADO
        mostrarParado()
        if (texto.isNotBlank()) {
            // o que já foi ouvido não se perde
            inserir(arrumarSemIA(texto), null)
        }
        mostrarStatus(mensagem)
    }

    private fun entregar(texto: String, comoFalei: String?, minhaRodada: Int) {
        if (minhaRodada != rodada) return
        estado = Estado.PARADO
        mostrarParado()
        if (currentInputConnection == null || raiz?.isShown != true) {
            prefs.pendente = texto
            return
        }
        inserir(texto, comoFalei)
        mostrarStatus("Pronto. Toque no microfone para falar mais.")
    }

    // ---------- escrever no campo ----------

    private fun inserir(texto: String, comoFalei: String?) {
        if (texto.isEmpty()) return
        val ic = currentInputConnection ?: run { prefs.pendente = texto; return }
        val antes = ic.getTextBeforeCursor(1, 0)?.toString() ?: ""
        val espaco = if (antes.isNotEmpty() && !antes.last().isWhitespace() && !texto.first().let { it in ",.;:!?)" || it.isWhitespace() }) " " else ""
        val final = espaco + texto
        ic.commitText(final, 1)
        ultimoInserido = final
        ultimoComoFalei = comoFalei?.let { espaco + it }?.takeIf { it != final }
        desfazer.visibility = View.VISIBLE
        original.text = "Como falei"
        original.visibility = if (ultimoComoFalei != null) View.VISIBLE else View.GONE
    }

    /** Tira o último texto que o Ditado pôs, se ele ainda está logo antes do cursor. */
    private fun tirarUltimo(): Boolean {
        val ic = currentInputConnection ?: return false
        val u = ultimoInserido ?: return false
        val antes = ic.getTextBeforeCursor(u.length, 0)?.toString()
        if (antes != u) {
            mostrarStatus("O texto mudou depois do ditado: apague à mão.")
            esconderAcoes()
            return false
        }
        ic.deleteSurroundingText(u.length, 0)
        return true
    }

    private fun desfazerUltimo() {
        if (tirarUltimo()) {
            esconderAcoes()
            mostrarStatus("Desfeito.")
        }
    }

    private fun trocarPeloComoFalei() {
        val comoFalei = ultimoComoFalei ?: return
        if (!tirarUltimo()) return
        currentInputConnection?.commitText(comoFalei, 1)
        ultimoInserido = comoFalei
        ultimoComoFalei = null
        original.visibility = View.GONE
        mostrarStatus("Trocado pelo texto como você falou.")
    }

    private fun escrever(t: String) {
        currentInputConnection?.commitText(t, 1)
        esconderAcoes()
    }

    private fun enter() {
        val info = currentInputEditorInfo
        val ic = currentInputConnection ?: return
        val acao = (info?.imeOptions ?: 0) and EditorInfo.IME_MASK_ACTION
        val semAcao = ((info?.imeOptions ?: 0) and EditorInfo.IME_FLAG_NO_ENTER_ACTION) != 0
        val multilinha = ((info?.inputType ?: 0) and InputType.TYPE_TEXT_FLAG_MULTI_LINE) != 0
        if (!semAcao && !multilinha && acao != EditorInfo.IME_ACTION_NONE && acao != EditorInfo.IME_ACTION_UNSPECIFIED) {
            ic.performEditorAction(acao)
        } else {
            sendDownUpKeyEvents(KeyEvent.KEYCODE_ENTER)
        }
        esconderAcoes()
    }

    /** Apagar: um toque apaga uma letra; segurando, continua apagando. */
    private fun configurarApagar(botao: View) {
        val repetir = object : Runnable {
            override fun run() {
                sendDownUpKeyEvents(KeyEvent.KEYCODE_DEL)
                linha.postDelayed(this, 60)
            }
        }
        botao.setOnTouchListener { v, e ->
            when (e.action) {
                MotionEvent.ACTION_DOWN -> {
                    v.isPressed = true
                    toque(v)
                    sendDownUpKeyEvents(KeyEvent.KEYCODE_DEL)
                    esconderAcoes()
                    linha.postDelayed(repetir, 400)
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    v.isPressed = false
                    linha.removeCallbacks(repetir)
                    if (e.action == MotionEvent.ACTION_UP) v.performClick()
                }
            }
            true
        }
    }

    private fun voltarAoOutroTeclado() {
        val voltou = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) switchToPreviousInputMethod() else false
        if (!voltou) (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).showInputMethodPicker()
    }

    // ---------- aparência ----------

    private fun mostrarParado() {
        microfone.setBackgroundResource(R.drawable.circulo_marca)
        microfone.setImageResource(R.drawable.ic_mic)
        microfone.contentDescription = "Falar"
        microfone.visibility = View.VISIBLE
        microfone.isEnabled = true
        arrumando.visibility = View.GONE
        onda.animate().cancel()
        onda.visibility = View.INVISIBLE
        previa.visibility = View.GONE
    }

    private fun mostrarArrumando(mensagem: String) {
        microfone.isEnabled = false
        microfone.visibility = View.INVISIBLE
        onda.visibility = View.INVISIBLE
        arrumando.visibility = View.VISIBLE
        mostrarStatus(mensagem)
    }

    private fun mostrarStatus(t: String) {
        status.text = t
    }

    private fun esconderAcoes() {
        desfazer.visibility = View.GONE
        original.visibility = View.GONE
        ultimoInserido = null
        ultimoComoFalei = null
    }

    private fun toque(v: View) {
        v.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)
    }

    // ---------- apoio ----------

    private fun temMicrofone() = checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED

    private fun abrirApp() {
        startActivity(Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    /** Sem IA: só a primeira letra maiúscula quando começa frase. */
    private fun arrumarSemIA(t: String): String {
        val antes = currentInputConnection?.getTextBeforeCursor(3, 0)?.toString()?.trimEnd() ?: ""
        val comecaFrase = antes.isEmpty() || antes.last() in ".!?\n"
        return if (comecaFrase) t.replaceFirstChar { it.titlecase() } else t
    }

    private fun campoDeSenha(info: EditorInfo): Boolean {
        val classe = info.inputType and InputType.TYPE_MASK_CLASS
        val variacao = info.inputType and InputType.TYPE_MASK_VARIATION
        return (classe == InputType.TYPE_CLASS_TEXT && variacao in setOf(
            InputType.TYPE_TEXT_VARIATION_PASSWORD,
            InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD,
            InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD,
        )) || (classe == InputType.TYPE_CLASS_NUMBER && variacao == InputType.TYPE_NUMBER_VARIATION_PASSWORD)
    }
}
