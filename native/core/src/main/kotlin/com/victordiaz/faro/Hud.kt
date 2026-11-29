package com.victordiaz.faro

import com.badlogic.gdx.graphics.Color
import com.badlogic.gdx.graphics.g2d.BitmapFont
import com.badlogic.gdx.graphics.g2d.GlyphLayout
import kotlin.math.*

/** Pantallas del prototipo N1. */
enum class Screen { MENU, PLAY, OVER }

/** Valor actual de una mejora a partir de las estadísticas. */
fun statVal(s: Stats, id: String): Double = when (id) {
    "dmg" -> s.dmg; "spd" -> s.spd; "cc" -> s.cc; "cf" -> s.cf; "rng" -> s.rng; "chain" -> s.chain; "tap" -> s.tap
    "hp" -> s.hp; "rep" -> s.rep; "arm" -> s.arm; "bar" -> s.bar; "thorn" -> s.thorn; "vamp" -> s.vamp
    "pk" -> s.pk; "pw" -> s.pw; "int" -> s.int; "ck" -> s.ck; "cw" -> s.cw; "fcd" -> s.fcd
    "tA" -> s.tA; "tR" -> s.tR; "tN" -> s.tN; else -> 0.0
}

/** Interfaz: HUD de la partida, panel de mejoras, botones, menú y fin de partida. Dibuja con el batch de la escena (píxeles de pantalla, y hacia abajo). */
class Hud(private val a: Assets, private val scene: Scene) {
    var vw = 1f; var vh = 1f; var ui = 1f
    var tab = 0
    var scroll = 0f
    var zoneSel = 0
    private val gl = GlyphLayout()
    private val btns = ArrayList<Btn>()
    class Btn(val id: String, val x: Float, val y: Float, val w: Float, val h: Float)

    val panelH get() = 150f * ui
    val panelTop get() = vh - panelH

    fun layout(w: Int, h: Int) { vw = w.toFloat(); vh = h.toFloat(); ui = min(w / 400f, h / 700f * 1.15f) }

    private fun fontPx(px: Float) = max(8, (px * ui).roundToInt() / 2 * 2)
    private fun text(kind: String, s: String, x: Float, y: Float, px: Float, c: Color, align: Int = 0, shadow: Boolean = true) {
        val f: BitmapFont = a.font(kind, fontPx(px))
        gl.setText(f, s)
        val ox = when (align) { 1 -> -gl.width / 2; 2 -> -gl.width; else -> 0f }
        val oy = -gl.height / 2
        val b = scene.batch
        if (shadow) { f.setColor(0f, 0.03f, 0.08f, 0.8f * c.a); f.draw(b, s, x + ox + ui, y + oy + ui * 1.4f) }
        f.setColor(c); f.draw(b, s, x + ox, y + oy)
        f.setColor(Color.WHITE)
    }
    private fun rect(x: Float, y: Float, w: Float, h: Float, c: Color) { scene.batch.setColor(c); scene.batch.draw(a.white, x, y, w, h); scene.batch.setColor(Color.WHITE) }
    private fun panel(x: Float, y: Float, w: Float, h: Float, c: Color) { scene.batch.setColor(c); a.panel.draw(scene.batch, x, y, w, h); scene.batch.setColor(Color.WHITE) }
    private fun tex(t: com.badlogic.gdx.graphics.Texture?, x: Float, y: Float, w: Float, h: Float, al: Float = 1f) { if (t == null) return; scene.batch.setColor(1f, 1f, 1f, al); scene.batch.draw(t, x, y, w, h, 0, 0, t.width, t.height, false, false); scene.batch.setColor(Color.WHITE) }

    private val TEAL = Color(0.22f, 0.9f, 0.82f, 1f)
    private val GLASS = Color(0.03f, 0.1f, 0.16f, 0.82f)
    private val WHITE = Color(1f, 1f, 1f, 1f)
    private val DIM = Color(0.7f, 0.82f, 0.9f, 1f)

