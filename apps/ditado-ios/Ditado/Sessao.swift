import AVFoundation
import Foundation
@preconcurrency import Speech

/// A sessão de ditado do app. Enquanto está aberta, o microfone fica pronto (a bolinha laranja do iPhone aparece) e o app
/// continua vivo em segundo plano, então o teclado de qualquer app pode pedir "comece" e "pare" sem abrir o Ditado de novo.
/// Fecha sozinha 5 minutos depois do último ditado. A fala vira texto com o reconhecimento de fala do iPhone (português,
/// no próprio aparelho quando ele aceita); o texto vai ao ERP para a limpeza com IA e volta para o teclado pelo [Canal].
@MainActor
final class Sessao: ObservableObject {
    static let shared = Sessao()

    @Published private(set) var aberta = false
    @Published private(set) var estado: Canal.Estado = .parado
    @Published private(set) var parcial = ""
    @Published var recado = ""

    private let motor = AVAudioEngine()
    private let reconhecedor = SFSpeechRecognizer(locale: Locale(identifier: "pt-BR"))
    /// O pedido de reconhecimento atual, lido também pela linha do áudio (por isso fica numa caixa com trava).
    private let caixa = CaixaDoPedido()
    private var tarefa: SFSpeechRecognitionTask?
    private var trechos: [String] = []
    private var trechoAtual = ""
    private var pulso: Timer?
    private var fechamento: Timer?
    private var entregaForcada: Timer?
    private let prazoSessao: TimeInterval = 5 * 60

    private init() {
        Avisos.shared.ouvir(.comecar) { [weak self] in self?.comecarDitado() }
        Avisos.shared.ouvir(.parar) { [weak self] in self?.pararDitado() }
        Avisos.shared.ouvir(.cancelar) { [weak self] in self?.cancelarDitado() }
    }

    // MARK: permissões

    var temPermissoes: Bool {
        AVAudioSession.sharedInstance().recordPermission == .granted && SFSpeechRecognizer.authorizationStatus() == .authorized
    }

    func pedirPermissoes() async -> Bool {
        let mic = await withCheckedContinuation { c in AVAudioSession.sharedInstance().requestRecordPermission { c.resume(returning: $0) } }
        let fala = await withCheckedContinuation { c in SFSpeechRecognizer.requestAuthorization { c.resume(returning: $0 == .authorized) } }
        return mic && fala
    }

    // MARK: sessão

    func abrir() throws {
        if aberta { renovarPrazo(); return }
        guard temPermissoes else { throw Erp.Falha(mensagem: "Permita o microfone e o reconhecimento de fala no app Ditado.") }
        let s = AVAudioSession.sharedInstance()
        try s.setCategory(.playAndRecord, mode: .default, options: [.mixWithOthers, .defaultToSpeaker, .allowBluetooth])
        try s.setActive(true)
        let entrada = motor.inputNode
        let formato = entrada.outputFormat(forBus: 0)
        entrada.removeTap(onBus: 0)
        let caixa = self.caixa
        entrada.installTap(onBus: 0, bufferSize: 1024, format: formato) { @Sendable buffer, _ in
            // só vai para o reconhecimento enquanto há um ditado; fora disso o som é descartado
            caixa.pedido?.append(buffer)
        }
        motor.prepare()
        try motor.start()
        aberta = true
        darPulso()
        pulso = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { _ in
            Task { @MainActor in Sessao.shared.darPulso() }
        }
        renovarPrazo()
    }

    func fechar() {
        cancelarDitado()
        pulso?.invalidate(); pulso = nil
        fechamento?.invalidate(); fechamento = nil
        motor.stop()
        motor.inputNode.removeTap(onBus: 0)
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        Canal.prefs.removeObject(forKey: Canal.Chave.pulso)
        aberta = false
        publicar(.parado)
    }

    private func darPulso() {
        Canal.prefs.set(Date().timeIntervalSince1970, forKey: Canal.Chave.pulso)
    }

    private func renovarPrazo() {
        fechamento?.invalidate()
        fechamento = Timer.scheduledTimer(withTimeInterval: prazoSessao, repeats: false) { _ in
            Task { @MainActor in
                if Sessao.shared.estado == .parado { Sessao.shared.fechar() } else { Sessao.shared.renovarPrazo() }
            }
        }
    }

    private func trocarPedido(_ p: SFSpeechAudioBufferRecognitionRequest?) {
        caixa.pedido = p
    }

    // MARK: ditado

    func comecarDitado() {
        guard estado == .parado else { return }
        if !aberta {
            do { try abrir() } catch { falhar(error.localizedDescription); return }
        }
        guard let r = reconhecedor, r.isAvailable else {
            falhar("O reconhecimento de fala do iPhone não está disponível agora (internet?).")
            return
        }
        trechos = []
        trechoAtual = ""
        parcial = ""
        Canal.prefs.set("", forKey: Canal.Chave.parcial)
        Canal.prefs.removeObject(forKey: Canal.Chave.aviso)
        novoTrecho(r)
        publicar(.ouvindo)
        renovarPrazo()
    }

