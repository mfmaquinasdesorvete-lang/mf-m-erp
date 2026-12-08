import UIKit

/// O teclado Ditado. A Apple não deixa teclado usar o microfone, então ele pede ao app Ditado para ouvir (pelo [Canal]) e
/// escreve o texto que o app devolve. Com a sessão do app fechada, o botão do microfone abre o app, que já começa a ouvir;
/// depois é só voltar para o app em que estava e tocar de novo para escrever.
final class TecladoViewController: UIInputViewController {
    private let status = UILabel()
    private let previa = UILabel()
    private let desfazer = UIButton(type: .system)
    private let comoFalei = UIButton(type: .system)
    private let mic = UIButton(type: .custom)
    private let girando = UIActivityIndicatorView(style: .large)
    private var globo: UIButton!
    private var repetirApagar: Timer?
    private var recado: String?
    /// O último texto que este teclado escreveu (para Desfazer e Como falei).
    private var escrito: String?
    private var falado: String?

    // MARK: ciclo de vida

    override func viewDidLoad() {
        super.viewDidLoad()
        montar()
        Avisos.shared.ouvir(.mudou) { [weak self] in self?.atualizar() }
    }

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        // o app usa este sinal para mostrar o passo 2 como feito (sem Acesso Total o teclado não grava nada aqui)
        if hasFullAccess { Canal.prefs.set(Date().timeIntervalSince1970, forKey: Canal.Chave.tecladoVisto) }
        recado = nil
        atualizar()
    }

    override func viewWillLayoutSubviews() {
        globo.isHidden = !needsInputModeSwitchKey
        super.viewWillLayoutSubviews()
    }

    override func viewWillDisappear(_ animated: Bool) {
        super.viewWillDisappear(animated)
        pararApagar()
    }

    // MARK: o que aparece

    private func atualizar() {
        guard isViewLoaded else { return }
        escreverPronto()
        let viva = hasFullAccess && Canal.sessaoViva
        let estado = viva ? Canal.estado : .parado
        let parcial = Canal.prefs.string(forKey: Canal.Chave.parcial) ?? ""

        mic.isEnabled = estado != .arrumando
        mic.alpha = hasFullAccess ? 1 : 0.45
        girando.isHidden = estado != .arrumando
        if estado == .arrumando { girando.startAnimating() } else { girando.stopAnimating() }

        switch estado {
        case .ouvindo:
            mic.backgroundColor = CorTeclado.erro
            mic.setImage(icone("stop.fill", 30), for: .normal)
            mic.accessibilityLabel = "Parar e escrever"
            status.text = "Ouvindo… toque para escrever"
            previa.text = parcial.isEmpty ? "Pode falar." : parcial
        case .arrumando:
            mic.backgroundColor = CorTeclado.tecla
            mic.setImage(nil, for: .normal)
            mic.accessibilityLabel = "Arrumando o texto"
            status.text = "Arrumando o texto…"
            previa.text = parcial
        case .parado:
            mic.backgroundColor = CorTeclado.marca
            mic.setImage(icone("mic.fill", 32), for: .normal)
            mic.accessibilityLabel = "Falar"
            if !hasFullAccess {
                status.text = "Falta ligar o Acesso Total"
                previa.text = "Ajustes → Ditado → Teclados → Permitir Acesso Total. Sem ele, o texto do app não chega ao teclado."
            } else {
                status.text = recado ?? (viva ? "Toque no microfone e fale" : "Toque no microfone para falar")
                previa.text = (viva ? Canal.prefs.string(forKey: Canal.Chave.aviso) : nil)
                    ?? (viva ? "" : "O app Ditado abre e já começa a ouvir. Depois volte para cá.")
            }
        }
        status.textColor = estado == .ouvindo ? CorTeclado.erro : (hasFullAccess ? CorTeclado.texto : CorTeclado.alerta)
        desfazer.isHidden = escrito == nil
        comoFalei.isHidden = escrito == nil || falado == nil
    }

    // MARK: microfone

    @objc private func tocouMic() {
        vibrar()
        guard hasFullAccess else {
            recado = "Falta ligar o Acesso Total"
            atualizar()
            return
        }
        guardarContexto()
        guard Canal.sessaoViva else {
            recado = "Abrindo o app Ditado…"
            atualizar()
            abrirApp()
            return
        }
        switch Canal.estado {
        case .parado: Canal.avisar(.comecar)
        case .ouvindo: Canal.avisar(.parar)
        case .arrumando: break
        }
    }

    /// Segurar o microfone enquanto ouve: para sem escrever.
    @objc private func segurouMic(_ g: UILongPressGestureRecognizer) {
        guard g.state == .began, Canal.sessaoViva, Canal.estado == .ouvindo else { return }
        vibrar()
        Canal.avisar(.cancelar)
        recado = "Cancelado: nada foi escrito."
    }

    /// O que já está no campo antes do cursor: a IA usa para continuar a frase (maiúscula, pontuação, espaço).
    private func guardarContexto() {
        let antes = String((textDocumentProxy.documentContextBeforeInput ?? "").suffix(200))
        Canal.prefs.set(antes, forKey: Canal.Chave.antes)
        Canal.prefs.removeObject(forKey: Canal.Chave.app)
    }

    /// Teclado não pode abrir app pela API pública; o caminho conhecido é pedir ao objeto do app na cadeia de respostas.
    private func abrirApp() {
        guard let url = URL(string: "ditado://ouvir") else { return }
        let seletor = NSSelectorFromString("openURL:options:completionHandler:")
        var r: UIResponder? = self
        while let atual = r {
            if let app = atual as? UIApplication, app.responds(to: seletor) {
                typealias Abrir = @convention(c) (AnyObject, Selector, NSURL, NSDictionary, (@convention(block) (Bool) -> Void)?) -> Void
                let abrir = unsafeBitCast(app.method(for: seletor), to: Abrir.self)
                abrir(app, seletor, url as NSURL, NSDictionary(), nil)
                return
            }
            r = atual.next
        }
        recado = "Abra o app Ditado, toque em Permitir e volte para cá."
        atualizar()
    }

    // MARK: escrever

    private func escreverPronto() {
        let p = Canal.prefs
        guard hasFullAccess,
              let id = p.string(forKey: Canal.Chave.prontoId), id != p.string(forKey: Canal.Chave.usado),
              let texto = p.string(forKey: Canal.Chave.pronto), !texto.isEmpty,
              Date().timeIntervalSince1970 - p.double(forKey: Canal.Chave.prontoHora) < 120
        else { return }
        p.set(id, forKey: Canal.Chave.usado)
        let final = comEspaco(texto)
        textDocumentProxy.insertText(final)
        escrito = final
        falado = p.string(forKey: Canal.Chave.comoFalei)
        recado = nil
    }

    /// Põe um espaço antes quando o texto encosta numa palavra.
    private func comEspaco(_ texto: String) -> String {
        guard let ultimo = (textDocumentProxy.documentContextBeforeInput ?? "").last,
              let primeiro = texto.first,
              !ultimo.isWhitespace, !"([{\"'“".contains(ultimo), !",.;:!?)]}”".contains(primeiro)
        else { return texto }
        return " " + texto
    }

    /// Apaga o último texto escrito, se ele ainda estiver logo antes do cursor.
    private func apagarEscrito() -> Bool {
        guard let escrito else { return false }
        let antes = textDocumentProxy.documentContextBeforeInput ?? ""
        // alguns apps só mostram o fim do texto ao teclado: vale também quando o que aparece é o fim do que foi escrito
        guard antes.hasSuffix(escrito) || (!antes.isEmpty && escrito.hasSuffix(antes)) else {
            recado = "O texto já mudou: apague à mão."
            atualizar()
            return false
        }
        for _ in 0..<escrito.count { textDocumentProxy.deleteBackward() }
        return true
    }

    @objc private func tocouDesfazer() {
        vibrar()
        guard apagarEscrito() else { return }
        escrito = nil
        falado = nil
        recado = "Desfeito."
        atualizar()
    }

    @objc private func tocouComoFalei() {
        vibrar()
        guard let falado, apagarEscrito() else { return }
        let t = comEspaco(falado)
        textDocumentProxy.insertText(t)
        escrito = t
        self.falado = nil
        recado = "Entrou como você falou."
        atualizar()
    }

    @objc private func tocouTecla(_ b: Tecla) {
        vibrar()
        textDocumentProxy.insertText(b.valor)
    }

    @objc private func tocouEnter() {
        vibrar()
        textDocumentProxy.insertText("\n")
    }

    @objc private func comecouApagar() {
        vibrar()
        textDocumentProxy.deleteBackward()
        repetirApagar?.invalidate()
        repetirApagar = Timer.scheduledTimer(timeInterval: 0.45, target: self, selector: #selector(seguraApagar), userInfo: nil, repeats: false)
    }

    @objc private func seguraApagar() {
        repetirApagar = Timer.scheduledTimer(timeInterval: 0.08, target: self, selector: #selector(apagarUm), userInfo: nil, repeats: true)
    }

    @objc private func apagarUm() {
        textDocumentProxy.deleteBackward()
    }

    @objc private func pararApagar() {
        repetirApagar?.invalidate()
        repetirApagar = nil
    }

    private func vibrar() {
        guard hasFullAccess else { return }
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
    }

    // MARK: montagem

    private func montar() {
        view.backgroundColor = CorTeclado.fundo
        let altura = view.heightAnchor.constraint(equalToConstant: 272)
        altura.priority = .defaultHigh
        altura.isActive = true

        status.font = .systemFont(ofSize: 15, weight: .semibold)
        status.textColor = CorTeclado.texto
        status.adjustsFontSizeToFitWidth = true
        status.minimumScaleFactor = 0.8
        configurarPequeno(desfazer, "Desfazer", "arrow.uturn.backward", #selector(tocouDesfazer))
        configurarPequeno(comoFalei, "Como falei", "text.quote", #selector(tocouComoFalei))
        let topo = UIStackView(arrangedSubviews: [status, desfazer, comoFalei])
        topo.spacing = 8
        topo.alignment = .center
        status.setContentHuggingPriority(.defaultLow, for: .horizontal)

        previa.font = .systemFont(ofSize: 15)
        previa.textColor = CorTeclado.suave
        previa.numberOfLines = 2
        previa.lineBreakMode = .byTruncatingHead
        previa.textAlignment = .center
        previa.heightAnchor.constraint(greaterThanOrEqualToConstant: 38).isActive = true

        mic.tintColor = CorTeclado.marcaTexto
        mic.layer.cornerRadius = 40
        mic.addTarget(self, action: #selector(tocouMic), for: .touchUpInside)
        mic.addGestureRecognizer(UILongPressGestureRecognizer(target: self, action: #selector(segurouMic(_:))))
        mic.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([mic.widthAnchor.constraint(equalToConstant: 80), mic.heightAnchor.constraint(equalToConstant: 80)])
        girando.color = CorTeclado.marca
        girando.translatesAutoresizingMaskIntoConstraints = false
        mic.addSubview(girando)
        NSLayoutConstraint.activate([girando.centerXAnchor.constraint(equalTo: mic.centerXAnchor), girando.centerYAnchor.constraint(equalTo: mic.centerYAnchor)])
        let areaMic = UIView()
        areaMic.addSubview(mic)
        NSLayoutConstraint.activate([
            mic.centerXAnchor.constraint(equalTo: areaMic.centerXAnchor),
            mic.topAnchor.constraint(equalTo: areaMic.topAnchor),
            mic.bottomAnchor.constraint(equalTo: areaMic.bottomAnchor),
        ])

        globo = teclaIcone("globe", "Trocar de teclado")
        globo.addTarget(self, action: #selector(handleInputModeList(from:with:)), for: .allTouchEvents)
        let espaco = teclaTexto("espaço", valor: " ", rotulo: "Espaço")
        let apagar = teclaIcone("delete.left", "Apagar")
        apagar.addTarget(self, action: #selector(comecouApagar), for: .touchDown)
        apagar.addTarget(self, action: #selector(pararApagar), for: [.touchUpInside, .touchUpOutside, .touchCancel])
        let enter = teclaIcone("return", "Nova linha")
        enter.addTarget(self, action: #selector(tocouEnter), for: .touchUpInside)
        let linha = UIStackView(arrangedSubviews: [
            globo, teclaTexto(",", valor: ",", rotulo: "Vírgula"), espaco, teclaTexto(".", valor: ".", rotulo: "Ponto"),
            teclaTexto("?", valor: "?", rotulo: "Interrogação"), apagar, enter,
        ])
        linha.spacing = 6
        for b in linha.arrangedSubviews where b !== espaco {
            b.widthAnchor.constraint(equalToConstant: 42).isActive = true
        }

        let tudo = UIStackView(arrangedSubviews: [topo, previa, areaMic, linha])
        tudo.axis = .vertical
        tudo.spacing = 10
        tudo.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(tudo)
        NSLayoutConstraint.activate([
            tudo.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 8),
            tudo.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -8),
            tudo.topAnchor.constraint(equalTo: view.topAnchor, constant: 8),
            tudo.bottomAnchor.constraint(lessThanOrEqualTo: view.bottomAnchor, constant: -8),
            linha.heightAnchor.constraint(equalToConstant: 46),
        ])
    }

    private func configurarPequeno(_ b: UIButton, _ titulo: String, _ simbolo: String, _ acao: Selector) {
        b.setTitle(" " + titulo, for: .normal)
        b.setImage(icone(simbolo, 13), for: .normal)
        b.titleLabel?.font = .systemFont(ofSize: 14, weight: .semibold)
        b.tintColor = CorTeclado.marca
        b.setTitleColor(CorTeclado.marca, for: .normal)
        b.contentEdgeInsets = UIEdgeInsets(top: 6, left: 10, bottom: 6, right: 10)
        b.layer.cornerRadius = 8
        b.layer.borderWidth = 1
        b.layer.borderColor = CorTeclado.borda.cgColor
        b.heightAnchor.constraint(greaterThanOrEqualToConstant: 34).isActive = true
        b.addTarget(self, action: acao, for: .touchUpInside)
        b.isHidden = true
    }

    private func teclaTexto(_ titulo: String, valor: String, rotulo: String) -> UIButton {
        let b = Tecla(type: .system)
        estilizar(b)
        b.valor = valor
        b.setTitle(titulo, for: .normal)
        b.titleLabel?.font = .systemFont(ofSize: titulo.count > 1 ? 16 : 22, weight: .medium)
        b.accessibilityLabel = rotulo
        b.addTarget(self, action: #selector(tocouTecla(_:)), for: .touchUpInside)
        return b
    }

    private func teclaIcone(_ simbolo: String, _ rotulo: String) -> UIButton {
        let b = UIButton(type: .system)
        estilizar(b)
        b.setImage(icone(simbolo, 18), for: .normal)
        b.accessibilityLabel = rotulo
        return b
    }

    private func estilizar(_ b: UIButton) {
        b.backgroundColor = CorTeclado.tecla
        b.tintColor = CorTeclado.texto
        b.setTitleColor(CorTeclado.texto, for: .normal)
        b.layer.cornerRadius = 8
    }

    private func icone(_ nome: String, _ tamanho: CGFloat) -> UIImage? {
        UIImage(systemName: nome, withConfiguration: UIImage.SymbolConfiguration(pointSize: tamanho, weight: .semibold))
    }
}

/// Tecla que escreve um texto (vírgula, ponto, espaço…).
private final class Tecla: UIButton {
    var valor = ""
}

/// Cores do tema escuro do ERP.
private enum CorTeclado {
    static let fundo = cor(16, 18, 22)
    static let tecla = cor(42, 46, 54)
    static let borda = cor(42, 46, 54)
    static let texto = cor(236, 238, 241)
    static let suave = cor(162, 170, 182)
    static let marca = cor(0, 212, 255)
    static let marcaTexto = cor(4, 22, 40)
    static let alerta = cor(251, 191, 36)
    static let erro = cor(248, 113, 113)

    private static func cor(_ r: CGFloat, _ g: CGFloat, _ b: CGFloat) -> UIColor {
        UIColor(red: r / 255, green: g / 255, blue: b / 255, alpha: 1)
    }
}
