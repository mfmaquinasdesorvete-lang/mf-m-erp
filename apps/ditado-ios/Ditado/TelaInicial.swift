import SwiftUI
import UIKit

/// A tela do app: a sessão de ditado (quando aberta), os três passos para o teclado funcionar, as opções e um campo para
/// testar. O primeiro passo que falta tem o botão cheio (a ação principal da tela).
struct TelaInicial: View {
    @EnvironmentObject private var sessao: Sessao
    @Environment(\.scenePhase) private var fase
    @State private var permissoes = false
    @State private var negado = false
    @State private var tecladoPronto = false
    @State private var logado = Erp.shared.logado
    @State private var email = Erp.shared.email ?? ""
    @State private var senha = ""
    @State private var entrando = false
    @State private var erroLogin: String?
    @State private var recadoIA: String?
    @State private var limparComIA = Canal.limparComIA
    @State private var teste = ""

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Você fala e o texto entra limpo e pontuado em qualquer app: WhatsApp, e-mail, ERP.")
                        .foregroundStyle(Cor.textoSuave)

                    if sessao.aberta || sessao.estado != .parado { cartaoSessao }

                    Cartao(titulo: "1. Microfone e fala") {
                        if permissoes {
                            Feito("Pronto: o Ditado pode ouvir.")
                        } else if negado {
                            Text("O microfone ou a fala ficaram bloqueados. Em Ajustes, ligue Microfone e Reconhecimento de Fala do Ditado.")
                                .foregroundStyle(Cor.alerta)
                            Botao("Abrir os Ajustes do Ditado", cheio: true) { abrirAjustes() }
                        } else {
                            Text("O app ouve por você (a Apple não deixa o teclado usar o microfone).").foregroundStyle(Cor.textoSuave)
                            Botao("Permitir o microfone", cheio: true) {
                                Task {
                                    permissoes = await sessao.pedirPermissoes()
                                    negado = !permissoes
                                }
                            }
                        }
                    }

                    Cartao(titulo: "2. Ligar o teclado") {
                        if tecladoPronto {
                            Feito("Pronto: o teclado Ditado está ligado.")
                        } else {
                            Text("Em Ajustes, toque em Teclados, ligue o Ditado e ligue \"Permitir Acesso Total\" (é o que deixa o teclado receber o texto do app; o Ditado não guarda o que você digita).")
                                .foregroundStyle(Cor.textoSuave)
                            Botao("Abrir os Ajustes do Ditado", cheio: permissoes) { abrirAjustes() }
                        }
                        Text("Para falar: em qualquer app, toque no globo 🌐 do teclado até aparecer o Ditado.")
                            .font(.footnote).foregroundStyle(Cor.textoSuave)
                    }

                    Cartao(titulo: "3. Login do ERP") {
                        if logado {
                            Feito("Entrou como \(Erp.shared.email ?? "usuário do ERP").")
                            if let recadoIA { Text(recadoIA).foregroundStyle(Cor.alerta) }
                            Botao("Sair desta conta", cheio: false) {
                                Task { await Erp.shared.sair(); logado = false }
                            }
                        } else {
                            Text("Com o login do ERP, a IA deixa o texto limpo. Sem ele, o texto entra como foi falado.")
                                .foregroundStyle(Cor.textoSuave)
                            TextField("E-mail do ERP", text: $email)
                                .textContentType(.username).keyboardType(.emailAddress)
                                .textInputAutocapitalization(.never).autocorrectionDisabled()
                                .campo()
                            SecureField("Senha", text: $senha).textContentType(.password).campo()
                                .onSubmit { entrar() }
                            if let erroLogin { Text(erroLogin).foregroundStyle(Cor.erro) }
                            Botao(entrando ? "Entrando…" : "Entrar", cheio: permissoes && tecladoPronto) { entrar() }
                                .disabled(entrando)
                        }
                    }

                    Cartao(titulo: "Opções") {
                        Toggle("Deixar o texto limpo com a IA", isOn: $limparComIA)
                            .onChange(of: limparComIA) { Canal.limparComIA = $0 }
                        Text("Tira os \"é…\", as repetições e o que você corrigiu falando, e põe a pontuação. Desligado, o texto entra como foi falado.")
                            .font(.footnote).foregroundStyle(Cor.textoSuave)
                    }

