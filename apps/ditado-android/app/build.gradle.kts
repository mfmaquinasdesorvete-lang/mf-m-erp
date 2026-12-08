import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Endereço e chave pública do Supabase do ERP: os mesmos do site (.env.production, público por natureza:
// a chave "anon" só dá o acesso que as regras do banco permitem).
val env = Properties().apply {
    val f = rootProject.file("../../.env.production")
    if (f.exists()) f.readLines().forEach { l ->
        val i = l.indexOf('=')
        if (i > 0 && !l.trimStart().startsWith("#")) setProperty(l.substring(0, i).trim(), l.substring(i + 1).trim().trim('"'))
    }
}
fun valor(nome: String): String = System.getenv(nome) ?: env.getProperty(nome) ?: ""

// Assinatura: a chave fica num secret do GitHub (DITADO_KEYSTORE_B64) e o workflow monta o arquivo.
// Sem ela (no computador de quem programa), assina com a chave de teste do Android.
val chave = System.getenv("DITADO_KEYSTORE")

android {
    namespace = "ai.myfrost.ditado"
    compileSdk = 35

    defaultConfig {
        applicationId = "ai.myfrost.ditado"
        minSdk = 26
        targetSdk = 34
        versionCode = (System.getenv("DITADO_VERSAO") ?: "1").toInt()
        versionName = "1.0.$versionCode"
        buildConfigField("String", "ERP_URL", "\"${valor("VITE_SUPABASE_URL")}\"")
        buildConfigField("String", "ERP_ANON_KEY", "\"${valor("VITE_SUPABASE_ANON_KEY")}\"")
    }

    buildFeatures { buildConfig = true }

    signingConfigs {
        create("ditado") {
            if (chave != null) {
                storeFile = file(chave)
                storePassword = System.getenv("DITADO_SENHA")
                keyAlias = "ditado"
                keyPassword = System.getenv("DITADO_SENHA")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName(if (chave != null) "ditado" else "debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    lint { abortOnError = false }
}
