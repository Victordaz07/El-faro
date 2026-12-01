import java.util.Properties
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
val natives: Configuration by configurations.creating
// Firma de publicación: native/keystore.properties (no va a git). Si no existe, el release sale sin firmar.
val ksProps = Properties().apply { rootProject.file("keystore.properties").takeIf { it.exists() }?.inputStream()?.use { load(it) } }
android {
    namespace = "com.victordiaz.faro"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.victordiaz.farotormenta.nativo"
        minSdk = 24
        targetSdk = 36
        versionCode = 12
        versionName = "0.12"
    }
    sourceSets["main"].jniLibs.srcDir("libs")
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
    packaging { jniLibs.useLegacyPackaging = true }
    signingConfigs {
        if (ksProps.getProperty("storeFile") != null) create("upload") {
            storeFile = rootProject.file(ksProps.getProperty("storeFile")); storePassword = ksProps.getProperty("storePassword")
            keyAlias = ksProps.getProperty("keyAlias"); keyPassword = ksProps.getProperty("keyPassword")
        }
    }
    buildTypes { release { isMinifyEnabled = false; signingConfigs.findByName("upload")?.let { signingConfig = it } } }
}
dependencies {
    implementation(project(":core"))
    implementation("com.badlogicgames.gdx:gdx-backend-android:1.14.2")
    // Inicio de sesión con Google (Credential Manager) y Google Play Juegos
    implementation("androidx.credentials:credentials:1.3.0")
    implementation("androidx.credentials:credentials-play-services-auth:1.3.0")
    implementation("com.google.android.libraries.identity.googleid:googleid:1.1.1")
    implementation("com.google.android.gms:play-services-games-v2:21.0.0")
    natives("com.badlogicgames.gdx:gdx-platform:1.14.2:natives-armeabi-v7a")
    natives("com.badlogicgames.gdx:gdx-platform:1.14.2:natives-arm64-v8a")
    natives("com.badlogicgames.gdx:gdx-platform:1.14.2:natives-x86")
    natives("com.badlogicgames.gdx:gdx-platform:1.14.2:natives-x86_64")
    for (abi in listOf("armeabi-v7a", "arm64-v8a", "x86", "x86_64")) natives("com.badlogicgames.gdx:gdx-freetype-platform:1.14.2:natives-$abi")
}
// Copia las librerías nativas de libGDX a libs/<abi>/ antes de compilar
tasks.register("copyAndroidNatives") {
    doFirst {
        natives.files.forEach { jar ->
            val outputDir = file("libs/" + jar.nameWithoutExtension.substringAfterLast("natives-"))
            outputDir.mkdirs()
            copy { from(zipTree(jar)); into(outputDir); include("*.so") }
        }
    }
}
tasks.matching { it.name.contains("merge") && it.name.contains("JniLibFolders") }.configureEach { dependsOn("copyAndroidNatives") }
