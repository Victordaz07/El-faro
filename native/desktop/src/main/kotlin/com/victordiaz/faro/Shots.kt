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
    step(2) { "00a-diario-f1" }; step(60) { "00b-diario-f3" }; step(30) { "00-diario" }
    if (System.getenv("QUICK") != null) { step(10) { it.press("dailyclaim"); null }; step(60) { "01-menu" }; step(1) { Gdx.app.exit(); null } }
    step(10) { it.press("dailyclaim"); null }
    step(60) { "01-menu" }
    step(5) { it.testProgress(); null }
    step(30) { "02-menu-progreso" }
    for ((id, name) in listOf("map" to "03-mapa", "shop" to "04-investigar", "modes" to "05-modos", "arsenal" to "06-arsenal", "coll" to "07-coleccion", "achs" to "08-logros", "bestiary" to "09-bestiario", "market" to "10-mercado", "missions" to "11-misiones", "settings" to "12-ajustes")) {
        step(20) { it.press(id); null }; step(10) { name }; step(5) { it.press("back"); null }
    }
    step(5) { it.press("coll"); null }; step(5) { it.press("coll1"); null }; step(10) { "13-bombillas" }; step(5) { it.press("help:coll"); null }; step(10) { "14-ayuda" }; step(5) { it.press("closehelp"); it.press("back"); null }
    step(5) { it.press("bestiary"); null }; step(5) { it.press("beast:3"); null }; step(10) { "15-ficha" }; step(5) { it.press("closebeast"); it.press("back"); null }
    step(5) { it.press("campaign"); null }; step(240) { "16-campana-inicio" }; step(5) { it.press("ready"); null }; repeat(3) { step(300) { g -> g.press("closebeastnew"); null } }; step(5) { "17-campana-juego" }
    step(5) { it.press("pause"); null }; step(10) { "18-pausa" }; step(5) { it.press("abandon"); null }; step(40) { "19-final" }; step(5) { it.press("menu"); null }
    for ((m, name) in listOf("costa" to "20-costa", "escolta" to "21-escolta", "travesia" to "22-travesia", "asedio" to "23-asedio", "aguante" to "24-aguante")) {
        step(5) { it.press("mode:$m"); null }; repeat(5) { step(300) { g -> g.press("closebeastnew"); null } }; step(5) { name }
        if (m == "costa") { step(5) { it.press("wpick:1"); null }; step(10) { "20b-costa-armas" }; step(5) { it.press("closepick"); null } }
        step(5) { it.press("pause"); it.press("abandon"); null }; step(30) { it.press("menu"); null }
    }
    step(5) { it.press("mode:costa"); null }; step(5) { it.testSkipTo(8); null }; repeat(6) { step(300) { g -> g.press("closebeastnew"); null } }; step(5) { "25-megabarco" }
    step(5) { it.press("pause"); it.press("abandon"); null }; step(30) { it.press("menu"); null }
    step(5) { it.press("trial:marino:1"); null }; repeat(4) { step(300) { g -> g.press("closebeastnew"); null } }; step(5) { "26-prueba" }; step(5) { it.press("pause"); it.press("abandon"); null }; step(30) { it.press("menu"); null }; step(120) { "27-menu-final" }
    val cfg = Lwjgl3ApplicationConfiguration()
    cfg.setWindowedMode(540, 1170); cfg.setForegroundFPS(60); cfg.useVsync(false); cfg.setTitle("Faro")
    cfg.setOpenGLEmulation(Lwjgl3ApplicationConfiguration.GLEmulation.GL20, 2, 0)
    Lwjgl3Application(ShotGame(S), cfg)
}
