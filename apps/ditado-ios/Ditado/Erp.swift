import Foundation

/// Conversa com o ERP (Supabase): entrar com o e-mail e a senha do ERP, renovar o login e chamar a função ia-ditado, que
/// limpa o texto com o Claude. A chave da IA fica só no Supabase; o iPhone guarda apenas o login, no app (o teclado não vê).
actor Erp {
    static let shared = Erp()

    struct Falha: LocalizedError {
        let mensagem: String
        var status = 0
        var errorDescription: String? { mensagem }
    }

    struct Limpo { let texto: String; let aviso: String? }

    private let url = (Bundle.main.object(forInfoDictionaryKey: "ERPURL") as? String ?? "").trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    private let chavePublica = Bundle.main.object(forInfoDictionaryKey: "ERPChave") as? String ?? ""
    private let guardado = UserDefaults.standard

    nonisolated var logado: Bool { !(UserDefaults.standard.string(forKey: "renovacao") ?? "").isEmpty }
    nonisolated var email: String? { UserDefaults.standard.string(forKey: "email") }

    func entrar(email: String, senha: String) async throws {
        let r = try await post("/auth/v1/token?grant_type=password", ["email": email, "password": senha], acesso: nil)
        try guardar(r)
        guardado.set((r["user"] as? [String: Any])?["email"] as? String ?? email, forKey: "email")
    }

    func sair() {
        for k in ["acesso", "renovacao", "venceEm"] { guardado.removeObject(forKey: k) }
    }

    func limpar(_ texto: String, app: String?, antes: String?) async throws -> Limpo {
        var corpo: [String: Any] = ["texto": texto]
        if let app, !app.isEmpty { corpo["app"] = app }
        if let antes, !antes.isEmpty { corpo["antes"] = antes }
        let r = try await funcao("ia-ditado", corpo)
        let limpo = (r["texto"] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        return Limpo(texto: limpo.isEmpty ? texto : limpo, aviso: r["aviso"] as? String)
    }

    /// nil quando a IA está pronta; senão, o recado para mostrar.
    func situacaoIA() async throws -> String? {
        let r = try await funcao("ia-ditado", ["acao": "situacao"])
        if r["configurada"] as? Bool != true { return "A IA do ERP ainda não tem a chave: o texto vai entrar como foi falado." }
        if r["ligada"] as? Bool == false { return "A IA está desligada no ERP (Configurações → Inteligência artificial)." }
        return nil
    }

    private func funcao(_ nome: String, _ corpo: [String: Any]) async throws -> [String: Any] {
        guard logado else { throw Falha(mensagem: "Entre com o login do ERP no app Ditado.", status: 401) }
        if (guardado.string(forKey: "acesso") ?? "").isEmpty || Date().timeIntervalSince1970 > guardado.double(forKey: "venceEm") - 60 {
            try await renovar()
        }
        do {
            return try await post("/functions/v1/\(nome)", corpo, acesso: guardado.string(forKey: "acesso"))
        } catch let f as Falha where f.status == 401 {
            try await renovar()
            return try await post("/functions/v1/\(nome)", corpo, acesso: guardado.string(forKey: "acesso"))
        }
    }

    private func renovar() async throws {
        do {
            let r = try await post("/auth/v1/token?grant_type=refresh_token", ["refresh_token": guardado.string(forKey: "renovacao") ?? ""], acesso: nil)
            try guardar(r)
        } catch let f as Falha where (400..<500).contains(f.status) {
            sair()
            throw Falha(mensagem: "Seu login do ERP venceu: abra o app Ditado e entre de novo.", status: 401)
        }
    }

    private func guardar(_ r: [String: Any]) throws {
        guard let acesso = r["access_token"] as? String, let renovacao = r["refresh_token"] as? String else {
            throw Falha(mensagem: "O ERP não devolveu o login: tente de novo.")
        }
        guardado.set(acesso, forKey: "acesso")
        guardado.set(renovacao, forKey: "renovacao")
        let validade = (r["expires_in"] as? Double) ?? Double(r["expires_in"] as? Int ?? 3600)
        guardado.set(Date().timeIntervalSince1970 + validade, forKey: "venceEm")
    }

    private func post(_ caminho: String, _ corpo: [String: Any], acesso: String?) async throws -> [String: Any] {
        guard !url.isEmpty, !chavePublica.isEmpty, let endereco = URL(string: url + caminho) else {
            throw Falha(mensagem: "O app foi montado sem o endereço do ERP.")
        }
        var pedido = URLRequest(url: endereco, timeoutInterval: 45)
        pedido.httpMethod = "POST"
        pedido.setValue("application/json", forHTTPHeaderField: "Content-Type")
        pedido.setValue(chavePublica, forHTTPHeaderField: "apikey")
        pedido.setValue("Bearer \(acesso ?? chavePublica)", forHTTPHeaderField: "Authorization")
        pedido.httpBody = try JSONSerialization.data(withJSONObject: corpo)
        let dados: Data, resposta: URLResponse
        do {
            (dados, resposta) = try await URLSession.shared.data(for: pedido)
        } catch {
            throw Falha(mensagem: "Sem internet para falar com o ERP.")
        }
        let status = (resposta as? HTTPURLResponse)?.statusCode ?? 0
        let json = (try? JSONSerialization.jsonObject(with: dados)) as? [String: Any] ?? [:]
        guard (200..<300).contains(status) else { throw Falha(mensagem: Self.mensagemDeErro(status, json), status: status) }
        return json
    }

    private static func mensagemDeErro(_ status: Int, _ j: [String: Any]) -> String {
        let bruto = ["error", "msg", "error_description", "message"].compactMap { j[$0] as? String }.first { !$0.isEmpty } ?? ""
        if bruto.localizedCaseInsensitiveContains("Invalid login credentials") || j["error_code"] as? String == "invalid_credentials" { return "E-mail ou senha errados." }
        if bruto == "usuário sem acesso ao ERP" { return "Este login não tem acesso ao ERP." }
        if status == 401 { return "Seu login do ERP venceu: abra o app Ditado e entre de novo." }
        if !bruto.isEmpty { return bruto }
        return "O ERP respondeu com erro \(status)."
    }
}
