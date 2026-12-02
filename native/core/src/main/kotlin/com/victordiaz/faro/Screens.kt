package com.victordiaz.faro

import com.badlogic.gdx.Gdx
import com.badlogic.gdx.graphics.Color
import com.badlogic.gdx.graphics.GL20
import com.badlogic.gdx.graphics.Texture
import com.badlogic.gdx.graphics.glutils.HdpiUtils
import com.badlogic.gdx.utils.Align
import com.badlogic.gdx.utils.JsonReader
import com.badlogic.gdx.utils.JsonValue
import kotlin.math.*

// Pantallas de la app (modos, Arsenal, Colección, Logros, Bestiario, Mercado, ayuda) y HUD de cada modo.

/** Textos cargados de assets/data (exportados del juego web). */
object Texts {
    var help: JsonValue? = null
    var beasts: JsonValue? = null
    fun load() {
        val js = JsonReader()
        val en = js.parse(Gdx.files.internal("data/en.json")); val m = HashMap<String, String>()
        var c = en.child; while (c != null) { m[c.name] = c.asString(); c = c.next }
        Lang.en = m
        help = js.parse(Gdx.files.internal("data/help.json"))
        beasts = js.parse(Gdx.files.internal("data/bestiary.json"))
        val ach = js.parse(Gdx.files.internal("data/achievements.json")); val es = ach.get("es"); val enA = ach.get("en")
        val list = ArrayList<AchDef>()
        for (i in 0 until es.size) {
            val a = es.get(i); val b = enA.get(i)
            fun mapI(v: JsonValue?) = HashMap<String, Int>().also { r -> var x = v?.child; while (x != null) { r[x.name] = x.asInt(); x = x.next } }
            fun mapD(v: JsonValue?) = HashMap<String, Double>().also { r -> var x = v?.child; while (x != null) { r[x.name] = x.asDouble(); x = x.next } }
            fun str(v: JsonValue, k: String) = v.get(k)?.let { if (it.isNull) null else it.asString() }
            list.add(AchDef(a.getString("id"), a.getString("name"), b.getString("name"), a.getString("desc"), b.getString("desc"), a.getInt("reward"),
                mapI(a.get("el")), mapD(a.get("fx")), str(a, "fxText"), str(b, "fxText"), str(a, "gear"), str(a, "title"), str(b, "title")))
        }
        Achs.list = list
    }
    private val NAMES = mapOf("seahorse" to "Caballito sanador", "star" to "Estrella de mar", "lobster" to "Langosta acorazada", "lionfish" to "Pez león", "narwhal" to "Narval",
        "seal" to "Foca", "firefish" to "Pez ígneo", "volturtle" to "Tortuga volcánica", "angler" to "Rape abisal", "ghost" to "Medusa fantasma", "pirate" to "Barco pirata", "raider" to "Bote de abordaje")
    /** Nombre de una criatura del bestiario (si la ficha no lo trae, el de su aviso). */
    fun beastName(b: JsonValue): String = b.get("name")?.takeIf { !it.isNull }?.let { tx(it) } ?: t(NAMES[b.getString("id")] ?: b.getString("id"))
    fun tx(v: JsonValue?): String = if (v == null || v.isNull) "" else if (v.isArray) (if (Lang.code == "en") v.getString(1) else v.getString(0)) else v.asString()
}

/** Imagen de la ficha del bestiario de cada criatura. */
val BEAST_FILE = mapOf("crab" to "cangrejo", "jelly" to "medusa", "sardine" to "sardina", "eel" to "anguila", "puffer" to "pez-globo", "turtle" to "tortuga", "hermit" to "ermitano",
    "seahorse" to "caballito", "star" to "estrella", "lobster" to "langosta", "lionfish" to "pez-leon", "narwhal" to "narval", "seal" to "foca", "firefish" to "pez-igneo",
    "volturtle" to "tortuga-volcanica", "angler" to "rape", "ghost" to "medusa-fantasma", "pirate" to "pirata", "raider" to "abordador", "mega" to "megabarco")

/* ---------- Ayudantes ---------- */
private val GOLD = Color(1f, 0.85f, 0.4f, 1f)
private val CORALC = Color(1f, 0.62f, 0.55f, 1f)
private val GOOD = Color(0.45f, 0.95f, 0.65f, 1f)
private val BAD = Color(1f, 0.5f, 0.5f, 1f)
private val ROW = Color(0.06f, 0.16f, 0.24f, 0.95f)
private val OFF = Color(0.16f, 0.24f, 0.3f, 1f)

/** Texto con salto de línea dentro de un ancho; devuelve la altura usada. */
fun Hud.para(kind: String, s: String, x: Float, y: Float, w: Float, px: Float, c: Color, align: Int = Align.left): Float {
    if (s.isEmpty()) return 0f
    val f = a.font(kind, fontPx(px)); f.color = c
    val gl = f.draw(scene.batch, s, x, y, w, align, true)
    f.color = Color.WHITE
    return gl.height
}
fun Hud.measure(kind: String, s: String, w: Float, px: Float): Float {
    if (s.isEmpty()) return 0f
    val gl = com.badlogic.gdx.graphics.g2d.GlyphLayout(a.font(kind, fontPx(px)), s, Color.WHITE, w, Align.left, true); return gl.height
}
fun Hud.btn(id: String, label: String, x: Float, y: Float, w: Float, h: Float, c: Color, on: Boolean = true, icon: Texture? = null) {
    val (k0, _) = kitFor(c)
    val k = if (!on) "big-sec" else if (k0.startsWith("big")) k0 else "big-sec"
    val dark = k == "big-sec" || k == "big-gold"
    if (!kit(k, x, y, w, h, if (on) 1f else 0.55f)) { panel(x, y, w, h, if (on) c else OFF) }
    var tx = x + w / 2
    if (icon != null) { tex(icon, x + 5 * ui, y + (h - 20 * ui) / 2, 20 * ui, 20 * ui); tx += 10 * ui }
    text("title", label, tx, y + h / 2 - ui, min(13f, h / ui * 0.42f), if (!on) DIM else if (dark) Color(0.9f, 0.95f, 0.98f, 1f) else INK, 1, dark)
    if (on) btns.add(Hud.Btn(id, x, y, w, h))
}
fun Hud.tabs(prefix: String, names: List<String>, sel: Int, y: Float) {
    // .seg de la web: canal oscuro y la pestaña elegida en relieve
    val x0 = (vw - 405 * ui) / 2 + 29 * ui; val tw = 348 * ui / names.size; val h = 38 * ui
    if (!kit("seg", x0, y, 348 * ui, h)) panel(x0, y, 348 * ui, h, Color(0.08f, 0.17f, 0.24f, 1f))
    for ((i, n) in names.withIndex()) {
        val x = x0 + i * tw
        if (i == sel) kit("seg-on", x + 3 * ui, y + 3 * ui, tw - 6 * ui, h - 6 * ui)
        text("title", n, x + tw / 2, y + h / 2, if (names.size > 4) 8.5f else 12.5f, if (i == sel) WHITE else Color(0.62f, 0.72f, 0.8f, 1f), 1, false)
        btns.add(Hud.Btn("$prefix$i", x, y, tw, h))
    }
}
/** Lista con desplazamiento vertical: dibuja con `y - vscroll` y recorta lo que queda fuera. */
fun Hud.listBegin(top: Float) { listTop = top; scene.batch.flush(); HdpiUtils.glScissor(0, 0, vw.toInt(), max(0, (vh - top).toInt())); Gdx.gl.glEnable(GL20.GL_SCISSOR_TEST) }
fun Hud.listEnd(contentH: Float) { scene.batch.flush(); Gdx.gl.glDisable(GL20.GL_SCISSOR_TEST); vmax = max(0f, contentH - (vh - listTop) + 90 * ui); vscroll = vscroll.coerceIn(0f, vmax) }
/** Botón dentro de la lista: solo cuenta si se ve. */
fun Hud.lbtn(id: String, x: Float, y: Float, w: Float, h: Float) { if (y + h > listTop) btns.add(Hud.Btn(id, x, max(y, listTop), w, h - max(0f, listTop - y))) }
fun Hud.helpBtn(screen: String) {
    val s = 36 * ui; val x = vw - s - 12 * ui; val y = 13 * ui
    val img = a.img("art/ui/boton-ayuda.png")
    if (img != null) tex(img, x, y, s, s) else { panel(x, y, s, s, GLASS); text("title", "?", x + s / 2, y + s / 2, 18f, WHITE, 1) }
    btns.add(Hud.Btn("help:$screen", x, y, s, s))
}

/** Botón de habilidad pintado que se llena de color al recargarse (gris → color desde abajo). */
fun Hud.abil(id: String, path: String, label: String, x: Float, y: Float, s: Float, p0: Float, now: Float, armed: Boolean = false, cdText: String = "") {
    val p = p0.coerceIn(0f, 1f); val ready = p >= 1f
    val img = a.img(path); val b = scene.batch
    val bob = if (ready) sin(now * 3) * 2 * ui else 0f
    if (ready || armed) { b.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); b.setColor(if (armed) Color(0.3f, 1f, 0.9f, 0.6f) else Color(1f, 0.85f, 0.45f, 0.35f + 0.15f * sin(now * 4))); b.draw(a.glow, x - s * 0.3f, y - s * 0.3f + bob, s * 1.6f, s * 1.6f); b.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA) }
    if (img != null) {
        b.setColor(0.35f, 0.38f, 0.42f, 0.9f); b.draw(img, x, y + bob, s, s, 0, 0, img.width, img.height, false, true)
        if (p > 0) { val ph = (img.height * p).toInt(); b.setColor(1f, 1f, 1f, 1f); b.draw(img, x, y + bob + s * (1 - p), s, s * p, 0, img.height - ph, img.width, ph, false, true) }
        b.setColor(Color.WHITE)
    } else {
        panel(x, y, s, s, Color(0.05f, 0.12f, 0.18f, 0.85f))
        if (p > 0f) { b.setColor(1f, 0.85f, 0.35f, if (ready) 1f else 0.7f); a.rounded(b, x, y + s * (1 - p), s, s * p, 10f * ui); b.setColor(Color.WHITE) }
    }
    // segundos que faltan (como el <em> de la web), con borde oscuro
    if (cdText.isNotEmpty()) { for ((dx, dy) in listOf(-1 to 0, 1 to 0, 0 to -1, 0 to 1)) text("title", cdText, x + s / 2 + dx * 1.5f * ui, y + s / 2 + dy * 1.5f * ui, 22f, Color(0f, 0f, 0f, 0.85f), 1, false); text("title", cdText, x + s / 2, y + s / 2, 22f, WHITE, 1, false) }
    val lw = measureW("title", label, 8f) + 14 * ui
    pill(x + s / 2 - lw / 2, y + s + 0 * ui, lw, 13 * ui, Color(0.04f, 0.06f, 0.09f, 0.92f), Color(1f, 1f, 1f, 0.14f))
    text("title", label, x + s / 2, y + s + 6.5f * ui, 8f, if (ready) WHITE else DIM, 1)
    btns.add(Hud.Btn(id, x, y, s, s + 10 * ui))
}
private fun gearIcon(a: Assets, id: String): Texture? = if (id.startsWith("c-")) a.img("art/bendiciones/bless-${id.substring(2)}.png") else a.img("art/arsenal/gear-$id.png")

/* ---------- Modos ---------- */
fun costaKey(zi: Int) = if (zi > 0) "costa-$zi" else "costa"
/** Un mundo de la Costa se abre al ganar la Costa del mundo anterior y llegar a ese mundo en la campaña. */
fun Hud.costaOpen(sv: Save, zi: Int) = UNLOCK_ALL || if (zi == 0) sv.unlocked(MODES.first { it.id == "costa" }.unlock) else (sv.modes[costaKey(zi - 1) + "*"] ?: 0) > 0 && sv.levelUnlocked(zi, 1)
fun Hud.drawModes(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val ox = (vw - 405 * ui) / 2
    fun X(v: Float) = ox + v * ui
    val dim = Color(0.66f, 0.74f, 0.82f, 1f)
    val top = 84 * ui; listBegin(top)
    var y = 92 * ui - vscroll
    y += para("body", L("Aventuras distintas que se abren a medida que avanzas en la campaña.", "Different adventures that open up as you progress in the campaign."), X(40f), y, 326 * ui, 13.5f, Color(0.8f, 0.86f, 0.92f, 1f), 1) + 12 * ui
    for (m in MODES) {
        val open = sv.unlocked(m.unlock)
        val desc = if (open) t(m.desc) else L("Supera el nivel ", "Beat level ") + m.unlock.split("-").let { "${it[0].toInt() + 1}-${it[1]}" } + L(" para abrirlo", " to unlock it")
        val rec = sv.modes[m.id] ?: if (m.id == "endless") sv.zoneBest.values.maxOrNull() ?: 0 else 0
        val dh = measure("body", desc, 190 * ui, 12f)
        val h = max(92 * ui, 52 * ui + dh + (if (rec > 0) 18 * ui else 0f))
        kit("card", X(29f), y, 348 * ui, h, if (open) 1f else 0.55f)
        tex(a.img("art/ui/modo-${m.id}.png"), X(39f), y + h / 2 - 28 * ui, 56 * ui, 56 * ui, if (open) 1f else 0.35f)
        text("title", t(m.name), X(103f), y + 18 * ui, 15f, if (open) WHITE else dim)
        MODE_GEAR[m.id]?.let {
            // como la web: el ícono pintado de lo que fabrica (brújula, timón, provisiones, plano...)
            val ic = mapOf("travesia" to "ic-brujula", "asedio" to "ic-timon", "escolta" to "ic-provisiones", "costa" to "ic-plano")[m.id]?.let { n -> a.img("art/ui/$n.png") }
            var tx = X(103f); if (ic != null) { tex(ic, tx, y + 29 * ui, 15 * ui, 15 * ui); tx += 18 * ui }
            text("bold", L("Fabrica: ", "Makes: ") + t(it), tx, y + 36 * ui, 11.5f, Color(0.4f, 0.9f, 0.82f, 1f), 0, false)
        }
        para("body", desc, X(103f), y + 46 * ui, 190 * ui, 12f, dim)
        if (rec > 0) text("bold", L("Récord: ", "Best: ") + (if (m.id == "travesia") "$rec%" else rec.toString()), X(103f), y + 54 * ui + dh, 11f, Color(1f, 0.82f, 0.4f, 1f), 0, false)
        if (open) { bigButton("", L("JUGAR", "PLAY"), X(303f), y + h / 2 - 19 * ui, 64 * ui, 38 * ui, TEAL); lbtn("mode:${m.id}", X(29f), y, 348 * ui, h) }
        else lockIcon(X(335f), y + h / 2, 22 * ui, dim)
        y += h + 9 * ui
        if (m.id == "costa" && open) {
            // Un mundo por jefe: elige contra cuál defiendes la muralla
            for ((zi, z) in ZONES.withIndex()) {
                val ok = costaOpen(sv, zi); val st = sv.modes[costaKey(zi) + "*"] ?: 0
                val cx = X(48f + zi * 62f); val s = 52 * ui
                if (zi == costaZi) { disc(cx + s / 2, y + s / 2, s / 2 + 4 * ui, TEAL) }
                tex(a.portraitRound(z.id), cx, y, s, s, if (ok) 1f else 0.3f)
                if (!ok) lockIcon(cx + s / 2, y + s / 2, 18 * ui, WHITE)
                if (st > 0) text("bold", "★".repeat(st), cx + s / 2, y + s + 6 * ui, 10f, GOLD, 1, false)
                lbtn("cw:$zi", cx - 4 * ui, y - 4 * ui, s + 8 * ui, s + 8 * ui)
            }
            y += 66 * ui
            text("bold", L("Mundo: ", "World: ") + L(ZONES[costaZi].name, ZONES[costaZi].nameEn) + " · " + L("jefe: ", "boss: ") + ZONES[costaZi].boss, X(203f), y, 11.5f, dim, 1, false)
            y += 18 * ui
        }
    }
    btns.removeAll { it.id.isEmpty() }
    listEnd(y + vscroll - top)
    backY = y
    topBar(sv, L("MODOS DE JUEGO", "GAME MODES")); helpBtn("modes")
}

