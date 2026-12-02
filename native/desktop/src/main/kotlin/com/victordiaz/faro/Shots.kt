package com.victordiaz.faro

import com.badlogic.gdx.Gdx
import com.badlogic.gdx.graphics.Pixmap
import com.badlogic.gdx.graphics.PixmapIO
import com.badlogic.gdx.backends.lwjgl3.Lwjgl3Application
import com.badlogic.gdx.backends.lwjgl3.Lwjgl3ApplicationConfiguration
import com.badlogic.gdx.utils.ScreenUtils

/** Recorre la app con un guion de pasos y guarda una captura de cada uno en /tmp/shots. */
class ShotGame(private val steps: List<Pair<Int, (FaroGame) -> String?>>) : FaroGame() {
    private var frame = 0; private var i = 0; private var wait = 0
    override fun render() {
        super.render()
        frame++
        if (i >= steps.size) { Gdx.app.exit(); return }
        if (wait > 0) { wait--; return }
        val (frames, act) = steps[i]
        val name = act(this)
        if (name != null) {
            val w = Gdx.graphics.backBufferWidth; val h = Gdx.graphics.backBufferHeight
            val px = ScreenUtils.getFrameBufferPixels(0, 0, w, h, true)
            val pm = Pixmap(w, h, Pixmap.Format.RGBA8888)
            com.badlogic.gdx.utils.BufferUtils.copy(px, 0, pm.pixels, px.size)
            PixmapIO.writePNG(Gdx.files.absolute("/tmp/shots/$name.png"), pm); pm.dispose()
        }
        wait = frames; i++
    }
}

