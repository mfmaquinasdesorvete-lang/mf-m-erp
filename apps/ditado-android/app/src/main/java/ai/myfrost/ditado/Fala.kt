package ai.myfrost.ditado

import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer

/**
 * Ouve a fala com o reconhecimento de fala do próprio celular (o do Google, em português) e junta os trechos até a
 * pessoa tocar em parar. O reconhecimento do Android para sozinho a cada pausa; aqui ele recomeça na hora, então dá para
 * falar por minutos com pausas. Tudo roda na linha principal (a do teclado).
 */
class Fala(private val contexto: Context, private val ouvinte: Ouvinte) {

    interface Ouvinte {
        fun comecouAOuvir()
        fun parcial(texto: String)
        fun nivel(rms: Float)
        fun terminou(texto: String)
        fun falhou(mensagem: String, texto: String)
    }

    private val linha = Handler(Looper.getMainLooper())
    private val audio = contexto.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private var reconhecedor: SpeechRecognizer? = null
    private val trechos = mutableListOf<String>()
    private var parcialAtual = ""
    private var ouvindo = false
    private var sessaoAberta = false
    private var avisouInicio = false
    private var errosSeguidos = 0
    private var mutouMidia = false
    var silenciarBipe = true

    val ativa: Boolean get() = sessaoAberta

    fun disponivel(): Boolean = SpeechRecognizer.isRecognitionAvailable(contexto)

    fun comecar() {
        if (sessaoAberta) return
        trechos.clear()
        parcialAtual = ""
        errosSeguidos = 0
        avisouInicio = false
        ouvindo = true
        sessaoAberta = true
        reconhecedor?.destroy()
        reconhecedor = SpeechRecognizer.createSpeechRecognizer(contexto).apply { setRecognitionListener(escuta) }
        ouvirTrecho()
        linha.postDelayed(limiteDeTempo, LIMITE_MS)
    }

    /** A pessoa tocou em parar: espera o último trecho e entrega o texto todo. */
    fun parar() {
        if (!sessaoAberta || !ouvindo) return
        ouvindo = false
        linha.removeCallbacks(limiteDeTempo)
        linha.removeCallbacks(recomecar)
        reconhecedor?.stopListening()
        // alguns celulares não avisam o fim depois do stop: entrega o que tem depois de 2,5 s
        linha.postDelayed(entregarJa, 2500)
    }

    /** Fecha sem entregar nada (o teclado sumiu da tela). */
    fun cancelar() {
        linha.removeCallbacks(limiteDeTempo)
        linha.removeCallbacks(recomecar)
        linha.removeCallbacks(entregarJa)
        ouvindo = false
        sessaoAberta = false
        reconhecedor?.cancel()
        devolverSom()
    }

    fun destruir() {
        cancelar()
        reconhecedor?.destroy()
        reconhecedor = null
    }

    private fun textoTodo(): String =
        (trechos + parcialAtual).map { it.trim() }.filter { it.isNotEmpty() }.joinToString(" ")