/* ---------- Arsenal ---------- */
/** Caja de borde punteado (ranura libre de la web, .aslot). */
fun Hud.measureW(font: String, s: String, px: Float): Float { gl.setText(a.font(font, fontPx(px)), s); return gl.width }
fun Hud.dashedBox(x: Float, y: Float, w: Float, h: Float, c: Color) {
    scene.batch.setColor(1f, 1f, 1f, 0.03f); a.rounded(scene.batch, x, y, w, h, 14 * ui)
    scene.batch.setColor(c)
    val step = 7 * ui; val d = 1.6f * ui; val r = 12 * ui
    var t = r; while (t < w - r) { scene.batch.draw(a.white, x + t, y, step * 0.55f, d); scene.batch.draw(a.white, x + t, y + h - d, step * 0.55f, d); t += step }
    t = r; while (t < h - r) { scene.batch.draw(a.white, x, y + t, d, step * 0.55f); scene.batch.draw(a.white, x + w - d, y + t, d, step * 0.55f); t += step }
    for (k in 0 until 4) { val cx = if (k % 2 == 0) x + r else x + w - r; val cy = if (k < 2) y + r else y + h - r
        for (j in 0..4) { val an = (k.let { if (it == 0) PI else if (it == 1) 1.5 * PI else if (it == 2) 0.5 * PI else 0.0 }) + j * PI / 2 / 4
            if (j % 2 == 0) scene.batch.draw(a.white, (cx + cos(an) * (r - d / 2)).toFloat() - d / 2, (cy + sin(an) * (r - d / 2)).toFloat() - d / 2, d * 1.4f, d * 1.4f) } }
    scene.batch.setColor(Color.WHITE)
}
fun Hud.drawArsenal(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val gs = sv.gear; val far = fareroFor(sv.xp)
    val ox = (vw - 405 * ui) / 2
    fun X(v: Float) = ox + v * ui
    val kinds = listOf(GKind.RELIC, GKind.TOOL, GKind.PROV, GKind.PLAN, GKind.CARD)
    val names = listOf(L("RELIQUIAS", "RELICS"), L("HERRAMIENTAS", "TOOLS"), L("PROVISIONES", "SUPPLIES"), L("PLANOS", "PLANS"), L("CARTAS", "CARDS"))
    val k = kinds[arsTab]
    val dim = Color(0.66f, 0.74f, 0.82f, 1f)
    val top = 84 * ui
    listBegin(top)
    var y = 90 * ui - vscroll
    y += para("body", L("Equipo para la campaña y los modos. Cada modo fabrica un tipo de equipo.", "Gear for the campaign and modes. Each mode makes one kind of gear."), X(40f), y, 326 * ui, 13f, dim, 1) + 10 * ui
    tabs("ars", names, arsTab, y)
    for ((i, kk) in kinds.withIndex()) if (i != arsTab && newCount(gs, kk) > 0) { val tw = 348 * ui / kinds.size; disc(X(29f) + (i + 1) * tw - 9 * ui, y + 8 * ui, 4.5f * ui, Color(1f, 0.3f, 0.43f, 1f)) }
    btns.removeAll { it.id.startsWith("ars") && it.y < top }
    y += 50 * ui
    // ranuras de lo que llevas puesto
    if (k != GKind.PLAN) {
        val slots: List<Pair<String?, String>> = when (k) {
            GKind.RELIC -> (0 until 3).map { i -> (if (i < relicSlots(far)) gs.relics.getOrNull(i) else null) to (if (i < relicSlots(far)) L("Libre", "Empty") else L("Farero nivel 10", "Keeper level 10")) }
            GKind.TOOL -> (0 until TOOL_SLOTS).map { i -> gs.tools.getOrNull(i) to L("Libre", "Empty") }
            GKind.PROV -> listOf((if (gs.use != null && (gs.prov[gs.use!!] ?: 0) > 0) gs.use else null) to L("Ninguna", "None"))
            else -> (0 until 3).map { i -> (if (i < cardSlots(far)) gs.cards.getOrNull(i) else null) to (if (i < cardSlots(far)) L("Libre", "Empty") else L("Farero nivel ${if (i == 1) 5 else 15}", "Keeper level ${if (i == 1) 5 else 15}")) }
        }
        val sw = 100 * ui; val gap = 8 * ui; val tot = slots.size * sw + (slots.size - 1) * gap
        for ((i, sl) in slots.withIndex()) {
            val x = vw / 2 - tot / 2 + i * (sw + gap); val d = sl.first?.let { gearDef(it) }
            if (d == null) { dashedBox(x, y, sw, 64 * ui, Color(1f, 1f, 1f, 0.25f)); text("title", "+", x + sw / 2, y + 22 * ui, 20f, dim, 1, false); text("body", sl.second, x + sw / 2, y + 46 * ui, 10f, dim, 1, false) }
            else {
                val rc = d.rarity?.let { Col.parse(it.col) } ?: TEAL
                scene.batch.setColor(1f, 1f, 1f, 0.05f); a.rounded(scene.batch, x, y, sw, 64 * ui, 14 * ui); scene.batch.setColor(Color.WHITE)
                dashedBox(x, y, sw, 64 * ui, rc)
                tex(gearIcon(a, d.id), x + sw / 2 - 17 * ui, y + 6 * ui, 34 * ui, 34 * ui)
                val extra = if (d.kind == GKind.PROV) " ×${gs.prov[d.id] ?: 0}" else " · " + L("Nv ", "Lv ") + (gs.own[d.id] ?: 0)
                para("body", d.name + extra, x + 3 * ui, y + 44 * ui, sw - 6 * ui, 9.5f, Color(0.9f, 0.98f, 1f, 1f), 1)
            }
        }
        y += 76 * ui
    }
    // nota: dónde se consigue y fragmentos
    val src = when (k) { GKind.RELIC -> L("Travesía", "Voyage"); GKind.TOOL -> L("Asedio pirata", "Pirate siege"); GKind.PROV -> L("Escolta", "Escort"); GKind.PLAN -> L("Modo Costa", "Coast mode"); else -> L("Aguante", "Endurance") }
    val note = (if (k == GKind.PLAN) L("Los planos siempre están activos. ", "Plans are always active. ") else "") + L("Se consiguen en ", "Found in ") + src +
        (if (k == GKind.RELIC) L(" · las legendarias las sueltan los jefes", " · legendaries drop from bosses") else "") +
        (if (k == GKind.CARD) L(" · empiezas cada partida con las cartas del mazo ya activas", " · you start every run with your deck cards already active") else "") +
        "\n✦ ${gs.frag} " + L("fragmentos · se consiguen en Infinito y suben de nivel cualquier pieza", "shards · earned in Endless, they level up any piece")
    y += para("body", note, X(36f), y, 334 * ui, 12f, dim, 1) + 12 * ui
    val items = GEAR.filter { it.kind == k }
    for (d in items) {
        val lv = gs.own[d.id] ?: 0; val cnt = gs.prov[d.id] ?: 0
        val have = if (k == GKind.PROV) cnt > 0 else lv > 0
        val on = when (k) { GKind.RELIC -> d.id in gs.relics.take(relicSlots(far)); GKind.TOOL -> d.id in gs.tools.take(TOOL_SLOTS); GKind.CARD -> d.id in gs.cards.take(cardSlots(far)); GKind.PROV -> gs.use == d.id; else -> have }
        val rc = d.rarity?.let { Col.parse(it.col) } ?: Color(0.5f, 0.94f, 0.88f, 1f)
        val how = if (!have) (if (d.boss >= 0) L("Lo suelta el jefe de ", "Dropped by the boss of ") + L(ZONES[d.boss].name, ZONES[d.boss].nameEn) else L("Aún no lo tienes", "Not found yet")) else ""
        val cardTxt = if (d.kind == GKind.CARD && have) "\n" + L("Empiezas con ${cardStart(lv)} ${if (cardStart(lv) > 1) "niveles" else "nivel"} de esta bendición", "You start with ${cardStart(lv)} level${if (cardStart(lv) > 1) "s" else ""} of this blessing") else ""
        val body = d.desc + cardTxt
        val bw = 210 * ui
        val dh = measure("body", body, bw, 12f) + (if (how.isNotEmpty()) 18 * ui else 0f)
        val h = max(70 * ui, 46 * ui + dh)
        val al = if (have) 1f else 0.55f
        kit(if (on && have) "card-sel" else "card", X(29f), y, 348 * ui, h, al)
        scene.batch.setColor(rc.r, rc.g, rc.b, al); scene.batch.draw(a.white, X(30f), y + 8 * ui, 3 * ui, h - 16 * ui); scene.batch.setColor(Color.WHITE)
        tex(gearIcon(a, d.id), X(40f), y + h / 2 - 20 * ui, 40 * ui, 40 * ui, if (have) 1f else 0.45f)
        text("title", d.name, X(90f), y + 18 * ui, 14f, Color(1f, 1f, 1f, al), 0, true)
        val tag = listOfNotNull(d.rarity?.let { t(it.es) }, if (k == GKind.PROV) "×$cnt" else if (have) L("Nv $lv/3", "Lv $lv/3") else null).joinToString(" · ")
        text("bold", tag, X(90f), y + 34 * ui, 10.5f, Color(rc.r, rc.g, rc.b, al), 0, false)
        if (d.id in gs.nuevo) {
            gl.setText(a.font("bold", fontPx(10.5f)), tag); val nx = X(90f) + gl.width + 8 * ui
            pill(nx, y + 27 * ui, 46 * ui, 15 * ui, Color(1f, 0.3f, 0.43f, 1f), Color(1f, 0.82f, 0.4f, 0.9f))
            text("title", L("NUEVO", "NEW"), nx + 23 * ui, y + 35 * ui, 9.5f, Color.WHITE, 1, false)
        }
        var by = y + 44 * ui + para("body", body, X(90f), y + 44 * ui, bw, 12f, Color(dim.r, dim.g, dim.b, al))
        if (how.isNotEmpty()) { lockIcon(X(96f), by + 8 * ui, 12 * ui, Color(dim.r, dim.g, dim.b, al)); text("body", how, X(106f), by + 8 * ui, 11.5f, Color(dim.r, dim.g, dim.b, al), 0, false) }
        // botones a la derecha (apilados)
        val fc = if (have) forgeCost(d, lv) else null
        var byy = y + 12 * ui
        if (fc != null) { val can = gs.frag >= fc; cardButton(null, X(287f), byy, 82 * ui, 30 * ui, can, Color(0.56f, 0.85f, 1f, 1f)); text("title", "✦ $fc " + L("MEJORAR", "UPGRADE"), X(328f), byy + 15 * ui, 9.5f, if (can) INK else Color(0.08f, 0.16f, 0.2f, 0.9f), 1, false); if (can) lbtn("forge:${d.id}", X(287f), byy, 82 * ui, 30 * ui); byy += 36 * ui }
        if (have && k != GKind.PLAN) {
            kit(if (on) "big" else "big-blue", X(287f), byy, 82 * ui, 30 * ui)
            text("title", if (on) L("QUITAR", "REMOVE") else L("EQUIPAR", "EQUIP"), X(328f), byy + 15 * ui, 11.5f, INK, 1, false)
            lbtn("equip:${d.id}", X(287f), byy, 82 * ui, 30 * ui)
        }
        y += h + 9 * ui
    }
    listEnd(y + vscroll - top)
    backY = y
    topBar(sv, L("ARSENAL", "ARSENAL")); helpBtn("arsenal")
}

