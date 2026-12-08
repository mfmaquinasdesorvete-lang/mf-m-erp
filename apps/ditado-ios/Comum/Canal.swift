import Foundation

/// Canal entre o app Ditado e o teclado. A Apple não deixa o teclado usar o microfone, então o app grava e entende a fala
/// e os dois conversam por dois caminhos: as preferências do App Group (o texto, o estado, o pulso do app) e os avisos do
/// sistema (Darwin notifications), que acordam o outro lado na hora.
enum Canal {
    static let grupo = "group.ai.myfrost.ditado"
    static let prefs: UserDefaults = UserDefaults(suiteName: grupo) ?? .standard

    enum Aviso: String {
        case comecar = "ai.myfrost.ditado.comecar"   // teclado → app: comece a ouvir
        case parar = "ai.myfrost.ditado.parar"       // teclado → app: pare e escreva
        case cancelar = "ai.myfrost.ditado.cancelar" // teclado → app: pare sem escrever
        case mudou = "ai.myfrost.ditado.mudou"       // app → teclado: estado, prévia ou texto pronto mudaram
    }

    enum Chave {
        static let pulso = "pulso"           // hora do último sinal de vida da sessão do app (segundos)
        static let estado = "estado"         // parado, ouvindo, arrumando
        static let parcial = "parcial"       // o que já foi ouvido (prévia)
        static let pronto = "pronto"         // texto pronto para o teclado escrever
        static let prontoId = "prontoId"     // muda a cada texto pronto (o teclado escreve uma vez só)
        static let prontoHora = "prontoHora" // quando o texto ficou pronto (segundos): o teclado só escreve texto recente
        static let usado = "usado"           // o prontoId que algum teclado já escreveu
        static let tecladoVisto = "tecladoVisto" // o teclado já abriu com Acesso Total (sem ele não escreve aqui)
        static let comoFalei = "comoFalei"   // o texto sem a limpeza da IA
        static let aviso = "aviso"           // recado curto para mostrar no teclado
        static let antes = "antes"           // o que já estava no campo antes do cursor (para continuar a frase)
        static let app = "app"               // onde o texto vai entrar (quando o teclado souber)
        static let limparComIA = "limparComIA"
    }

    enum Estado: String { case parado, ouvindo, arrumando }

    /// A sessão do app está viva se deu sinal nos últimos 3 segundos.
    static var sessaoViva: Bool {
        Date().timeIntervalSince1970 - prefs.double(forKey: Chave.pulso) < 3
    }

    static var estado: Estado { Estado(rawValue: prefs.string(forKey: Chave.estado) ?? "") ?? .parado }

    static var limparComIA: Bool {
        get { prefs.object(forKey: Chave.limparComIA) as? Bool ?? true }
        set { prefs.set(newValue, forKey: Chave.limparComIA) }
    }

    static func avisar(_ a: Aviso) {
        CFNotificationCenterPostNotification(
            CFNotificationCenterGetDarwinNotifyCenter(), CFNotificationName(a.rawValue as CFString), nil, nil, true)
    }
}

/// Recebe os avisos do sistema e chama o bloco de cada um na fila principal.
final class Avisos {
    static let shared = Avisos()
    private var blocos: [String: () -> Void] = [:]

    /// Um bloco por aviso: chamar de novo troca o bloco (o teclado pode ser recriado várias vezes no mesmo processo).
    func ouvir(_ aviso: Canal.Aviso, _ bloco: @escaping () -> Void) {
        let jaOuvia = blocos[aviso.rawValue] != nil
        blocos[aviso.rawValue] = bloco
        if jaOuvia { return }
        let eu = Unmanaged.passUnretained(self).toOpaque()
        CFNotificationCenterAddObserver(
            CFNotificationCenterGetDarwinNotifyCenter(), eu,
            { _, observador, nome, _, _ in
                guard let observador, let nome else { return }
                let avisos = Unmanaged<Avisos>.fromOpaque(observador).takeUnretainedValue()
                let chave = nome.rawValue as String
                DispatchQueue.main.async { avisos.blocos[chave]?() }
            },
            aviso.rawValue as CFString, nil, .deliverImmediately)
    }

    func pararDeOuvir(_ aviso: Canal.Aviso) {
        blocos[aviso.rawValue] = nil
        CFNotificationCenterRemoveObserver(
            CFNotificationCenterGetDarwinNotifyCenter(), Unmanaged.passUnretained(self).toOpaque(),
            CFNotificationName(aviso.rawValue as CFString), nil)
    }
}
