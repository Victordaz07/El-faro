package com.victordiaz.faro

import com.badlogic.gdx.graphics.Color
import com.badlogic.gdx.graphics.g2d.BitmapFont
import com.badlogic.gdx.graphics.g2d.GlyphLayout
import kotlin.math.*

/** Pantallas del prototipo N1. */
class SyncChoice(val snap: Cloud.Snap, val localLv: Int, val localStars: Int, val cloudLv: Int, val cloudStars: Int)

enum class Screen { MENU, MAP, SHOP, ENDLESS, MISSIONS, SETTINGS, DAILY, MODES, ARSENAL, COLL, ACHS, BESTIARY, MARKET, RANK, PLAY, OVER }

/** Valor actual de una mejora a partir de las estadísticas. */
fun statVal(s: Stats, id: String): Double = when (id) {
    "dmg" -> s.dmg; "spd" -> s.spd; "cc" -> s.cc; "cf" -> s.cf; "rng" -> s.rng; "chain" -> s.chain; "tap" -> s.tap
    "hp" -> s.hp; "rep" -> s.rep; "arm" -> s.arm; "bar" -> s.bar; "thorn" -> s.thorn; "vamp" -> s.vamp
    "pk" -> s.pk; "pw" -> s.pw; "int" -> s.int; "ck" -> s.ck; "cw" -> s.cw; "fcd" -> s.fcd
    "tA" -> s.tA; "tR" -> s.tR; "tN" -> s.tN; else -> 0.0
}

/** Interfaz: HUD de la partida, panel de mejoras, botones, menú y fin de partida. Dibuja con el batch de la escena (píxeles de pantalla, y hacia abajo). */
class Hud(val a: Assets, val scene: Scene) {
    var vscroll = 0f; var vmax = 0f; var listTop = 0f
    var arsTab = 0; var collTab = 0; var mktTab = 0
    var pendingTool: String? = null; var wpick = -1; var bpick = -1; var paused = false; var newBeast: String? = null
    var banner = ""; var bannerT = 0f; var bannerMax = 1f
    var helpScreen: String? = null; var beastSel = -1
    var tip: TutStep? = null
    var overTitle = ""; var overLines: List<Pair<String, Color>> = emptyList(); var overNext = false; var overAgain = ""
    fun showBanner(s: String, tt: Float = 1.8f) { banner = s; bannerT = tt; bannerMax = tt }
    var vw = 1f; var vh = 1f; var ui = 1f
    var tab = 0
    var scroll = 0f
    var zoneSel = 0
    private val gl = GlyphLayout()
    val btns = ArrayList<Btn>()
    class Btn(val id: String, val x: Float, val y: Float, val w: Float, val h: Float)

    var showPanel = true
    val panelH get() = if (showPanel) 150f * ui else 0f
    val panelTop get() = vh - panelH

    fun layout(w: Int, h: Int) { vw = w.toFloat(); vh = h.toFloat(); ui = min(w / 400f, h / 700f * 1.15f) }

    fun fontPx(px: Float) = max(8, (px * ui).roundToInt() / 2 * 2)
    fun text(kind: String, s: String, x: Float, y: Float, px: Float, c: Color, align: Int = 0, shadow: Boolean = true) {
        val f: BitmapFont = a.font(kind, fontPx(px))
        gl.setText(f, s)
        val ox = when (align) { 1 -> -gl.width / 2; 2 -> -gl.width; else -> 0f }
        val oy = -gl.height / 2
        val b = scene.batch
        if (shadow) { f.setColor(0f, 0.03f, 0.08f, 0.8f * c.a); f.draw(b, s, x + ox + ui, y + oy + ui * 1.4f) }
        f.setColor(c); f.draw(b, s, x + ox, y + oy)
        f.setColor(Color.WHITE)
    }
    fun rect(x: Float, y: Float, w: Float, h: Float, c: Color) { scene.batch.setColor(c); scene.batch.draw(a.white, x, y, w, h); scene.batch.setColor(Color.WHITE) }
    /** Componente del kit de la web (tarjeta, botón, pestaña...) en la caja dada. */
    fun kit(name: String, x: Float, y: Float, w: Float, h: Float, al: Float = 1f): Boolean {
        scene.batch.setColor(1f, 1f, 1f, al); val ok = a.drawKit(scene.batch, name, x, y, w, h, ui); scene.batch.setColor(Color.WHITE); return ok
    }
    /** Elige la pieza del kit que corresponde al color con que se pedía el panel (así todas las pantallas toman el estilo de la web). */
    fun kitFor(c: Color): Pair<String, Float> {
        val r = c.r; val g = c.g; val b = c.b
        return when {
            r < 0.3f && g > 0.75f && b > 0.7f -> "big" to 1f                                   // turquesa vivo
            r > 0.8f && g in 0.4f..0.8f && b < 0.65f && g > b -> "big-amber" to 1f           // coral / naranja
            r > 0.75f && g < 0.55f -> "big-red" to 1f
            r in 0.45f..0.8f && b > 0.8f && g < 0.6f -> "big-purple" to 1f
            r in 0.45f..0.7f && g in 0.6f..0.8f && b > 0.75f -> "big-blue" to 1f
            r < 0.2f && g > 0.33f && b > 0.33f && g > r * 2.2f -> "card-sel" to 1f            // seleccionado (verde azulado)
            r > 0.18f && r > b * 1.5f && g > b -> "card-gold" to 1f                          // dorado / ámbar oscuro
            abs(r - g) < 0.05f && abs(g - b) < 0.06f && r < 0.22f -> "card" to 0.55f          // gris = bloqueado
            else -> "card" to 1f
        }
    }
    fun panel(x: Float, y: Float, w: Float, h: Float, c: Color) {
        val (k, al) = kitFor(c)
        if (!kit(k, x, y, w, h, al * min(1f, c.a + 0.1f))) { scene.batch.setColor(c); a.rounded(scene.batch, x, y, w, h, 10f * ui); scene.batch.setColor(Color.WHITE) }
    }
    fun tex(t: com.badlogic.gdx.graphics.Texture?, x: Float, y: Float, w: Float, h: Float, al: Float = 1f) { if (t == null) return; scene.batch.setColor(1f, 1f, 1f, al); scene.batch.draw(t, x, y, w, h, 0, 0, t.width, t.height, false, true); scene.batch.setColor(Color.WHITE) }

    val TEAL = Color(0.22f, 0.9f, 0.82f, 1f)
    val BG = Color(4 / 255f, 10 / 255f, 18 / 255f, 0.975f)   // fondo de las pantallas de la web (.ov)
    val GLASS = Color(0.03f, 0.1f, 0.16f, 0.82f)
    val WHITE = Color(1f, 1f, 1f, 1f)
    val DIM = Color(0.7f, 0.82f, 0.9f, 1f)

    val INK = Color(0.016f, 0.133f, 0.118f, 1f)   // #04221e, texto de los botones claros de la web
    /** Botón grande de la web (.big con labio, .big.sec azul marino...). El color elige la variante. */
    fun bigButton(id: String, label: String, x: Float, y: Float, w: Float, h: Float, c: Color, enabled: Boolean = true) {
        val (k0, _) = kitFor(c)
        val k = if (!enabled) "big-sec" else if (k0.startsWith("big")) k0 else "big-sec"
        val dark = k == "big-sec" || k == "big-gold"
        if (!kit(k, x, y, w, h, if (enabled) 1f else 0.6f)) { panel(x, y, w, h, c) }
        text("title", label, x + w / 2, y + h / 2 - 1.5f * ui, min(19f, h / ui * 0.4f), if (!enabled) DIM else if (dark) Color(0.9f, 0.95f, 0.98f, 1f) else INK, 1, dark)
        if (enabled) btns.add(Btn(id, x, y, w, h))
    }