/* ---------- Colección ---------- */
fun Hud.drawColl(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val c = sv.coll
    val ox = (vw - 405 * ui) / 2
    fun X(v: Float) = ox + v * ui
    val dim = Color(0.66f, 0.74f, 0.82f, 1f)
    if (collTab > 1) collTab = 1
    val top = 84 * ui
    listBegin(top)
    var y = 90 * ui - vscroll
    fun faroTex(id: String) = a.faroOwn[id]?.tex ?: scene.skinTex(id) ?: a.faro.tex
    fun drawFaro(id: String, cx: Float, yy: Float, h: Float, al: Float) { val w = h * 78f / 223f; tex(faroTex(id), cx - w / 2, yy, w, h, al) }
    fun pips(lv: Int, cx: Float, yy: Float) { for (k in 0 until 3) { scene.batch.setColor(if (k < lv) Color(1f, 0.7f, 0.36f, 1f) else Color(1f, 1f, 1f, 0.15f)); a.rounded(scene.batch, cx - 25 * ui + k * 17 * ui, yy, 14 * ui, 5 * ui, 2.5f * ui) }; scene.batch.setColor(Color.WHITE) }
    // pestañas con contador
    kit("seg", X(29f), y, 348 * ui, 50 * ui)
    for (i in 0 until 2) {
        val have = if (i == 0) FAROS.count { (c.faros[it.id] ?: 0) > 0 } else BULBS.count { (c.bulbs[it.id] ?: 0) > 0 }
        val tot = if (i == 0) FAROS.size else BULBS.size
        val x = X(29f + i * 174f)
        if (i == collTab) kit("seg-on", x + 4 * ui, y + 4 * ui, 166 * ui, 42 * ui)
        text("title", if (i == 0) L("FAROS", "LIGHTHOUSES") else L("BOMBILLAS", "BULBS"), x + 87 * ui, y + 17 * ui, 12.5f, if (i == collTab) WHITE else Color(0.7f, 0.78f, 0.85f, 1f), 1, false)
        text("body", "$have/$tot", x + 87 * ui, y + 35 * ui, 10.5f, dim, 1, false)
        lbtn("coll$i", x, y, 174 * ui, 50 * ui)
    }
    y += 62 * ui
    // lo que tienes puesto y su efecto
    val fo = if ((c.faros[sv.skin] ?: 0) > 0) sv.skin else "clasico"; val bo = if ((c.bulbs[sv.beam] ?: 0) > 0) sv.beam else "calida"
    val tot = collBonus(c, fo, bo, Bonus()); val lines = fxLines(tot)
    val eqH = 74 * ui + max(1, (lines.size + 1) / 2) * 18 * ui
    kit("card", X(29f), y, 348 * ui, eqH)
    drawFaro(fo, X(59f), y + 14 * ui, 44 * ui, 1f)
    text("body", L("TU FARO", "YOUR LIGHTHOUSE"), X(87f), y + 24 * ui, 10f, dim, 0, false)
    text("title", FAROS.first { it.id == fo }.name, X(87f), y + 42 * ui, 13f, WHITE)
    tex(a.img("art/coleccion/bulb-$bo.png"), X(208f), y + 14 * ui, 34 * ui, 34 * ui)
    text("body", L("TU BOMBILLA", "YOUR BULB"), X(255f), y + 24 * ui, 10f, dim, 0, false)
    text("title", BULBS.first { it.id == bo }.name, X(255f), y + 42 * ui, 13f, WHITE)
    var lx = X(40f); var ly = y + 64 * ui
    if (lines.isEmpty()) { val tx = L("Sin efectos: equilibrado", "No effects: balanced"); gl.setText(a.font("body", fontPx(11.5f)), tx); scene.batch.setColor(1f, 1f, 1f, 0.06f); a.rounded(scene.batch, lx, ly, gl.width + 16 * ui, 20 * ui, 10 * ui); scene.batch.setColor(Color.WHITE); text("body", tx, lx + 8 * ui, ly + 10 * ui, 11.5f, dim, 0, false) }
    for ((s2, good) in lines) {
        gl.setText(a.font("body", fontPx(11f)), s2); val w = gl.width + 14 * ui
        if (lx + w > X(370f)) { lx = X(40f); ly += 24 * ui }
        scene.batch.setColor(if (good) Color(0.3f, 0.85f, 0.6f, 0.14f) else Color(1f, 0.45f, 0.4f, 0.14f)); a.rounded(scene.batch, lx, ly, w, 20 * ui, 10 * ui); scene.batch.setColor(Color.WHITE)
        text("body", s2, lx + 7 * ui, ly + 10 * ui, 11f, if (good) GOOD else BAD, 0, false); lx += w + 6 * ui
    }
    y += eqH + 10 * ui
    // inventario de elementos (bombillas)
    if (collTab == 1) {
        text("title", L("Elementos", "Elements"), X(36f), y + 8 * ui, 13f, WHITE, 0, false)
        y += 20 * ui
        for ((i, e) in ELEMENTS.withIndex()) {
            val x = X(33f + (i % 7) * 49f); val yy = y + (i / 7) * 46 * ui; val n = c.el[e.id] ?: 0
            tex(a.img("art/coleccion/el-${e.id}.png"), x + 6 * ui, yy, 30 * ui, 30 * ui, if (n > 0) 1f else 0.3f)
            text("title", "$n", x + 34 * ui, yy + 30 * ui, 10.5f, if (e.rare) Color(1f, 0.8f, 0.4f, if (n > 0) 1f else 0.5f) else Color(1f, 1f, 1f, if (n > 0) 1f else 0.4f), 2)
            lbtn("help:el-${e.id}", x, yy, 46 * ui, 40 * ui)
        }
        y += ((ELEMENTS.size + 6) / 7) * 46 * ui + 8 * ui
    }
    // rejilla 3×N
    val ids = if (collTab == 0) FAROS.map { it.id } else BULBS.map { it.id }
    if (csel == null || csel !in ids) csel = if (collTab == 0) fo else bo
    for ((i, id) in ids.withIndex()) {
        val x = X(29f + (i % 3) * 119.5f); val yy = y + (i / 3) * 133 * ui
        val lv = if (collTab == 0) c.faros[id] ?: 0 else c.bulbs[id] ?: 0
        val on = if (collTab == 0) fo == id else bo == id
        val ready = collTab == 1 && lv < 3 && BULBS.first { it.id == id }.recipe.isNotEmpty() && canPay(c, recipeFor(BULBS.first { it.id == id }, lv + 1))
        if (id == csel) { scene.batch.setColor(1f, 1f, 1f, 1f); a.rounded(scene.batch, x - 3 * ui, yy - 3 * ui, 116 * ui, 130 * ui, 18 * ui); scene.batch.setColor(Color.WHITE) }
        kit(if (id == csel || on) "card-sel" else "card", x, yy, 110 * ui, 124 * ui, if (lv > 0 || ready) 1f else 0.8f)
        if (collTab == 0) drawFaro(id, x + 55 * ui, yy + 10 * ui, 62 * ui, if (lv > 0) 1f else 0.4f)
        else tex(a.img("art/coleccion/bulb-$id.png"), x + 55 * ui - 29 * ui, yy + 10 * ui, 58 * ui, 58 * ui, if (lv > 0) 1f else 0.4f)
        val nm = if (collTab == 0) FAROS.first { it.id == id }.name else BULBS.first { it.id == id }.name
        text("title", nm, x + 55 * ui, yy + 88 * ui, if (nm.length > 16) 10.5f else 12f, if (lv > 0) WHITE else Color(0.75f, 0.8f, 0.85f, 1f), 1)
        if (lv > 0) pips(lv, x + 55 * ui, yy + 104 * ui)
        else if (ready) text("title", L("¡Fabrícala!", "Craft it!"), x + 55 * ui, yy + 107 * ui, 10.5f, TEAL, 1, false)
        else lockIcon(x + 55 * ui, yy + 107 * ui, 13 * ui, Color(1f, 0.8f, 0.3f, 0.9f))
        if (on) { disc(x + 92 * ui, yy + 17 * ui, 10 * ui, TEAL); text("title", "✓", x + 92 * ui, yy + 16 * ui, 12f, INK, 1, false) }
        lbtn("csel:$id", x, yy, 110 * ui, 124 * ui)
    }
    y += ((ids.size + 2) / 3) * 133 * ui + 4 * ui
    // ficha del elegido
    val id = csel!!
    val lv = if (collTab == 0) c.faros[id] ?: 0 else c.bulbs[id] ?: 0
    val good = if (collTab == 0) FAROS.first { it.id == id }.good else BULBS.first { it.id == id }.good
    val bad = if (collTab == 0) FAROS.first { it.id == id }.bad else BULBS.first { it.id == id }.bad
    val nowL = fxLines(fxOf(good, bad, max(1, lv)))
    val nextL = if (lv in 1..2 && id != "clasico" && id != "calida") fxLines(fxOf(good, bad, lv + 1)) else emptyList()
    val dy0 = y
    var dy = y + 16 * ui
    // contenido (se dibuja después de la tarjeta: primero se mide)
    val f = FAROS.firstOrNull { it.id == id }; val B = BULBS.firstOrNull { it.id == id }
    val trialLine = if (collTab == 0 && f?.trial != null && (c.trials[id] ?: 0) < 3) {
        val T = f.trial!!; val tier = nextTier(c, id); val sp = trialSpec(f, tier); val nm = TRIAL_NAMES[T.type]?.let { L(it.first, it.second) } ?: ""
        if (sv.levelUnlocked(T.zi, 3)) L("Hunde ${sp.n} $nm", "Sink ${sp.n} $nm") + (if (T.hpMin > 0) L(" con el faro sobre ${Math.round(T.hpMin * 100)}% de vida", " keeping over ${Math.round(T.hpMin * 100)}% health") else "") + " · " + L(ZONES[T.zi].name, ZONES[T.zi].nameEn)
        else L("Se abre al llegar al nivel ${T.zi + 1}-3", "Opens when you reach level ${T.zi + 1}-3")
    } else null
    val rec = if (collTab == 1 && B != null && B.recipe.isNotEmpty() && lv < 3) recipeFor(B, lv + 1) else null
    val h = 96 * ui + max(1, nowL.size) * 18 * ui + (if (nextL.isNotEmpty()) 24 * ui + nextL.size * 18 * ui else 0f) + (if (trialLine != null) 62 * ui else 0f) + (if (rec != null) 70 * ui else 0f) + 56 * ui
    kit("card-sel", X(29f), dy0, 348 * ui, h)
    if (collTab == 0) drawFaro(id, X(72f), dy, 62 * ui, if (lv > 0) 1f else 0.45f) else tex(a.img("art/coleccion/bulb-$id.png"), X(44f), dy, 58 * ui, 58 * ui, if (lv > 0) 1f else 0.45f)
    text("title", if (collTab == 0) f!!.name else B!!.name, X(113f), dy + 16 * ui, 19f, WHITE)
    text("body", if (lv > 0) L("Nivel $lv / 3", "Level $lv / 3") else L("Sin conseguir", "Not owned"), X(113f), dy + 38 * ui, 12.5f, dim, 0, false)
    if (lv > 0) pips(lv, X(138f), dy + 52 * ui)
    dy += 74 * ui
    if (nowL.isEmpty()) { text("body", L("Sin efectos", "No effects"), X(45f), dy, 13f, dim, 0, false); dy += 18 * ui }
    for ((s2, g2) in nowL) { text("body", s2, X(45f), dy, 13f, if (g2) GOOD else BAD, 0, false); dy += 18 * ui }
    if (nextL.isNotEmpty()) { dy += 6 * ui; text("body", L("En el nivel ${lv + 1}:", "At level ${lv + 1}:"), X(45f), dy, 11.5f, dim, 0, false); dy += 18 * ui; for ((s2, g2) in nextL) { text("body", s2, X(45f), dy, 12f, if (g2) Color(0.5f, 0.85f, 0.7f, 1f) else Color(1f, 0.6f, 0.55f, 1f), 0, false); dy += 18 * ui } }
    if (trialLine != null) {
        dy += 6 * ui; scene.batch.setColor(0f, 0f, 0f, 0.25f); a.rounded(scene.batch, X(41f), dy, 324 * ui, 52 * ui, 12 * ui); scene.batch.setColor(Color.WHITE)
        text("body", L("Prueba del faro · nivel ${nextTier(c, id)}", "Lighthouse trial · level ${nextTier(c, id)}"), X(51f), dy + 13 * ui, 11f, dim, 0, false)
        para("body", trialLine, X(51f), dy + 22 * ui, 304 * ui, 12f, WHITE); dy += 56 * ui
    }
    if (rec != null) {
        dy += 6 * ui; scene.batch.setColor(0f, 0f, 0f, 0.25f); a.rounded(scene.batch, X(41f), dy, 324 * ui, 62 * ui, 12 * ui); scene.batch.setColor(Color.WHITE)
        text("body", if (lv > 0) L("Receta para subir al nivel ${lv + 1}", "Recipe for level ${lv + 1}") else L("Receta para fabricarla", "Recipe to craft it"), X(51f), dy + 13 * ui, 11f, dim, 0, false)
        var rx = X(51f)
        for ((e, n) in rec) { val have = c.el[e] ?: 0; tex(a.img("art/coleccion/el-$e.png"), rx, dy + 26 * ui, 28 * ui, 28 * ui); text("title", "$have/$n", rx + 32 * ui, dy + 40 * ui, 12f, if (have >= n) GOOD else BAD, 0, false); rx += 84 * ui }
        dy += 66 * ui
    }
    // acciones
    val acts = ArrayList<Triple<String, String, Boolean>>()
    val on = if (collTab == 0) fo == id else bo == id
    if (lv > 0) acts.add(Triple(if (collTab == 0) "skin:$id" else "beam:$id", if (on) L("EN USO", "IN USE") else L("EQUIPAR", "EQUIP"), !on))
    if (collTab == 0 && f?.trial != null && (c.trials[id] ?: 0) < 3 && sv.levelUnlocked(f.trial!!.zi, 3)) acts.add(Triple("trial:$id:${nextTier(c, id)}", (if (lv > 0) L("MEJORAR EN PRUEBA ", "UPGRADE IN TRIAL ") else L("JUGAR PRUEBA ", "PLAY TRIAL ")) + nextTier(c, id), true))
    if (rec != null) acts.add(Triple("craft:$id", if (lv > 0) L("MEJORAR", "UPGRADE") else L("FABRICAR", "CRAFT"), canPay(c, rec)))
    if (acts.isNotEmpty()) {
        val bw = (324f - (acts.size - 1) * 8f) / acts.size
        for ((k, ac) in acts.withIndex()) {
            val bx = X(41f + k * (bw + 8f)); val go = !ac.first.startsWith("skin") && !ac.first.startsWith("beam")
            if (ac.third) kit(if (go) "big" else "big-blue", bx, dy + 6 * ui, bw * ui, 40 * ui) else { scene.batch.setColor(0.2f, 0.3f, 0.36f, 0.7f); a.rounded(scene.batch, bx, dy + 6 * ui, bw * ui, 40 * ui, 12 * ui); scene.batch.setColor(Color.WHITE) }
            text("title", ac.second, bx + bw * ui / 2, dy + 26 * ui, if (ac.second.length > 14) 11f else 13f, if (ac.third) INK else Color(0.6f, 0.68f, 0.75f, 1f), 1, false)
            if (ac.third) lbtn(ac.first, bx, dy + 6 * ui, bw * ui, 40 * ui)
        }
    }
    y = dy0 + h
    listEnd(y + vscroll - top)
    backY = y
    topBar(sv, L("COLECCIÓN", "COLLECTION")); helpBtn(if (collTab == 0) "trials" else "coll")
}