    fun bigButton(id: String, label: String, x: Float, y: Float, w: Float, h: Float, c: Color, enabled: Boolean = true) {
        val cc = if (enabled) c else Color(0.3f, 0.36f, 0.4f, 1f)
        panel(x, y + 4 * ui, w, h, Color(cc.r * 0.45f, cc.g * 0.45f, cc.b * 0.45f, 1f))
        panel(x, y, w, h, cc)
        text("title", label, x + w / 2, y + h / 2 - 1.5f * ui, h / ui * 0.42f, if (enabled) Color(0.02f, 0.1f, 0.14f, 1f) else DIM, 1, false)
        if (enabled) btns.add(Btn(id, x, y, w, h))
    }

    fun hit(px: Float, py: Float): String? = btns.lastOrNull { px >= it.x && px <= it.x + it.w && py >= it.y && py <= it.y + it.h }?.id

    /* ---------- Menú ---------- */
    fun drawMenu(now: Float) {
        btns.clear()
        rect(0f, 0f, vw, vh, Color(0f, 0.03f, 0.07f, 0.55f))
        text("title", "FARO EN LA", vw / 2, vh * 0.17f, 38f, Color(0.97f, 0.93f, 0.8f, 1f), 1)
        text("title", "TORMENTA", vw / 2, vh * 0.17f + 46 * ui, 46f, TEAL, 1)
        text("body", L("Versión nativa · prueba N1", "Native version · test N1"), vw / 2, vh * 0.17f + 82 * ui, 12f, DIM, 1)
        text("bold", L("ZONA", "ZONE"), vw / 2, vh * 0.52f, 14f, DIM, 1)
        val bw = 62f * ui; val gap = 6f * ui; val tot = ZONES.size * bw + (ZONES.size - 1) * gap
        for ((i, z) in ZONES.withIndex()) {
            val x = (vw - tot) / 2 + i * (bw + gap); val y = vh * 0.52f + 14 * ui
            val sel = i == zoneSel
            panel(x, y, bw, 52 * ui, if (sel) Color(0.1f, 0.45f, 0.45f, 0.95f) else GLASS)
            if (sel) { scene.batch.setColor(TEAL); a.panel.draw(scene.batch, x - 1, y - 1, bw + 2, 3f); scene.batch.setColor(Color.WHITE) }
            text("bold", L(z.name, z.nameEn), x + bw / 2, y + 26 * ui, 10.5f, if (sel) WHITE else DIM, 1)
            btns.add(Btn("zone$i", x, y, bw, 52 * ui))
        }
        bigButton("play", L("JUGAR", "PLAY"), vw / 2 - 90 * ui, vh * 0.7f, 180 * ui, 56 * ui, TEAL)
    }

    /* ---------- Fin de partida ---------- */
    fun drawOver(g: Game, now: Float) {
        btns.clear()
        rect(0f, 0f, vw, vh, Color(0f, 0.03f, 0.07f, 0.7f))
        text("title", if (g.won) L("¡VICTORIA!", "VICTORY!") else L("EL FARO CAYÓ", "THE LIGHTHOUSE FELL"), vw / 2, vh * 0.28f, 34f, if (g.won) TEAL else Color(1f, 0.45f, 0.45f, 1f), 1)
        text("bold", L("Oleada ${g.wave}", "Wave ${g.wave}"), vw / 2, vh * 0.28f + 48 * ui, 22f, WHITE, 1)
        text("body", L("Criaturas hundidas: ${g.kills}", "Creatures sunk: ${g.kills}"), vw / 2, vh * 0.28f + 76 * ui, 15f, DIM, 1)
        text("body", L("Perlas ganadas: ${g.pearlsEarned}", "Pearls earned: ${g.pearlsEarned}"), vw / 2, vh * 0.28f + 98 * ui, 15f, DIM, 1)
        bigButton("again", L("OTRA VEZ", "AGAIN"), vw / 2 - 90 * ui, vh * 0.55f, 180 * ui, 54 * ui, TEAL)
        bigButton("menu", L("MENÚ", "MENU"), vw / 2 - 70 * ui, vh * 0.55f + 70 * ui, 140 * ui, 46 * ui, Color(0.55f, 0.7f, 0.85f, 1f))
    }