    fun hit(px: Float, py: Float): String? = btns.lastOrNull { px >= it.x && px <= it.x + it.w && py >= it.y && py <= it.y + it.h }?.id

    /* ---------- Menú ---------- */
    var mapWorld = 0; var mapSel = 0; var rankTab = 0
    var shopBranch = 0
    var msg = ""
    var resXp = 0; var resLevelUp = 0

    /** Cinta de título de la web (.ov h2.rib): 3 piezas pintadas y el texto encima. */
    fun ribbon(title: String, rc: String, cx: Float, y: Float) {
        val h = 50f * ui; val sw = h * 1.865f
        val f = a.font("title", fontPx(20f))
        gl.setText(f, title)
        val w = gl.width + sw * 2 - 10 * ui
        val x = cx - w / 2
        val l = a.img("art/ui/rib-$rc-l.png"); val c = a.img("art/ui/rib-$rc-c.png"); val r = a.img("art/ui/rib-$rc-r.png")
        if (l != null && c != null && r != null) {
            scene.batch.setColor(0f, 0f, 0f, 0.35f)
            tex(c, x + sw - 3 * ui, y + 4 * ui, w - 2 * sw + 6 * ui, h); tex(l, x, y + 4 * ui, sw, h); tex(r, x + w - sw, y + 4 * ui, sw, h)
            tex(c, x + sw - 3 * ui, y, w - 2 * sw + 6 * ui, h); tex(l, x, y, sw, h); tex(r, x + w - sw, y, sw, h)
        }
        text("title", title, cx, y + h * 0.44f, 20f, WHITE, 1)
    }
    var ribbonColor = "teal"
    var backWanted = false
    /** Botón VOLVER fijo abajo, como en la web (.big.sec.back). */
    /** Donde termina el contenido de la pantalla: VOLVER va justo debajo, como en la web (0 = abajo fijo). */
    var backY = 0f
    fun backBar() {
        if (!backWanted) return
        val bw = 308 * ui; val bh = 45 * ui
        if (backY > 0f && backY + bh + 20 * ui < vh) {
            bigButton("back", L("VOLVER", "BACK"), vw / 2 - bw / 2, backY + 12 * ui, bw, bh, Color(0.1f, 0.2f, 0.3f, 1f))
        } else {
            for (i in 0 until 12) rect(0f, vh - 96 * ui + i * 4 * ui, vw, 4 * ui, Color(0.016f, 0.04f, 0.07f, i / 12f * 0.95f))
            rect(0f, vh - 48 * ui, vw, 48 * ui, Color(0.016f, 0.04f, 0.07f, 0.95f))
            bigButton("back", L("VOLVER", "BACK"), vw / 2 - bw / 2, vh - 60 * ui, bw, bh, Color(0.1f, 0.2f, 0.3f, 1f))
        }
        backWanted = false; backY = 0f
    }
    fun topBar(sv: Save, title: String, back: Boolean = true) {
        rect(0f, 0f, vw, 84 * ui, Color(4 / 255f, 10 / 255f, 18 / 255f, 0.975f))
        val rc = when (title) {
            L("ARSENAL", "ARSENAL") -> "red"; L("INVESTIGACIÓN", "RESEARCH"), L("RANKING", "LEADERBOARD") -> "blue"
            L("MODOS DE JUEGO", "GAME MODES"), L("MISIONES DIARIAS", "DAILY MISSIONS"), L("MERCADO", "MARKET") -> "green"
            L("MODO INFINITO", "ENDLESS"), L("LOGROS", "ACHIEVEMENTS"), L("COLECCIÓN", "COLLECTION") -> "purple"
            L("AJUSTES", "SETTINGS") -> "slate"
            else -> "teal"
        }
        ribbon(title, rc, vw / 2, 28 * ui)
        backWanted = back
    }

    val fx = MenuFx(a)
    /** Aviso corto arriba (premio cobrado, nivel nuevo...). */
    var toast = ""; var toastT = 0f

    private fun ring(cx: Float, cy: Float, r: Float, p: Float, c: Color) {
        val b = scene.batch; val n = 40
        for (i in 0 until n) {
            val on = i < (p * n).roundToInt()
            b.setColor(if (on) c else Color(1f, 1f, 1f, 0.15f))
            val an = -PI / 2 + i * 2 * PI / n
            b.draw(a.disc, (cx + cos(an) * r).toFloat() - 2.2f * ui, (cy + sin(an) * r).toFloat() - 2.2f * ui, 4.4f * ui, 4.4f * ui)
        }
        b.setColor(Color.WHITE)
    }
    // Menú principal, copiado de la web (405×878 px CSS): el arriba se mide desde arriba y lo demás desde abajo
    private fun cx(v: Float) = (vw - 405 * ui) / 2 + v * ui
    private fun by(v: Float) = vh - (878 - v) * ui
    fun chip(id: String, icon: com.badlogic.gdx.graphics.Texture?, label: String, x: Float, y: Float, w: Float, h: Float, c: Color, plus: Boolean = false, glow: Boolean = false) {
        if (!kit(if (glow) "chestchip" else "mchip", x, y, w, h)) panel(x, y, w, h, GLASS)
        val isz = h * 0.72f
        tex(icon, x + 4 * ui, y + (h - isz) / 2, isz, isz)
        text("title", label, x + 8 * ui + isz, y + h / 2, 13.5f, c)
        if (plus) { val d = 18 * ui; scene.batch.setColor(0.24f, 0.84f, 0.6f, 1f); scene.batch.draw(a.disc, x + w - d - 5 * ui, y + (h - d) / 2, d, d); scene.batch.setColor(Color.WHITE); text("title", "+", x + w - d / 2 - 5 * ui, y + h / 2 - 1 * ui, 14f, Color(0.02f, 0.15f, 0.1f, 1f), 1, false) }
        btns.add(Btn(id, x, y, w, h))
    }
    fun tile(id: String, icon: com.badlogic.gdx.graphics.Texture?, label: String, x: Float, y: Float, w: Float, h: Float, badge: Int = 0, enabled: Boolean = true) {
        if (!kit(if (enabled) "mtile" else "mtile-lock", x, y, w, h)) panel(x, y, w, h, Color(0.06f, 0.17f, 0.25f, 0.92f))
        tex(icon, x + w / 2 - 23 * ui, y + 4 * ui, 46 * ui, 46 * ui, if (enabled) 1f else 0.4f)
        text("title", label, x + w / 2, y + h - 13 * ui, if (label.length > 10) 9.5f else 11.5f, if (enabled) Color(0.9f, 0.95f, 0.98f, 1f) else Color(0.55f, 0.6f, 0.65f, 1f), 1)
        if (badge > 0) { scene.batch.setColor(1f, 0.33f, 0.33f, 1f); scene.batch.draw(a.disc, x + w - 14 * ui, y - 6 * ui, 19 * ui, 19 * ui); scene.batch.setColor(Color.WHITE); text("title", badge.toString(), x + w - 4.5f * ui, y + 3.5f * ui, 10f, WHITE, 1, false) }
        if (enabled) btns.add(Btn(id, x, y, w, h))
    }