/* ---------- Logros ---------- */
private val TIER_COL = listOf(Col.parse("#d6905e"), Col.parse("#c9d6e6"), Col.parse("#3fd7c4"), Col.parse("#c084fc"))
private fun achTier(r: Int) = if (r <= 15) 0 else if (r <= 25) 1 else if (r <= 50) 2 else 3
fun Hud.drawAchs(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val ox = (vw - 405 * ui) / 2
    fun X(v: Float) = ox + v * ui
    val dim = Color(0.66f, 0.74f, 0.82f, 1f)
    val top = 84 * ui
    listBegin(top)
    var y = 92 * ui - vscroll
    val rows = Achs.list.map { a2 -> val (v, g) = achProg(a2.id, sv); Triple(a2, v, g) }
    val done = rows.filter { it.first.id in sv.ach && it.first.id !in sv.achClaim }; val claim = rows.filter { it.first.id in sv.achClaim }
    val todo = rows.filter { it.first.id !in sv.ach }.sortedByDescending { min(1f, it.second.toFloat() / it.third) }
    val earned = done.sumOf { it.first.reward }; val total = rows.sumOf { it.first.reward }
    // cabecera con anillo
    val titles = Achs.list.filter { it.id in sv.ach && it.titleEs != null }
    val hh = if (titles.isNotEmpty()) 128 * ui else 90 * ui
    kit("card-amber", X(29f), y, 348 * ui, hh)
    arc(X(75f), y + 45 * ui, 32 * ui, 6 * ui, done.size / rows.size.toFloat(), TEAL, Color(1f, 1f, 1f, 0.08f))
    text("title", "${done.size}", X(75f), y + 39 * ui, 17f, Color(1f, 0.82f, 0.4f, 1f), 1)
    text("body", "/${rows.size}", X(75f), y + 56 * ui, 11f, dim, 1, false)
    text("title", L("Logros del farero", "Keeper achievements"), X(121f), y + 28 * ui, 17f, WHITE)
    text("body", L("Coral ganado: $earned / $total", "Coral earned: $earned / $total"), X(121f), y + 50 * ui, 12.5f, dim, 0, false)
    kit("prog", X(121f), y + 66 * ui, 242 * ui, 8 * ui); if (earned > 0) kit("prog-fill", X(121f), y + 66 * ui, 242 * ui * earned / total, 8 * ui)
    if (titles.isNotEmpty()) {
        val cur = Achs.list.firstOrNull { it.id == sv.coll.title }?.title ?: L("Sin título", "No title")
        scene.batch.setColor(0.55f, 0.4f, 0.9f, 0.25f); a.rounded(scene.batch, X(121f), y + 86 * ui, 200 * ui, 28 * ui, 14 * ui); scene.batch.setColor(Color.WHITE)
        text("bold", "$cur  ▾", X(133f), y + 100 * ui, 12f, Color(0.85f, 0.78f, 1f, 1f), 0, false)
        lbtn("titlecycle", X(121f), y + 86 * ui, 200 * ui, 28 * ui)
    }
    y += hh + 10 * ui
    // estadísticas 4×2
    val S = sv.stats; val mins = (S.time / 60).toInt()
    val cells = listOf(L("MEJOR OLEADA", "BEST WAVE") to "${sv.bestWave}", L("PARTIDAS", "RUNS") to "${S.runs}", L("CRIATURAS", "CREATURES") to "${S.kills}", L("JEFES", "BOSSES") to "${S.bosses}",
        L("ÉLITES", "ELITES") to "${S.elites}", L("CRÍTICOS", "CRITS") to "${S.crits}", L("BENDICIONES", "BLESSINGS") to "${S.cards}", L("TIEMPO JUGADO", "TIME PLAYED") to (if (mins >= 60) "${mins / 60}h ${mins % 60}m" else "${mins}m"))
    scene.batch.setColor(1f, 1f, 1f, 0.04f); a.rounded(scene.batch, X(29f), y, 348 * ui, 108 * ui, 14 * ui)
    scene.batch.setColor(1f, 1f, 1f, 0.07f)
    for (k in 1 until 4) scene.batch.draw(a.white, X(29f + k * 87f), y, 1 * ui, 108 * ui)
    scene.batch.draw(a.white, X(29f), y + 49 * ui, 348 * ui, 1 * ui); scene.batch.setColor(Color.WHITE)
    for ((k, cl) in cells.withIndex()) {
        val cx = X(72.5f + (k % 4) * 87f); val cy = y + (k / 4) * 49 * ui
        text("title", cl.second, cx, cy + 18 * ui, 15f, WHITE, 1)
        para("title", cl.first, cx - 42 * ui, cy + 28 * ui, 84 * ui, 9.5f, dim, 1)
    }
    y += 118 * ui
    fun card(r: Triple<AchDef, Int, Int>) {
        val a2 = r.first; val isClaim = a2.id in sv.achClaim; val isDone = a2.id in sv.ach && !isClaim; val tc = TIER_COL[achTier(a2.reward)]
        val extras = ArrayList<Pair<String, Color>>()
        a2.fxText?.let { extras.add(("⬆ $it") to Color(0.5f, 0.95f, 0.7f, 1f)) }
        for ((k, n) in a2.el) extras.add(("${elemDef(k)?.name} ×$n") to Color(1f, 0.88f, 0.6f, 1f))
        a2.gear?.let { g -> gearDef(g)?.let { extras.add(it.name to Color(0.6f, 0.82f, 1f, 1f)) } }
        a2.title?.let { extras.add((L("Título: ", "Title: ") + it) to Color(0.85f, 0.78f, 1f, 1f)) }
        val prog = !isDone && r.third > 1
        val h = 62 * ui + (if (prog) 36 * ui else 0f) + extras.size * 28 * ui
        if (isClaim) { val pu = 0.5f + 0.5f * kotlin.math.sin(System.currentTimeMillis() / 260f); pill(X(27f), y - 2 * ui, 352 * ui, h + 4 * ui, Color(1f, 0.82f, 0.4f, 0.25f + 0.25f * pu), Color(1f, 0.85f, 0.45f, 0.9f), 16 * ui) }
        kit("card", X(29f), y, 348 * ui, h)
        scene.batch.setColor(tc); scene.batch.draw(a.white, X(30f), y + 10 * ui, 3 * ui, h - 20 * ui); scene.batch.setColor(Color.WHITE)
        tex(a.img("art/logros/ach-${a2.id}.png"), X(41f), y + h / 2 - 26 * ui, 52 * ui, 52 * ui, if (isDone) 1f else 0.85f)
        if (isDone) { disc(X(86f), y + h / 2 + 18 * ui, 9 * ui, TEAL); text("title", "✓", X(86f), y + h / 2 + 17 * ui, 11f, INK, 1, false) }
        text("title", a2.name, X(102f), y + 20 * ui, 15f, WHITE)
        text("body", a2.desc, X(102f), y + 40 * ui, 12.5f, dim, 0, false)
        var yy = y + 56 * ui
        if (prog) {
            val p = min(1f, r.second.toFloat() / r.third)
            scene.batch.setColor(1f, 1f, 1f, 0.08f); a.rounded(scene.batch, X(102f), yy, 200 * ui, 7 * ui, 3.5f * ui)
            if (p > 0.02f) { scene.batch.setColor(tc); a.rounded(scene.batch, X(102f), yy, 200 * ui * p, 7 * ui, 3.5f * ui) }
            scene.batch.setColor(Color.WHITE)
            text("title", "${min(r.second, r.third)} / ${r.third}", X(102f), yy + 22 * ui, 11f, dim, 0, false)
            yy += 36 * ui
        }
        for ((tx, c) in extras) {
            gl.setText(a.font("bold", fontPx(11.5f)), tx)
            scene.batch.setColor(c.r, c.g, c.b, 0.12f); a.rounded(scene.batch, X(102f), yy, gl.width + 18 * ui, 22 * ui, 11 * ui); scene.batch.setColor(Color.WHITE)
            text("bold", tx, X(111f), yy + 11 * ui, 11.5f, c, 0, false); yy += 28 * ui
        }
        if (isDone) text("title", L("LOGRADO", "DONE"), X(364f), y + h / 2, 11.5f, TEAL, 2, false)
        else if (isClaim) {
            cardButton(null, X(282f), y + h / 2 - 24 * ui, 86 * ui, 48 * ui, true, Color(1f, 0.82f, 0.4f, 1f))
            text("title", L("RECLAMAR", "CLAIM"), X(325f), y + h / 2 - 9 * ui, 11f, INK, 1, false)
            tex(a.coralIcon, X(304f), y + h / 2 + 2 * ui, 18 * ui, 18 * ui)
            text("title", "${a2.reward}", X(325f), y + h / 2 + 11 * ui, 12f, INK, 0, false)
            lbtn("achclaim:${a2.id}", X(282f), y + h / 2 - 24 * ui, 86 * ui, 48 * ui)
        } else {
            scene.batch.setColor(0.45f, 0.2f, 0.15f, 0.5f); a.rounded(scene.batch, X(312f), y + h / 2 - 15 * ui, 52 * ui, 30 * ui, 15 * ui); scene.batch.setColor(Color.WHITE)
            tex(a.coralIcon, X(315f), y + h / 2 - 12 * ui, 24 * ui, 24 * ui)
            text("title", "${a2.reward}", X(340f), y + h / 2, 13f, Color(1f, 0.84f, 0.66f, 1f), 0, false)
        }
        y += h + 10 * ui
    }
    if (claim.isNotEmpty()) { text("title", L("¡Por reclamar! · ${claim.size}", "Ready to claim! · ${claim.size}"), X(33f), y + 12 * ui, 13f, Color(1f, 0.82f, 0.4f, 1f)); y += 28 * ui; for (r in claim) card(r) }
    for (r in todo) card(r)
    if (done.isNotEmpty()) {
        text("title", L("Conseguidos · ${done.size} ", "Unlocked · ${done.size} ") + if (achShowDone) "▲" else "▼", vw / 2, y + 14 * ui, 13f, dim, 1)
        lbtn("achdone", X(29f), y, 348 * ui, 30 * ui); y += 36 * ui
        if (achShowDone) for (r in done) card(r)
    }
    listEnd(y + vscroll - top)
    backY = y
    topBar(sv, L("LOGROS", "ACHIEVEMENTS")); helpBtn("achs")
}

