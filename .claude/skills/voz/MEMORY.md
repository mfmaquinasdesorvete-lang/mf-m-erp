# MEMORY — VOZ (ERP Line – Teclado de ditado)
Atualizado em 08/12/2026.

## Estado agora
Teclado de ditado no celular, no estilo Typeless: a pessoa fala e o texto entra limpo e pontuado em qualquer app.
O Android está montado (APK) e a função ia-ditado está no ar; o iPhone compila. Falta o teste no aparelho da usuária.

## No ar
- Função `ia-ditado` publicada em 08/12 (commit 4c46668) e republicada com as proteções do SEG (a9a4bfa): recusa se
  não conseguir conferir o login e freia em 60 ditados a cada 5 minutos por pessoa. Sem login responde 401.
  Usa a chave geral de IA de Configurações (não tem chave própria).
- APK do Android 1.0.1 entregue no chat, com a página de instalação. Sai do GitHub Actions ("App Ditado (Android)").
- iPhone: passa no teste de montagem ("App Ditado (iPhone)", sem assinatura). Não instalado.
- O nome "Teclado de ditado" na lista de uso das IAs entra no site na próxima publicação do site (até lá aparece
  "ia-ditado").

## Em andamento
- Nada: o código está na paineis-no-ar.

## Esperando a usuária
- Testar o Android no celular dela: instalar o APK, os 3 passos do app, ditar no WhatsApp e no e-mail.
- Chave de assinatura do Android (FAZ): segredos DITADO_KEYSTORE_B64 e DITADO_KEYSTORE_SENHA no GitHub. Sem eles
  cada APK sai com chave de teste e a versão nova pede desinstalar a antiga.
- iPhone: precisa de um Mac com Xcode, XcodeGen e a conta de desenvolvedor da Apple (paga, por ano). Passo a passo
  em `apps/ditado-ios/gerar-projeto.sh`.

## Decisões da usuária
- 07/12: fazer os dois celulares, primeiro o Android (pronto para usar) e depois o iPhone.
- 08/12 (SEG, não é da usuária): a exceção ao login com rosto na ia-ditado está aceita (a função não lê dados da empresa).

## Onde está
- Função do Supabase: `supabase/functions/ia-ditado` e `_shared/ia-ditado.ts` (instruções da limpeza, tipo de app).
- Testes: `src/lib/__tests__/iaDitado.test.ts`.
- Configurações → Inteligência artificial: "Teclado de ditado" (liga, desliga e modo econômico).
- Android: `apps/ditado-android` (Kotlin, sem AndroidX). Workflow `.github/workflows/ditado-android.yml`.
- iPhone: `apps/ditado-ios` (XcodeGen, app + teclado, App Group). Workflow `.github/workflows/ditado-ios.yml`.
- Registro de uso: só "N palavras ditadas" e o tipo de app. O texto ditado nunca vai para log nem para o banco.

## Próximos passos
1. Teste real no Android da usuária; marcar "feito" em Sobre → Pedidos só depois dele (hoje está "precisa de você").
2. Com a chave de assinatura no GitHub, montar o APK de novo (versões seguintes instalam por cima).
3. iPhone: quando houver Mac e conta Apple, gerar o projeto, instalar pelo cabo e testar (página própria).