    private fun ouvirTrecho() {
        val pedido = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pt-BR")
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "pt-BR")
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
            putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, contexto.packageName)
            // pedido para esperar pausas mais longas (nem todo celular respeita; o recomeço cobre o resto)
            putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 4000L)
            putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 4000L)
        }
        try {
            reconhecedor?.startListening(pedido)
        } catch (e: Exception) {
            falhar("O reconhecimento de fala do celular não abriu.")
        }
    }

    private val recomecar = Runnable { if (ouvindo) ouvirTrecho() }
    private val entregarJa = Runnable { entregar() }
    private val limiteDeTempo = Runnable { parar() }

    /** Entre um trecho e outro: muda o som de mídia para o bipe não tocar (se a pessoa quiser) e recomeça. */
    private fun proximoTrecho(espera: Long) {
        if (silenciarBipe && !mutouMidia) {
            try {
                if (!audio.isStreamMute(AudioManager.STREAM_MUSIC)) {
                    audio.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_MUTE, 0)
                    mutouMidia = true
                }
            } catch (_: Exception) { /* sem permissão para mudar o som: segue com o bipe */ }
        }
        linha.removeCallbacks(recomecar)
        linha.postDelayed(recomecar, espera)
    }

    private fun devolverSom() {
        if (!mutouMidia) return
        mutouMidia = false
        try { audio.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_UNMUTE, 0) } catch (_: Exception) {}
    }

    private fun entregar() {
        if (!sessaoAberta) return
        linha.removeCallbacks(entregarJa)
        linha.removeCallbacks(limiteDeTempo)
        sessaoAberta = false
        ouvindo = false
        devolverSom()
        ouvinte.terminou(textoTodo())
    }

    private fun falhar(mensagem: String) {
        if (!sessaoAberta) return
        linha.removeCallbacks(entregarJa)
        linha.removeCallbacks(limiteDeTempo)
        linha.removeCallbacks(recomecar)
        sessaoAberta = false
        ouvindo = false
        reconhecedor?.cancel()
        devolverSom()
        ouvinte.falhou(mensagem, textoTodo())
    }

    private fun guardarParcial() {
        if (parcialAtual.isNotBlank()) trechos += parcialAtual
        parcialAtual = ""
    }

    private val escuta = object : RecognitionListener {
        override fun onReadyForSpeech(params: Bundle?) {
            if (!avisouInicio) {
                avisouInicio = true
                ouvinte.comecouAOuvir()
            }
        }

        override fun onBeginningOfSpeech() {}

        override fun onRmsChanged(rmsdB: Float) {
            if (ouvindo) ouvinte.nivel(rmsdB)
        }

        override fun onBufferReceived(buffer: ByteArray?) {}

        override fun onEndOfSpeech() {}

        override fun onPartialResults(partialResults: Bundle?) {
            val t = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull() ?: return
            if (t.isBlank()) return
            parcialAtual = t
            ouvinte.parcial(textoTodo())
        }

        override fun onResults(results: Bundle?) {
            val t = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
            if (!t.isNullOrBlank()) parcialAtual = t
            guardarParcial()
            errosSeguidos = 0
            if (ouvindo) {
                ouvinte.parcial(textoTodo())
                proximoTrecho(80)
            } else {
                entregar()
            }
        }

        override fun onError(error: Int) {
            guardarParcial()
            if (!ouvindo) {
                // depois do parar, "não entendi" só quer dizer que não veio mais nada
                entregar()
                return
            }
            when (error) {
                SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> proximoTrecho(80)
                SpeechRecognizer.ERROR_RECOGNIZER_BUSY, SpeechRecognizer.ERROR_CLIENT -> {
                    errosSeguidos++
                    if (errosSeguidos > 4) falhar("O reconhecimento de fala travou: toque e fale de novo.")
                    else {
                        reconhecedor?.cancel()
                        proximoTrecho(300L * errosSeguidos)
                    }
                }
                SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> falhar("Falta permitir o microfone: abra o app Ditado.")
                SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT, 11 /* SERVER_DISCONNECTED */ ->
                    falhar("Sem internet para entender a fala.")
                12, 13 /* LANGUAGE_NOT_SUPPORTED, LANGUAGE_UNAVAILABLE */ ->
                    falhar("O reconhecimento de fala do celular não tem o português. Instale o app Google.")
                10 /* TOO_MANY_REQUESTS */ -> falhar("O reconhecimento de fala pediu um tempo: espere um minuto.")
                else -> falhar("O reconhecimento de fala falhou (erro $error): toque e fale de novo.")
            }
        }

        override fun onEvent(eventType: Int, params: Bundle?) {}
    }

    companion object {
        /** Um ditado vai até 6 minutos; depois para sozinho e entrega o texto. */
        const val LIMITE_MS = 6 * 60 * 1000L
    }
}
