import SwiftUI

@main
struct DitadoApp: App {
    @StateObject private var sessao = Sessao.shared

    var body: some Scene {
        WindowGroup {
            TelaInicial()
                .environmentObject(sessao)
                // o teclado abre "ditado://ouvir" quando a sessão está fechada: abre a sessão e já começa a ouvir
                .onOpenURL { url in
                    guard url.scheme == "ditado" else { return }
                    if url.host == "ouvir" {
                        sessao.comecarDitado()
                        if sessao.estado == .ouvindo {
                            sessao.recado = "Pode falar. Depois volte para o app em que estava (toque em ◀ no canto de cima) e toque no microfone do teclado para escrever."
                        }
                    }
                }
        }
    }
}
