package com.victordiaz.faro

import com.badlogic.gdx.ApplicationAdapter
import com.badlogic.gdx.Gdx
import com.badlogic.gdx.Input
import com.badlogic.gdx.InputAdapter
import com.badlogic.gdx.graphics.GL20
import kotlin.math.*

/** Juego completo: menú → campaña (mapa de niveles) / infinito / investigación → partida → fin. */
class FaroGame : ApplicationAdapter() {
    private lateinit var assets: Assets
    private lateinit var scene: Scene
    private lateinit var hud: Hud
    private lateinit var save: Save
    private var game: Game? = null
    private var screen = Screen.MENU
    private var now = 0f
    private var acc = 0.0
    private var w = 0; private var h = 0
    private var demo: Game? = null

    // Partida actual (para "otra vez" y resultado)
    private var curLevel: Pair<Int, Int>? = null
    private var curEndless = 0
    private var resStars = 0; private var resCoral = 0; private var settled = false

    // Toque
    private var downId: String? = null
    private var downX = 0f; private var downY = 0f; private var lastX = 0f
    private var dragged = false; private var downT = 0f; private var holdT = 0f; private var holdedBuy = false

    override fun create() {
        assets = Assets(); assets.load()
        scene = Scene(assets); hud = Hud(assets, scene)
        save = SaveIO.load()
        Gdx.input.inputProcessor = object : InputAdapter() {
            override fun touchDown(x: Int, y: Int, p: Int, b: Int): Boolean { if (p == 0) down(x.toFloat(), y.toFloat()); return true }
            override fun touchDragged(x: Int, y: Int, p: Int): Boolean { if (p == 0) drag(x.toFloat(), y.toFloat()); return true }
            override fun touchUp(x: Int, y: Int, p: Int, b: Int): Boolean { if (p == 0) up(x.toFloat(), y.toFloat()); return true }
            override fun keyDown(k: Int): Boolean {
                if (k == Input.Keys.BACK) { when (screen) { Screen.MENU -> Gdx.app.exit(); Screen.PLAY, Screen.OVER -> toMenu(); else -> screen = Screen.MENU }; return true }
                return false
            }
        }
        Gdx.input.setCatchKey(Input.Keys.BACK, true)
        hud.mapWorld = save.nextLevel().first
    }

    private fun toMenu() { game = null; screen = Screen.MENU }

    private fun begin(level: Pair<Int, Int>?, zi: Int) {
        curLevel = level; curEndless = zi
        val z = ZONES[zi]; val sc = min(w, h) / 400.0
        game = Game(save, z, { _, _ -> }, { hypot(w / 2.0, h / 2.0) / sc + 24 }, level)
        screen = Screen.PLAY; acc = 0.0; hud.scroll = 0f; hud.tab = 0; settled = false
    }

    /** Guarda los resultados una sola vez al terminar la partida. */
    private fun settle(g: Game) {
        if (settled) return; settled = true
        resStars = 0; resCoral = g.earned
        val lv = curLevel
        if (lv != null) {
            if (g.won) {
                resStars = starsFor(g.hp / g.st.hp)
                val key = "${lv.first}-${lv.second}"
                val first = (save.camp[key] ?: 0) == 0
                if (first) resCoral += 8 + 4 * (lv.first * 10 + lv.second)
                save.camp[key] = max(save.camp[key] ?: 0, resStars)
            }
        } else {
            val id = ZONES[curEndless].id
            save.zoneBest[id] = max(save.zoneBest[id] ?: 0, g.wave)
        }
        save.coral += resCoral
        save.xp += g.wave * 10
        SaveIO.save(save)
    }

    private fun down(x: Float, y: Float) {
        downX = x; downY = y; lastX = x; dragged = false; downT = 0f; holdT = 0f; holdedBuy = false
        downId = hud.hit(x, y)
        if (downId == null && screen == Screen.PLAY) {
            val g = game!!
            if (g.state != State.CARDS && y < hud.panelTop) { val (wx, wy) = scene.toWorld(x, y); g.tapAt(wx, wy) }
        }
    }

    private fun drag(x: Float, y: Float) {
        if (abs(x - downX) > 12 * hud.ui) dragged = true
        val id = downId
        if (id != null && id.startsWith("buy:") && dragged) hud.scroll -= (x - lastX)
        lastX = x
    }