    /* ---------- Partida ---------- */
    fun drawPlay(g: Game, now: Float) {
        btns.clear()
        val b = scene.batch
        val top = 10f * ui
        // Perlas
        panel(8 * ui, top, 104 * ui, 30 * ui, GLASS)
        tex(a.perla, 12 * ui, top + 3 * ui, 24 * ui, 24 * ui)
        text("title", g.pearls.toString(), 40 * ui, top + 15 * ui, 18f, WHITE)
        // Oleada
        val wl = if (g.mode == Mode.CAMPAIGN) L("OLEADA ${g.shownWave}/${g.totalWaves}", "WAVE ${g.shownWave}/${g.totalWaves}") else L("OLEADA ${g.wave}", "WAVE ${g.wave}")
        panel(vw / 2 - 52 * ui, top, 104 * ui, 30 * ui, GLASS)
        text("title", wl, vw / 2, top + 15 * ui, 15f, WHITE, 1)
        // Coral
        panel(vw - 112 * ui, top, 104 * ui, 30 * ui, GLASS)
        tex(a.coralIcon, vw - 108 * ui, top + 3 * ui, 24 * ui, 24 * ui)
        text("title", g.coral.toInt().toString(), vw - 80 * ui, top + 15 * ui, 18f, Color(1f, 0.62f, 0.55f, 1f))
        // Vida
        val bw = vw - 16 * ui; val by = top + 38 * ui
        panel(8 * ui, by, bw, 11 * ui, Color(0f, 0f, 0f, 0.55f))
        val fr = (g.hp / g.st.hp).toFloat().coerceIn(0f, 1f)
        if (fr > 0.01f) panel(8 * ui, by, max(10 * ui, bw * fr), 11 * ui, if (fr > 0.35f) Color(0.3f, 0.85f, 0.55f, 1f) else Color(1f, 0.35f, 0.35f, 1f))
        if (g.shield > 0) panel(8 * ui, by - 3 * ui, bw * (g.shield / max(1.0, g.st.bar)).toFloat().coerceIn(0f, 1f), 4 * ui, Color(0.5f, 0.82f, 1f, 0.95f))
        text("bold", "${g.hp.roundToInt()}/${g.st.hp.roundToInt()}", vw / 2, by + 5.5f * ui, 9f, WHITE, 1)
        // Modificador de oleada
        g.mod?.let { m -> text("bold", L(m.name, m.nameEn) + " · " + L(m.desc, m.descEn), vw / 2, by + 24 * ui, 11f, if (m.good) Color(0.55f, 1f, 0.7f, 1f) else Color(1f, 0.7f, 0.4f, 1f), 1) }
        // Combo
        if (g.combo >= 3) text("title", "x${g.combo}", vw / 2, by + 44 * ui, 20f, Color(1f, 0.85f, 0.4f, 1f), 1)
        // Preparación
        if (g.state == State.PAUSE && g.pauseT > 0.4 && g.wave == 0) bigButton("ready", L("¡LISTO!", "READY!"), vw / 2 - 64 * ui, panelTop - 130 * ui, 128 * ui, 44 * ui, TEAL)

        // Botones laterales: Destello y objetivo
        val fy = panelTop - 64 * ui; val fs = 54 * ui
        val ready = g.flashCd <= 0
        val p = (1 - (g.flashCd / g.flashMax)).toFloat().coerceIn(0f, 1f)
        panel(vw - fs - 10 * ui, fy, fs, fs, Color(0.05f, 0.12f, 0.18f, 0.85f))
        if (p > 0f) { b.setColor(1f, 0.85f, 0.35f, if (ready) 1f else 0.7f); a.panel.draw(b, vw - fs - 10 * ui, fy + fs * (1 - p), fs, fs * p); b.setColor(Color.WHITE) }
        text("title", L("DESTELLO", "FLASH"), vw - fs / 2 - 10 * ui, fy + fs / 2, 9.5f, if (ready) Color(0.1f, 0.06f, 0f, 1f) else WHITE, 1, false)
        btns.add(Btn("flash", vw - fs - 10 * ui, fy, fs, fs))
        panel(10 * ui, fy, fs + 10 * ui, fs, Color(0.05f, 0.12f, 0.18f, 0.85f))
        text("bold", L("OBJETIVO", "TARGET"), 10 * ui + (fs + 10 * ui) / 2, fy + 16 * ui, 8.5f, DIM, 1, false)
        text("title", L(g.aim.es, g.aim.en), 10 * ui + (fs + 10 * ui) / 2, fy + 36 * ui, 10f, TEAL, 1, false)
        btns.add(Btn("aim", 10 * ui, fy, fs + 10 * ui, fs))
        // Cargas de toque
        for (i in 0 until TAP_MAX) {
            val ch = g.taps - i
            val al = if (ch >= 1) 1f else if (ch > 0) 0.35f + 0.5f * ch.toFloat() else 0.2f
            b.setColor(0.5f, 0.95f, 0.9f, al); b.draw(a.disc, vw / 2 - (TAP_MAX - 1) * 7 * ui + i * 14 * ui - 4 * ui, panelTop - 16 * ui, 8 * ui, 8 * ui)
        }
        b.setColor(Color.WHITE)

        drawPanel(g)
        if (g.state == State.CARDS) drawCards(g)
    }

