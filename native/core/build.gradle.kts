plugins { id("org.jetbrains.kotlin.jvm") }
java { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }
dependencies {
    api("com.badlogicgames.gdx:gdx:1.14.2")
    api("com.badlogicgames.gdx:gdx-freetype:1.14.2")
}

tasks.register<JavaExec>("sim") {
    group = "verification"
    classpath = sourceSets["main"].runtimeClasspath
    mainClass.set("com.victordiaz.faro.SimKt")
}
tasks.register<JavaExec>("simModes") {
    group = "verification"
    classpath = sourceSets["main"].runtimeClasspath
    mainClass.set("com.victordiaz.faro.SimModesKt")
}
tasks.register<JavaExec>("rankTest") {
    group = "verification"
    classpath = sourceSets["main"].runtimeClasspath
    mainClass.set("com.victordiaz.faro.RankTestKt")
}