    private fun up(x: Float, y: Float) {
        val id = downId; downId = null
        if (id == null || hud.hit(x, y) != id) return
        if (id.startsWith("buy:")) { if (!dragged && !holdedBuy) game?.buy(id.substring(4)); holdedBuy = false; return }
        when {
            id == "campaign" -> { val n = save.nextLevel(); begin(n, n.first) }
            id == "map" -> { hud.mapWorld = save.nextLevel().first; screen = Screen.MAP }
            id == "shop" -> screen = Screen.SHOP
            id == "endless" -> screen = Screen.ENDLESS
            id == "back" -> screen = Screen.MENU
            id.startsWith("world") -> hud.mapWorld = id.substring(5).toInt()
            id.startsWith("lvl") -> { val n = id.substring(3).toInt(); if (save.levelUnlocked(hud.mapWorld, n)) begin(hud.mapWorld to n, hud.mapWorld) }
            id.startsWith("branch") -> hud.shopBranch = id.substring(6).toInt()
            id.startsWith("perm:") -> {
                val d = PERM.first { it.id == id.substring(5) }; val lv = save.perm[d.id] ?: 0
                val c = permCost(d, lv)
                if (lv < d.max && save.coral >= c && (d.req == null || (save.perm[d.req] ?: 0) > 0)) { save.coral -= c; save.perm[d.id] = lv + 1; SaveIO.save(save) }
            }
            id.startsWith("ezone") -> begin(null, id.substring(5).toInt())
            id == "again" -> begin(curLevel, curEndless)
            id == "next" -> { val l = curLevel!!; begin(l.first to l.second + 1, l.first) }
            id == "menu" -> toMenu()
            id == "ready" -> game?.skipPrep()
            id == "flash" -> game?.useFlash()
            id == "aim" -> game?.cycleAim()
            id == "reroll" -> game?.reroll()
            id.startsWith("tab") -> { hud.tab = id.substring(3).toInt(); hud.scroll = 0f }
            id.startsWith("card:") -> game?.pickCard(id.substring(5))
        }
    }

    override fun resize(width: Int, height: Int) { w = width; h = height; hud.layout(width, height) }

    override fun render() {
        val dt = min(0.05f, Gdx.graphics.deltaTime)
        now += dt
        val g = game
        if (screen == Screen.PLAY && g != null) {
            val id = downId
            if (id != null && id.startsWith("buy:") && !dragged) {
                downT += dt
                if (downT > 0.38f) { holdT += dt; if (holdT > 0.09f) { holdT = 0f; if (!g.buy(id.substring(4))) downId = null else holdedBuy = true } }
            }
            acc += dt
            var steps = 0
            while (acc > 1.0 / 120 && steps < 8) { val s = min(acc, 1.0 / 60); g.update(s); acc -= s; steps++ }
            if (steps >= 8) acc = 0.0
            if (g.over) { settle(g); screen = Screen.OVER }
        }
        Gdx.gl.glClearColor(0.02f, 0.08f, 0.12f, 1f)
        Gdx.gl.glClear(GL20.GL_COLOR_BUFFER_BIT)
        val offY = (h - hud.panelH) / 2f + 10f * hud.ui
        val gg = game
        if (gg != null) scene.draw(gg, gg.zone, w, h, now, offY, screen != Screen.PLAY)
        else {
            val zi = if (screen == Screen.MAP) hud.mapWorld else 0
            if (demo == null || demo!!.zone.id != ZONES[zi].id) demo = Game(save, ZONES[zi], { _, _ -> }, { 260.0 })
            demo!!.lamp += dt * 0.6; demo!!.t += dt
            scene.draw(demo!!, demo!!.zone, w, h, now, offY, true)
        }
        val b = scene.batch
        b.projectionMatrix = scene.camera.combined
        b.begin()
        b.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        when (screen) {
            Screen.MENU -> hud.drawMenu(save, now)
            Screen.MAP -> hud.drawMap(save)
            Screen.SHOP -> hud.drawShop(save)
            Screen.ENDLESS -> hud.drawEndless(save)
            Screen.PLAY -> hud.drawPlay(game!!, now)
            Screen.OVER -> { hud.drawPlay(game!!, now); hud.drawOver(game!!, now, resStars, resCoral, curLevel != null) }
        }
        b.end()
    }

    override fun dispose() { scene.dispose(); assets.dispose() }
}