    /* ---------- Panel de mejoras ---------- */
    private val cardW get() = 112f * ui
    private val cardH get() = 98f * ui
    private val gapC get() = 6f * ui
    private fun visible(g: Game) = DEFS.filter { it.tab == tab && g.isOpen(it.id) }
    fun maxScroll(g: Game) = max(0f, visible(g).size * (cardW + gapC) + gapC - vw)

    private fun drawPanel(g: Game) {
        val top = panelTop
        panel(0f, top, vw, panelH + 20 * ui, Color(0.02f, 0.07f, 0.11f, 0.9f))
        // pestañas
        val tw = (vw - 12 * ui) / 4
        for (i in 0 until 4) {
            val x = 6 * ui + i * tw; val sel = i == tab
            panel(x + 2 * ui, top + 4 * ui, tw - 4 * ui, 30 * ui, if (sel) Color(0.12f, 0.5f, 0.5f, 1f) else Color(0.08f, 0.17f, 0.24f, 1f))
            text("title", L(TABS[i].first, TABS[i].second), x + tw / 2, top + 19 * ui, 11.5f, if (sel) WHITE else DIM, 1, false)
            btns.add(Btn("tab$i", x, top, tw, 36 * ui))
        }
        scroll = scroll.coerceIn(0f, maxScroll(g))
        val list = visible(g)
        val b = scene.batch
        // recorte horizontal con tijera
        b.flush()
        val sy = (vh - (top + 38 * ui - 0f) - (panelH - 38 * ui + 20 * ui)).coerceAtLeast(0f)
        com.badlogic.gdx.graphics.glutils.HdpiUtils.glScissor(0, 0, vw.toInt(), (vh - (top + 38 * ui)).toInt())
        com.badlogic.gdx.Gdx.gl.glEnable(com.badlogic.gdx.graphics.GL20.GL_SCISSOR_TEST)
        @Suppress("UNUSED_VARIABLE") val unusedSy = sy
        for ((i, d) in list.withIndex()) {
            val x = gapC + i * (cardW + gapC) - scroll; val y = top + 40 * ui
            if (x > vw || x + cardW < 0) continue
            val cost = g.cost(d.id); val can = g.pearls >= cost
            panel(x, y, cardW, cardH, Color(0.06f, 0.15f, 0.22f, 0.96f))
            val ic = a.upIcons[d.id]
            tex(ic, x + 5 * ui, y + 5 * ui, 30 * ui, 30 * ui)
            text("bold", d.label, x + 38 * ui, y + 13 * ui, 10.5f, WHITE, 0, false)
            val cur = d.fmt(statVal(g.st, d.id)); val nxt = d.fmt(statVal(g.preview(d.id), d.id))
            text("body", "Nv ${g.lv[d.id]}", x + 38 * ui, y + 27 * ui, 9f, DIM, 0, false)
            text("bold", "$cur → $nxt", x + cardW / 2, y + 47 * ui, 10f, Color(0.75f, 0.95f, 0.9f, 1f), 1, false)
            val bx = x + 5 * ui; val bw2 = cardW - 10 * ui; val by2 = y + cardH - 34 * ui
            panel(bx, by2, bw2, 29 * ui, if (can) Color(0.2f, 0.78f, 0.72f, 1f) else Color(0.16f, 0.24f, 0.3f, 1f))
            tex(a.perla, bx + 6 * ui, by2 + 5 * ui, 19 * ui, 19 * ui)
            text("title", cost.toString(), bx + bw2 / 2 + 8 * ui, by2 + 14 * ui, 14f, if (can) Color(0.02f, 0.1f, 0.14f, 1f) else DIM, 1, false)
            btns.add(Btn("buy:${d.id}", x, y, cardW, cardH))
        }
        b.flush()
        com.badlogic.gdx.Gdx.gl.glDisable(com.badlogic.gdx.graphics.GL20.GL_SCISSOR_TEST)
    }