fun main() {
    java.io.File("/tmp/shots").mkdirs()
    val S = ArrayList<Pair<Int, (FaroGame) -> String?>>()
    fun step(wait: Int, f: (FaroGame) -> String?) { S.add(wait to f) }
    step(30) { "00-diario" }
    if (System.getenv("ACTION") != null) { step(5) { it.press("dailyclaim"); it.testRich(3); null } }
    if (System.getenv("QUICK") != null) { step(10) { it.press("dailyclaim"); null }; step(60) { "01-menu" }; step(1) { Gdx.app.exit(); null } }
    step(10) { it.press("dailyclaim"); null }
    val tour = System.getenv("ACTION") == null
    if (tour) step(60) { "01-menu" }
    if (tour && System.getenv("FRESH") == null) step(5) { it.testProgress(); null }
    if (tour) {
    step(30) { "02-menu-progreso" }
    for ((id, name) in listOf("map" to "03-mapa", "shop" to "04-investigar", "modes" to "05-modos", "arsenal" to "06-arsenal", "coll" to "07-coleccion", "achs" to "08-logros", "bestiary" to "09-bestiario", "market" to "10-mercado", "missions" to "11-misiones", "settings" to "12-ajustes")) {
        step(20) { it.press(id); null }; step(10) { name }; step(5) { it.press("back"); null }
    }
    step(5) { it.press("coll"); null }; step(5) { it.press("coll1"); null }; step(10) { "13-bombillas" }; step(5) { it.press("help:coll"); null }; step(10) { "14-ayuda" }; step(5) { it.press("closehelp"); it.press("back"); null }
    step(5) { it.press("bestiary"); null }; step(5) { it.press("beast:3"); null }; step(10) { "15-ficha" }; step(5) { it.press("closebeast"); it.press("back"); null }
    step(5) { it.press("stars"); null }; step(10) { null }; step(5) { "19-estrellas" }; step(5) { it.press("back"); null }
    step(5) { it.press("trials"); null }; step(10) { null }; step(5) { "19b-pruebas" }; step(5) { it.press("back"); null }
    step(5) { it.press("modes"); null }; step(10) { null }; step(5) { "19c-modos" }; step(5) { it.press("back"); null }
    step(5) { it.press("endless"); null }; step(10) { null }; step(5) { "16-infinito-desafio" }; step(5) { it.press("back"); null }
    step(5) { it.testTut(); it.begin(0 to 1, 0); null }; step(5) { it.press("ready"); null }; step(120) { null }; step(5) { "17-tutorial" }; step(5) { it.press("tipok"); null }; step(900) { null }; step(5) { "18-tutorial-2" }; step(5) { it.press("tipok"); it.press("pause"); null }; step(10) { null }; step(5) { "18b-pausa" }; step(5) { it.press("abandon"); null }; step(60) { null }; step(5) { "18c-fin" }; step(5) { it.press("menu"); null }
    }
    fun play(frames: Int) { repeat(frames / 30) { step(30) { g -> g.testBot(); null } } }
    fun shot(n: String) = step(2) { n }
    fun quit() { step(5) { it.press("pause"); it.press("abandon"); null }; step(20) { it.press("menu"); null } }
    if (System.getenv("COSTAUI") != null) {
        step(5) { it.testCosta(0); null }; step(5) { it.press("ready"); it.testSlots(1); null }; step(240) { null }
        step(5) { it.press("tab3"); null }; step(10) { "90-costa-hud" }
        step(5) { it.press("wpick:2"); null }; step(10) { "91-costa-arma" }; step(5) { it.press("closepick"); null }
        step(5) { it.testSlots(3); null }; step(5) { it.press("branch:0"); null }; step(10) { "92-costa-rama" }
        step(5) { it.press("closepick"); null }
        var got = false
        var fr = 0
        repeat(2400) { step(1) { g -> if (!got && g.inCostaPause()) { got = true; g.testHold(); "93-costa-proxima" } else { if (!got && ++fr % 30 == 0) g.testBot(); null } } }
        step(5) { it.press("pause"); null }; step(10) { "94-pausa" }; step(5) { it.press("resume"); null }
        step(5) { it.testRich(10); it.testSkipTo(8); null }; play(420); shot("95-mega")
        step(1) { Gdx.app.exit(); null }
    }
    if (System.getenv("CARDS") != null) {
        step(5) { it.begin(0 to 2, 0); null }; step(5) { it.press("ready"); null }; play(300)
        step(5) { it.testCards(false); null }; step(30) { "80-cartas" }; step(5) { it.testCards(true); null }; step(20) { "81-cartas-tuto" }
        step(1) { Gdx.app.exit(); null }
    }
    if (System.getenv("HUD") != null) { step(5) { it.begin(0 to 1, 0); null }; step(5) { it.press("ready"); null }; play(600); shot("20-partida"); step(5) { it.press("tab1"); null }; step(5) { "20b-pestana" }; step(1) { Gdx.app.exit(); null } }
    if (System.getenv("EPIC") != null) {
        val zs = System.getenv("EPIC").split(",").map { it.toInt() }
        for (z in zs) {
            step(5) { it.testRich(10); it.begin(z to 10, z); null }; step(5) { it.press("ready"); it.testBoss(); null }
            play(420); shot("60-jefe$z-a"); play(600); shot("61-jefe$z-b"); play(1200); shot("62-jefe$z-c"); quit()
        }
        step(1) { Gdx.app.exit(); null }
    }
    if (System.getenv("CEPIC") != null) {
        step(5) { it.testRich(10); it.press("modes"); null }; step(10) { null }; step(5) { "70-modos-costa" }; step(5) { it.press("back"); null }
        for (z in System.getenv("CEPIC").split(",").map { it.toInt() }) {
            step(5) { it.testCosta(z); null }; step(5) { it.testSkipTo(15); null }
            play(600); shot("71-costa$z-a"); play(1500); shot("72-costa$z-b"); quit()
        }
        step(5) { it.press("bestiary"); null }; step(10) { null }; step(5) { it.testScroll(2000f); null }; step(5) { "73-bestiario-jefes" }
        step(1) { Gdx.app.exit(); null }
    }
    if (System.getenv("SIEGE") != null) {
        step(5) { it.testRich(3); it.begin(null, 0, Mode.ASEDIO); null }; play(1800); shot("50-asedio")
        step(5) { it.testSkipTo(12); null }; play(1500); shot("51-capitan"); play(900); shot("52-capitan-b")
        step(5) { it.testLose(); null }; step(25) { "53-derrota-a" }; step(40) { "54-derrota-b" }; step(60) { "55-derrota-c" }; step(90) { "56-fin" }
        step(1) { Gdx.app.exit(); null }
    }
    if (!tour) {
    if (System.getenv("PERM") != null) step(2) { g -> g.testRich(System.getenv("PERM").toInt()); null }
    step(5) { it.begin(0 to 10, 0); null }; play(1500); shot("30-jefe-kraken"); play(900); shot("31-jefe-kraken-b"); quit()
    step(5) { it.begin(2 to 6, 2); null }; play(900); shot("32-helado"); quit()
    step(5) { it.begin(3 to 6, 3); null }; play(900); shot("33-volcan"); quit()
    step(5) { it.begin(4 to 6, 4); null }; play(900); shot("34-abismo"); quit()
    step(5) { it.begin(null, 0, Mode.COSTA); null }; play(2400); shot("35-costa-armas"); play(1500); shot("36-costa-mas"); step(5) { it.press("tab3"); it.press("wpick:6"); null }; step(5) { "36b-costa-wpick" }; step(5) { it.press("closepick"); null }; quit()
    step(5) { it.begin(null, 0, Mode.COSTA); null }; step(5) { it.testSkipTo(8); null }; play(600); shot("37-mega-llega"); play(900); shot("38-mega-pelea"); quit()
    step(5) { it.begin(null, 0, Mode.ESCOLTA); null }; play(1500); shot("39-escolta"); quit()
    step(5) { it.begin(null, 0, Mode.TRAVESIA); null }; play(1500); shot("40-travesia"); quit()
    step(5) { it.begin(null, 0, Mode.ASEDIO); null }; play(1800); shot("41-asedio"); quit()
    step(5) { it.begin(null, 0, Mode.ENDLESS); null }; play(2400); shot("42-infinito"); quit()
    }
    val cfg = Lwjgl3ApplicationConfiguration()
    cfg.setWindowedMode((System.getenv("SHOTW") ?: "540").toInt(), (System.getenv("SHOTH") ?: "1170").toInt()); cfg.setForegroundFPS(60); cfg.useVsync(false); cfg.setTitle("Faro")
    cfg.setOpenGLEmulation(Lwjgl3ApplicationConfiguration.GLEmulation.GL20, 2, 0)
    Lwjgl3Application(ShotGame(S), cfg)
}
