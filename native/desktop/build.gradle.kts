// Solo para pruebas: abre la app en escritorio (con pantalla virtual) y guarda capturas de cada pantalla.
plugins { id("org.jetbrains.kotlin.jvm") }
java { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }
dependencies {
    implementation(project(":core"))
    implementation("com.badlogicgames.gdx:gdx-backend-lwjgl3:1.14.2")
    implementation("com.badlogicgames.gdx:gdx-platform:1.14.2:natives-desktop")
    implementation("com.badlogicgames.gdx:gdx-freetype-platform:1.14.2:natives-desktop")
}
tasks.register<JavaExec>("shots") {
    group = "verification"
    classpath = sourceSets["main"].runtimeClasspath
    mainClass.set("com.victordiaz.faro.ShotsKt")
    workingDir = file("../android/src/main/assets")
}