    fun drawMenu(sv: Save, now: Float, dt: Float) {
        btns.clear()
        fx.draw(scene.batch, vw, vh, now, dt)
        // Insignia de nivel de farero (#lvl)
        val li = levelOf(sv.xp)
        kit("big-sec", cx(19f), 11 * ui, 141 * ui, 54 * ui)
        val rc = 22f * ui; val rx = cx(46f); val ry = 38 * ui
        scene.batch.setColor(0.03f, 0.08f, 0.14f, 1f); scene.batch.draw(a.disc, rx - rc, ry - rc, rc * 2, rc * 2); scene.batch.setColor(Color.WHITE)
        ring(rx, ry, rc - 3 * ui, li.rest / li.need.toFloat(), TEAL)
        text("title", li.lv.toString(), rx, ry - 1 * ui, 19f, WHITE, 1)
        text("title", L("NIVEL ${li.lv}", "LEVEL ${li.lv}"), cx(80f), 29 * ui, 9.5f, TEAL, 0, false)
        val title = Achs.list.firstOrNull { it.id == sv.coll.title }?.title
        text("title", title ?: L("FARERO", "KEEPER"), cx(80f), 46 * ui, if ((title ?: "").length > 10) 10f else 14.5f, WHITE)
        btns.add(Btn("lvl", cx(19f), 11 * ui, 141 * ui, 54 * ui))
        // Botones redondos: ayuda, bestiario, ajustes
        val gs = 47f * ui
        for ((i, pair) in listOf("help:menu" to "art/ui/boton-ayuda.png", "bestiary" to "art/ui/boton-bestiario.png", "settings" to "art/ui/boton-ajustes.png").withIndex()) {
            val x = cx(232f + i * 54f); tex(a.img(pair.second), x, 15 * ui, gs, gs); btns.add(Btn(pair.first, x, 15 * ui, gs, gs))
        }
        // Logo
        val logo = a.img(if (Lang.code == "en") "art/ui/logo-en.png" else "art/ui/logo.png")
        if (logo != null) { val lw = 340 * ui; val lh = lw * logo.height / logo.width; tex(logo, vw / 2 - lw / 2, 86 * ui, lw, lh) }
        else { text("title", L("FARO EN LA", "LIGHTHOUSE IN THE"), vw / 2, 120 * ui, 34f, Color(0.97f, 0.93f, 0.8f, 1f), 1); text("title", L("TORMENTA", "STORM"), vw / 2, 165 * ui, 44f, TEAL, 1) }
        // Fila de monedas (estrellas, coral → mercado, cofre del faro)
        val (cc, full) = sv.chest()
        chip("stars", a.img("art/ui/estrella.png"), sv.totalStars().toString(), cx(90f), by(490f), 53 * ui, 34 * ui, WHITE)
        chip("market", a.coralIcon, sv.coral.toString(), cx(150f), by(490f), 76 * ui, 34 * ui, WHITE, plus = true)
        chip("chest", a.img("art/ui/cofre-dia.png"), if (cc > 0) "+$cc" else "0", cx(232f), by(486f), 82 * ui, 40 * ui, if (full) Color(1f, 0.85f, 0.4f, 1f) else Color(1f, 0.75f, 0.45f, 1f), glow = true)
        // JUGAR
        val nl = sv.nextLevel()
        val pulse = 0.5f + 0.5f * sin(now * 2.2f)
        val px = cx(48f); val py = by(536f); val pw = 310 * ui; val ph = 75 * ui
        if (!kit("play", px, py, pw, ph)) bigButton("campaign", "", px, py, pw, ph, TEAL)
        scene.batch.setColor(0.5f, 1f, 0.9f, 0.10f * pulse); scene.batch.draw(a.glow, px - 20 * ui, py - 20 * ui, pw + 40 * ui, ph + 40 * ui); scene.batch.setColor(Color.WHITE)
        text("title", L("JUGAR", "PLAY"), vw / 2, py + 29 * ui, 24f, INK, 1, false)
        text("title", L("NIVEL ${nl.first + 1}-${nl.second} · ", "LEVEL ${nl.first + 1}-${nl.second} · ") + L(ZONES[nl.first].name, ZONES[nl.first].nameEn), vw / 2, py + 52 * ui, 12f, Color(0.06f, 0.26f, 0.24f, 1f), 1, false)
        btns.add(Btn("campaign", px, py, pw, ph))
        // Desafío diario (se abre con el nivel 1-10, como en la web)
        val open = sv.endlessUnlocked(); val done = sv.chDate == today()
        val dyy = by(621f)
        kit(if (open && !done) "big-gold" else "daily-lock", px, dyy, pw, 53 * ui)
        val dc = if (open && !done) WHITE else Color(0.5f, 0.55f, 0.6f, 1f)
        text("title", L("DESAFÍO DIARIO", "DAILY CHALLENGE"), vw / 2, dyy + 18 * ui, 13.5f, dc, 1)
        text("bold", if (!open) L("Se desbloquea al superar el nivel 1-10", "Unlocks after beating level 1-10") else if (done) L("Hoy: oleada ${sv.chWave} · ${sv.chScore} puntos", "Today: wave ${sv.chWave} · ${sv.chScore} points") else L("Una partida al día, igual para todos", "One run a day, the same for everyone"), vw / 2, dyy + 36 * ui, 10f, if (open && !done) Color(1f, 0.85f, 0.63f, 1f) else Color(0.45f, 0.5f, 0.55f, 1f), 1, false)
        if (open && !done) btns.add(Btn("daily-ch", px, dyy, pw, 53 * ui))
        // Bandeja con 8 fichas
        kit("mgrid", cx(33f), by(684f), 340 * ui, 170 * ui)
        val th = 72 * ui; val tw = 75 * ui
        fun tx(i: Int) = cx(42f + i * 83f)
        val r1 = by(693f); val r2 = by(773f)
        tile("map", a.img("art/ui/menu-niveles.png"), L("NIVELES", "LEVELS"), tx(0), r1, tw, th)
        tile("modes", a.img("art/ui/menu-modos.png"), L("MODOS", "MODES"), tx(1), r1, tw, th, 0, sv.unlocked("0-2"))
        tile("trials", a.img("art/ui/menu-pruebas.png"), L("PRUEBAS", "TRIALS"), tx(2), r1, tw, th, 0, sv.levelUnlocked(0, 3))
        tile("arsenal", a.img("art/ui/menu-arsenal.png"), L("ARSENAL", "ARSENAL"), tx(3), r1, tw, th)
        tile("shop", a.img("art/ui/menu-investigar.png"), L("INVESTIGAR", "RESEARCH"), tx(0), r2, tw, th)
        tile("coll", a.img("art/coleccion/bulb-calida.png"), L("COLECCIÓN", "COLLECTION"), tx(1), r2, tw, th)
        tile("achs", a.img("art/ui/menu-logros.png"), L("LOGROS", "AWARDS"), tx(2), r2, tw, th, Achs.list.count { it.id !in sv.ach && achProg(it.id, sv).let { p -> p.first >= p.second } })
        tile("missions", a.img("art/ui/menu-misiones.png"), L("MISIONES", "MISSIONS"), tx(3), r2, tw, th, sv.readyMissions())
        if (sv.dailyPending()) bigButton("daily", L("PREMIO DIARIO · DÍA ${sv.streakDay + 1}", "DAILY REWARD · DAY ${sv.streakDay + 1}"), vw / 2 - 120 * ui, by(440f), 240 * ui, 40 * ui, Color(1f, 0.8f, 0.4f, 1f))
    }

    fun drawToast(now: Float) {
        if (toastT <= 0f) return
        toastT -= com.badlogic.gdx.Gdx.graphics.deltaTime
        val al = min(1f, toastT * 2)
        panel(vw / 2 - 150 * ui, vh * 0.5f, 300 * ui, 40 * ui, Color(0.05f, 0.25f, 0.28f, 0.95f * al))
        text("bold", toast, vw / 2, vh * 0.5f + 20 * ui, 13f, Color(1f, 1f, 1f, al), 1, false)
    }
    fun say(s: String) { toast = s; toastT = 2.6f }