                    Cartao(titulo: "Testar") {
                        TextField("Toque aqui, troque para o Ditado e fale", text: $teste, axis: .vertical)
                            .lineLimit(4...8).campo()
                    }
                }
                .padding(16)
            }
            .background(Cor.fundo)
            .navigationTitle("Ditado")
        }
        .preferredColorScheme(.dark)
        .tint(Cor.marca)
        .onChange(of: fase) { nova in
            if nova == .active { atualizar() }
        }
        .task { atualizar() }
    }

    private var cartaoSessao: some View {
        Cartao(titulo: sessao.estado == .ouvindo ? "Ouvindo…" : sessao.estado == .arrumando ? "Arrumando o texto…" : "Microfone pronto para o teclado") {
            if !sessao.parcial.isEmpty {
                Text(sessao.parcial).foregroundStyle(Cor.texto).frame(maxWidth: .infinity, alignment: .leading)
            }
            if !sessao.recado.isEmpty { Text(sessao.recado).foregroundStyle(Cor.textoSuave) }
            if sessao.estado == .ouvindo {
                Botao("Parar e escrever", cheio: true) { sessao.pararDitado() }
            } else if sessao.estado == .parado {
                Text("O microfone fica pronto por 5 minutos depois do último ditado, para o teclado falar sem abrir o app.")
                    .font(.footnote).foregroundStyle(Cor.textoSuave)
                Botao("Desligar o microfone agora", cheio: false) { sessao.fechar() }
            } else {
                ProgressView().frame(maxWidth: .infinity)
            }
        }
    }

    private func abrirAjustes() {
        if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
    }

    private func atualizar() {
        permissoes = sessao.temPermissoes
        tecladoPronto = Canal.prefs.double(forKey: Canal.Chave.tecladoVisto) > 0
        logado = Erp.shared.logado
        guard logado else { return }
        Task {
            do { recadoIA = try await Erp.shared.situacaoIA() } catch { recadoIA = error.localizedDescription; logado = Erp.shared.logado }
        }
    }

    private func entrar() {
        let e = email.trimmingCharacters(in: .whitespaces)
        guard !e.isEmpty, !senha.isEmpty else { erroLogin = "Preencha o e-mail e a senha do ERP."; return }
        entrando = true
        erroLogin = nil
        Task {
            do {
                try await Erp.shared.entrar(email: e, senha: senha)
                senha = ""
                logado = true
                atualizar()
            } catch {
                erroLogin = error.localizedDescription
            }
            entrando = false
        }
    }
}

// MARK: peças da tela (cores do tema escuro do ERP)

enum Cor {
    static let fundo = Color(red: 16 / 255, green: 18 / 255, blue: 22 / 255)
    static let cartao = Color(red: 27 / 255, green: 30 / 255, blue: 36 / 255)
    static let campo = Color(red: 18 / 255, green: 20 / 255, blue: 24 / 255)
    static let borda = Color(red: 42 / 255, green: 46 / 255, blue: 54 / 255)
    static let texto = Color(red: 236 / 255, green: 238 / 255, blue: 241 / 255)
    static let textoSuave = Color(red: 162 / 255, green: 170 / 255, blue: 182 / 255)
    static let marca = Color(red: 0, green: 212 / 255, blue: 1)
    static let marcaTexto = Color(red: 4 / 255, green: 22 / 255, blue: 40 / 255)
    static let sucesso = Color(red: 52 / 255, green: 211 / 255, blue: 153 / 255)
    static let alerta = Color(red: 251 / 255, green: 191 / 255, blue: 36 / 255)
    static let erro = Color(red: 248 / 255, green: 113 / 255, blue: 113 / 255)
}

struct Cartao<Conteudo: View>: View {
    let titulo: String
    @ViewBuilder let conteudo: Conteudo

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(titulo).font(.headline).foregroundStyle(Cor.texto).accessibilityAddTraits(.isHeader)
            conteudo
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Cor.cartao, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Cor.borda))
    }
}

struct Botao: View {
    let titulo: String
    let cheio: Bool
    let acao: () -> Void

    init(_ titulo: String, cheio: Bool, acao: @escaping () -> Void) {
        self.titulo = titulo
        self.cheio = cheio
        self.acao = acao
    }

    var body: some View {
        Button(action: acao) {
            Text(titulo).font(.body.bold()).frame(maxWidth: .infinity, minHeight: 48)
                .foregroundStyle(cheio ? Cor.marcaTexto : Cor.texto)
                .background(cheio ? Cor.marca : Cor.cartao, in: RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(cheio ? Color.clear : Cor.textoSuave))
        }
        .buttonStyle(.plain)
    }
}

struct Feito: View {
    let texto: String
    init(_ texto: String) { self.texto = texto }
    var body: some View {
        Label(texto, systemImage: "checkmark.circle.fill").foregroundStyle(Cor.sucesso)
    }
}

extension View {
    func campo() -> some View {
        self.padding(12)
            .foregroundStyle(Cor.texto)
            .background(Cor.campo, in: RoundedRectangle(cornerRadius: 10))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Cor.borda))
    }
}