/* ---------- Bestiario ---------- */
private val BEAST_ZCOL = listOf(Col.parse("#5fe6b0"), Col.parse("#ff6b5a"), Col.parse("#7fc8ff"), Col.parse("#ffa04a"), Col.parse("#b98cff"))
fun Hud.drawBestiary(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val B = Texts.beasts ?: return
    val ox = (vw - 405 * ui) / 2
    fun X(v: Float) = ox + v * ui
    val dim = Color(0.66f, 0.74f, 0.82f, 1f)
    val top = 84 * ui
    listBegin(top)
    var y = 92 * ui - vscroll
    val all = (0 until B.size).map { B.get(it) }
    fun seen(b: com.badlogic.gdx.utils.JsonValue): Boolean {
        if (!b.getBoolean("discover")) return true
        val key = b.getString("seenKey", null) ?: b.getString("id")
        // los jefes épicos se descubren al verlos o si ya ganaste el nivel 10 de su mundo
        return key in sv.seen || (b.has("epicZone") && sv.stars(b.getInt("epicZone"), 10) > 0)
    }
    val shown = all
    val nSeen = shown.count { seen(it) }
    // barra de descubiertas
    kit("card", X(29f), y, 348 * ui, 38 * ui)
    text("title", "$nSeen/${shown.size}", X(41f), y + 19 * ui, 17f, TEAL, 0, false)
    kit("prog", X(87f), y + 15 * ui, 175 * ui, 8 * ui); kit("prog-fill", X(87f), y + 15 * ui, 175 * ui * nSeen / shown.size, 8 * ui)
    text("title", L("DESCUBIERTAS", "DISCOVERED"), X(364f), y + 19 * ui, 11.5f, dim, 2, false)
    y += 54 * ui
    val groups = all.withIndex().groupBy { it.value.getInt("zone") }
    for ((z, items) in groups) {
        val zc = if (z == -2) Col.parse("#ff9ad5") else if (z < 0) Col.parse("#ffcf6a") else BEAST_ZCOL[z]
        val nm = if (z == -2) L("Jefes épicos", "Epic bosses") else if (z < 0) L("Piratas", "Pirates") else L(ZONES[z].name, ZONES[z].nameEn)
        val ns = items.count { seen(it.value) }
        text("title", nm, X(29f), y + 12 * ui, 15f, zc, 0, true)
        gl.setText(a.font("title", fontPx(15f)), nm)
        text("title", "$ns/${items.size}", X(29f) + gl.width + 9 * ui, y + 12 * ui, 11.5f, dim, 0, false)
        gl.setText(a.font("title", fontPx(11.5f)), "$ns/${items.size}")
        val lineX = X(29f) + measureW("title", nm, 15f) + 9 * ui + measureW("title", "$ns/${items.size}", 11.5f) + 14 * ui
        for (q in 0 until 20) { scene.batch.setColor(zc.r, zc.g, zc.b, 0.45f * (1 - q / 20f)); scene.batch.draw(a.white, lineX + q * (X(377f) - lineX) / 20f, y + 12 * ui, (X(377f) - lineX) / 20f, 1.5f * ui) }
        scene.batch.setColor(Color.WHITE)
        y += 26 * ui
        for ((k, iv) in items.withIndex()) {
            val b = iv.value; val i = iv.index; val sn = seen(b)
            val x = X(29f + (k % 3) * 119.5f); val yy = y + (k / 3) * 137 * ui
            scene.batch.setColor(zc.r * 0.5f, zc.g * 0.5f, zc.b * 0.5f, 0.9f); a.rounded(scene.batch, x - 1.2f * ui, yy - 1.2f * ui, 112.4f * ui, 112.4f * ui, 15 * ui)
            scene.batch.setColor(0.05f, 0.08f, 0.13f, 1f); a.rounded(scene.batch, x, yy, 110 * ui, 110 * ui, 14 * ui); scene.batch.setColor(Color.WHITE)
            if (sn && beastArt(b, x + 2 * ui, yy + 2 * ui, 106 * ui)) {}
            else text("title", "?", x + 55 * ui, yy + 54 * ui, 30f, Color(0.42f, 0.5f, 0.58f, 1f), 1, false)
            text("title", if (sn) Texts.beastName(b) else "???", x + 55 * ui, yy + 122 * ui, 12f, if (sn) WHITE else dim, 1)
            if (sn) lbtn("beast:$i", x, yy, 110 * ui, 130 * ui)
        }
        y += ((items.size + 2) / 3) * 137 * ui + 8 * ui
    }
    listEnd(y + vscroll - top)
    backY = y
    topBar(sv, L("BESTIARIO", "BESTIARY")); helpBtn("bestiary")
}
/** Retrato de una ficha: ilustración del catálogo, retrato del jefe (épicos) o un cuadro de su hoja (piezas). */
fun Hud.beastArt(b: com.badlogic.gdx.utils.JsonValue, x: Float, y: Float, s: Float): Boolean {
    if (b.has("epic")) { val t = a.portraitRound(ZONES[b.getInt("epicZone")].id) ?: return false; tex(t, x + s * 0.04f, y + s * 0.04f, s * 0.92f, s * 0.92f); return true }
    b.get("part")?.let { pt ->
        val name = pt.getString("sheet").let { if (it == "kraken-tent") "kraken-tentaculo" else it }
        val ps = a.pose(name, pt.getString("row", "").ifEmpty { "body" }) ?: return false
        val f = pt.getInt("frame", 0).coerceIn(0, ps.n - 1)
        scene.batch.setColor(Color.WHITE)
        scene.batch.draw(ps.tex, x, y, s, s, (f % ps.cols) * ps.px, (f / ps.cols) * ps.px, ps.px, ps.px, false, true)
        return true
    }
    val img = a.img("art/catalogo/enemigo-${BEAST_FILE[b.getString("id")]}.png") ?: return false
    tex(img, x, y, s, s); return true
}
fun Hud.drawBeastCard(i: Int) {
    val b = Texts.beasts?.get(i) ?: return
    rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.85f))
    val x = 14 * ui; val w = vw - 28 * ui; val y0 = 40 * ui
    panel(x, y0, w, vh - 80 * ui, Color(0.05f, 0.13f, 0.2f, 0.98f))
    val id = b.getString("id")
    beastArt(b, vw / 2 - 80 * ui, y0 + 10 * ui, 160 * ui)
    text("title", Texts.beastName(b), vw / 2, y0 + 186 * ui, 20f, WHITE, 1)
    var y = y0 + 206 * ui
    val et = EType.entries.firstOrNull { it.key == id }
    if (et == null && b.has("bars")) {
        // jefes épicos y sus piezas: barras propias (vida, velocidad, daño)
        val bars = b.get("bars")
        for ((j, lab) in listOf(L("Vida", "Health"), L("Velocidad", "Speed"), L("Daño", "Damage")).withIndex()) {
            val v = if (j < bars.size) bars.getFloat(j).toDouble() else 0.0
            text("bold", lab, x + 14 * ui, y + 6 * ui, 10f, DIM)
            panel(x + 92 * ui, y, w - 110 * ui, 10 * ui, Color(0f, 0f, 0f, 0.5f)); if (v > 0) panel(x + 92 * ui, y, max(10 * ui, (w - 110 * ui) * min(1.0, v).toFloat()), 10 * ui, Color(1f, 0.6f, 0.84f, 1f))
            y += 18 * ui
        }
    }
    if (et != null) {
        val p = P[et]!!
        for ((lab, v) in listOf(L("Vida", "Health") to p.hp / 160.0, L("Velocidad", "Speed") to p.spd / 80.0, L("Daño", "Damage") to p.dmg / 24.0)) {
            text("bold", lab, x + 14 * ui, y + 6 * ui, 10f, DIM)
            panel(x + 92 * ui, y, w - 110 * ui, 10 * ui, Color(0f, 0f, 0f, 0.5f)); panel(x + 92 * ui, y, max(10 * ui, (w - 110 * ui) * min(1.0, v).toFloat()), 10 * ui, TEAL)
            y += 18 * ui
        }
    }
    y += 6 * ui
    for ((k, lab) in listOf("what" to L("Qué es", "What it is"), "power" to L("Su poder", "Its power"), "hurts" to L("Qué le afecta", "What hurts it"), "weak" to L("Debilidad", "Weakness"))) {
        text("bold", lab, x + 14 * ui, y + 6 * ui, 11f, GOLD); y += 16 * ui
        y += para("body", Texts.tx(b.get(k)), x + 14 * ui, y, w - 28 * ui, 10.5f, WHITE) + 10 * ui
    }
    text("bold", L("Toca para cerrar", "Tap to close"), vw / 2, vh - 54 * ui, 10f, DIM, 1)
    btns.add(Hud.Btn("closebeast", 0f, 0f, vw, vh))
}

/* ---------- Mercado ---------- */
fun Hud.drawMarket(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val c = sv.coll; val worlds = (0 until 5).count { it == 0 || sv.levelUnlocked(it, 1) }
    val m = sv.market; if (m.date != today()) { m.date = today(); m.bought.clear() }
    val ox = (vw - 405 * ui) / 2
    fun X(v: Float) = ox + v * ui
    val top = 84 * ui
    listBegin(top)
    var y = 92 * ui - vscroll
    fun elIcon(id: String) = if (id in setOf("cofre", "sacos", "llama", "brea")) a.img("art/arsenal/gear-$id.png") else a.img("art/coleccion/el-$id.png")
    // cabecera: puesto del mercado, explicación y chip de coral
    tex(a.img("art/ui/mercado.png"), X(29f), y, 54 * ui, 54 * ui)
    para("body", L("Cambia coral por elementos y provisiones, o vende lo que te sobra.", "Trade coral for elements and supplies, or sell what you don't need."), X(92f), y + 12 * ui, 215 * ui, 12.5f, Color(0.8f, 0.86f, 0.92f, 1f))
    kit("cchip", X(317f), y + 13 * ui, 60 * ui, 34 * ui); tex(a.coralIcon, X(322f), y + 16 * ui, 26 * ui, 26 * ui)
    text("title", sv.coral.toString(), X(352f), y + 30 * ui, 15f, Color(1f, 0.84f, 0.66f, 1f))
    y += 72 * ui
    tabs("mkt", listOf(L("OFERTAS", "OFFERS"), L("VENDER", "SELL"), L("TRUEQUE", "TRADE")), mktTab, y)
    btns.removeAll { it.id.startsWith("mkt") && it.y < top }
    y += 50 * ui
    val dim = Color(0.62f, 0.7f, 0.78f, 1f)
    // tarjeta de la rejilla 2×2 (como .mkgrid de la web)
    fun gridCard(i: Int, y0: Float, h: Float, border: String): Pair<Float, Float> { val x = X(29f + (i % 2) * 179f); kit(border, x, y0, 169 * ui, h); return x to y0 }
    when (mktTab) {
        0 -> {
            val now = java.time.LocalDateTime.now(); val mins = 24 * 60 - (now.hour * 60 + now.minute)
            y += para("body", L("Nuevas ofertas en ${mins / 60}h ${mins % 60}m · cada una se compra una vez al día", "New offers in ${mins / 60}h ${mins % 60}m · each can be bought once a day"), X(40f), y, 326 * ui, 13f, dim, 1) + 10 * ui
            var rowY = y; var rowH = 0f
            for ((i, o) in dailyOffers(today(), worlds).withIndex()) {
                if (i % 2 == 0 && i > 0) { rowY += rowH + 10 * ui }
                val bought = o.id in m.bought; val el = o.kind == "el"
                val nm = if (el) elemDef(o.item)!!.name else gearDef(o.item)!!.name
                val rare = el && elemDef(o.item)!!.rare
                val sub = if (el) (if (rare) L("Elemento raro", "Rare element") else L("Elemento", "Element")) else gearDef(o.item)!!.desc
                val subH = measure("body", sub, 150 * ui, 11.5f)
                val h = 146 * ui + subH
                rowH = max(rowH, h)
                val (x, y0) = gridCard(i, rowY, rowH.coerceAtLeast(h), if (!el) "card-amber" else if (rare) "card-purple" else "card")
                tex(elIcon(o.item), x + 84.5f * ui - 26 * ui, y0 + 20 * ui, 52 * ui, 52 * ui, if (bought) 0.45f else 1f)
                if (o.n > 1) text("title", "×${o.n}", x + 112 * ui, y0 + 68 * ui, 13f, WHITE, 1)
                text("title", nm, x + 84.5f * ui, y0 + 88 * ui, 14f, WHITE, 1)
                para("body", sub, x + 9.5f * ui, y0 + 100 * ui, 150 * ui, 11.5f, dim, 1)
                val by = y0 + 108 * ui + subH
                if (bought) text("title", L("COMPRADO", "BOUGHT"), x + 84.5f * ui, by + 16 * ui, 12f, GOOD, 1)
                else { val can = sv.coral >= o.price; cardButton(null, x + 9 * ui, by, 151 * ui, 32 * ui, can); coralPrice(o.price, x + 9 * ui, by, 151 * ui, 32 * ui, can); if (can) lbtn("offer:${o.id}", x + 9 * ui, by, 151 * ui, 32 * ui) }
            }
            y = rowY + rowH
        }
        1 -> {
            val have = ELEMENTS.filter { (c.el[it.id] ?: 0) > 0 }
            if (have.isEmpty()) y += para("body", L("No tienes elementos para vender. Caen de las criaturas en la campaña, el infinito y las pruebas.", "You have no elements to sell. Creatures drop them in the campaign, endless and trials."), X(40f), y, 326 * ui, 13f, dim, 1)
            for ((i, e) in have.withIndex()) {
                val y0 = y + (i / 2) * 150 * ui
                val (x, _) = gridCard(i, y0, 140 * ui, if (e.rare) "card-purple" else "card")
                tex(elIcon(e.id), x + 84.5f * ui - 26 * ui, y0 + 14 * ui, 52 * ui, 52 * ui)
                text("title", "×${c.el[e.id] ?: 0}", x + 112 * ui, y0 + 62 * ui, 13f, WHITE, 1)
                text("title", e.name, x + 84.5f * ui, y0 + 82 * ui, 13.5f, WHITE, 1)
                cardButton(null, x + 9 * ui, y0 + 98 * ui, 151 * ui, 32 * ui, true); text("title", L("VENDER +", "SELL +") + sellPrice(e.id), x + 84.5f * ui, y0 + 114 * ui, 12.5f, INK, 1, false)
                lbtn("sell:${e.id}", x + 9 * ui, y0 + 98 * ui, 151 * ui, 32 * ui)
            }
            y += ((have.size + 1) / 2) * 150 * ui
        }
        else -> {
            y += para("body", L("Cambia 5 comunes por 3 de otro tipo, o 10 comunes por el raro de su mundo.", "Swap 5 commons for 3 of another kind, or 10 commons for their world's rare."), X(40f), y, 326 * ui, 13f, dim, 1) + 10 * ui
            for (e in ELEMENTS.filter { !it.rare && it.zi < worlds }) {
                val n = c.el[e.id] ?: 0
                val outs = ELEMENTS.filter { (!it.rare && it.zi < worlds && it.id != e.id) || (it.rare && it.zi == e.zi) }
                val rows = (outs.size + 3) / 4
                val h = 58 * ui + rows * 40 * ui
                kit("card", X(29f), y, 348 * ui, h)
                tex(elIcon(e.id), X(41f), y + 10 * ui, 38 * ui, 38 * ui)
                text("title", "${e.name} ×$n", X(87f), y + 29 * ui, 14f, WHITE)
                for ((k, to) in outs.withIndex()) {
                    val need = if (to.rare) 10 else 5; val can = n >= need
                    val bx = X(41f + (k % 4) * 82f); val by = y + 54 * ui + (k / 4) * 40 * ui
                    cardButton(null, bx, by, 76 * ui, 32 * ui, can)
                    tex(elIcon(to.id), bx + 4 * ui, by + 3 * ui, 26 * ui, 26 * ui, if (can) 1f else 0.45f)
                    text("title", "$need→${if (to.rare) 1 else 3}", bx + 52 * ui, by + 16 * ui, 10.5f, if (can) INK else Color(0.08f, 0.16f, 0.2f, 0.9f), 1, false)
                    if (can) lbtn("trade:${e.id}:${to.id}", bx, by, 76 * ui, 32 * ui)
                }
                y += h + 10 * ui
            }
        }
    }
    listEnd(y + vscroll - top)
    backY = y
    topBar(sv, L("MERCADO", "MARKET")); helpBtn("market")
}