    /* ---------- Cartas de bendición ---------- */
    private fun drawCards(g: Game) {
        rect(0f, 0f, vw, vh, Color(0f, 0.03f, 0.07f, 0.72f))
        text("title", L("ELIGE UNA BENDICIÓN", "CHOOSE A BLESSING"), vw / 2, vh * 0.16f, 24f, TEAL, 1)
        val n = g.cardOpts.size; val w = (vw - 16 * ui - (n - 1) * 8 * ui) / max(1, n).coerceAtMost(3)
        val cols = min(n, 2); val cw = (vw - 24 * ui) / cols; val chh = 84 * ui
        for ((i, c) in g.cardOpts.withIndex()) {
            val x = 8 * ui + (i % cols) * (cw + 8 * ui) - (if (cols == 2) 0f else 0f); val y = vh * 0.24f + (i / cols) * (chh + 10 * ui)
            val cwi = cw - (cols - 1) * 4 * ui
            panel(x, y, cwi, chh, Color(0.08f, 0.2f, 0.3f, 0.97f))
            text("title", L(c.name, c.nameEn), x + cwi / 2, y + 20 * ui, 14f, Color(1f, 0.9f, 0.5f, 1f), 1, false)
            text("body", L(c.desc, c.descEn), x + cwi / 2, y + 48 * ui, 10.5f, WHITE, 1, false)
            text("bold", "${g.bl[c.id]}/${c.max}", x + cwi / 2, y + 70 * ui, 10f, DIM, 1, false)
            btns.add(Btn("card:${c.id}", x, y, cwi, chh))
        }
        @Suppress("UNUSED_VARIABLE") val u = w
        if (g.rerolls > 0) bigButton("reroll", L("CAMBIAR (${g.rerolls})", "REROLL (${g.rerolls})"), vw / 2 - 70 * ui, vh * 0.24f + 2 * (chh + 10 * ui) + 14 * ui, 140 * ui, 40 * ui, Color(0.55f, 0.7f, 0.85f, 1f))
    }
}
