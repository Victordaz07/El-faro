package com.victordiaz.faro

import com.badlogic.gdx.graphics.Color
import com.badlogic.gdx.graphics.g2d.BitmapFont
import com.badlogic.gdx.graphics.g2d.GlyphLayout
import kotlin.math.*

/** Pantallas del prototipo N1. */
class SyncChoice(val snap: Cloud.Snap, val localLv: Int, val localStars: Int, val cloudLv: Int, val cloudStars: Int)

enum class Screen { MENU, MAP, SHOP, ENDLESS, MISSIONS, SETTINGS, DAILY, MODES, ARSENAL, COLL, ACHS, BESTIARY, MARKET, RANK, STARS, TRIALS, PLAY, OVER }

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
    var arsTab = 0; var collTab = 0; var mktTab = 0; var csel: String? = null; var achShowDone = false
    var pendingTool: String? = null; var wpick = -1; var bpick = -1; var paused = false; var newBeast: String? = null
    var banner = ""; var bannerT = 0f; var bannerMax = 1f
    var helpScreen: String? = null; var beastSel = -1
    var tip: TutStep? = null
    var card: BossCard? = null
    var overTitle = ""; var overLines: List<Pair<String, Color>> = emptyList(); var overNext = false; var overAgain = ""
    fun showBanner(s: String, tt: Float = 1.8f) { banner = s; bannerT = tt; bannerMax = tt }
    var vw = 1f; var vh = 1f; var ui = 1f
    var tab = 0
    var scroll = 0f
    var zoneSel = 0
    val gl = GlyphLayout()
    val btns = ArrayList<Btn>()
    class Btn(val id: String, val x: Float, val y: Float, val w: Float, val h: Float)

    var showPanel = true
    val panelH get() = if (showPanel) 150f * ui else 0f
    val panelTop get() = vh - panelH
    /** Arriba de la barra de mejoras visible (#bar de la web, ~108 px). */
    /** Mundo elegido para la Costa (un jefe por mundo). */
    var costaZi = 0
    val barTop get() = if (showPanel) vh - 112f * ui else vh - 8f * ui
    fun pill(x: Float, y: Float, w: Float, h: Float, fill: Color, border: Color, r: Float = h / 2) { scene.batch.setColor(border); a.rounded(scene.batch, x - 1 * ui, y - 1 * ui, w + 2 * ui, h + 2 * ui, r + 1 * ui); scene.batch.setColor(fill); a.rounded(scene.batch, x, y, w, h, r); scene.batch.setColor(Color.WHITE) }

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
        var px = min(19f, h / ui * 0.4f)
        gl.setText(a.font("title", fontPx(px)), label); if (gl.width > w - 14 * ui) px *= (w - 14 * ui) / gl.width
        text("title", label, x + w / 2, y + h / 2 - 1.5f * ui, px, if (!enabled) DIM else if (dark) Color(0.9f, 0.95f, 0.98f, 1f) else INK, 1, dark)
        if (enabled) btns.add(Btn(id, x, y, w, h))
    }

    fun hit(px: Float, py: Float): String? = btns.lastOrNull { px >= it.x && px <= it.x + it.w && py >= it.y && py <= it.y + it.h }?.id
    /** Ventana visible de la fila deslizable de mejoras (lo que queda fuera está recortado). */
    val rowL get() = (vw - 405 * ui) / 2 + 105 * ui
    val rowR get() = (vw - 405 * ui) / 2 + 395 * ui
    /** Botón de una tarjeta de la fila: solo cuenta la parte visible. Antes las tarjetas corridas a la izquierda
     *  seguían tapando las pestañas (invisibles pero tocables) y no se podía cambiar de pestaña (Fold 7, 5 dic). */
    fun rowBtn(id: String, x: Float, y: Float, w: Float, h: Float) {
        val l = max(x, rowL); val r = min(x + w, rowR)
        if (r > l) btns.add(Btn(id, l, y, r - l, h))
    }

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
            rect(0f, vh - 72 * ui, vw, 72 * ui, Color(4 / 255f, 10 / 255f, 18 / 255f, 0.96f))
            bigButton("back", L("VOLVER", "BACK"), vw / 2 - bw / 2, vh - 60 * ui, bw, bh, Color(0.1f, 0.2f, 0.3f, 1f))
        }
        backWanted = false; backY = 0f
    }
    fun topBar(sv: Save, title: String, back: Boolean = true) {
        rect(0f, 0f, vw, 84 * ui, Color(4 / 255f, 10 / 255f, 18 / 255f, 0.975f))
        val rc = when (title) {
            L("ARSENAL", "ARSENAL") -> "red"; L("INVESTIGACIÓN", "RESEARCH"), L("RANKING", "LEADERBOARD"), L("ESTRELLAS", "STARS") -> "blue"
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
        tile("arsenal", a.img("art/ui/menu-arsenal.png"), L("ARSENAL", "ARSENAL"), tx(3), r1, tw, th, newCount(sv.gear))
        tile("shop", a.img("art/ui/menu-investigar.png"), L("INVESTIGAR", "RESEARCH"), tx(0), r2, tw, th)
        tile("coll", a.img("art/coleccion/bulb-calida.png"), L("COLECCIÓN", "COLLECTION"), tx(1), r2, tw, th)
        tile("achs", a.img("art/ui/menu-logros.png"), L("LOGROS", "AWARDS"), tx(2), r2, tw, th, sv.achClaim.size)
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
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        ribbon(L("PREMIO DIARIO", "DAILY REWARD"), "green", vw / 2, 28 * ui)
        para("body", L("Vuelve cada día: el premio crece hasta el día 7. Si faltas un día no pierdes tu avance.", "Come back every day: the reward grows until day 7. Missing a day does not reset your progress."), X(40f), 92 * ui, 326 * ui, 13.5f, Color(0.8f, 0.86f, 0.92f, 1f), 1)
        val gold = Color(1f, 0.7f, 0.36f, 1f)
        for (i in 0 until 7) {
            val col = if (i < 4) i else i - 4; val row = if (i < 4) 0 else 1
            val x = X(43f + col * 82f); val y = 145 * ui + row * 62 * ui
            val w = (if (i == 6) 156f else 74f) * ui; val h = 54 * ui
            val st = if (i < sv.streakDay) 0 else if (i == sv.streakDay) 1 else 2
            kit(if (st == 1) "card-sel" else "card", x, y, w, h, if (st == 0) 0.55f else 1f)
            text("title", L("DÍA ${i + 1}", "DAY ${i + 1}"), x + w / 2, y + 16 * ui, 9.5f, if (st == 1) TEAL else Color(0.66f, 0.74f, 0.82f, 1f), 1, false)
            text("title", "${STREAK[i]} ◆", x + w / 2, y + 36 * ui, 16f, if (st == 0) Color(0.6f, 0.5f, 0.4f, 1f) else gold, 1, false)
            if (st == 0) { disc(x + w - 10 * ui, y + 10 * ui, 8 * ui, TEAL); text("title", "✓", x + w - 10 * ui, y + 9.5f * ui, 10f, INK, 1, false) }
        }
        bigButton("dailyclaim", L("RECLAMAR", "CLAIM"), X(48f), 272 * ui, 309 * ui, 50 * ui, TEAL)
    }

    /* ---------- Ajustes ---------- */
    fun drawSettings(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("AJUSTES", "SETTINGS"))
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        var y = 93 * ui
        kit("card", X(29f), y, 348 * ui, 225 * ui)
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
        // Ánimo de la música (pistas grabadas): Calma / Puerto / Tormenta / Clásica
        run {
            val ry = y + 182 * ui
            text("title", L("ÁNIMO", "MOOD"), X(45f), ry - 8 * ui, 15f, WHITE)
            val names = listOf(L("CALMA", "CALM"), L("PUERTO", "HARBOR"), L("TORMENTA", "STORM"), L("CLÁSICA", "CLASSIC"))
            for (i in 0 until 4) bigButton("mood$i", names[i], X(45f + i * 79f), ry + 6 * ui, 75 * ui, 30 * ui, if (sv.mood == i) TEAL else Color(0.18f, 0.28f, 0.38f, 1f))
        }
        y += 225 * ui + 12 * ui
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
        if (platform?.playGamesReady == true) y += 66 * ui else y -= 0f
        // Beta: versión visible y botón para mandar comentarios
        kit("card", X(29f), y, 348 * ui, 64 * ui)
        text("bold", L("Versión", "Version") + " " + Feedback.version, X(45f), y + 22 * ui, 13f, WHITE, 0, false)
        text("body", L("¿Algo falló o tienes una idea?", "Found a bug or have an idea?"), X(45f), y + 44 * ui, 10f, DIM, 0, false)
        bigButton("feedback", L("COMENTAR", "FEEDBACK"), X(255f), y + 14 * ui, 106 * ui, 36 * ui, TEAL)
        backY = y + 64 * ui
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
    fun disc(cx: Float, cy: Float, r: Float, c: Color) { scene.batch.setColor(c); scene.batch.draw(a.disc, cx - r, cy - r, r * 2, r * 2); scene.batch.setColor(Color.WHITE) }
    fun lockIcon(cx: Float, cy: Float, s: Float, c: Color) { scene.batch.setColor(c); a.img("ui/kit/lock.png")?.let { scene.batch.draw(it, cx - s / 2, cy - s / 2, s, s, 0, 0, it.width, it.height, false, true) }; scene.batch.setColor(Color.WHITE) }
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
    /** Anillo lleno (como conic-gradient): banda de [th] de grueso, [p] de 0 a 1. */
    fun arc(cx: Float, cy: Float, r: Float, th: Float, p: Float, c: Color, bg: Color) {
        val n = max(24, (r / ui * 3.2f).toInt()); val b = scene.batch
        for (i in 0 until n) {
            val an = -PI / 2 + (i + 0.5) * 2 * PI / n
            b.setColor(if (i < p * n) c else bg)
            b.draw(a.disc, (cx + cos(an) * (r - th / 2)).toFloat() - th / 2, (cy + sin(an) * (r - th / 2)).toFloat() - th / 2, th, th)
        }
        b.setColor(Color.WHITE)
    }
    private val BRANCH_COL = listOf(Color(1f, 0.81f, 0.42f, 1f), Color(0.56f, 0.82f, 1f, 1f), Color(0.25f, 0.84f, 0.77f, 1f))
    private val TREE_POS = mapOf("dmg" to (0 to 0), "spd" to (2 to 0), "pcrit" to (0 to 1), "twin" to (2 to 1), "turret" to (1 to 2),
        "hull" to (1 to 0), "prep" to (0 to 1), "pbar" to (2 to 1), "flash" to (0 to 2), "revive" to (2 to 2),
        "pearl" to (0 to 0), "coral" to (1 to 0), "start" to (2 to 0), "interest" to (0 to 1), "cards" to (2 to 1), "reroll" to (2 to 2))
    var rsel: String? = null
    private fun permTotal(desc: String, lv: Int): String {
        val m = Regex("([+−-]?)(\\d+(?:\\.\\d+)?)").find(desc) ?: return desc
        val v = Math.round(m.groupValues[2].toDouble() * lv * 10) / 10.0
        return desc.replaceRange(m.range, m.groupValues[1] + (if (v == Math.floor(v)) v.toInt().toString() else v.toString()))
    }
    fun drawShop(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        val top = 84 * ui
        listBegin(top)
        var y = 90 * ui - vscroll
        // chip de coral
        kit("cchip", X(106f), y, 72 * ui, 38 * ui); tex(a.coralIcon, X(110f), y + 3 * ui, 32 * ui, 32 * ui)
        text("title", sv.coral.toString(), X(148f), y + 19 * ui, 17f, Color(1f, 0.84f, 0.66f, 1f))
        text("body", L("coral para investigar", "coral to research"), X(186f), y + 19 * ui, 12f, Color(0.66f, 0.74f, 0.82f, 1f), 0, false)
        y += 50 * ui
        // pestañas de rama con ícono y progreso
        kit("seg", X(29f), y, 348 * ui, 78 * ui)
        for (i in 0 until 3) {
            val ps = PERM.filter { it.branch == i }
            val have = ps.sumOf { sv.perm[it.id] ?: 0 }; val tot = ps.sumOf { it.max }
            val x = X(29f + i * 116f)
            if (i == shopBranch) kit("seg-on", x + 4 * ui, y + 4 * ui, 108 * ui, 70 * ui)
            tex(a.img("art/investigacion/rama-$i.png"), x + 58 * ui - 13 * ui, y + 9 * ui, 26 * ui, 26 * ui, if (i == shopBranch) 1f else 0.7f)
            text("title", t(listOf("LUZ", "MURALLA", "MAREAS")[i]), x + 58 * ui, y + 46 * ui, 13f, if (i == shopBranch) WHITE else Color(0.7f, 0.78f, 0.85f, 1f), 1, false)
            text("body", "$have/$tot", x + 58 * ui, y + 63 * ui, 10.5f, Color(0.66f, 0.74f, 0.82f, 1f), 1, false)
            lbtn("branch$i", x, y, 116 * ui, 78 * ui)
        }
        y += 90 * ui
        // árbol
        val all = PERM.filter { it.branch == shopBranch }
        fun lvOf(d: PermDef) = sv.perm[d.id] ?: 0
        fun locked(d: PermDef) = d.req != null && (sv.perm[d.req] ?: 0) == 0
        fun can(d: PermDef) = lvOf(d) < d.max && !locked(d) && sv.coral >= permCost(d, lvOf(d))
        if (rsel == null || all.none { it.id == rsel }) rsel = (all.firstOrNull { can(it) } ?: all.firstOrNull { lvOf(it) < it.max && !locked(it) } ?: all[0]).id
        val rows = all.maxOf { TREE_POS[it.id]!!.second } + 1
        val treeH = rows * 118 * ui + 4 * ui
        scene.batch.setColor(1f, 1f, 1f, 0.035f); a.rounded(scene.batch, X(29f), y, 348 * ui, treeH, 18 * ui); scene.batch.setColor(Color.WHITE)
        val bc = BRANCH_COL[shopBranch]
        val ty = y
        fun nx(c: Int) = X(38f + 55f + c * 110f)
        fun ny(r: Int) = ty + (44 + r * 118) * ui
        for (d in all) { val rq = d.req ?: continue
            val (c1, r1) = TREE_POS[rq]!!; val (c2, r2) = TREE_POS[d.id]!!
            val x1 = nx(c1); val y1 = ny(r1); val x2 = nx(c2); val y2 = ny(r2); val my = (y1 + y2) / 2
            val on = (sv.perm[rq] ?: 0) > 0
            for (k in 1 until 28) { val tt = k / 28f; val u = 1 - tt
                val px = u * u * u * x1 + 3 * u * u * tt * x1 + 3 * u * tt * tt * x2 + tt * tt * tt * x2
                val py = u * u * u * y1 + 3 * u * u * tt * my + 3 * u * tt * tt * my + tt * tt * tt * y2
                if (k % 2 == 0) { scene.batch.setColor(if (on) Color(bc.r, bc.g, bc.b, 0.7f) else Color(1f, 1f, 1f, 0.16f)); scene.batch.draw(a.disc, px - 2 * ui, py - 2 * ui, 4 * ui, 4 * ui) } }
            scene.batch.setColor(Color.WHITE)
        }
        for (d in all) {
            val (c, r) = TREE_POS[d.id]!!; val x = nx(c); val yy = ny(r)
            val lv = lvOf(d); val lk = locked(d); val mx = lv >= d.max; val cn = can(d); val al = if (lk) 0.45f else 1f
            val key = d.big; val rr = (if (key) 37f else 32f) * ui
            val ringC = if (key) Color(1f, 0.7f, 0.36f, al) else Color(bc.r, bc.g, bc.b, al)
            if (d.id == rsel) arc(x, yy, rr + 6 * ui, 2.2f * ui, 1f, Color(1f, 1f, 1f, 0.95f), Color.CLEAR)
            if (cn) { scene.batch.setColor(bc.r, bc.g, bc.b, 0.22f + 0.12f * sin(System.currentTimeMillis() / 300f)); scene.batch.draw(a.glow, x - rr * 1.7f, yy - rr * 1.7f, rr * 3.4f, rr * 3.4f); scene.batch.setColor(Color.WHITE) }
            arc(x, yy, rr, 5 * ui, if (mx) 1f else lv / d.max.toFloat(), ringC, Color(ringC.r, ringC.g, ringC.b, 0.14f * al))
            scene.batch.setColor(if (key) Color(0.17f, 0.12f, 0.08f, al) else Color(0.07f, 0.13f, 0.2f, al)); scene.batch.draw(a.disc, x - rr + 5 * ui, yy - rr + 5 * ui, 2 * rr - 10 * ui, 2 * rr - 10 * ui); scene.batch.setColor(Color.WHITE)
            tex(a.img("art/investigacion/perm-${d.id}.png"), x - rr + 9 * ui, yy - rr + 9 * ui, 2 * rr - 18 * ui, 2 * rr - 18 * ui, if (lk) 0.4f else 1f)
            if (lk) { disc(x + rr * 0.72f, yy - rr * 0.72f, 11 * ui, Color(0.1f, 0.14f, 0.2f, 0.95f)); lockIcon(x + rr * 0.72f, yy - rr * 0.72f, 15 * ui, Color(0.8f, 0.85f, 0.9f, 0.9f)) }
            val badge = if (mx) L("MÁX", "MAX") else "$lv/${d.max}"
            gl.setText(a.font("title", fontPx(11f)), badge); val bw = gl.width + 14 * ui
            scene.batch.setColor(if (mx) ringC else if (cn) TEAL else Color(0.62f, 0.72f, 0.78f, al)); a.rounded(scene.batch, x - bw / 2, yy + rr - 9 * ui, bw, 17 * ui, 8.5f * ui); scene.batch.setColor(Color.WHITE)
            text("title", badge, x, yy + rr - 0.5f * ui, 11f, INK, 1, false)
            para("title", d.name, x - 52 * ui, yy + rr + 12 * ui, 104 * ui, 12.5f, Color(1f, 1f, 1f, al), 1)
            lbtn("rsel:${d.id}", x - 50 * ui, yy - rr - 6 * ui, 100 * ui, 2 * rr + 40 * ui)
        }
        y += treeH + 14 * ui
        // ficha del nodo elegido
        val d = all.first { it.id == rsel }; val lv = lvOf(d); val lk = locked(d); val mx = lv >= d.max; val cn = can(d); val cost = permCost(d, lv)
        val dh = 230 * ui
        kit("card-amber", X(29f), y, 348 * ui, dh)
        scene.batch.setColor(0.08f, 0.12f, 0.18f, 1f); a.rounded(scene.batch, X(44f), y + 15 * ui, 56 * ui, 56 * ui, 12 * ui); scene.batch.setColor(Color.WHITE)
        tex(a.img("art/investigacion/perm-${d.id}.png"), X(47f), y + 18 * ui, 50 * ui, 50 * ui)
        text("title", d.name, X(113f), y + 33 * ui, 17f, WHITE)
        text("body", if (d.big) L("MEJORA CLAVE", "KEY UPGRADE") else L("Nivel $lv / ${d.max}", "Level $lv / ${d.max}"), X(113f), y + 55 * ui, 12.5f, if (d.big) Color(1f, 0.7f, 0.36f, 1f) else Color(0.66f, 0.74f, 0.82f, 1f), 0, false)
        var fy = y + 84 * ui
        if (d.max > 1) { val pw = (318f / d.max) - 3f; for (k in 0 until d.max) { scene.batch.setColor(if (k < lv) bc else Color(1f, 1f, 1f, 0.1f)); a.rounded(scene.batch, X(44f + k * (pw + 3f)), fy, pw * ui, 7 * ui, 3.5f * ui) }; scene.batch.setColor(Color.WHITE); fy += 24 * ui }
        if (lk) text("body", L("Requiere ", "Requires ") + PERM.first { it.id == d.req }.name, X(44f), fy + 6 * ui, 14f, Color(1f, 0.6f, 0.55f, 1f), 0, false)
        else if (d.max == 1) text("body", d.desc, X(44f), fy + 6 * ui, 14f, WHITE, 0, false)
        else {
            val nowS = L("Ahora: ", "Now: ") + (if (lv > 0) permTotal(d.desc, lv) else "—")
            text("body", nowS, X(44f), fy + 6 * ui, 14f, WHITE, 0, false)
            gl.setText(a.font("body", fontPx(14f)), nowS)
            if (!mx) text("title", " → " + permTotal(d.desc, lv + 1), X(44f) + gl.width, fy + 6 * ui, 14f, Color(1f, 0.82f, 0.4f, 1f), 0, false)
            text("body", d.desc + L(" por nivel", " per level"), X(44f), fy + 27 * ui, 12f, Color(0.66f, 0.74f, 0.82f, 1f), 0, false)
        }
        val by = y + dh - 80 * ui
        if (cn) kit("big", X(44f), by, 318 * ui, 64 * ui) else { scene.batch.setColor(0.13f, 0.2f, 0.28f, 0.8f); a.rounded(scene.batch, X(44f), by, 318 * ui, 64 * ui, 14 * ui); scene.batch.setColor(Color.WHITE) }
        val lbl = if (mx) L("COMPLETO", "MAXED") else if (lk) L("BLOQUEADO", "LOCKED") else if (lv > 0) L("MEJORAR", "UPGRADE") else L("INVESTIGAR", "RESEARCH")
        if (mx || lk) text("title", lbl, X(203f), by + 32 * ui, 17f, Color(0.55f, 0.62f, 0.7f, 1f), 1, false)
        else {
            text("title", lbl, X(185f), by + 24 * ui, 17f, if (cn) INK else Color(0.62f, 0.7f, 0.78f, 1f), 1, false)
            tex(a.coralIcon, X(250f), by + 12 * ui, 24 * ui, 24 * ui, if (cn) 1f else 0.8f)
            text("title", cost.toString(), X(277f), by + 24 * ui, 15f, if (cn) INK else Color(0.85f, 0.9f, 0.95f, 1f), 0, false)
            if (!cn) text("title", L("Te faltan ${cost - sv.coral} ◆", "${cost - sv.coral} ◆ short"), X(203f), by + 47 * ui, 11f, Color(1f, 0.7f, 0.36f, 1f), 1, false)
            if (cn) lbtn("perm:${d.id}", X(44f), by, 318 * ui, 64 * ui)
        }
        y += dh
        listEnd(y + vscroll - top)
        backY = y
        topBar(sv, L("INVESTIGACIÓN", "RESEARCH")); helpBtn("shop")
    }

    /* ---------- Infinito: elegir zona ---------- */
    fun drawEndless(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("MODO INFINITO", "ENDLESS")); helpBtn("endless")
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        val dim = Color(0.66f, 0.74f, 0.82f, 1f)
        var y = 92 * ui
        y += para("body", L("Oleadas sin fin en cada mundo. Tu récord sube al ranking.", "Endless waves in every world. Your best goes to the leaderboard."), X(40f), y, 326 * ui, 13.5f, Color(0.8f, 0.86f, 0.92f, 1f), 1) + 12 * ui
        val cz = ZONES[challengeZone()]; val done = sv.chDate == today()
        kit("card-amber", X(29f), y, 348 * ui, 76 * ui)
        text("title", L("DESAFÍO DIARIO", "DAILY CHALLENGE"), X(43f), y + 20 * ui, 15f, Color(1f, 0.82f, 0.45f, 1f))
        text("body", if (done) L("Hoy: oleada ${sv.chWave} · ${sv.chScore} puntos", "Today: wave ${sv.chWave} · ${sv.chScore} points") else L("Hoy en ", "Today in ") + L(cz.name, cz.nameEn), X(43f), y + 42 * ui, 12f, Color(0.85f, 0.9f, 0.95f, 1f), 0, false)
        text("body", L("Igual para todos · sin equipo ni investigación", "Same for everyone · no gear or research"), X(43f), y + 60 * ui, 10.5f, dim, 0, false)
        if (!done) bigButton("daily-ch", L("JUGAR", "PLAY"), X(296f), y + 19 * ui, 68 * ui, 38 * ui, Color(1f, 0.8f, 0.4f, 1f))
        else text("title", "✓", X(330f), y + 38 * ui, 22f, TEAL, 1)
        y += 86 * ui
        bigButton("rank", L("RANKING", "LEADERBOARD"), X(29f), y, 348 * ui, 44 * ui, Color(0.55f, 0.7f, 0.85f, 1f))
        y += 56 * ui
        for ((i, z) in ZONES.withIndex()) {
            val open = i == 0 || sv.levelUnlocked(i, 1)
            kit("card", X(29f), y, 348 * ui, 64 * ui, if (open) 1f else 0.5f)
            tex(a.portraitRound(z.id), X(41f), y + 10 * ui, 44 * ui, 44 * ui, if (open) 1f else 0.3f)
            text("title", L(z.name, z.nameEn), X(97f), y + 24 * ui, 15f, if (open) WHITE else dim)
            text("body", L("Récord: oleada ${sv.zoneBest[z.id] ?: 0}", "Best: wave ${sv.zoneBest[z.id] ?: 0}"), X(97f), y + 45 * ui, 12f, dim, 0, false)
            if (open) bigButton("ezone$i", L("JUGAR", "PLAY"), X(296f), y + 13 * ui, 68 * ui, 38 * ui, TEAL)
            else lockIcon(X(330f), y + 32 * ui, 20 * ui, dim)
            y += 72 * ui
        }
        backY = y - 8 * ui
    }

    /* ---------- Estrellas (#stars de la web) ---------- */
    fun drawStars(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        val dim = Color(0.66f, 0.74f, 0.82f, 1f); val gold = Color(1f, 0.82f, 0.35f, 1f)
        val top = 84 * ui
        listBegin(top)
        var y = 92 * ui - vscroll
        val tot = sv.totalStars()
        var missing = 0
        for (z in 0 until 5) for (n in 1..10) if (sv.levelUnlocked(z, n)) missing += 3 - sv.stars(z, n)
        kit("card", X(29f), y, 348 * ui, 208 * ui)
        tex(a.img("art/ui/estrella.png"), X(126f), y + 12 * ui, 48 * ui, 48 * ui)
        text("title", "$tot", X(180f), y + 36 * ui, 30f, gold, 0, true)
        text("title", "/ 150", X(180f) + measureW("title", "$tot", 30f) + 8 * ui, y + 39 * ui, 17f, dim, 0, false)
        kit("prog", X(45f), y + 70 * ui, 316 * ui, 8 * ui); if (tot > 0) kit("prog-fill", X(45f), y + 70 * ui, 316 * ui * tot / 150f, 8 * ui)
        para("body", L("Cada nivel da hasta 3 estrellas según la vida que le quede al faro al ganar:", "Each level gives up to 3 stars depending on the lighthouse's health when you win:"), X(45f), y + 86 * ui, 316 * ui, 12.5f, Color(0.8f, 0.86f, 0.92f, 1f), 1)
        val pills = listOf("★ " + L("ganar", "win"), "★★ " + L("35% de vida", "35% health"), "★★★ " + L("70% de vida", "70% health"))
        var px = X(45f); val pw = pills.map { measureW("bold", it, 11f) + 16 * ui }; px = vw / 2 - (pw.sum() + 12 * ui) / 2
        for ((k, pl) in pills.withIndex()) { scene.batch.setColor(1f, 1f, 1f, 0.07f); a.rounded(scene.batch, px, y + 130 * ui, pw[k], 22 * ui, 11 * ui); scene.batch.setColor(Color.WHITE); text("bold", pl, px + 8 * ui, y + 141 * ui, 11f, Color(0.9f, 0.92f, 0.95f, 1f), 0, false); px += pw[k] + 6 * ui }
        para("body", L("Te faltan $missing estrellas en niveles que ya abriste. Toca uno marcado para repetirlo.", "You're missing $missing stars in levels you've opened. Tap a marked one to replay it."), X(45f), y + 162 * ui, 316 * ui, 12.5f, Color(0.8f, 0.86f, 0.92f, 1f), 1)
        y += 218 * ui
        for (z in 0 until 5) {
            val open = sv.levelUnlocked(z, 1); var st = 0; for (n in 1..10) st += sv.stars(z, n)
            kit("card", X(29f), y, 348 * ui, 100 * ui, if (open) 1f else 0.5f)
            tex(a.portraitRound(ZONES[z].id), X(41f), y + 10 * ui, 38 * ui, 38 * ui, if (open) 1f else 0.3f)
            text("title", (if (open) "" else "") + L(ZONES[z].name, ZONES[z].nameEn), X(89f), y + 22 * ui, 15f, if (open) WHITE else dim)
            kit("prog", X(89f), y + 38 * ui, 205 * ui, 6 * ui); if (st > 0) kit("prog-fill", X(89f), y + 38 * ui, 205 * ui * st / 30f, 6 * ui)
            text("title", "★ $st/30", X(365f), y + 26 * ui, 13.5f, gold, 2, false)
            for (n in 1..10) {
                val cx = X(41f + (n - 1) * 33f); val cy = y + 58 * ui; val lo = sv.levelUnlocked(z, n); val s2 = sv.stars(z, n)
                val col = if (!lo) Color(1f, 1f, 1f, 0.04f) else if (s2 == 3) Color(0.12f, 0.36f, 0.36f, 1f) else Color(0.1f, 0.16f, 0.22f, 1f)
                if (lo && s2 < 3) { scene.batch.setColor(1f, 0.7f, 0.3f, 0.85f); a.rounded(scene.batch, cx - 1.2f * ui, cy - 1.2f * ui, 30.4f * ui, 32.4f * ui, 7 * ui) }
                scene.batch.setColor(col); a.rounded(scene.batch, cx, cy, 28 * ui, 30 * ui, 6 * ui); scene.batch.setColor(Color.WHITE)
                if (n == 10) tex(a.portraitRound(ZONES[z].id), cx + 5 * ui, cy + 2 * ui, 18 * ui, 18 * ui, if (lo) 1f else 0.3f)
                else text("title", "$n", cx + 14 * ui, cy + 11 * ui, 12f, if (lo) WHITE else Color(0.4f, 0.45f, 0.5f, 1f), 1, false)
                if (lo) text("title", "★".repeat(s2) + "★".repeat(3 - s2), cx + 14 * ui, cy + 24 * ui, 6.5f, Color(1f, 1f, 1f, 0.18f), 1, false)
                if (lo && s2 > 0) text("title", "★".repeat(s2), cx + 14 * ui - (3 - s2) * 2.2f * ui, cy + 24 * ui, 6.5f, gold, 1, false)
                if (lo) lbtn("lvjump:$z:$n", cx, cy, 28 * ui, 30 * ui)
            }
            y += 110 * ui
        }
        listEnd(y + vscroll - top)
        backY = y
        topBar(sv, L("ESTRELLAS", "STARS")); helpBtn("stars")
    }

    /* ---------- Ranking ---------- */
    fun drawRank(sv: Save) {
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        topBar(sv, L("RANKING", "LEADERBOARD"))
        val tw = (vw - 28 * ui) / 2
        for ((i, lb) in listOf(L("RÉCORD", "BEST"), L("DESAFÍO DE HOY", "TODAY'S CHALLENGE")).withIndex()) {
            val x = 14 * ui + i * tw
            if (i == 0) kit("seg", 14 * ui, 92 * ui, vw - 28 * ui, 34 * ui); if (i == rankTab) kit("seg-on", x + 3 * ui, 95 * ui, tw - 6 * ui, 28 * ui)
            text("title", lb, x + tw / 2, 109 * ui, 12f, if (i == rankTab) WHITE else DIM, 1, false)
            btns.add(Btn("rtab$i", x, 92 * ui, tw, 34 * ui))
        }
        // nombre
        panel(14 * ui, 134 * ui, vw - 28 * ui, 40 * ui, Color(0.06f, 0.15f, 0.22f, 0.95f))
        text("body", L("Tu nombre: ", "Your name: ") + sv.name.ifBlank { L("(sin nombre)", "(no name)") }, 26 * ui, 154 * ui, 12f, WHITE, 0, false)
        text("bold", L("CAMBIAR", "CHANGE"), vw - 30 * ui, 154 * ui, 11f, TEAL, 2, false)
        btns.add(Btn("rname", 14 * ui, 134 * ui, vw - 28 * ui, 40 * ui))
        text("body", Rank.status, vw / 2, 190 * ui, 10f, DIM, 1)
        val d = today()
        val shown = if (rankTab == 0) Rank.rows.filter { it.best > 0 }.sortedByDescending { it.best }
            else Rank.rows.filter { it.dailyDate == d && it.daily > 0 }.sortedByDescending { it.daily }
        var y = 206 * ui
        if (shown.isEmpty() && !Rank.loading) text("body", t(if (rankTab == 1) "Nadie ha jugado el desafío de hoy todavía." else "Aún no hay puntuaciones."), vw / 2, y + 20 * ui, 11.5f, DIM, 1)
        for ((i, r) in shown.take(30).withIndex()) {
            if (y > vh - 50 * ui) break
            panel(14 * ui, y, vw - 28 * ui, 42 * ui, if (r.me) Color(0.1f, 0.38f, 0.4f, 0.97f) else Color(0.06f, 0.14f, 0.2f, 0.92f))
            val medal = listOf(Color(1f, 0.82f, 0.3f, 1f), Color(0.8f, 0.85f, 0.9f, 1f), Color(0.85f, 0.55f, 0.3f, 1f)).getOrNull(i)
            // medallas pintadas para los 3 primeros (🥇🥈🥉 de la web)
            val mi = listOf("ic-oro", "ic-plata", "ic-bronce").getOrNull(i)?.let { a.img("art/ui/$it.png") }
            if (mi != null) tex(mi, 24 * ui, y + 8 * ui, 26 * ui, 26 * ui) else text("title", "${i + 1}", 36 * ui, y + 21 * ui, 15f, medal ?: DIM, 1, false)
            val zn = ZONES.firstOrNull { it.id == r.zone }?.let { L(it.name, it.nameEn) } ?: ""
            val nm = (if (r.me) "${r.name} " + L("(tú)", "(you)") else r.name) + if (rankTab == 0 && zn.isNotEmpty()) " · $zn" else ""
            text("bold", nm, 92 * ui, y + 21 * ui, 11.5f, WHITE, 0, false)
            text("title", if (rankTab == 0) L("Oleada ${r.best}", "Wave ${r.best}") else "${r.daily} pts", vw - 26 * ui, y + 21 * ui, 13f, Color(1f, 0.85f, 0.45f, 1f), 2, false)
            y += 48 * ui
        }
        backY = y
    }

    /* ---------- Fin de partida ---------- */
    fun drawOver(g: Game, now: Float, stars: Int, coralGain: Int, campaign: Boolean) {
        // como #over de la web: cinta del color del resultado, resumen y botones
        btns.clear()
        rect(0f, 0f, vw, vh, BG)
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        val lineH = overLines.sumOf { (measure("bold", it.first, 316 * ui, 12.5f) + 6 * ui).toDouble() }.toFloat()
        val li = levelOf(save.xp)
        val cardH = 24 * ui + (if (stars > 0) 44 * ui else 0f) + lineH + 60 * ui + (if (resLevelUp > 0) 24 * ui else 0f)
        val total = 62 * ui + cardH + 16 * ui + 52 * ui + 10 * ui + 44 * ui
        var y = max(20 * ui, (vh - total) / 2)
        val rc = if (overTitle == L("DESAFÍO TERMINADO", "CHALLENGE OVER")) "blue" else if (g.won) "green" else "red"
        ribbon(overTitle, rc, vw / 2, y); y += 62 * ui
        kit("card", X(29f), y, 348 * ui, cardH)
        var cy = y + 16 * ui
        if (stars > 0) { text("title", "★".repeat(stars) + "★".repeat(3 - stars), vw / 2, cy + 18 * ui, 32f, Color(1f, 1f, 1f, 0.15f), 1); text("title", "★".repeat(stars), vw / 2 - (3 - stars) * 11 * ui, cy + 18 * ui, 32f, Color(1f, 0.82f, 0.35f, 1f), 1); cy += 44 * ui }
        for ((s2, c) in overLines) cy += para("bold", s2, X(45f), cy, 316 * ui, 12.5f, c, com.badlogic.gdx.utils.Align.center) + 6 * ui
        tex(a.coralIcon, vw / 2 - 52 * ui, cy + 6 * ui, 26 * ui, 26 * ui)
        text("title", "+$coralGain " + L("coral", "coral"), vw / 2 - 22 * ui, cy + 19 * ui, 17f, Color(1f, 0.7f, 0.55f, 1f), 0)
        cy += 34 * ui
        text("bold", L("Farero nivel ${li.lv} · +$resXp XP", "Keeper level ${li.lv} · +$resXp XP"), vw / 2, cy + 6 * ui, 12f, TEAL, 1); cy += 20 * ui
        if (resLevelUp > 0) text("title", L("¡SUBISTE AL NIVEL $resLevelUp!", "LEVEL UP: $resLevelUp!"), vw / 2, cy + 8 * ui, 15f, Color(1f, 0.85f, 0.4f, 1f), 1)
        y += cardH + 16 * ui
        if (overNext) bigButton("next", L("SIGUIENTE NIVEL", "NEXT LEVEL"), X(48f), y, 309 * ui, 52 * ui, TEAL)
        else bigButton("again", overAgain, X(48f), y, 309 * ui, 52 * ui, TEAL)
        y += 62 * ui
        val ids = listOf("shop" to L("INVESTIGAR", "RESEARCH"), "arsenal" to L("ARSENAL", "ARSENAL"), "missions" to L("MISIONES", "MISSIONS"), "menu" to L("MENÚ", "MENU"))
        for ((k, p) in ids.withIndex()) bigButton(p.first, p.second, X(29f + k * 88f), y, 84 * ui, 44 * ui, Color(0.1f, 0.2f, 0.3f, 1f))
    }
    lateinit var save: Save
    var platform: Platform? = null
    var syncChoice: SyncChoice? = null

    /* ---------- Partida ---------- */
    fun drawPlay(g: Game, now: Float) {
        btns.clear()
        val b = scene.batch
        // Barra de arriba de la web (#hud): oleada a la izquierda, perlas, coral y pausa a la derecha
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        val modeLike = g.mode in setOf(Mode.ESCOLTA, Mode.TRAVESIA, Mode.AGUANTE, Mode.ASEDIO, Mode.COSTA)
        val wl = if (modeLike) L("OLEADA", "WAVE") + " " + max(1, g.wave) + (if (g.totalWaves > 0) "/${g.totalWaves}" else "")
            else if (g.level != null) L("OLEADA ${g.shownWave}/${g.level!!.waves}", "WAVE ${g.shownWave}/${g.level!!.waves}") else L("OLEADA", "WAVE") + " " + max(1, g.wave)
        text("title", wl, X(8f), 17 * ui, 17.5f, WHITE, 0, true)
        // subtítulo como #best de la web: modo y su objetivo, prueba, nivel o récord
        var subIcon: com.badlogic.gdx.graphics.Texture? = null
        val sub = when {
            modeLike -> {
                val info = MODES.first { it.id == g.mode.key }; subIcon = a.img("art/ui/modo-${info.id}.png")
                t(info.name) + " · " + when (g.mode) {
                    Mode.ESCOLTA -> L("Entregas ${g.deliveries}/${MR.escoltaTotal}", "Deliveries ${g.deliveries}/${MR.escoltaTotal}") + (g.ship?.let { if (it.phase != "gap") L(" · Barco ", " · Ship ") + ceil(it.hp).toInt() else "" } ?: "")
                    Mode.TRAVESIA -> L("${(g.missionProgress * 100).toInt()}% del viaje · mejoras ${g.found}", "${(g.missionProgress * 100).toInt()}% sailed · upgrades ${g.found}")
                    Mode.AGUANTE -> L("Récord ", "Best ") + (save.modes["aguante"] ?: 0)
                    Mode.COSTA -> L("Defiende la muralla", "Defend the wall")
                    else -> L("Defiende la bahía", "Defend the bay")
                }
            }
            g.trial != null -> { subIcon = a.img("art/ui/menu-pruebas.png"); L("Prueba · ", "Trial · ") + (faroDef(g.trial!!.id)?.name ?: "") + " " + g.trial!!.tier }
            g.level != null -> L(g.zone.name, g.zone.nameEn) + " · " + L("NIVEL ${g.level!!.zi + 1}-${g.level!!.n}", "LEVEL ${g.level!!.zi + 1}-${g.level!!.n}")
            g.daily -> { subIcon = a.img("art/ui/estrella.png"); L("Desafío · ", "Challenge · ") + L(g.zone.name, g.zone.nameEn) + " · ${g.score} pts" }
            else -> L(g.zone.name, g.zone.nameEn) + L(" · Récord ", " · Best ") + (save.zoneBest[g.zone.id] ?: 0)
        }
        var sx = X(8f)
        if (subIcon != null) { tex(subIcon, sx, 26 * ui, 13 * ui, 13 * ui); sx += 16 * ui }
        text("bold", sub, sx, 33 * ui, 10.5f, Color(0.7f, 0.78f, 0.85f, 1f), 0, true)
        val wp = if (g.mode == Mode.TRAVESIA || g.mode == Mode.ESCOLTA) g.missionProgress.toFloat().coerceIn(0f, 1f) else if (g.totalWaves > 0) (g.shownWave / g.totalWaves.toFloat()).coerceIn(0f, 1f) else 0f
        scene.batch.setColor(1f, 1f, 1f, 0.1f); a.rounded(b, X(8f), 41.5f * ui, 195 * ui, 2.5f * ui, 1.2f * ui)
        if (wp > 0f) { scene.batch.setColor(TEAL); a.rounded(b, X(8f), 41.5f * ui, 195 * ui * wp, 2.5f * ui, 1.2f * ui) }
        scene.batch.setColor(Color.WHITE)
        fun hchip(x: Float, w: Float, icon: com.badlogic.gdx.graphics.Texture?, v: String, c: Color) {
            pill(x, 11 * ui, w * ui, 27 * ui, Color(0.04f, 0.07f, 0.12f, 0.88f), Color(1f, 1f, 1f, 0.1f))
            tex(icon, x + 4 * ui, 14.5f * ui, 20 * ui, 20 * ui)
            text("title", v, x + 27 * ui, 24.5f * ui, 15f, c, 0, false)
        }
        hchip(X(209f), 60f, a.perla, g.pearls.toString(), WHITE)
        hchip(X(276f), 46f, a.coralIcon, g.coral.toInt().toString(), WHITE)
        pill(X(329f), 9 * ui, 30 * ui, 31 * ui, Color(0.04f, 0.07f, 0.12f, 0.88f), Color(1f, 1f, 1f, 0.1f), 8 * ui)
        text("title", "×1", X(344f), 24.5f * ui, 12.5f, WHITE, 1, false)
        pill(X(366f), 9 * ui, 30 * ui, 31 * ui, Color(0.04f, 0.07f, 0.12f, 0.88f), Color(1f, 1f, 1f, 0.1f), 8 * ui)
        text("title", "II", X(381f), 24.5f * ui, 13f, WHITE, 1, false)
        btns.add(Btn("pause", X(360f), 4 * ui, 44 * ui, 42 * ui))
        // Vida del faro
        val bw = 389 * ui; val by = 49 * ui
        scene.batch.setColor(1f, 1f, 1f, 0.1f); a.rounded(b, X(8f), by, bw, 7 * ui, 3.5f * ui)
        val fr = (g.hp / g.st.hp).toFloat().coerceIn(0f, 1f)
        if (fr > 0.01f) { scene.batch.setColor(if (fr > 0.35f) Color(0.31f, 0.85f, 0.6f, 1f) else Color(1f, 0.38f, 0.36f, 1f)); a.rounded(b, X(8f), by, max(7 * ui, bw * fr), 7 * ui, 3.5f * ui) }
        if (g.shield > 0) { scene.batch.setColor(0.5f, 0.82f, 1f, 0.95f); a.rounded(b, X(8f), by - 3 * ui, bw * (g.shield / max(1.0, g.st.bar)).toFloat().coerceIn(0f, 1f), 3 * ui, 1.5f * ui) }
        scene.batch.setColor(Color.WHITE)
        text("bold", (if (g.mode == Mode.COSTA) L("Muralla ", "Wall ") else L("Faro ", "Lighthouse ")) + "${ceil(max(0.0, g.hp)).toInt()} / ${g.st.hp.roundToInt()}" + (if (g.shield > 0) L(" · barrera ${g.shield.roundToInt()}", " · barrier ${g.shield.roundToInt()}") else ""), X(8f), 65 * ui, 10.5f, Color(0.85f, 0.9f, 0.95f, 1f), 0, true)
        val top = 10f * ui
        // Modificador de oleada
        g.mod?.let { m -> text("bold", L(m.name, m.nameEn) + " · " + L(m.desc, m.descEn), vw / 2, by + 24 * ui, 11f, if (m.good) Color(0.55f, 1f, 0.7f, 1f) else Color(1f, 0.7f, 0.4f, 1f), 1) }
        // Combo
        if (g.combo >= 3) text("title", "x${g.combo}", vw / 2, by + 44 * ui, 20f, Color(1f, 0.85f, 0.4f, 1f), 1)
        // Preparación
        if (g.state == State.PAUSE && g.pauseT > 0.4 && g.wave == 0) bigButton("ready", L("¡LISTO!", "READY!"), vw / 2 - 64 * ui, barTop - 150 * ui, 128 * ui, 44 * ui, TEAL)

        // Encima de la barra (#floaters): cargas de toque, OBJETIVO y Destello
        val fb = barTop
        for (i in 0 until TAP_MAX) {
            val ch = g.taps - i
            val al = if (ch >= 1) 1f else if (ch > 0) 0.35f + 0.5f * ch.toFloat() else 0.2f
            b.setColor(0.92f, 0.97f, 1f, al); b.draw(a.disc, X(12f + i * 13f), fb - 63 * ui, 9 * ui, 9 * ui)
        }
        b.setColor(Color.WHITE)
        pill(X(8f), fb - 48 * ui, 74 * ui, 39 * ui, Color(0.04f, 0.07f, 0.12f, 0.9f), Color(1f, 1f, 1f, 0.12f), 12 * ui)
        text("title", L("OBJETIVO", "TARGET"), X(45f), fb - 38 * ui, 8.5f, Color(0.66f, 0.74f, 0.82f, 1f), 1, false)
        text("title", L(g.aim.es, g.aim.en), X(45f), fb - 22 * ui, 12f, WHITE, 1, false)
        btns.add(Btn("aim", X(8f), fb - 48 * ui, 74 * ui, 39 * ui))
        abil("flash", "art/botones/boton-destello.png", L("DESTELLO", "FLASH"), X(336f), fb - 96 * ui, 60 * ui, (1 - g.flashCd / g.flashMax).toFloat(), now, cdText = if (g.flashCd > 0) ceil(g.flashCd).toInt().toString() else "")
        playExtras(g, now)
        if (showPanel) drawPanel(g)
        if (g.state == State.CARDS) drawCards(g, now)
        overlays(g, now)
    }

    /* ---------- Panel de mejoras ---------- */
    val cardW get() = 120f * ui
    val cardH get() = 89f * ui
    val gapC get() = 7f * ui
    val listX get() = (vw - 405 * ui) / 2 + 109 * ui
    private fun visible(g: Game) = DEFS.filter { it.tab == tab && g.isOpen(it.id) }
    fun maxScroll(g: Game) = max(0f, (if (g.mode == Mode.COSTA && tab == 3) g.slots.size * (slotW + gapC) else visible(g).size * (cardW + gapC)) + listX + 10 * ui - vw)

    private fun drawPanel(g: Game) {
        // #bar de la web: caja oscura, 4 pestañas con ícono en 2×2 y la fila de tarjetas .up
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        val top = barTop
        pill(X(6f), top, 392 * ui, 104 * ui, Color(0.08f, 0.1f, 0.13f, 0.94f), Color(1f, 1f, 1f, 0.08f), 18 * ui)
        for (i in 0 until 4) {
            val x = X(13f + (i % 2) * 47f); val y = top + 6 * ui + (i / 2) * 47 * ui; val sel = i == tab
            if (sel) { pill(x, y, 42 * ui, 42 * ui, Color(0.35f, 0.33f, 0.24f, 0.55f), Color(0.98f, 0.84f, 0.25f, 0.95f), 11 * ui) }
            else pill(x, y, 42 * ui, 42 * ui, Color(0.13f, 0.2f, 0.28f, 1f), Color(1f, 1f, 1f, 0.06f), 11 * ui)
            val ic = if (i == 3 && g.mode == Mode.COSTA) a.img("art/armas/wi-canon.png") else a.tabIcons.getOrNull(i)
            tex(ic, x + 5 * ui, y + 5 * ui, 32 * ui, 32 * ui)
            if (!sel && DEFS.any { it.tab == i && g.isOpen(it.id) && g.pearls >= g.cost(it.id) }) { disc(x + 37 * ui, y + 5 * ui, 5 * ui, TEAL) }
            btns.add(Btn("tab$i", x, y, 42 * ui, 42 * ui))
        }
        scroll = scroll.coerceIn(0f, maxScroll(g))
        val list = if (g.mode == Mode.COSTA && tab == 3) emptyList() else visible(g)
        val bt = scene.batch
        bt.flush()
        val clipX = X(105f).toInt()
        com.badlogic.gdx.graphics.glutils.HdpiUtils.glScissor(clipX, 0, (X(395f) - clipX).toInt(), (vh - top).toInt())
        com.badlogic.gdx.Gdx.gl.glEnable(com.badlogic.gdx.graphics.GL20.GL_SCISSOR_TEST)
        for ((i, d) in list.withIndex()) {
            val x = listX + i * (cardW + gapC) - scroll; val y = top + 6 * ui
            if (x > vw || x + cardW < 0) continue
            val cost = g.cost(d.id); val can = g.pearls >= cost
            // tarjeta .up: verde azulado si alcanza, gris azulado si no
            if (can) { pill(x, y, cardW, cardH, Color(0.11f, 0.3f, 0.33f, 1f), Color(0.2f, 0.55f, 0.55f, 0.9f), 16 * ui); bt.setColor(0.06f, 0.2f, 0.24f, 0.6f); a.rounded(bt, x, y + cardH * 0.5f, cardW, cardH * 0.5f, 16 * ui); bt.setColor(Color.WHITE) }
            else pill(x, y, cardW, cardH, Color(0.11f, 0.15f, 0.2f, 1f), Color(1f, 1f, 1f, 0.07f), 16 * ui)
            tex(a.upIcons[d.id], x + 10 * ui, y + 8 * ui, 28 * ui, 28 * ui, if (can) 1f else 0.7f)
            text("title", d.label, x + 44 * ui, y + 22 * ui, if (d.label.length > 10) 11f else 13.5f, WHITE, 0, true)
            val cur = d.fmt(statVal(g.st, d.id)); val nxt = d.fmt(statVal(g.preview(d.id), d.id))
            text("title", cur, x + 10 * ui, y + 50 * ui, 12.5f, WHITE, 0, false)
            val cw = measureW("title", cur, 12.5f)
            text("title", " → $nxt", x + 10 * ui + cw, y + 50 * ui, 11f, Color(0.7f, 0.8f, 0.85f, 1f), 0, false)
            val bx = x + 9 * ui; val by2 = y + 61 * ui; val bw2 = 50 * ui + measureW("title", cost.toString(), 14f)
            if (can) pill(bx, by2, bw2, 22 * ui, Color(0.25f, 0.85f, 0.78f, 1f), Color(0.15f, 0.6f, 0.55f, 1f)) else pill(bx, by2, bw2, 22 * ui, Color(0.2f, 0.26f, 0.32f, 1f), Color(1f, 1f, 1f, 0.05f))
            tex(a.perla, bx + 4 * ui, by2 + 3 * ui, 16 * ui, 16 * ui)
            text("title", cost.toString(), bx + 26 * ui, by2 + 11 * ui, 14f, if (can) INK else Color(0.75f, 0.8f, 0.85f, 1f), 0, false)
            if (g.lv[d.id] ?: 0 > 0) text("title", L("Nv ${g.lv[d.id]}", "Lv ${g.lv[d.id]}"), x + cardW - 8 * ui, by2 + 11 * ui, 9.5f, Color(0.7f, 0.8f, 0.85f, 1f), 2, false)
            rowBtn("buy:${d.id}", x, y, cardW, cardH)
        }
        if (g.mode == Mode.COSTA && tab == 3) costaCards(g, top + 6 * ui)
        bt.flush()
        com.badlogic.gdx.Gdx.gl.glDisable(com.badlogic.gdx.graphics.GL20.GL_SCISSOR_TEST)
    }

    /* ---------- Cartas de bendición ---------- */
    /** Color de cada bendición (BLESS_COL de la web). */
    private val BLESS_COL = mapOf("fuego" to "#ff7a3c", "prisma" to "#7fb8ff", "doble" to "#ffe9a8", "voraz" to "#ffd24a", "gigante" to "#8fd8ff", "coral" to "#ff8a7a", "marea" to "#3fd7c4", "escudo" to "#5fe0ff",
        "avaricia" to "#f3e2b8", "verdugo" to "#c084fc", "torretas" to "#ffb35c", "hielo" to "#a8e6ff", "tormenta" to "#9aa8ff", "cofre" to "#e8c98a", "vampiro" to "#ff4f6d", "furia" to "#ff5a3c")
    /** Como #cards de la web: cinta morada, «Dura toda la partida.», tarjetas .bcard con el ícono pintado y RE-TIRAR. */
    fun drawCards(g: Game, now: Float) {
        rect(0f, 0f, vw, vh, BG)
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        ribbon(L("ELIGE UNA BENDICIÓN", "CHOOSE A BLESSING"), "purple", vw / 2, 24 * ui)
        text("body", L("Dura toda la partida.", "Lasts the whole run."), vw / 2, 101 * ui, 14f, Color(0.66f, 0.74f, 0.82f, 1f), 1, false)
        var y = 124 * ui
        val tw = 250 * ui
        for ((i, c) in g.cardOpts.withIndex()) {
            val bc = Col.parse(BLESS_COL[c.id] ?: "#b496ff")
            val lv = g.bl[c.id] ?: 0
            val desc = L(c.desc, c.descEn)
            val dh = measure("body", desc, tw, 12.5f)
            val th = 22 * ui + dh + (if (lv > 0) 18 * ui else 0f)
            val h = max(91 * ui, th + 28 * ui)
            val x = X(24f); val w = 358 * ui
            // borde del color de la bendición, fondo morado en degradado y franja a la izquierda
            scene.batch.setColor(bc.r, bc.g, bc.b, 0.5f); a.rounded(scene.batch, x - 1 * ui, y - 1 * ui, w + 2 * ui, h + 2 * ui, 16 * ui)
            scene.batch.setColor(bc.r, bc.g, bc.b, 1f); a.rounded(scene.batch, x, y, 18 * ui, h, 15 * ui)
            scene.batch.setColor(45 / 255f, 37 / 255f, 96 / 255f, 1f); a.rounded(scene.batch, x + 3 * ui, y, w - 3 * ui, h, 14 * ui)
            for (k in 0 until 8) { val f = k / 8f; scene.batch.setColor(21 / 255f, 18 / 255f, 47 / 255f, 0.13f * (k + 1) / 8f * 7f / 7f); a.rounded(scene.batch, x + 3 * ui, y + h * (0.25f + 0.75f * f), w - 3 * ui, h * (0.75f - 0.75f * f), 14 * ui) }
            scene.batch.setColor(Color.WHITE)
            // caja del ícono con aura
            val ix = X(38f); val iy = y + h / 2 - 31 * ui
            scene.batch.setColor(bc.r, bc.g, bc.b, 0.45f); a.rounded(scene.batch, ix - 1 * ui, iy - 1 * ui, 64 * ui, 64 * ui, 17 * ui)
            scene.batch.setColor(8 / 255f, 10 / 255f, 30 / 255f, 0.92f); a.rounded(scene.batch, ix, iy, 62 * ui, 62 * ui, 16 * ui)
            scene.batch.setBlendFunction(com.badlogic.gdx.graphics.GL20.GL_SRC_ALPHA, com.badlogic.gdx.graphics.GL20.GL_ONE)
            scene.batch.setColor(bc.r, bc.g, bc.b, 0.4f); scene.batch.draw(a.glow, ix + 4 * ui, iy + 3 * ui, 54 * ui, 54 * ui)
            scene.batch.setBlendFunction(com.badlogic.gdx.graphics.GL20.GL_SRC_ALPHA, com.badlogic.gdx.graphics.GL20.GL_ONE_MINUS_SRC_ALPHA)
            val fl = kotlin.math.sin(now * 2.6f + i * 2.1f) * 2.5f * ui
            val icon = a.img("art/bendiciones/bless-${c.id}.png")
            if (icon != null) { scene.batch.setColor(0f, 0f, 0f, 0.4f); scene.batch.draw(icon, ix + 3 * ui, iy + 5 * ui + fl, 58 * ui, 58 * ui, 0, 0, icon.width, icon.height, false, true); tex(icon, ix + 2 * ui, iy + 2 * ui + fl, 58 * ui, 58 * ui) }
            // nombre, descripción y si ya la tienes
            val ty = y + h / 2 - th / 2
            text("title", L(c.name, c.nameEn), X(112f), ty + 10 * ui, 16f, WHITE, 0, true)
            para("body", desc, X(112f), ty + 20 * ui, tw, 12.5f, Color(211 / 255f, 205 / 255f, 245 / 255f, 1f))
            if (lv > 0) text("title", L("YA TIENES $lv · SE ACUMULA", "YOU HAVE $lv · STACKS"), X(112f), ty + 32 * ui + dh, 10f, Color(191 / 255f, 238 / 255f, 230 / 255f, 1f), 0, false)
            btns.add(Btn("card:${c.id}", x, y, w, h))
            y += h + 12 * ui
        }
        if (g.rerolls > 0) bigButton("reroll", L("RE-TIRAR (${g.rerolls})", "REROLL (${g.rerolls})"), X(48f), y + 12 * ui, 309 * ui, 46 * ui, Color(0.1f, 0.2f, 0.3f, 1f))
        helpBtn("cards")
    }

}