/* ---------- Ayuda ---------- */
fun Hud.drawHelp(screen: String) {
    val H = Texts.help ?: return
    rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.8f))
    val x = 14 * ui; val w = vw - 28 * ui; val y0 = 40 * ui; val h = vh - 80 * ui
    val top = a.img("art/ui/pergamino-arriba.png"); val mid = a.img("art/ui/pergamino-centro.png"); val bot = a.img("art/ui/pergamino-abajo.png")
    if (top != null && mid != null && bot != null) {
        val th = w * top.height / top.width; val bh = w * bot.height / bot.width
        tex(top, x, y0, w, th); scene.batch.draw(mid, x, y0 + th, w, h - th - bh, 0, 0, mid.width, mid.height, false, true); tex(bot, x, y0 + h - bh, w, bh)
    } else panel(x, y0, w, h, Color(0.93f, 0.86f, 0.7f, 0.98f))
    val ids: List<String> = if (screen.startsWith("el-")) listOf("elementos") else { val l = H.get("screens")?.get(screen); if (l == null) listOf(screen) else (0 until l.size).map { l.getString(it) } }
    val ink = Color(0.22f, 0.14f, 0.07f, 1f); val inkSoft = Color(0.36f, 0.25f, 0.13f, 1f)
    val cx = x + 34 * ui; val cw = w - 68 * ui
    listBegin(y0 + 34 * ui)
    var y = y0 + 40 * ui - vscroll
    if (screen.startsWith("el-")) {
        val e = elemDef(screen.substring(3))
        if (e != null) {
            text("title", e.name, cx, y + 10 * ui, 16f, ink); y += 26 * ui
            val who = if (e.id == "perlanegra") L("Jefes (a veces) y el mercado", "Bosses (sometimes) and the market") else if (e.rare) L("Lo suelta: ", "Dropped by: ") + (e.from?.let { Texts.beasts?.let { B -> (0 until B.size).map { B.get(it) }.firstOrNull { b -> b.getString("id") == it.key }?.let { b -> Texts.beastName(b) } } } ?: "") else L("Cualquier criatura de ", "Any creature in ") + L(ZONES[e.zi].name, ZONES[e.zi].nameEn)
            y += para("body", who, cx, y, cw, 11f, inkSoft) + 8 * ui
            val uses = BULBS.filter { e.id in it.recipe }.joinToString(", ") { it.name }
            if (uses.isNotEmpty()) y += para("body", L("Lo usan: ", "Used by: ") + uses, cx, y, cw, 11f, inkSoft) + 8 * ui
        }
    }
    for (id in ids) {
        val tp = H.get("topics")?.get(id) ?: continue
        text("title", Texts.tx(tp.get("title")), cx, y + 10 * ui, 16f, ink); y += 26 * ui
        for ((k, lab) in listOf("what" to L("Qué es", "What it is"), "use" to L("Para qué sirve", "What it's for"), "get" to L("Cómo se consigue", "How to get it"))) {
            val v = tp.get(k) ?: continue
            text("bold", lab, cx, y + 6 * ui, 10.5f, Color(0.55f, 0.28f, 0.1f, 1f)); y += 15 * ui
            y += para("body", Texts.tx(v), cx, y, cw, 10.5f, inkSoft) + 8 * ui
        }
        y += 10 * ui
    }
    listEnd(y + vscroll - (y0 + 34 * ui) + 40 * ui)
    btns.add(Hud.Btn("closehelp", 0f, 0f, vw, vh))
}

/* ---------- Partida: HUD de cada modo ---------- */
fun Hud.playExtras(g: Game, now: Float) {
    val b = scene.batch
    val by = 58 * ui
    var y = by + 22 * ui
    // jefe
    g.boss?.let { bo ->
        val nm = when (bo.type) { EType.CAPTAIN -> t("CAPITÁN PIRATA") + (if (bo.cap != null) " · " + g.capLabel(bo) else ""); EType.MEGA -> t("MEGA BARCO PIRATA") + " · " + g.megaLabel(bo); else -> g.zone.boss + (if (bo.kr != null) " · " + g.krakenLabel(bo) else "") }
        val bw = vw - 90 * ui
        text("title", nm, 12 * ui, y + 4 * ui, 11f, Color(1f, 0.55f, 0.6f, 1f))
        panel(12 * ui, y + 14 * ui, bw, 9 * ui, Color(0f, 0f, 0f, 0.6f))
        val fr = g.bossFrac(bo).toFloat(); if (fr > 0.01f) panel(12 * ui, y + 14 * ui, max(9 * ui, bw * fr), 9 * ui, Color(1f, 0.36f, 0.48f, 1f))
        y += 30 * ui
    }
    // (las entregas y el avance de la travesía van en el subtítulo y la línea de arriba, como en la web)
    g.trial?.let { T -> val nm = TRIAL_NAMES[T.type]?.let { L(it.first, it.second) } ?: ""; if (T.kills < T.n) tex(a.img("art/ui/ic-objetivo.png"), 12 * ui, y - 4 * ui, 16 * ui, 16 * ui); text("bold", (if (T.kills >= T.n) "✓ " else "") + L("Hunde $nm: ${min(T.kills, T.n)}/${T.n}", "Sink $nm: ${min(T.kills, T.n)}/${T.n}") + (if (T.hpMin > 0) L(" · vida ≥${Math.round(T.hpMin * 100)}%", " · health ≥${Math.round(T.hpMin * 100)}%") else ""), 12 * ui, y + 4 * ui, 11f, if (T.kills >= T.n) GOOD else GOLD); y += 18 * ui }
    // Costa: lo que viene y ¡QUE VENGAN!
    if (g.mode == Mode.COSTA) {
        g.costaPreviewFull()?.let { pv ->
            if (g.wave >= 1) {
                // ¡QUE VENGAN! va pegado debajo del aviso de arriba (como en la web), lejos del mar donde se juega
                val bottom = costaNext(g, pv)
                if (g.pauseT > 0.3) {
                    val lab = L("¡QUE VENGAN!", "BRING THEM!") + (if (g.earlyBonus > 0) "  +${g.earlyBonus}" else "")
                    val bw = measureW("title", lab, 13f) + 30 * ui
                    bigButton("early", lab, vw / 2 - bw / 2, bottom + 6 * ui, bw, 32 * ui, Color(1f, 0.6f, 0.32f, 1f))
                }
            }
        }
        abil("volley", "art/botones/boton-andanada.png", L("ANDANADA", "VOLLEY"), (vw - 405 * ui) / 2 + 268 * ui, barTop - 96 * ui, 60 * ui, (1 - g.volleyCd / COSTA.volleyCd).toFloat(), now, armed = pendingTool == "volley", cdText = if (g.volleyCd > 0) ceil(g.volleyCd).toInt().toString() else "")
    }
    // herramientas del Arsenal
    for ((i, id) in g.toolList.withIndex()) {
        val cd = if (id == "buque") g.fleetCd else g.toolCds[id] ?: 0.0
        val mx = if (id == "buque") g.toolMax("buque") else g.toolMax(id)
        val busy = id == "buque" && (g.fleet != null || g.fleetAt >= 0)
        abil("tool:$id", "art/botones/boton-$id.png", gearDef(id)?.name ?: id, (vw - 405 * ui) / 2 + (268 - i * 66) * ui, barTop - 96 * ui, 60 * ui, if (busy) 0f else (1 - cd / mx).toFloat(), now, armed = pendingTool == id, cdText = if (busy) "" else if (cd > 0) ceil(cd).toInt().toString() else "")
    }
    if (pendingTool != null) text("title", L("Toca el mar", "Tap the sea"), vw / 2, barTop - 190 * ui, 14f, Color(0.5f, 1f, 0.9f, 1f), 1)
    // banner
    if (bannerT > 0) {
        bannerT -= Gdx.graphics.deltaTime
        val al = min(1f, bannerT * 2.5f).coerceAtLeast(0f); val k = 1f + max(0f, bannerT - (bannerMax - 0.2f)) * 1.5f
        val lines = banner.split("\n")
        for ((i, l) in lines.withIndex()) text("title", l, vw / 2, vh * 0.34f + i * 34 * ui, (if (i == 0) 30f else 17f) * k, Color(1f, 0.95f, 0.8f, al), 1)
    }
    @Suppress("UNUSED_VARIABLE") val unused = b
}

/** Tarjetas de los huecos de la muralla (pestaña ARMAS de la Costa). */
/** Tarjetas de los huecos de la muralla (.up.slot de la web): ícono del arma, nombre, nivel con puntos y precio. */
val Hud.slotW get() = 178f * ui
fun Hud.costaCards(g: Game, y: Float) {
    for ((i, s) in g.slots.withIndex()) {
        val x = listX + i * (slotW + gapC) - scroll
        if (x > vw || x + slotW < 0) continue
        val w = s.w; val avail = g.slotAvail(i)
        val wc: Color; var name: String; var sub: String; var price = ""; var ready = false; var icon: com.badlogic.gdx.graphics.Texture?; var id: String? = null
        if (s.open && w != null) {
            val B = WBRANCHES.firstOrNull { it.w == w && it.br == s.br }; val fin = B != null && s.lv >= COSTA.maxLv
            val c = g.upCost(i); val max = s.lv >= COSTA.maxLv
            wc = Col.parse(B?.col ?: weaponInfo(w).col)
            name = if (B != null) (if (fin) t(B.max) else t(B.name)) else t(weaponInfo(w).name)
            sub = if (max) L("NIVEL MÁX", "MAX LEVEL") else if (g.needsBranch(i)) L("¡Elige rama!", "Pick a branch!") else L("Nivel ${s.lv} → ${s.lv + 1}", "Level ${s.lv} → ${s.lv + 1}")
            price = if (max) "★" else c.toString(); ready = !max && g.pearls >= c
            icon = a.img("art/armas/wi-${w.key}" + (if (s.br > 0) "-${s.br}" else "") + (if (fin) "-max" else "") + ".png") ?: a.img("art/armas/wi-${w.key}.png")
            id = if (max) null else if (g.needsBranch(i)) "branch:$i" else "upslot:$i"
        } else if (avail) {
            val c = WEAPONS.minOf { g.openCost(i, it.id) }
            wc = Col.parse("#7af3e1"); name = L("Hueco ${i + 1}", "Slot ${i + 1}"); sub = L("Elige un arma", "Pick a weapon"); price = c.toString(); ready = g.pearls >= c
            icon = a.img("art/armas/wi-libre.png"); id = "wpick:$i"
        } else {
            wc = Col.parse("#8497b0"); name = L("Hueco ${i + 1}", "Slot ${i + 1}"); sub = L("Ola ${COSTA.slotWave[i]}", "Wave ${COSTA.slotWave[i]}"); icon = a.img("art/armas/wi-bloq.png")
        }
        // tarjeta: borde del color del arma; turquesa si alcanza
        val border = Color(wc.r * 0.45f + 0.63f * 0.55f * 0.25f, wc.g * 0.45f + 0.8f * 0.55f * 0.25f, wc.b * 0.45f + 0.92f * 0.55f * 0.25f, 0.85f)
        if (ready) { pill(x, y, slotW, cardH, Color(0.11f, 0.3f, 0.33f, 1f), border, 16 * ui); scene.batch.setColor(0.06f, 0.2f, 0.24f, 0.6f); a.rounded(scene.batch, x, y + cardH * 0.5f, slotW, cardH * 0.5f, 16 * ui); scene.batch.setColor(Color.WHITE) }
        else pill(x, y, slotW, cardH, Color(0.11f, 0.15f, 0.2f, 1f), border, 16 * ui)
        // cuadro del ícono con brillo del color del arma
        val ix = x + 9 * ui; val iy = y + (cardH - 68 * ui) / 2
        scene.batch.setColor(wc.r, wc.g, wc.b, 0.4f); a.rounded(scene.batch, ix - 1 * ui, iy - 1 * ui, 70 * ui, 70 * ui, 15 * ui)
        scene.batch.setColor(13 / 255f, 26 / 255f, 44 / 255f, 1f); a.rounded(scene.batch, ix, iy, 68 * ui, 68 * ui, 14 * ui)
        scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); scene.batch.setColor(wc.r, wc.g, wc.b, 0.3f); scene.batch.draw(a.glow, ix + 4 * ui, iy + 14 * ui, 60 * ui, 56 * ui); scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        tex(icon, ix + 2 * ui, iy + 2 * ui, 64 * ui, 64 * ui, if (s.open || avail) 1f else 0.7f)
        if (s.open && w != null) { disc(ix + 68 * ui, iy + 68 * ui, 8 * ui, Color(0.04f, 0.09f, 0.15f, 1f)); scene.batch.setColor(Color.WHITE); text("bold", s.lv.toString(), ix + 68 * ui, iy + 68 * ui, 10f, WHITE, 1, false) }
        // nombre, nivel, puntos y precio
        val tx = x + 86 * ui
        val nameSz = if (measureW("title", name, 14f) > 84 * ui) 11.5f else 14f
        text("title", name, tx, y + 20 * ui, nameSz, WHITE, 0, true)
        text("title", sub, tx, y + 38 * ui, if (sub.length > 12) 11f else 12.5f, if (sub.startsWith("¡") ) GOLD else Color(0.85f, 0.9f, 0.95f, 1f), 0, false)
        if (s.open && w != null) for (n in 0 until COSTA.maxLv) { val on = n < s.lv; scene.batch.setColor(if (on) wc else Color(1f, 1f, 1f, 0.14f)); a.rounded(scene.batch, tx + n * 14 * ui, y + 49 * ui, 11 * ui, 6 * ui, 3 * ui) }
        scene.batch.setColor(Color.WHITE)
        if (price.isNotEmpty()) {
            val bw2 = (if (price == "★") 36 else 50) * ui + measureW("title", price, 14f); val by2 = y + 59 * ui
            if (ready) pill(tx, by2, bw2, 22 * ui, Color(0.25f, 0.85f, 0.78f, 1f), Color(0.15f, 0.6f, 0.55f, 1f)) else pill(tx, by2, bw2, 22 * ui, Color(0.2f, 0.26f, 0.32f, 1f), Color(1f, 1f, 1f, 0.05f))
            if (price != "★") tex(a.perla, tx + 4 * ui, by2 + 3 * ui, 16 * ui, 16 * ui)
            text("title", price, tx + (if (price == "★") bw2 / 2 else 26 * ui), by2 + 11 * ui, 14f, if (ready) INK else Color(0.75f, 0.8f, 0.85f, 1f), if (price == "★") 1 else 0, false)
        }
        if (id != null) btns.add(Hud.Btn(id, x, y, slotW, cardH))
    }
}