    /* ---------- Misiones del día ---------- */
    /** Botón chico de las tarjetas de la web (.card button): turquesa, o apagado al 35 %. */
    fun cardButton(id: String?, x: Float, y: Float, w: Float, h: Float, on: Boolean, c: Color = TEAL) {
        if (on) kit(if (c == TEAL) "big" else "big-amber", x, y, w, h) else { scene.batch.setColor(0.22f, 0.36f, 0.42f, 0.75f); a.rounded(scene.batch, x, y, w, h, 10f * ui); scene.batch.setColor(Color.WHITE) }
        if (on && id != null) btns.add(Btn(id, x, y, w, h))
    }
    fun coralPrice(n: Int, x: Float, y: Float, w: Float, h: Float, on: Boolean) {
        val isz = 22 * ui; val tw = isz + 6 * ui + n.toString().length * 9 * ui
        tex(a.coralIcon, x + w / 2 - tw / 2, y + (h - isz) / 2, isz, isz, if (on) 1f else 0.45f)
        text("title", n.toString(), x + w / 2 - tw / 2 + isz + 4 * ui, y + h / 2, 14f, if (on) INK else Color(0.08f, 0.16f, 0.2f, 0.9f), 0, false)
    }
    fun drawMissions(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("MISIONES DIARIAS", "DAILY MISSIONS")); helpBtn("missions")
        sv.ensureDaily()
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        val now = java.time.LocalDateTime.now(); val mins = 24 * 60 - (now.hour * 60 + now.minute)
        val info = L("Nuevas misiones en ${mins / 60}h ${mins % 60}m · Coral: ", "New missions in ${mins / 60}h ${mins % 60}m · Coral: ")
        gl.setText(a.font("body", fontPx(13.5f)), info)
        val iw = gl.width + 30 * ui
        text("body", info, vw / 2 - iw / 2, 101 * ui, 13.5f, Color(0.66f, 0.74f, 0.82f, 1f), 0, false)
        text("title", "${sv.coral} ◆", vw / 2 - iw / 2 + gl.width + 4 * ui, 101 * ui, 13.5f, Color(1f, 0.7f, 0.36f, 1f), 0, false)
        var y = 125 * ui
        for ((i, m) in sv.missions.withIndex()) {
            kit("card", X(29f), y, 348 * ui, 76 * ui)
            text("title", m.text, X(41f), y + 20 * ui, 14.5f, WHITE)
            text("body", "${min(m.prog, m.goal)} / ${m.goal}", X(41f), y + 40 * ui, 12f, Color(0.66f, 0.74f, 0.82f, 1f), 0, false)
            val p = min(1f, m.prog / m.goal.toFloat())
            kit("prog", X(41f), y + 56 * ui, 230 * ui, 7 * ui); if (p > 0.02f) kit("prog-fill", X(41f), y + 56 * ui, 230 * ui * p, 7 * ui)
            if (m.claimed) text("title", "✓", X(323f), y + 38 * ui, 22f, TEAL, 1)
            else { cardButton("claim$i", X(282f), y + 19 * ui, 83 * ui, 36 * ui, m.done); coralPrice(m.reward, X(282f), y + 19 * ui, 83 * ui, 36 * ui, m.done) }
            y += 85 * ui
        }
        val all = sv.missions.all { it.claimed }; val nDone = sv.missions.count { it.claimed }
        kit("card-gold", X(29f), y, 348 * ui, 85 * ui)
        tex(a.img("art/ui/cofre-dia.png"), X(41f), y + 12 * ui, 62 * ui, 62 * ui, if (all || sv.dailyBonus) 1f else 0.75f)
        text("title", L("Cofre del día", "Daily chest"), X(113f), y + 22 * ui, 14.5f, WHITE)
        text("body", L("Completa las 3 misiones", "Complete all 3 missions"), X(113f), y + 43 * ui, 12.5f, Color(0.66f, 0.74f, 0.82f, 1f), 0, false)
        for (k in 0 until 3) { kit("prog", X(113f + k * 30f), y + 62 * ui, 26 * ui, 7 * ui); if (k < nDone) kit("prog-fill", X(113f + k * 30f), y + 62 * ui, 26 * ui, 7 * ui) }
        text("title", "$nDone/3", X(207f), y + 65 * ui, 11.5f, Color(1f, 0.75f, 0.45f, 1f), 0, false)
        if (sv.dailyBonus) text("title", "✓", X(323f), y + 42 * ui, 22f, TEAL, 1)
        else { cardButton("bonus", X(282f), y + 24 * ui, 83 * ui, 36 * ui, all, Color(1f, 0.8f, 0.4f, 1f)); coralPrice(DAILY_BONUS, X(282f), y + 24 * ui, 83 * ui, 36 * ui, all) }
        backY = y + 85 * ui
    }

    /* ---------- Premio diario ---------- */
    fun drawDaily(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        text("title", L("PREMIO DIARIO", "DAILY REWARD"), vw / 2, vh * 0.16f, 28f, Color(1f, 0.85f, 0.45f, 1f), 1)
        val cw = (vw - 50 * ui) / 4; val ch = 76 * ui
        for (i in 0 until 7) {
            val big = i == 6
            val col = if (big) 0 else i % 4; val row = if (big) 2 else i / 4
            val x = 10 * ui + col * (cw + 10 * ui); val y = vh * 0.24f + row * (ch + 10 * ui)
            val w = if (big) vw - 20 * ui else cw
            val st = if (i < sv.streakDay) 0 else if (i == sv.streakDay) 1 else 2
            panel(x, y, w, ch, when (st) { 0 -> Color(0.1f, 0.3f, 0.3f, 0.9f); 1 -> Color(0.45f, 0.33f, 0.08f, 0.97f); else -> Color(0.06f, 0.15f, 0.22f, 0.95f) })
            text("bold", L("DÍA ${i + 1}", "DAY ${i + 1}"), x + w / 2, y + 18 * ui, 11f, DIM, 1, false)
            tex(a.coralIcon, x + w / 2 - 30 * ui, y + 34 * ui, 26 * ui, 26 * ui)
            text("title", STREAK[i].toString(), x + w / 2 + 10 * ui, y + 47 * ui, 17f, if (st == 0) DIM else WHITE, 1, false)
            if (st == 0) text("title", "✓", x + w - 14 * ui, y + 16 * ui, 14f, TEAL, 1, false)
        }
        text("body", L("Vuelve cada día: el premio crece hasta el día 7.", "Come back every day: the reward grows until day 7."), vw / 2, vh * 0.24f + 3 * (ch + 10 * ui) + 10 * ui, 11f, DIM, 1)
        text("body", L("Si faltas un día no pierdes tu avance.", "Missing a day does not reset your progress."), vw / 2, vh * 0.24f + 3 * (ch + 10 * ui) + 28 * ui, 11f, DIM, 1)
        bigButton("dailyclaim", L("¡COBRAR!", "CLAIM!"), vw / 2 - 90 * ui, vh * 0.24f + 3 * (ch + 10 * ui) + 52 * ui, 180 * ui, 54 * ui, Color(1f, 0.8f, 0.4f, 1f))
    }

    /* ---------- Ajustes ---------- */
    fun drawSettings(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("AJUSTES", "SETTINGS"))
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        var y = 93 * ui
        kit("card", X(29f), y, 348 * ui, 167 * ui)
        // Idioma: selector de dos botones (.seg)
        text("title", L("IDIOMA", "LANGUAGE"), X(45f), y + 35 * ui, 15f, WHITE)
        kit("seg", X(195f), y + 17 * ui, 166 * ui, 38 * ui)
        val en = Lang.code == "en"
        kit("seg-on", X(if (en) 279f else 199f), y + 21 * ui, 78 * ui, 30 * ui)
        text("title", "ESPAÑOL", X(237f), y + 36 * ui, 11.5f, if (!en) WHITE else Color(0.6f, 0.68f, 0.76f, 1f), 1, false)
        text("title", "ENGLISH", X(318f), y + 36 * ui, 11.5f, if (en) WHITE else Color(0.6f, 0.68f, 0.76f, 1f), 1, false)
        if (en) btns.add(Btn("lang", X(195f), y + 17 * ui, 83 * ui, 38 * ui)) else btns.add(Btn("lang", X(278f), y + 17 * ui, 83 * ui, 38 * ui))
        // Música y sonido: interruptores
        for ((k, row) in listOf(Triple(L("MÚSICA", "MUSIC"), sv.music, "music"), Triple(L("SONIDO", "SOUND"), sv.sound, "sound")).withIndex()) {
            val ry = y + (86 + k * 48) * ui
            text("title", row.first, X(45f), ry, 15f, WHITE)
            kit(if (row.second) "sw-on" else "sw-off", X(299f), ry - 17 * ui, 62 * ui, 34 * ui)
            btns.add(Btn(row.third, X(290f), ry - 22 * ui, 80 * ui, 44 * ui))
        }
        y += 167 * ui + 12 * ui
        // Cuenta (solo en la app nativa)
        text("title", L("CUENTA", "ACCOUNT"), X(41f), y + 8 * ui, 13f, TEAL, 0, false)
        y += 22 * ui
        val signed = sv.authProv.isNotEmpty()
        val ph = if (signed) 150 * ui else 132 * ui
        kit("card", X(29f), y, 348 * ui, ph)
        if (signed) {
            text("bold", sv.authName.ifBlank { L("Cuenta de Google", "Google account") }, X(45f), y + 22 * ui, 14f, WHITE, 0, false)
            text("body", sv.authEmail, X(45f), y + 42 * ui, 10.5f, DIM, 0, false)
            val ago = if (sv.syncAt > 0) ((System.currentTimeMillis() - sv.syncAt) / 60000).toInt() else -1
            val st = Cloud.status.ifBlank { if (ago < 0) L("Sin respaldo todavía", "Not backed up yet") else if (ago < 1) L("Respaldado hace un momento", "Backed up just now") else L("Último respaldo: hace $ago min", "Last backup: $ago min ago") }
            text("body", st, X(45f), y + 62 * ui, 10.5f, Color(0.6f, 0.95f, 0.88f, 1f), 0, false)
            val bw = 100 * ui
            bigButton("acc-up", L("RESPALDAR", "BACK UP"), X(45f), y + 86 * ui, bw, 36 * ui, TEAL, !Cloud.busy)
            bigButton("acc-check", L("RECUPERAR", "RESTORE"), X(45f) + bw + 8 * ui, y + 86 * ui, bw, 36 * ui, Color(0.55f, 0.7f, 0.85f, 1f), !Cloud.busy)
            bigButton("acc-out", L("SALIR", "SIGN OUT"), X(45f) + 2 * bw + 16 * ui, y + 86 * ui, bw, 36 * ui, Color(0.85f, 0.45f, 0.4f, 1f))
            text("body", L("Se respalda solo al terminar cada partida.", "Backs up automatically after every run."), X(203f), y + 136 * ui, 9.5f, DIM, 1)
        } else {
            para("body", L("Entra con Google para respaldar tu progreso en la nube y recuperarlo en otro teléfono. Es opcional.", "Sign in with Google to back up your progress and restore it on another phone. It's optional."), X(45f), y + 14 * ui, 316 * ui, 11f, WHITE)
            bigButton("acc-google", if (Cloud.busy) L("CONECTANDO…", "CONNECTING…") else L("ENTRAR CON GOOGLE", "SIGN IN WITH GOOGLE"), X(45f), y + 78 * ui, 316 * ui, 42 * ui, TEAL, !Cloud.busy)
        }
        y += ph + 10 * ui
        if (platform?.playGamesReady == true) {
            kit("card", X(29f), y, 348 * ui, 56 * ui)
            text("bold", L("Google Play Juegos", "Google Play Games"), X(45f), y + 20 * ui, 13f, WHITE, 0, false)
            text("body", if (sv.pgName.isNotBlank()) L("Conectado: ", "Connected: ") + sv.pgName else L("Sin conectar", "Not connected"), X(45f), y + 40 * ui, 10f, DIM, 0, false)
            if (sv.pgName.isBlank()) bigButton("acc-pg", L("CONECTAR", "CONNECT"), X(255f), y + 10 * ui, 106 * ui, 36 * ui, TEAL)
        }
        backY = y + (if (platform?.playGamesReady == true) 56 * ui else -10 * ui)
    }

    /** Al entrar: la nube y el teléfono tienen progresos distintos; el jugador elige cuál queda. */
    fun drawSyncChoice() {
        val c = syncChoice ?: return
        btns.clear()
        rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.75f))
        val x = 20 * ui; val w = vw - 40 * ui; val y0 = vh * 0.22f
        panel(x, y0, w, 300 * ui, Color(0.05f, 0.18f, 0.25f, 0.98f))
        text("title", L("¿QUÉ PROGRESO USAMOS?", "WHICH PROGRESS DO WE KEEP?"), vw / 2, y0 + 26 * ui, 15f, TEAL, 1)
        para("body", L("Tu cuenta tiene un progreso guardado distinto al de este teléfono. El que no elijas se reemplaza.", "Your account has saved progress that differs from this phone. The one you don't pick gets replaced."), x + 18 * ui, y0 + 46 * ui, w - 36 * ui, 11f, WHITE)
        val bw = (w - 54 * ui) / 2; val by = y0 + 110 * ui
        for ((i, info) in listOf(Triple(L("NUBE", "CLOUD"), c.cloudLv, c.cloudStars), Triple(L("ESTE TELÉFONO", "THIS PHONE"), c.localLv, c.localStars)).withIndex()) {
            val bx = x + 18 * ui + i * (bw + 18 * ui)
            panel(bx, by, bw, 120 * ui, Color(0.08f, 0.26f, 0.34f, 1f))
            text("title", info.first, bx + bw / 2, by + 20 * ui, 13f, WHITE, 1, false)
            text("body", L("Farero nivel ${info.second}", "Keeper level ${info.second}"), bx + bw / 2, by + 50 * ui, 11f, WHITE, 1, false)
            text("title", "★ ${info.third}", bx + bw / 2, by + 76 * ui, 15f, Color(1f, 0.85f, 0.4f, 1f), 1, false)
            bigButton(if (i == 0) "sync-cloud" else "sync-local", L("USAR", "USE"), bx + 12 * ui, by + 128 * ui, bw - 24 * ui, 36 * ui, if (i == 0) TEAL else Color(0.55f, 0.7f, 0.85f, 1f))
        }
    }

    /* ---------- Mapa de niveles ---------- */
    /* ---------- Niveles (como #map de la web) ---------- */
    private val WORLD_RING = listOf(Color(0.55f, 0.75f, 1f, 1f), Color(0.62f, 0.38f, 0.36f, 1f), Color(0.42f, 0.53f, 0.6f, 1f), Color(0.66f, 0.45f, 0.24f, 1f), Color(0.45f, 0.32f, 0.62f, 1f))
    private val BOSS_RING = listOf(Color(0.55f, 0.24f, 0.4f, 1f), Color(0.7f, 0.25f, 0.2f, 1f), Color(0.4f, 0.6f, 0.75f, 1f), Color(0.8f, 0.4f, 0.15f, 1f), Color(0.45f, 0.3f, 0.7f, 1f))
    val ZONE_DESC = mapOf("bahia" to "Donde empieza todo.", "arrecife" to "Criaturas más duras. Coral ×1.8", "helado" to "La escarcha congela tu faro. Coral ×2.4", "volcan" to "Erupciones que dañan a todos. Coral ×2.8", "abismo" to "Solo ves lo que alumbra tu faro. Coral ×3.5")
    private fun disc(cx: Float, cy: Float, r: Float, c: Color) { scene.batch.setColor(c); scene.batch.draw(a.disc, cx - r, cy - r, r * 2, r * 2); scene.batch.setColor(Color.WHITE) }
    private fun lockIcon(cx: Float, cy: Float, s: Float, c: Color) { scene.batch.setColor(c); a.img("ui/kit/lock.png")?.let { scene.batch.draw(it, cx - s / 2, cy - s / 2, s, s, 0, 0, it.width, it.height, false, true) }; scene.batch.setColor(Color.WHITE) }
    private fun dots(x0: Float, y0: Float, x1: Float, y1: Float, on: Boolean) {
        val n = (hypot(x1 - x0, y1 - y0) / (7 * ui)).toInt()
        for (k in 1 until n) { val f = k / n.toFloat(); disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 2.4f * ui, if (on) Color(0.35f, 0.9f, 0.82f, 0.7f) else Color(0.3f, 0.36f, 0.42f, 0.8f)) }
    }
    fun drawMap(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("NIVELES", "LEVELS")); helpBtn("map")
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        // estrellas totales
        val tot = sv.totalStars()
        tex(a.img("art/ui/estrella.png"), X(166f), 92 * ui, 22 * ui, 22 * ui)
        text("title", "$tot", X(192f), 104 * ui, 19f, Color(1f, 0.82f, 0.35f, 1f))
        text("title", "/ 150", X(192f + 13f * "$tot".length), 105 * ui, 14f, Color(0.62f, 0.7f, 0.78f, 1f))
        // medallones de los mundos
        for (i in 0 until 5) {
            val cxw = X(75f + i * 64f); val cyw = 156 * ui; val r = 24 * ui
            val open = sv.levelUnlocked(i, 1); val sel = i == mapWorld
            if (sel) disc(cxw, cyw, r + 8 * ui, Color(0.45f, 0.7f, 1f, 0.25f))
            disc(cxw, cyw, r + 2.5f * ui, if (sel) Color(0.55f, 0.8f, 1f, 1f) else WORLD_RING[i])
            tex(a.portraitRound(ZONES[i].id), cxw - r, cyw - r, r * 2, r * 2, if (open) 1f else 0.28f)
            if (!open) { disc(cxw, cyw, r, Color(0.05f, 0.06f, 0.08f, 0.55f)); lockIcon(cxw, cyw, 26 * ui, Color(0.85f, 0.88f, 0.9f, 0.9f)) }
            text("title", "${i + 1}", cxw, cyw + r + 11 * ui, 11f, Color(0.85f, 0.9f, 0.95f, 1f), 1)
            btns.add(Btn("world$i", cxw - r - 4 * ui, cyw - r - 4 * ui, 2 * r + 8 * ui, 2 * r + 26 * ui))
        }
        // tarjeta del mundo
        val z = mapWorld; var stars = 0; for (n in 1..10) stars += sv.stars(z, n)
        kit("card", X(29f), 209 * ui, 348 * ui, 62 * ui)
        text("title", L(ZONES[z].name, ZONES[z].nameEn), X(41f), 229 * ui, 16f, WHITE, 0, true)
        text("body", t(ZONE_DESC[ZONES[z].id] ?: ""), X(41f), 251 * ui, 11.5f, Color(0.68f, 0.76f, 0.84f, 1f), 0, false)
        text("title", "★ $stars/30", X(364f), 234 * ui, 12.5f, Color(1f, 0.82f, 0.35f, 1f), 2, false)
        kit("prog", X(288f), 250 * ui, 76 * ui, 6 * ui); if (stars > 0) kit("prog-fill", X(288f), 250 * ui, 76 * ui * stars / 30f, 6 * ui)
        // camino de niveles: 1-5 arriba, 6-9 vuelve abajo y el jefe cierra a la izquierda
        val pos = (1..10).map { n -> if (n <= 5) Pair(X(67f + (n - 1) * 68f), 309 * ui) else Pair(X(339f - (n - 6) * 68f), 401 * ui) }
        for (n in 1 until 10) {
            val (x0, y0) = pos[n - 1]; val (x1, y1) = pos[n]; val on = sv.levelUnlocked(z, n + 1)
            if (n == 5) { // curva a la derecha
                for (k in 1 until 14) { val an = -PI / 2 + PI * k / 14; disc((x0 + 22 * ui + cos(an) * 8 * ui).toFloat(), (355 * ui + sin(an) * 46 * ui).toFloat(), 2.4f * ui, if (on) Color(0.35f, 0.9f, 0.82f, 0.7f) else Color(0.3f, 0.36f, 0.42f, 0.8f)) }
            } else dots(x0, y0, x1, y1, on)
        }
        val nxt = sv.nextLevel()
        if (mapSel < 1 || !sv.levelUnlocked(z, mapSel)) mapSel = if (nxt.first == z) nxt.second else (1..10).lastOrNull { sv.levelUnlocked(z, it) } ?: 1
        for (n in 1..10) {
            val (x, y) = pos[n - 1]; val open = sv.levelUnlocked(z, n); val st = sv.stars(z, n); val boss = n == 10
            val r = (if (boss) 28 else 25) * ui; val sel = n == mapSel && open
            if (sel) { disc(x, y, r + 9 * ui, Color(0.25f, 0.95f, 0.85f, 0.18f)); disc(x, y, r + 5 * ui, Color(0.25f, 0.95f, 0.85f, 0.25f)) }
            disc(x, y, r, if (boss) BOSS_RING[z] else if (sel) TEAL else if (open) Color(0.35f, 0.55f, 0.62f, 1f) else Color(0.13f, 0.17f, 0.21f, 1f))
            if (boss) {
                tex(a.portraitRound(ZONES[z].id), x - r + 3 * ui, y - r + 3 * ui, 2 * r - 6 * ui, 2 * r - 6 * ui, if (open) 1f else 0.35f)
                if (!open) { disc(x, y, r - 3 * ui, Color(0.05f, 0.05f, 0.07f, 0.5f)); lockIcon(x, y, 28 * ui, Color(1f, 0.82f, 0.9f, 0.95f)) }
            } else {
                disc(x, y, r - 3 * ui, if (open) Color(0.09f, 0.2f, 0.3f, 1f) else Color(0.07f, 0.1f, 0.13f, 1f))
                if (open) text("title", "$n", x, y - 1 * ui, 22f, WHITE, 1) else lockIcon(x, y, 24 * ui, Color(0.55f, 0.62f, 0.7f, 0.9f))
            }
            if (open && !boss) text("title", "★".repeat(st) + "★".repeat(3 - st), x, y + r + 9 * ui, 10f, Color(0.4f, 0.45f, 0.5f, 1f), 1, false)
            if (open && st > 0 && !boss) text("title", "★".repeat(st), x - (3 - st) * 5f * ui, y + r + 9 * ui, 10f, Color(1f, 0.82f, 0.35f, 1f), 1, false)
            if (open) btns.add(Btn("lvl$n", x - r - 6 * ui, y - r - 6 * ui, 2 * r + 12 * ui, 2 * r + 12 * ui))
        }
        // ficha del nivel elegido
        val n = mapSel; val dy = 460 * ui
        kit("card", X(29f), dy, 348 * ui, 65 * ui)
        text("title", if (n == 10) L("Jefe", "Boss") + " · " + t(ZONES[z].boss).lowercase().replaceFirstChar { it.uppercase() } else L("Nivel $n", "Level $n"), X(43f), dy + 23 * ui, 17f, WHITE)
        text("body", L("${LEVEL_WAVES[n - 1]} oleadas", "${LEVEL_WAVES[n - 1]} waves"), X(43f), dy + 45 * ui, 12f, Color(0.68f, 0.76f, 0.84f, 1f), 0, false)
        bigButton("play-lvl", L("JUGAR", "PLAY"), X(270f), dy + 12 * ui, 96 * ui, 42 * ui, TEAL)
        backY = dy + 65 * ui
    }

    /* ---------- Investigación ---------- */
    fun drawShop(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("INVESTIGACIÓN", "RESEARCH"))
        val names = listOf(L("LUZ", "LIGHT"), L("MURALLA", "WALL"), L("MAREAS", "TIDES"))
        val tw = (vw - 12 * ui) / 3
        for (i in 0 until 3) {
            val x = 6 * ui + i * tw; val sel = i == shopBranch
            panel(x + 2 * ui, 60 * ui, tw - 4 * ui, 34 * ui, if (sel) Color(0.12f, 0.5f, 0.5f, 1f) else Color(0.08f, 0.17f, 0.24f, 1f))
            text("title", names[i], x + tw / 2, 77 * ui, 12f, if (sel) WHITE else DIM, 1, false)
            btns.add(Btn("branch$i", x, 60 * ui, tw, 34 * ui))
        }
        tex(a.img("art/investigacion/rama-$shopBranch.png"), vw / 2 - 18 * ui, 100 * ui, 36 * ui, 36 * ui)
        var y = 142 * ui; val rh = 78 * ui
        for (d in PERM.filter { it.branch == shopBranch }) {
            val lv = sv.perm[d.id] ?: 0; val maxed = lv >= d.max
            val locked = d.req != null && (sv.perm[d.req] ?: 0) == 0
            val cost = permCost(d, lv); val can = !maxed && !locked && sv.coral >= cost
            panel(8 * ui, y, vw - 16 * ui, rh - 6 * ui, if (d.big) Color(0.28f, 0.22f, 0.08f, 0.95f) else Color(0.06f, 0.15f, 0.22f, 0.95f))
            val cx = 40 * ui; val cy = y + (rh - 6 * ui) / 2
            // anillo de progreso alrededor del ícono
            val n = 28
            for (i in 0 until n) { val on = i < (lv.toFloat() / d.max * n).roundToInt(); scene.batch.setColor(if (on) (if (d.big) Color(1f, 0.75f, 0.3f, 1f) else TEAL) else Color(1f, 1f, 1f, 0.15f)); val an = -PI / 2 + i * 2 * PI / n; scene.batch.draw(a.disc, (cx + cos(an) * 27 * ui).toFloat() - 2 * ui, (cy + sin(an) * 27 * ui).toFloat() - 2 * ui, 4 * ui, 4 * ui) }
            scene.batch.setColor(Color.WHITE)
            tex(a.img("art/investigacion/perm-${d.id}.png"), cx - 22 * ui, cy - 22 * ui, 44 * ui, 44 * ui, if (locked) 0.3f else 1f)
            text("bold", t(d.name), 76 * ui, y + 17 * ui, 12.5f, if (locked) Color(0.45f, 0.5f, 0.55f, 1f) else WHITE, 0, false)
            text("body", d.desc, 76 * ui, y + 35 * ui, 10f, if (locked) DIM else Color(0.6f, 0.95f, 0.88f, 1f), 0, false)
            val req = if (locked) L("Requiere: ", "Requires: ") + t(PERM.first { it.id == d.req }.name) else L("Nivel $lv/${d.max}", "Level $lv/${d.max}")
            text("body", req, 76 * ui, y + 53 * ui, 9.5f, DIM, 0, false)
            if (maxed) text("title", "MAX", vw - 50 * ui, y + 34 * ui, 14f, TEAL, 1, false)
            else if (!locked) {
                val bx = vw - 104 * ui; panel(bx, y + 16 * ui, 90 * ui, 40 * ui, if (can) Color(1f, 0.62f, 0.5f, 1f) else Color(0.16f, 0.24f, 0.3f, 1f))
                tex(a.coralIcon, bx + 6 * ui, y + 24 * ui, 24 * ui, 24 * ui)
                text("title", cost.toString(), bx + 62 * ui, y + 36 * ui, 14f, if (can) Color(0.2f, 0.05f, 0.03f, 1f) else DIM, 1, false)
                if (can) btns.add(Btn("perm:${d.id}", bx, y + 16 * ui, 90 * ui, 40 * ui))
            }
            y += rh
        }
        text("body", L("Lo que investigas vale para siempre, en todos los modos.", "Research lasts forever, in every mode."), vw / 2, y + 14 * ui, 10f, DIM, 1)
    }

    /* ---------- Infinito: elegir zona ---------- */
    fun drawEndless(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("MODO INFINITO", "ENDLESS"))
        var y = 70 * ui
        val cz = ZONES[challengeZone()]; val done = sv.chDate == today()
        panel(14 * ui, y, vw - 28 * ui, 78 * ui, Color(0.3f, 0.22f, 0.06f, 0.95f))
        text("title", L("DESAFÍO DIARIO", "DAILY CHALLENGE"), 28 * ui, y + 22 * ui, 16f, Color(1f, 0.85f, 0.45f, 1f))
        text("body", if (done) L("Hoy: oleada ${sv.chWave} · ${sv.chScore} puntos · mañana hay otro", "Today: wave ${sv.chWave} · ${sv.chScore} points · new one tomorrow") else L("Una partida al día, igual para todos · ", "One run a day, the same for everyone · ") + L(cz.name, cz.nameEn), 28 * ui, y + 48 * ui, 10.5f, DIM)
        text("body", L("Sin equipo ni investigación", "No gear or research"), 28 * ui, y + 64 * ui, 9.5f, DIM)
        if (!done) btns.add(Btn("daily-ch", 14 * ui, y, vw - 28 * ui, 78 * ui))
        y += 88 * ui
        bigButton("rank", L("RANKING", "LEADERBOARD"), 14 * ui, y, vw - 28 * ui, 40 * ui, Color(0.55f, 0.7f, 0.85f, 1f))
        y += 52 * ui
        for ((i, z) in ZONES.withIndex()) {
            val open = i == 0 || sv.levelUnlocked(i, 1)
            panel(14 * ui, y, vw - 28 * ui, 64 * ui, if (open) Color(0.08f, 0.22f, 0.32f, 0.95f) else Color(0.1f, 0.13f, 0.16f, 0.9f))
            text("title", L(z.name, z.nameEn), 28 * ui, y + 24 * ui, 17f, if (open) WHITE else Color(0.4f, 0.45f, 0.5f, 1f), 0, false)
            text("body", L("Récord: oleada ${sv.zoneBest[z.id] ?: 0}", "Best: wave ${sv.zoneBest[z.id] ?: 0}"), 28 * ui, y + 46 * ui, 11f, DIM, 0, false)
            if (open) btns.add(Btn("ezone$i", 14 * ui, y, vw - 28 * ui, 64 * ui))
            y += 74 * ui
        }
    }

    /* ---------- Ranking ---------- */
    fun drawRank(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("RANKING", "LEADERBOARD"))
        val tw = (vw - 28 * ui) / 2
        for ((i, lb) in listOf(L("RÉCORD", "BEST"), L("DESAFÍO DE HOY", "TODAY'S CHALLENGE")).withIndex()) {
            val x = 14 * ui + i * tw
            panel(x + 2 * ui, 60 * ui, tw - 4 * ui, 34 * ui, if (i == rankTab) Color(0.12f, 0.5f, 0.5f, 1f) else Color(0.08f, 0.17f, 0.24f, 1f))
            text("title", lb, x + tw / 2, 77 * ui, 12f, if (i == rankTab) WHITE else DIM, 1, false)
            btns.add(Btn("rtab$i", x, 60 * ui, tw, 34 * ui))
        }
        // nombre
        panel(14 * ui, 102 * ui, vw - 28 * ui, 40 * ui, Color(0.06f, 0.15f, 0.22f, 0.95f))
        text("body", L("Tu nombre: ", "Your name: ") + sv.name.ifBlank { L("(sin nombre)", "(no name)") }, 26 * ui, 122 * ui, 12f, WHITE, 0, false)
        text("bold", L("CAMBIAR", "CHANGE"), vw - 30 * ui, 122 * ui, 11f, TEAL, 2, false)
        btns.add(Btn("rname", 14 * ui, 102 * ui, vw - 28 * ui, 40 * ui))
        text("body", Rank.status, vw / 2, 158 * ui, 10f, DIM, 1)
        val d = today()
        val shown = if (rankTab == 0) Rank.rows.filter { it.best > 0 }.sortedByDescending { it.best }
            else Rank.rows.filter { it.dailyDate == d && it.daily > 0 }.sortedByDescending { it.daily }
        var y = 172 * ui
        if (shown.isEmpty() && !Rank.loading) text("body", t(if (rankTab == 1) "Nadie ha jugado el desafío de hoy todavía." else "Aún no hay puntuaciones."), vw / 2, y + 20 * ui, 11.5f, DIM, 1)
        for ((i, r) in shown.take(30).withIndex()) {
            if (y > vh - 50 * ui) break
            panel(14 * ui, y, vw - 28 * ui, 42 * ui, if (r.me) Color(0.1f, 0.38f, 0.4f, 0.97f) else Color(0.06f, 0.14f, 0.2f, 0.92f))
            val medal = listOf(Color(1f, 0.82f, 0.3f, 1f), Color(0.8f, 0.85f, 0.9f, 1f), Color(0.85f, 0.55f, 0.3f, 1f)).getOrNull(i)
            text("title", "${i + 1}", 36 * ui, y + 21 * ui, 15f, medal ?: DIM, 1, false)
            val zn = ZONES.firstOrNull { it.id == r.zone }?.let { L(it.name, it.nameEn) } ?: ""
            val nm = (if (r.me) "${r.name} " + L("(tú)", "(you)") else r.name) + if (rankTab == 0 && zn.isNotEmpty()) " · $zn" else ""
            text("bold", nm, 60 * ui, y + 21 * ui, 11.5f, WHITE, 0, false)
            text("title", if (rankTab == 0) L("Oleada ${r.best}", "Wave ${r.best}") else "${r.daily} pts", vw - 26 * ui, y + 21 * ui, 13f, Color(1f, 0.85f, 0.45f, 1f), 2, false)
            y += 48 * ui
        }
    }

    /* ---------- Fin de partida ---------- */
    fun drawOver(g: Game, now: Float, stars: Int, coralGain: Int, campaign: Boolean) {
        btns.clear()
        rect(0f, 0f, vw, vh, Color(0f, 0.03f, 0.07f, 0.78f))
        text("title", overTitle, vw / 2, vh * 0.12f, 28f, if (g.won) TEAL else Color(1f, 0.45f, 0.45f, 1f), 1)
        var y = vh * 0.12f + 30 * ui
        if (stars > 0) { text("title", "★".repeat(stars) + "☆".repeat(3 - stars), vw / 2, y + 12 * ui, 30f, Color(1f, 0.85f, 0.4f, 1f), 1); y += 38 * ui }
        for ((s2, c) in overLines) { y += para("bold", s2, 20 * ui, y, vw - 40 * ui, 11.5f, c, com.badlogic.gdx.utils.Align.center) + 6 * ui }
        text("title", "+$coralGain " + L("coral", "coral"), vw / 2, y + 12 * ui, 17f, Color(1f, 0.62f, 0.55f, 1f), 1); y += 28 * ui
        val li = levelOf(save.xp)
        text("bold", L("Farero nivel ${li.lv} · +$resXp XP", "Keeper level ${li.lv} · +$resXp XP"), vw / 2, y + 8 * ui, 11.5f, TEAL, 1); y += 20 * ui
        if (resLevelUp > 0) { text("title", L("¡SUBISTE AL NIVEL $resLevelUp!", "LEVEL UP: $resLevelUp!"), vw / 2, y + 8 * ui, 15f, Color(1f, 0.85f, 0.4f, 1f), 1); y += 22 * ui }
        val by = max(y + 14 * ui, vh - 190 * ui)
        if (overNext) bigButton("next", L("SIGUIENTE NIVEL", "NEXT LEVEL"), vw / 2 - 100 * ui, by, 200 * ui, 50 * ui, TEAL)
        else bigButton("again", overAgain, vw / 2 - 90 * ui, by, 180 * ui, 50 * ui, TEAL)
        bigButton("menu", L("MENÚ", "MENU"), vw / 2 - 128 * ui, by + 64 * ui, 120 * ui, 44 * ui, Color(0.55f, 0.7f, 0.85f, 1f))
        bigButton("arsenal", L("ARSENAL", "ARSENAL"), vw / 2 + 8 * ui, by + 64 * ui, 120 * ui, 44 * ui, Color(0.75f, 0.6f, 1f, 1f))
    }
    lateinit var save: Save
    var platform: Platform? = null
    var syncChoice: SyncChoice? = null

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
        abil("flash", "art/botones/boton-destello.png", L("DESTELLO", "FLASH"), vw - fs - 12 * ui, fy - 6 * ui, fs + 6 * ui, (1 - g.flashCd / g.flashMax).toFloat(), now)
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

        playExtras(g, now)
        if (showPanel) drawPanel(g)
        overlays(g, now)
        if (g.state == State.CARDS) drawCards(g)
    }

    /* ---------- Panel de mejoras ---------- */
    val cardW get() = 112f * ui
    val cardH get() = 98f * ui
    val gapC get() = 6f * ui
    private fun visible(g: Game) = DEFS.filter { it.tab == tab && g.isOpen(it.id) }
    fun maxScroll(g: Game) = max(0f, (if (g.mode == Mode.COSTA && tab == 3) g.slots.size else visible(g).size) * (cardW + gapC) + gapC - vw)

    private fun drawPanel(g: Game) {
        val top = panelTop
        panel(0f, top, vw, panelH + 20 * ui, Color(0.02f, 0.07f, 0.11f, 0.9f))
        // pestañas
        val tw = (vw - 12 * ui) / 4
        for (i in 0 until 4) {
            val x = 6 * ui + i * tw; val sel = i == tab
            panel(x + 2 * ui, top + 4 * ui, tw - 4 * ui, 30 * ui, if (sel) Color(0.12f, 0.5f, 0.5f, 1f) else Color(0.08f, 0.17f, 0.24f, 1f))
            text("title", if (i == 3 && g.mode == Mode.COSTA) L("ARMAS", "WEAPONS") else L(TABS[i].first, TABS[i].second), x + tw / 2, top + 19 * ui, 11.5f, if (sel) WHITE else DIM, 1, false)
            btns.add(Btn("tab$i", x, top, tw, 36 * ui))
        }
        scroll = scroll.coerceIn(0f, maxScroll(g))
        val list = if (g.mode == Mode.COSTA && tab == 3) emptyList() else visible(g)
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
        if (g.mode == Mode.COSTA && tab == 3) costaCards(g, top + 40 * ui)
        b.flush()
        com.badlogic.gdx.Gdx.gl.glDisable(com.badlogic.gdx.graphics.GL20.GL_SCISSOR_TEST)
    }

    /* ---------- Cartas de bendición ---------- */
    fun drawCards(g: Game) {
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
