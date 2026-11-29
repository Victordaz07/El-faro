package com.victordiaz.faro

import com.badlogic.gdx.ApplicationAdapter
import com.badlogic.gdx.Gdx
import com.badlogic.gdx.Input
import com.badlogic.gdx.InputAdapter
import com.badlogic.gdx.graphics.GL20
import kotlin.math.*

/** Juego completo (prototipo N1): menú → partida infinita en la zona elegida → fin. */
class FaroGame : ApplicationAdapter() {
    private lateinit var assets: Assets
    private lateinit var scene: Scene
    private lateinit var hud: Hud
    private var game: Game? = null
    private val save = Save()
    private var screen = Screen.MENU
    private var now = 0f
    private var acc = 0.0
    private var w = 0; private var h = 0
    private var shownOver = false

    // Toque
    private var downId: String? = null
    private var downX = 0f; private var downY = 0f; private var lastX = 0f
    private var dragged = false; private var downT = 0f; private var holdT = 0f; private var holding = false
    private var seaTouch = false

    override fun create() {
        assets = Assets(); assets.load()
        scene = Scene(assets); hud = Hud(assets, scene)
        Gdx.input.inputProcessor = object : InputAdapter() {
            override fun touchDown(x: Int, y: Int, p: Int, b: Int): Boolean { if (p == 0) down(x.toFloat(), y.toFloat()); return true }
            override fun touchDragged(x: Int, y: Int, p: Int): Boolean { if (p == 0) drag(x.toFloat(), y.toFloat()); return true }
            override fun touchUp(x: Int, y: Int, p: Int, b: Int): Boolean { if (p == 0) up(x.toFloat(), y.toFloat()); return true }
        }
        Gdx.input.setCatchKey(Input.Keys.BACK, true)
    }

    private fun start() {
        val z = ZONES[hud.zoneSel]
        val sc = min(w, h) / 400.0
        game = Game(save, z, { _, _ -> }, { hypot(w / 2.0, h / 2.0) / sc + 24 })
        scene.skin = ""
        screen = Screen.PLAY; acc = 0.0; hud.scroll = 0f; hud.tab = 0
    }

    private fun down(x: Float, y: Float) {
        downX = x; downY = y; lastX = x; dragged = false; downT = 0f; holding = false; seaTouch = false
        downId = hud.hit(x, y)
        if (downId == null && screen == Screen.PLAY) {
            val g = game!!
            if (g.state != State.CARDS && y < hud.panelTop) { seaTouch = true; val (wx, wy) = scene.toWorld(x, y); g.tapAt(wx, wy) }
        }
    }

    private fun drag(x: Float, y: Float) {
        if (abs(x - downX) > 12 * hud.ui) dragged = true
        val id = downId
        if (id != null && id.startsWith("buy:") && dragged) { hud.scroll -= (x - lastX); holding = false }
        lastX = x
    }

    private fun up(x: Float, y: Float) {
        val id = downId; downId = null
        if (id == null) return
        if (hud.hit(x, y) != id) return
        if (id.startsWith("buy:")) { if (!dragged && !holdedBuy) game?.buy(id.substring(4)); holdedBuy = false; return }
        when {
            id == "play" || id == "again" -> start()
            id == "menu" -> { screen = Screen.MENU; game = null }
            id == "ready" -> game?.skipPrep()
            id == "flash" -> game?.useFlash()
            id == "aim" -> game?.cycleAim()
            id == "reroll" -> game?.reroll()
            id.startsWith("zone") -> hud.zoneSel = id.substring(4).toInt()
            id.startsWith("tab") -> { hud.tab = id.substring(3).toInt(); hud.scroll = 0f }
            id.startsWith("card:") -> game?.pickCard(id.substring(5))
        }
    }
    private var holdedBuy = false

    override fun resize(width: Int, height: Int) { w = width; h = height; hud.layout(width, height) }

    override fun render() {
        val dt = min(0.05f, Gdx.graphics.deltaTime)
        now += dt
        val g = game
        if (screen == Screen.PLAY && g != null) {
            // Compra repetida: dedo quieto 0.38 s
            val id = downId
            if (id != null && id.startsWith("buy:") && !dragged) {
                downT += dt
                if (downT > 0.38f) { holdT += dt; if (holdT > 0.09f) { holdT = 0f; if (!g.buy(id.substring(4))) downId = null else holdedBuy = true } }
            } else { holdT = 0f }
            acc += dt
            var steps = 0
            while (acc > 1.0 / 120 && steps < 8) { val s = min(acc, 1.0 / 60); g.update(s); acc -= s; steps++ }
            if (steps >= 8) acc = 0.0
            if (g.over && screen == Screen.PLAY) { screen = Screen.OVER }
        }
        Gdx.gl.glClearColor(0.02f, 0.08f, 0.12f, 1f)
        Gdx.gl.glClear(GL20.GL_COLOR_BUFFER_BIT)
        val offY = (h - hud.panelH) / 2f + 10f * hud.ui
        val gg = game
        if (gg != null) {
            scene.draw(gg, gg.zone, w, h, now, offY, screen != Screen.PLAY)
        } else {
            // Menú: faro girando solo sobre una partida de adorno
            if (demo == null || demo!!.zone.id != ZONES[hud.zoneSel].id) demo = Game(save, ZONES[hud.zoneSel], { _, _ -> }, { 260.0 })
            demo!!.lamp += dt * 0.6
            demo!!.t += dt
            scene.draw(demo!!, demo!!.zone, w, h, now, offY, true)
        }
        val b = scene.batch
        b.projectionMatrix = scene.camera.combined
        b.begin()
        b.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        when (screen) {
            Screen.MENU -> hud.drawMenu(now)
            Screen.PLAY -> hud.drawPlay(game!!, now)
            Screen.OVER -> { hud.drawPlay(game!!, now); hud.drawOver(game!!, now) }
        }
        b.end()
    }
    private var demo: Game? = null

    override fun dispose() { scene.dispose(); assets.dispose() }
}