/** Ventanas encima de la partida: elegir arma, elegir rama, pausa y ficha de criatura nueva. */
fun Hud.overlays(g: Game, now: Float) {
    val wp = wpick; val bp = bpick
    val ox = (vw - 405 * ui) / 2
    fun X(v: Float) = ox + v * ui
    if (wp >= 0) {
        // como #wpick de la web: cinta roja, una tarjeta por arma con su precio y CANCELAR
        rect(0f, 0f, vw, vh, BG)
        ribbon(L("ELIGE UN ARMA", "CHOOSE A WEAPON"), "red", vw / 2, 24 * ui)
        text("body", L("Para este hueco de la muralla.", "For this slot of the wall."), vw / 2, 101 * ui, 14f, Color(0.66f, 0.74f, 0.82f, 1f), 1, false)
        var y = 124 * ui
        for (w in WEAPONS) {
            val c = g.openCost(wp, w.id); val can = g.pearls >= c
            val best = KIND_INFO.entries.filter { it.value.best == w.id || (w.id == Wpn.LUZ && it.key == CKind.SWARM) }.joinToString(", ") { t(it.value.name) }
            val dh = measure("body", t(w.desc), 228 * ui, 12.5f)
            val h = max(96 * ui, 46 * ui + dh + (if (best.isNotEmpty()) 18 * ui else 0f))
            kit("card", X(24f), y, 348 * ui, h)
            tex(a.img("art/armas/wi-${w.id.key}.png"), X(34f), y + 9 * ui, 26 * ui, 26 * ui)
            text("title", t(w.name), X(64f), y + 22 * ui, 15f, WHITE, 0, true)
            para("body", t(w.desc), X(36f), y + 34 * ui, 228 * ui, 12.5f, Color(0.8f, 0.85f, 0.92f, 1f))
            if (best.isNotEmpty()) text("bold", L("Fuerte contra: ", "Strong vs: ") + best, X(36f), y + 44 * ui + dh, 12f, Color(1f, 0.89f, 0.48f, 1f), 0, false)
            btn("pickw:$wp:${w.id.key}", c.toString(), X(276f), y + h / 2 - 17 * ui, 84 * ui, 34 * ui, TEAL, can)
            y += h + 10 * ui
        }
        bigButton("closepick", L("CANCELAR", "CANCEL"), X(48f), y + 4 * ui, 309 * ui, 46 * ui, Color(0.1f, 0.2f, 0.3f, 1f))
    }
    if (bp >= 0) {
        // árbol de especialización (nivel 4): la forma actual arriba y dos ramas abajo, unidas por líneas
        val s = g.slots[bp]; val w = s.w ?: return
        rect(0f, 0f, vw, vh, BG)
        ribbon(L("ELIGE SU ESPECIALIZACIÓN", "CHOOSE ITS SPECIALIZATION"), "red", vw / 2, 24 * ui)
        text("body", L("Nivel 4: esta elección es para toda la partida.", "Level 4: this choice lasts the whole run."), vw / 2, 101 * ui, 14f, Color(0.66f, 0.74f, 0.82f, 1f), 1, false)
        // forma actual
        val tx0 = X(147f); val ty0 = 125 * ui
        kit("card", tx0, ty0, 112 * ui, 136 * ui)
        tex(a.img("art/armas/wi-${w.key}.png"), tx0 + 20 * ui, ty0 + 8 * ui, 72 * ui, 72 * ui)
        text("title", t(weaponInfo(w).name), tx0 + 56 * ui, ty0 + 104 * ui, 14f, WHITE, 1, true)
        for (n in 1..4) { val cx = tx0 + 56 * ui + (n - 2.5f) * 20 * ui; disc(cx, ty0 + 121 * ui, 8 * ui, if (n == 4) Color(1f, 0.85f, 0.35f, 1f) else Color(0.85f, 0.88f, 0.92f, 1f)); scene.batch.setColor(Color.WHITE); text("bold", "$n", cx, ty0 + 121 * ui, 10f, INK, 1, false) }
        // líneas punteadas hacia las dos ramas
        val gold = Color(1f, 0.82f, 0.3f, 0.9f)
        fun dash(x0: Float, y0: Float, x1: Float, y1: Float) { val n = 10; for (q in 0 until n step 2) { val f0 = q / n.toFloat(); val f1 = (q + 1) / n.toFloat(); rect(x0 + (x1 - x0) * f0 - 1 * ui, y0 + (y1 - y0) * f0 - 1 * ui, max(2 * ui, (x1 - x0) * (f1 - f0)), max(2 * ui, (y1 - y0) * (f1 - f0)), gold) } }
        dash(X(203f), ty0 + 136 * ui, X(203f), ty0 + 146 * ui); dash(X(124f), ty0 + 146 * ui, X(282f), ty0 + 146 * ui)
        dash(X(124f), ty0 + 146 * ui, X(124f), ty0 + 167 * ui); dash(X(282f), ty0 + 146 * ui, X(282f), ty0 + 167 * ui)
        val c = g.upCost(bp); val can = g.pearls >= c
        var yEnd = 0f
        for ((k, wb) in WBRANCHES.filter { it.w == w }.withIndex()) {
            val x = X(24f + k * 185f); val y = ty0 + 169 * ui; val cw = 174 * ui; val col = Col.parse(wb.col)
            val chipsH = 60 * ui
            val dh = measure("body", t(wb.desc), cw - 20 * ui, 12.5f)
            val h = 116 * ui + 30 * ui + dh + chipsH + 40 * ui
            scene.batch.setColor(col.r, col.g, col.b, 0.85f); a.rounded(scene.batch, x - 1.5f * ui, y - 1.5f * ui, cw + 3 * ui, h + 3 * ui, 18 * ui)
            scene.batch.setColor(0.09f, 0.13f, 0.21f, 1f); a.rounded(scene.batch, x, y, cw, h, 17 * ui); scene.batch.setColor(Color.WHITE)
            scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); scene.batch.setColor(col.r, col.g, col.b, 0.22f); scene.batch.draw(a.glow, x + cw / 2 - 60 * ui, y + 6 * ui, 120 * ui, 110 * ui); scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
            tex(a.img("art/armas/wi-${w.key}-${wb.br}.png") ?: a.img("art/armas/wi-${w.key}.png"), x + cw / 2 - 52 * ui, y + 8 * ui, 104 * ui, 104 * ui)
            text("title", t(wb.name), x + cw / 2, y + 126 * ui, 16f, WHITE, 1, true)
            para("body", t(wb.desc), x + 10 * ui, y + 138 * ui, cw - 20 * ui, 12.5f, Color(0.8f, 0.85f, 0.92f, 1f), Align.center)
            // fichas de cambios
            var cy = y + 146 * ui + dh; var cx = 0f; val rowW = cw - 16 * ui
            val chips = wb.chips.map { L(it.first, it.second) }
            val rows = ArrayList<MutableList<String>>(); var cur = ArrayList<String>(); var cwid = 0f
            for (ch in chips) { val ww = measureW("bold", ch, 10.5f) + 14 * ui; if (cwid + ww > rowW && cur.isNotEmpty()) { rows.add(cur); cur = ArrayList(); cwid = 0f }; cur.add(ch); cwid += ww + 5 * ui }
            if (cur.isNotEmpty()) rows.add(cur)
            for (r in rows) {
                val tot = r.sumOf { (measureW("bold", it, 10.5f) + 14 * ui).toDouble() }.toFloat() + 5 * ui * (r.size - 1)
                cx = x + cw / 2 - tot / 2
                for (ch in r) { val ww = measureW("bold", ch, 10.5f) + 14 * ui; pill(cx, cy, ww, 19 * ui, Color(col.r * 0.3f, col.g * 0.3f, col.b * 0.3f, 0.9f), Color(0f, 0f, 0f, 0f)); text("bold", ch, cx + ww / 2, cy + 9.5f * ui, 10.5f, WHITE, 1, false); cx += ww + 5 * ui }
                cy += 27 * ui
            }
            btn("pickb:$bp:${wb.br}", c.toString(), x + cw / 2 - 39 * ui, y + h - 46 * ui, 78 * ui, 34 * ui, TEAL, can)
            yEnd = max(yEnd, y + h)
        }
        bigButton("closepick", L("CANCELAR", "CANCEL"), X(48f), yEnd + 12 * ui, 309 * ui, 46 * ui, Color(0.1f, 0.2f, 0.3f, 1f))
    }
    if (paused) {
        // como #pauseov de la web: cinta, resumen, CONTINUAR, sonido/música y terminar
        rect(0f, 0f, vw, vh, BG)
        val ox = (vw - 405 * ui) / 2
        fun X(v: Float) = ox + v * ui
        // 4 casillas con ícono, como .pstats de la web
        val wv = if (g.level != null) "${g.shownWave}/${g.level!!.waves}" else if (g.mode == Mode.COSTA) "${max(1, g.wave)}/${g.totalWaves}" else "${max(1, g.wave)}"
        val info = listOf(Triple("ui/ic-ola", wv, L("OLEADA", "WAVE")), Triple("ui/ic-espadas", "${g.kills}", L("Hundidas", "Sunk")), Triple("ui/perla", "${g.pearls}", L("Perlas", "Pearls")), Triple("ui/coral", "${g.coral.toInt()}", "Coral"))
        val bl = BLESSINGS.filter { (g.bl[it.id] ?: 0) > 0 }
        val blTxt = if (bl.isEmpty()) "" else L("Bendiciones: ", "Blessings: ") + bl.joinToString(", ") { L(it.name, it.nameEn) + (if ((g.bl[it.id] ?: 0) > 1) " ×" + g.bl[it.id] else "") }
        val blH = if (blTxt.isEmpty()) 0f else measure("body", blTxt, 316 * ui, 12f) + 12 * ui
        val cardH = 84 * ui + blH
        val total = 60 * ui + cardH + 16 * ui + 52 * ui + 10 * ui + 48 * ui + 10 * ui + 48 * ui
        var y = max(20 * ui, (vh - total) / 2)
        ribbon(L("PAUSA", "PAUSED"), "slate", vw / 2, y); y += 62 * ui
        kit("card", X(29f), y, 348 * ui, cardH)
        for ((k, it) in info.withIndex()) {
            val cx = X(29f + 43.5f + k * 87f); val cy = y + 12 * ui
            tex(a.img("art/${it.first}.png"), cx - 11 * ui, cy, 22 * ui, 22 * ui)
            text("title", it.second, cx, cy + 36 * ui, 19f, Color(0.91f, 0.98f, 1f, 1f), 1)
            text("body", it.third, cx, cy + 55 * ui, 10.5f, Color(0.66f, 0.74f, 0.82f, 1f), 1, false)
        }
        if (blTxt.isNotEmpty()) para("body", blTxt, X(45f), y + 82 * ui, 316 * ui, 12f, Color(1f, 0.82f, 0.45f, 1f), Align.center)
        y += cardH + 16 * ui
        bigButton("resume", L("CONTINUAR", "RESUME"), X(48f), y, 309 * ui, 52 * ui, TEAL); y += 62 * ui
        bigButton("sound", L("SONIDO", "SOUND") + if (save.sound) " ✓" else " ✕", X(48f), y, 150 * ui, 48 * ui, Color(0.1f, 0.2f, 0.3f, 1f))
        bigButton("music", L("MÚSICA", "MUSIC") + if (save.music) " ✓" else " ✕", X(207f), y, 150 * ui, 48 * ui, Color(0.1f, 0.2f, 0.3f, 1f)); y += 58 * ui
        bigButton("abandon", L("TERMINAR PARTIDA", "END RUN"), X(48f), y, 309 * ui, 48 * ui, Color(0.1f, 0.2f, 0.3f, 1f))
    }
    val tp = tip
    if (tp != null) {
        tipBubble(t(tp.title), t(tp.text), "tipok")
        return
    }
    val nb = newBeast
    if (nb != null) {
        // como en la web: el mismo globo del tutorial con «NUEVA CRIATURA: nombre» y su descripción
        val c = CREATURE_TXT[nb]
        if (c != null) tipBubble(L("NUEVA CRIATURA", "NEW CREATURE") + ": " + L(c[0], c[1]), L(c[2], c[3]), "closebeastnew")
        else btns.add(Hud.Btn("closebeastnew", 0f, 0f, vw, vh))
    }
}