    func pararDitado() {
        guard estado == .ouvindo else { return }
        publicar(.arrumando)
        caixa.pedido?.endAudio()
        // se o reconhecimento não fechar o último trecho, entrega o que tem depois de 2 s
        entregaForcada?.invalidate()
        entregaForcada = Timer.scheduledTimer(withTimeInterval: 2, repeats: false) { _ in
            Task { @MainActor in Sessao.shared.finalizar() }
        }
    }

    func cancelarDitado() {
        entregaForcada?.invalidate()
        tarefa?.cancel(); tarefa = nil
        trocarPedido(nil)
        trechos = []; trechoAtual = ""; parcial = ""
        if estado != .parado { publicar(.parado) }
    }

    private func novoTrecho(_ r: SFSpeechRecognizer) {
        let p = SFSpeechAudioBufferRecognitionRequest()
        p.shouldReportPartialResults = true
        p.taskHint = .dictation
        p.addsPunctuation = true
        if r.supportsOnDeviceRecognition { p.requiresOnDeviceRecognition = true }
        trocarPedido(p)
        // o reconhecimento responde fora da linha principal: o bloco não é dela e só repassa o resultado
        tarefa = r.recognitionTask(with: p) { @Sendable [weak self] resultado, erro in
            let texto = resultado?.bestTranscription.formattedString
            let final = resultado?.isFinal ?? false
            let falhou = erro != nil
            Task { @MainActor in self?.recebeu(p, texto: texto, final: final, falhou: falhou) }
        }
    }

    private func recebeu(_ p: SFSpeechAudioBufferRecognitionRequest, texto: String?, final: Bool, falhou: Bool) {
        guard p === caixa.pedido else { return }
        if let texto, !texto.isEmpty {
            trechoAtual = texto
            parcial = textoTodo()
            Canal.prefs.set(parcial, forKey: Canal.Chave.parcial)
            Canal.avisar(.mudou)
        }
        guard final || falhou else { return }
        // o reconhecimento fecha um trecho (pausa longa ou 1 minuto): guarda e, se ainda está ouvindo, abre outro
        if !trechoAtual.isEmpty { trechos.append(trechoAtual) }
        trechoAtual = ""
        if estado == .ouvindo, let r = reconhecedor {
            novoTrecho(r)
        } else {
            finalizar()
        }
    }

    private func textoTodo() -> String {
        (trechos + [trechoAtual]).map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }.joined(separator: " ")
    }

    private func finalizar() {
        guard estado == .arrumando else { return }
        entregaForcada?.invalidate()
        let falado = textoTodo()
        tarefa?.cancel(); tarefa = nil
        trocarPedido(nil)
        trechos = []; trechoAtual = ""
        guard !falado.isEmpty else {
            Canal.prefs.set("Não ouvi nada. Toque e fale de novo.", forKey: Canal.Chave.aviso)
            publicar(.parado)
            return
        }
        guard Canal.limparComIA, Erp.shared.logado else {
            entregar(falado, comoFalei: nil, aviso: Canal.limparComIA ? "Entrou como foi falado. Entre no ERP no app Ditado para a limpeza com IA." : nil)
            return
        }
        let antes = Canal.prefs.string(forKey: Canal.Chave.antes)
        let app = Canal.prefs.string(forKey: Canal.Chave.app)
        Task {
            do {
                let r = try await Erp.shared.limpar(falado, app: app, antes: antes)
                entregar(r.texto, comoFalei: falado, aviso: r.aviso)
            } catch {
                entregar(falado, comoFalei: nil, aviso: "Sem IA (\(error.localizedDescription)): entrou como foi falado.")
            }
        }
    }

    private func entregar(_ texto: String, comoFalei: String?, aviso: String?) {
        Canal.prefs.set(texto, forKey: Canal.Chave.pronto)
        Canal.prefs.set(comoFalei, forKey: Canal.Chave.comoFalei)
        Canal.prefs.set(aviso, forKey: Canal.Chave.aviso)
        Canal.prefs.set(Date().timeIntervalSince1970, forKey: Canal.Chave.prontoHora)
        Canal.prefs.set(UUID().uuidString, forKey: Canal.Chave.prontoId)
        parcial = ""
        recado = aviso ?? "Pronto: o texto foi para o teclado."
        publicar(.parado)
        renovarPrazo()
    }

    private func falhar(_ mensagem: String) {
        recado = mensagem
        Canal.prefs.set(mensagem, forKey: Canal.Chave.aviso)
        cancelarDitado()
        publicar(.parado)
    }

    private func publicar(_ e: Canal.Estado) {
        estado = e
        Canal.prefs.set(e.rawValue, forKey: Canal.Chave.estado)
        Canal.avisar(.mudou)
    }
}

/// Guarda o pedido de reconhecimento com uma trava: a linha do áudio lê, a linha principal troca.
final class CaixaDoPedido: @unchecked Sendable {
    private let trava = NSLock()
    private var _pedido: SFSpeechAudioBufferRecognitionRequest?

    var pedido: SFSpeechAudioBufferRecognitionRequest? {
        get { trava.lock(); defer { trava.unlock() }; return _pedido }
        set { trava.lock(); _pedido = newValue; trava.unlock() }
    }
}
