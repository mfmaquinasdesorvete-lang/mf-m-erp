#!/bin/bash
# Gera o Ditado.xcodeproj (num Mac com o Xcode). Uso: ./gerar-projeto.sh SEU_TEAM_ID
# O TEAM_ID está em developer.apple.com → Account → Membership (10 letras e números).
# Precisa do XcodeGen: brew install xcodegen
set -e
cd "$(dirname "$0")"
export DITADO_TIME_APPLE="${1:-}"
# endereço e chave pública do ERP: os mesmos do site (públicos por natureza)
set -a; source ../../.env.production; set +a
xcodegen generate
echo "Pronto: abra Ditado.xcodeproj no Xcode, ligue o iPhone no cabo e aperte ▶."