/** Aviso de la próxima oleada de la Costa (#cnext de la web): una ficha por clase con sus criaturas y el arma que las vence. */
fun Hud.costaNext(g: Game, pv: Game.Preview): Float {
    val y0 = 118 * ui
    val order = listOf(CKind.ARMOR, CKind.FAST, CKind.SWARM).filter { (pv.c[it] ?: 0) > 0 }
    val mega = pv.types.values.any { it.containsKey(EType.MEGA) }
    val cw = if (mega) 250 * ui else 92 * ui; val gap = 6 * ui
    val rowW = if (mega) cw else order.size * cw + (order.size - 1) * gap
    val pw = max(rowW, 180 * ui) + 22 * ui
    val ph = 28 * ui + 84 * ui + (if (mega) 0f else 18 * ui)
    val px = vw / 2 - pw / 2
    pill(px, y0, pw, ph, Color(0.04f, 0.08f, 0.13f, 0.86f), Color(1f, 1f, 1f, 0.1f), 12 * ui)
    // cabecera: PRÓXIMA OLEADA n (+ calavera si viene jefe)
    val hd = L("PRÓXIMA OLEADA ", "NEXT WAVE "); val hw = measureW("title", hd, 12f) + measureW("title", "${pv.w}", 15f) + (if (pv.boss) 20 * ui else 0f)
    var hx = vw / 2 - hw / 2
    text("title", hd, hx, y0 + 14 * ui, 12f, Color(0.66f, 0.74f, 0.82f, 1f), 0, false); hx += measureW("title", hd, 12f)
    text("title", "${pv.w}", hx, y0 + 14 * ui, 15f, WHITE, 0, false); hx += measureW("title", "${pv.w}", 15f) + 4 * ui
    if (pv.boss) tex(a.img("art/ui/ic-calavera.png"), hx, y0 + 6 * ui, 16 * ui, 16 * ui)
    var x = vw / 2 - rowW / 2; val y = y0 + 26 * ui
    if (mega) {
        val kc = Col.parse("#ffb35c")
        pill(x, y, cw, 84 * ui, Color(kc.r * 0.2f + 0.03f, kc.g * 0.2f + 0.07f, kc.b * 0.2f + 0.11f, 1f), kc, 12 * ui)
        text("bold", t("MEGA BARCO PIRATA"), x + cw / 2, y + 10 * ui, 11f, kc, 1, false)
        a.roundImg("art/catalogo/enemigo-megabarco.png")?.let { tex(it, x + cw / 2 - 17 * ui, y + 18 * ui, 34 * ui, 34 * ui) }
        para("body", L("Rompe sus armas (mira naranja) y luego hunde el casco", "Break its weapons (orange reticle), then sink the hull"), x + 8 * ui, y + 56 * ui, cw - 16 * ui, 10.5f, Color(0.85f, 0.9f, 0.95f, 1f), Align.center)
        return y0 + ph
    }
    for (k in order) {
        val ki = KIND_INFO[k]!!; val kc = Col.parse(ki.col); val th = pv.theme == k
        if (th) { scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); scene.batch.setColor(kc.r, kc.g, kc.b, 0.3f); scene.batch.draw(a.glow, x - 10 * ui, y - 10 * ui, cw + 20 * ui, 104 * ui); scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA) }
        pill(x, y, cw, 84 * ui, if (th) Color(kc.r * 0.2f + 0.03f, kc.g * 0.2f + 0.07f, kc.b * 0.2f + 0.11f, 1f) else Color(0.08f, 0.12f, 0.17f, 1f), if (th) kc else Color(kc.r * 0.45f + 0.04f, kc.g * 0.45f + 0.07f, kc.b * 0.45f + 0.1f, 1f), 12 * ui)
        if (th) { disc(x + cw - 2 * ui, y + 1 * ui, 8 * ui, kc); text("title", "!", x + cw - 2 * ui, y + 1 * ui, 11f, Color(0.08f, 0.13f, 0.17f, 1f), 1, false) }
        // nombre con su ícono pintado
        val kic = a.img("art/ui/kind-${when (k) { CKind.ARMOR -> "blindados"; CKind.FAST -> "rapidos"; else -> "enjambre" }}.png")
        val nm = t(ki.name); val nw = measureW("bold", nm, 11f) + (if (kic != null) 15 * ui else 0f)
        var nx = x + cw / 2 - nw / 2
        if (kic != null) { tex(kic, nx - 2 * ui, y + 1 * ui, 16 * ui, 16 * ui); nx += 16 * ui }
        text("bold", nm, nx, y + 10 * ui, 11f, kc, 0, false)
        // retratos de las criaturas (las más numerosas primero)
        val faces = (pv.types[k] ?: emptyMap()).entries.sortedByDescending { it.value }.take(3).mapNotNull { BEAST_FILE[it.key.key]?.let { f -> a.roundImg("art/catalogo/enemigo-$f.png") } }
        var fx = x + cw / 2 - (faces.size * 26 * ui + 8 * ui) / 2
        for (f in faces) { disc(fx + 17 * ui, y + 35 * ui, 18 * ui, Color(kc.r * 0.6f, kc.g * 0.6f, kc.b * 0.6f, 1f)); tex(f, fx + 0.5f * ui, y + 18.5f * ui, 33 * ui, 33 * ui); fx += 26 * ui }
        text("title", "×${pv.c[k]}", x + cw / 2, y + 62 * ui, 20f, WHITE, 1, false)
        // «Vence:» y el arma que mejor les va
        val vl = L("Vence: ", "Beat: "); val vw2 = measureW("bold", vl, 10.5f) + 18 * ui
        text("bold", vl, x + cw / 2 - vw2 / 2, y + 76 * ui, 10.5f, Color(0.8f, 0.85f, 0.92f, 1f), 0, false)
        tex(a.img("art/armas/wi-${ki.best.key}.png"), x + cw / 2 + vw2 / 2 - 18 * ui, y + 68 * ui, 17 * ui, 17 * ui)
        x += cw + gap
    }
    text("bold", L("«Vence» = tu arma más eficaz contra ellos", "«Beat» = your most effective weapon against them"), vw / 2, y + 94 * ui, 9.5f, Color(0.66f, 0.74f, 0.82f, 1f), 1, false)
    return y0 + ph
}

/** Globo blanco del tutorial de la web (.tip), con su punta hacia OBJETIVO, encima de la barra de mejoras. */
fun Hud.tipBubble(title: String, body: String, okId: String) {
    val ox = (vw - 405 * ui) / 2
    val x = ox + 12 * ui; val ww = 381 * ui
    val th = measure("body", body, ww - 28 * ui, 14f)
    val h = 92 * ui + th
    val y0 = barTop - 66 * ui - h
    scene.batch.setColor(0f, 0f, 0f, 0.28f); a.rounded(scene.batch, x + 2 * ui, y0 + 5 * ui, ww, h, 18 * ui)
    scene.batch.setColor(0.95f, 0.97f, 0.98f, 1f); a.rounded(scene.batch, x, y0, ww, h, 18 * ui)
    for (k in 0 until 12) { val f = k / 12f; scene.batch.draw(a.white, x + 22 * ui + f * 12 * ui, y0 + h - 1 * ui + f * 12 * ui, (1 - f) * 24 * ui, 1.2f * ui) }
    scene.batch.setColor(Color.WHITE)
    text("title", title, x + 14 * ui, y0 + 25 * ui, 16f, Color(0.04f, 0.1f, 0.16f, 1f), 0, true)
    para("body", body, x + 14 * ui, y0 + 39 * ui, ww - 28 * ui, 14f, Color(0.1f, 0.15f, 0.2f, 1f))
    btns.clear()
    val by = y0 + h - 48 * ui
    scene.batch.setColor(0.04f, 0.1f, 0.16f, 1f); a.rounded(scene.batch, x + 14 * ui, by, 108 * ui, 34 * ui, 10 * ui); scene.batch.setColor(Color.WHITE)
    text("title", L("ENTENDIDO", "GOT IT"), x + 68 * ui, by + 17 * ui, 13f, WHITE, 1, false)
    btns.add(Hud.Btn(okId, x + 14 * ui, by, 108 * ui, 34 * ui))
}

/** Pruebas del faro (#trials de la web): una por faro, agrupadas por mundo. */
fun Hud.drawTrials(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val c = sv.coll
    val ox = (vw - 405 * ui) / 2
    fun X(v: Float) = ox + v * ui
    val dim = Color(0.66f, 0.74f, 0.82f, 1f)
    val top = 84 * ui
    listBegin(top)
    var y = 92 * ui - vscroll
    y += para("body", L("Cada faro se gana en su prueba: cumple la meta y vence al jefe del final. Repítela en nivel 2 y 3 para mejorarlo.", "Each lighthouse is won in its trial: meet the goal and beat the boss at the end. Replay it at level 2 and 3 to upgrade it."), X(40f), y, 326 * ui, 13.5f, Color(0.8f, 0.86f, 0.92f, 1f), 1) + 14 * ui
    for (zi in 0 until 5) {
        val fs = FAROS.filter { it.trial?.zi == zi }; if (fs.isEmpty()) continue
        val op = sv.levelUnlocked(zi, 3)
        text("title", L(ZONES[zi].name, ZONES[zi].nameEn) + (if (op) "" else L(" · nivel ${zi + 1}-3", " · level ${zi + 1}-3")), X(29f), y + 10 * ui, 14f, if (op) Color(0.6f, 0.95f, 0.85f, 1f) else dim, 0, true)
        if (!op) lockIcon(X(29f) + measureW("title", L(ZONES[zi].name, ZONES[zi].nameEn), 14f) + 10 * ui, y + 10 * ui, 13 * ui, dim)
        y += 26 * ui
        for (f in fs) {
            val tr = c.trials[f.id] ?: 0; val tier = min(3, tr + 1); val sp = trialSpec(f, tier)
            val nm = TRIAL_NAMES[f.trial!!.type]?.let { L(it.first, it.second) } ?: ""
            val txt = if (tr >= 3) L("Las 3 pruebas superadas", "All 3 trials cleared") else
                L("Hunde ${sp.n} $nm en ${ZONES[zi].name} · ${sp.waves} oleadas · ${if (sp.bossMini) "mini jefe" else "jefe del mundo"} al final", "Sink ${sp.n} $nm in ${ZONES[zi].nameEn} · ${sp.waves} waves · ${if (sp.bossMini) "mini boss" else "world boss"} at the end") +
                (if (sp.hpMin > 0) L(" · termina con ${Math.round(sp.hpMin * 100)}% de vida", " · finish with ${Math.round(sp.hpMin * 100)}% health") else "")
            val lines = fxLines(fxOf(f.good, f.bad, max(1, tr)))
            val th = measure("body", txt, 192 * ui, 12f)
            val chipRows = if (lines.size > 2) 2 else 1
            val h = 50 * ui + th + chipRows * 26 * ui
            kit("card", X(29f), y, 348 * ui, h, if (op) 1f else 0.55f)
            val fw = 26 * ui; val fh = fw * 223f / 78f
            tex(a.faroOwn[f.id]?.tex ?: scene.skinTex(f.id) ?: a.faro.tex, X(54f) - fw / 2, y + h / 2 - fh / 2, fw, fh, if (op) 1f else 0.4f)
            text("title", f.name, X(98f), y + 18 * ui, 14.5f, WHITE)
            for (k in 0 until 3) { scene.batch.setColor(if (k < tr) Color(1f, 0.7f, 0.36f, 1f) else Color(1f, 1f, 1f, 0.15f)); a.rounded(scene.batch, X(98f + k * 17f), y + 30 * ui, 14 * ui, 5 * ui, 2.5f * ui) }
            scene.batch.setColor(Color.WHITE)
            para("body", txt, X(98f), y + 40 * ui, 192 * ui, 12f, Color(0.85f, 0.9f, 0.95f, 1f))
            var cx = X(98f); var cy = y + 46 * ui + th
            for ((s2, good) in lines) {
                val w = measureW("bold", s2, 10.5f) + 14 * ui
                if (cx + w > X(300f)) { cx = X(98f); cy += 24 * ui }
                scene.batch.setColor(if (good) Color(0.3f, 0.85f, 0.6f, 0.16f) else Color(1f, 0.45f, 0.4f, 0.16f)); a.rounded(scene.batch, cx, cy, w, 20 * ui, 10 * ui); scene.batch.setColor(Color.WHITE)
                text("bold", s2, cx + 7 * ui, cy + 10 * ui, 10.5f, if (good) GOOD else BAD, 0, false); cx += w + 6 * ui
            }
            if (op && tr < 3) {
                val bx = X(305f); val by = y + h / 2 - 25 * ui
                kit("big", bx, by, 62 * ui, 50 * ui)
                text("title", L("JUGAR", "PLAY"), bx + 31 * ui, by + 19 * ui, 13f, INK, 1, false)
                text("bold", L("Nv $tier", "Lv $tier"), bx + 31 * ui, by + 35 * ui, 9.5f, INK, 1, false)
                lbtn("trial:${f.id}:$tier", bx, by, 62 * ui, 50 * ui)
            }
            y += h + 9 * ui
        }
        y += 6 * ui
    }
    listEnd(y + vscroll - top)
    backY = y
    topBar(sv, L("PRUEBAS DEL FARO", "LIGHTHOUSE TRIALS")); helpBtn("trials")
}
