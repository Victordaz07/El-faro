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
fun Hud.abil(id: String, path: String, label: String, x: Float, y: Float, s: Float, p0: Float, now: Float, armed: Boolean = false) {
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
    text("title", label, x + s / 2, y + s + 6 * ui, 8f, if (ready) WHITE else DIM, 1)
    btns.add(Hud.Btn(id, x, y, s, s + 10 * ui))
}
private fun gearIcon(a: Assets, id: String): Texture? = if (id.startsWith("c-")) a.img("art/bendiciones/bless-${id.substring(2)}.png") else a.img("art/arsenal/gear-$id.png")

/* ---------- Modos ---------- */
fun Hud.drawModes(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val top = 58 * ui; listBegin(top)
    var y = top + 6 * ui - vscroll
    for (m in MODES) {
        val open = sv.unlocked(m.unlock)
        val dh = measure("body", t(m.desc), vw - 110 * ui, 10f)
        val h = max(96 * ui, 54 * ui + dh)
        panel(10 * ui, y, vw - 20 * ui, h, if (open) ROW else Color(0.08f, 0.1f, 0.13f, 0.92f))
        tex(a.img("art/ui/modo-${m.id}.png"), 18 * ui, y + 12 * ui, 64 * ui, 64 * ui, if (open) 1f else 0.35f)
        text("title", (if (open) "" else "× ") + t(m.name), 92 * ui, y + 16 * ui, 15f, if (open) WHITE else DIM)
        val rec = sv.modes[m.id] ?: if (m.id == "endless") sv.zoneBest.values.maxOrNull() ?: 0 else 0
        if (rec > 0) text("bold", L("Récord: ", "Best: ") + (if (m.id == "travesia") "$rec%" else rec.toString()), vw - 22 * ui, y + 16 * ui, 10f, GOLD, 2)
        MODE_GEAR[m.id]?.let { text("bold", L("Fabrica: ", "Makes: ") + t(it), 92 * ui, y + 34 * ui, 10f, Color(0.5f, 0.95f, 0.88f, 1f)) }
        if (open) para("body", t(m.desc), 92 * ui, y + 44 * ui, vw - 110 * ui, 10f, DIM)
        else para("body", L("Supera el nivel ", "Beat level ") + m.unlock.split("-").let { "${it[0].toInt() + 1}-${it[1]}" } + L(" para abrirlo", " to unlock it"), 92 * ui, y + 44 * ui, vw - 110 * ui, 10f, DIM)
        if (open) lbtn("mode:${m.id}", 10 * ui, y, vw - 20 * ui, h)
        y += h + 8 * ui
    }
    listEnd(y + vscroll - top)
    topBar(sv, L("MODOS DE JUEGO", "GAME MODES")); helpBtn("modes")
}

/* ---------- Arsenal ---------- */
fun Hud.drawArsenal(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val gs = sv.gear; val far = levelOf(sv.xp).lv
    val kinds = listOf(GKind.RELIC, GKind.TOOL, GKind.PROV, GKind.PLAN, GKind.CARD)
    val names = listOf(L("RELIQUIAS", "RELICS"), L("HERRAM.", "TOOLS"), L("PROVIS.", "SUPPLIES"), L("PLANOS", "PLANS"), L("CARTAS", "CARDS"))
    val k = kinds[arsTab]
    val top = 140 * ui
    listBegin(top)
    var y = top + 4 * ui - vscroll
    val items = GEAR.filter { it.kind == k }.sortedByDescending { if (k == GKind.PROV) gs.prov[it.id] ?: 0 else gs.own[it.id] ?: 0 }
    for (d in items) {
        val lv = gs.own[d.id] ?: 0; val cnt = gs.prov[d.id] ?: 0
        val have = if (k == GKind.PROV) cnt > 0 else lv > 0
        val on = when (k) { GKind.RELIC -> d.id in gs.relics.take(relicSlots(far)); GKind.TOOL -> d.id in gs.tools.take(TOOL_SLOTS); GKind.CARD -> d.id in gs.cards.take(cardSlots(far)); GKind.PROV -> gs.use == d.id; else -> have }
        val dh = measure("body", d.desc, vw - 200 * ui, 10f)
        val h = max(84 * ui, 44 * ui + dh)
        panel(10 * ui, y, vw - 20 * ui, h, if (on) Color(0.08f, 0.3f, 0.32f, 0.96f) else if (have) ROW else Color(0.07f, 0.1f, 0.13f, 0.9f))
        val rc = d.rarity?.let { Col.parse(it.col) } ?: Color(0.5f, 0.95f, 0.88f, 1f)
        scene.batch.setColor(rc.r, rc.g, rc.b, if (have) 0.35f else 0.12f); scene.batch.draw(a.disc, 16 * ui, y + 10 * ui, 60 * ui, 60 * ui); scene.batch.setColor(Color.WHITE)
        tex(gearIcon(a, d.id), 20 * ui, y + 14 * ui, 52 * ui, 52 * ui, if (have) 1f else 0.25f)
        text("bold", if (have) d.name else "???", 86 * ui, y + 15 * ui, 12.5f, if (have) rc else DIM)
        val sub = if (k == GKind.PROV) "×$cnt" else if (have) L("Nv $lv/3", "Lv $lv/3") else ""
        text("bold", (d.rarity?.let { t(it.es) + "  " } ?: "") + sub, 86 * ui, y + 31 * ui, 9.5f, DIM)
        para("body", if (have) d.desc else L("Se fabrica en: ", "Made in: ") + when (k) { GKind.RELIC -> if (d.rarity == Rarity.LEGENDARIA) L("jefes y logros", "bosses and achievements") else L("Travesía", "Voyage"); GKind.TOOL -> L("Asedio pirata", "Pirate siege"); GKind.PROV -> L("Escolta", "Escort"); GKind.PLAN -> L("Modo Costa", "Coast mode"); else -> L("Aguante", "Endurance") }, 86 * ui, y + 40 * ui, vw - 200 * ui, 10f, if (have) WHITE else DIM)
        val bx = vw - 104 * ui
        if (have && k != GKind.PLAN) { val lb = if (on) L("QUITAR", "REMOVE") else L("PONER", "EQUIP"); val bc = if (on) Color(0.55f, 0.7f, 0.85f, 1f) else TEAL; btn("", lb, bx, y + 10 * ui, 86 * ui, 30 * ui, bc); lbtn("equip:${d.id}", bx, y + 10 * ui, 86 * ui, 30 * ui) }
        val fc = if (have) forgeCost(d, lv) else null
        if (fc != null) { val can = gs.frag >= fc; btn("", "✦ $fc", bx, y + 46 * ui, 86 * ui, 28 * ui, Color(0.75f, 0.52f, 1f, 1f), can); if (can) lbtn("forge:${d.id}", bx, y + 46 * ui, 86 * ui, 28 * ui) }
        y += h + 6 * ui
    }
    // los botones creados por btn() dentro de la lista no deben contar: se quitan los vacíos
    btns.removeAll { it.id.isEmpty() }
    listEnd(y + vscroll - top)
    topBar(sv, L("ARSENAL", "ARSENAL")); helpBtn("arsenal")
    tabs("ars", names, arsTab, 58 * ui)
    val slots = when (k) { GKind.RELIC -> L("Ranuras: ${gs.relics.take(relicSlots(far)).size}/${relicSlots(far)}", "Slots: ${gs.relics.take(relicSlots(far)).size}/${relicSlots(far)}") + L(" (3.ª con farero nivel 10)", " (3rd at keeper level 10)")
        GKind.TOOL -> L("Botones: ${gs.tools.size}/$TOOL_SLOTS (junto al Destello)", "Buttons: ${gs.tools.size}/$TOOL_SLOTS (next to Flash)"); GKind.PROV -> L("Se gasta 1 al empezar una partida", "1 is used when a run starts")
        GKind.PLAN -> L("Siempre activos", "Always active"); else -> L("Mazo: ${gs.cards.take(cardSlots(far)).size}/${cardSlots(far)} · empiezas con esas bendiciones", "Deck: ${gs.cards.take(cardSlots(far)).size}/${cardSlots(far)} · you start with those blessings") }
    text("bold", slots, 14 * ui, 106 * ui, 10f, DIM)
    text("title", "✦ ${gs.frag}", vw - 16 * ui, 106 * ui, 14f, Color(0.78f, 0.6f, 1f, 1f), 2)
}

/* ---------- Colección ---------- */
fun Hud.drawColl(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val c = sv.coll
    val top = 100 * ui
    listBegin(top)
    var y = top + 4 * ui - vscroll
    when (collTab) {
        0 -> for (f in FAROS) {
            val lv = c.faros[f.id] ?: 0; val on = sv.skin == f.id
            val lines = fxLines(fxOf(f.good, f.bad, max(1, lv)))
            val h = 100 * ui + max(0, lines.size - 2) * 14 * ui
            panel(10 * ui, y, vw - 20 * ui, h, if (on) Color(0.08f, 0.3f, 0.32f, 0.96f) else if (lv > 0) ROW else Color(0.07f, 0.1f, 0.13f, 0.9f))
            val own = a.faroOwn[f.id]; val ft = own?.tex ?: scene.skinTex(f.id) ?: a.faro.tex
            val fw = 26 * ui; val fh = fw * 223f / 78f
            tex(ft, 22 * ui, y + 6 * ui, fw, min(fh, h - 12 * ui), if (lv > 0) 1f else 0.3f)
            text("bold", f.name, 62 * ui, y + 15 * ui, 12.5f, if (lv > 0) WHITE else DIM)
            if (lv > 0) text("bold", L("Nv $lv/3", "Lv $lv/3"), vw - 22 * ui, y + 15 * ui, 10f, GOLD, 2)
            var ly = y + 32 * ui
            for ((s, good) in lines) { text("body", s, 62 * ui, ly, 10f, if (good) GOOD else BAD); ly += 14 * ui }
            if (lines.isEmpty()) { text("body", L("Sin efectos", "No effects"), 62 * ui, ly, 10f, DIM); ly += 14 * ui }
            val T = f.trial
            if (T != null) {
                val nm = TRIAL_NAMES[T.type]?.let { L(it.first, it.second) } ?: ""
                val tier = nextTier(c, f.id); val done = (c.trials[f.id] ?: 0) >= 3
                val sp = trialSpec(f, tier)
                text("body", L("Prueba: hunde ${sp.n} $nm", "Trial: sink ${sp.n} $nm") + (if (T.hpMin > 0) L(" · vida ≥${Math.round(T.hpMin * 100)}%", " · health ≥${Math.round(T.hpMin * 100)}%") else "") + " · " + L(ZONES[T.zi].name, ZONES[T.zi].nameEn), 62 * ui, ly + 2 * ui, 9.5f, Color(0.6f, 0.85f, 1f, 1f))
                val open = sv.levelUnlocked(T.zi, 3)
                val bx = vw - 120 * ui
                if (done) text("bold", L("COMPLETA", "COMPLETE"), bx + 50 * ui, y + h - 22 * ui, 10f, GOOD, 1)
                else { btn("", if (open) L("PRUEBA $tier", "TRIAL $tier") else L("Nivel ${T.zi + 1}-3", "Level ${T.zi + 1}-3"), bx, y + h - 38 * ui, 104 * ui, 30 * ui, Color(0.6f, 0.8f, 1f, 1f), open); if (open) lbtn("trial:${f.id}:$tier", bx, y + h - 38 * ui, 104 * ui, 30 * ui) }
            }
            if (lv > 0 && !on) { btn("", L("PONER", "EQUIP"), vw - 120 * ui, y + 26 * ui, 104 * ui, 28 * ui, TEAL); lbtn("skin:${f.id}", vw - 120 * ui, y + 26 * ui, 104 * ui, 28 * ui) }
            else if (on) text("bold", L("PUESTO", "EQUIPPED"), vw - 68 * ui, y + 40 * ui, 10f, TEAL, 1)
            y += h + 6 * ui
        }
        1 -> for (b in BULBS) {
            val lv = c.bulbs[b.id] ?: 0; val on = sv.beam == b.id
            val lines = fxLines(fxOf(b.good, b.bad, max(1, lv)))
            val rec = if (lv < 3 && b.recipe.isNotEmpty()) recipeFor(b, lv + 1) else emptyMap()
            val h = 92 * ui + max(0, lines.size - 2) * 14 * ui + (if (rec.isNotEmpty()) 26 * ui else 0f)
            panel(10 * ui, y, vw - 20 * ui, h, if (on) Color(0.08f, 0.3f, 0.32f, 0.96f) else if (lv > 0) ROW else Color(0.07f, 0.1f, 0.13f, 0.9f))
            val rgb = b.rgb.split(",").map { it.trim().toFloat() / 255f }
            scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); scene.batch.setColor(rgb[0], rgb[1], rgb[2], if (lv > 0) 0.5f else 0.15f); scene.batch.draw(a.glow, 8 * ui, y + 4 * ui, 64 * ui, 64 * ui); scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA); scene.batch.setColor(Color.WHITE)
            tex(a.img("art/coleccion/bulb-${b.id}.png"), 16 * ui, y + 12 * ui, 48 * ui, 48 * ui, if (lv > 0) 1f else 0.3f)
            text("bold", b.name, 72 * ui, y + 15 * ui, 12.5f, if (lv > 0) WHITE else DIM)
            if (lv > 0) text("bold", L("Nv $lv/3", "Lv $lv/3"), vw - 22 * ui, y + 15 * ui, 10f, GOLD, 2)
            var ly = y + 32 * ui
            for ((s, good) in lines) { text("body", s, 72 * ui, ly, 10f, if (good) GOOD else BAD); ly += 14 * ui }
            if (lines.isEmpty()) { text("body", L("La luz de siempre", "The classic light"), 72 * ui, ly, 10f, DIM); ly += 14 * ui }
            if (rec.isNotEmpty()) {
                var rx = 72 * ui
                for ((id, n) in rec) { val have = c.el[id] ?: 0; tex(a.img("art/coleccion/el-$id.png"), rx, ly, 20 * ui, 20 * ui); text("bold", "$have/$n", rx + 22 * ui, ly + 10 * ui, 9.5f, if (have >= n) GOOD else BAD); rx += 66 * ui }
                val can = canPay(c, rec)
                btn("", if (lv == 0) L("FABRICAR", "CRAFT") else L("SUBIR", "UPGRADE"), vw - 120 * ui, y + h - 36 * ui, 104 * ui, 28 * ui, GOLD, can); if (can) lbtn("craft:${b.id}", vw - 120 * ui, y + h - 36 * ui, 104 * ui, 28 * ui)
            }
            if (lv > 0 && !on) { btn("", L("PONER", "EQUIP"), vw - 120 * ui, y + 26 * ui, 104 * ui, 28 * ui, TEAL); lbtn("beam:${b.id}", vw - 120 * ui, y + 26 * ui, 104 * ui, 28 * ui) }
            else if (on) text("bold", L("PUESTA", "EQUIPPED"), vw - 68 * ui, y + 40 * ui, 10f, TEAL, 1)
            y += h + 6 * ui
        }
        else -> {
            val cw = (vw - 30 * ui) / 2
            for ((i, e) in ELEMENTS.withIndex()) {
                val x = 10 * ui + (i % 2) * (cw + 10 * ui); val yy = y + (i / 2) * 70 * ui
                val n = c.el[e.id] ?: 0
                panel(x, yy, cw, 62 * ui, if (n > 0) ROW else Color(0.07f, 0.1f, 0.13f, 0.9f))
                tex(a.img("art/coleccion/el-${e.id}.png"), x + 8 * ui, yy + 11 * ui, 40 * ui, 40 * ui, if (n > 0) 1f else 0.35f)
                text("bold", e.name, x + 54 * ui, yy + 20 * ui, 10.5f, if (e.rare) GOLD else WHITE)
                text("title", "×$n", x + 54 * ui, yy + 42 * ui, 14f, if (n > 0) WHITE else DIM)
                lbtn("help:el-${e.id}", x, yy, cw, 62 * ui)
            }
            y += ((ELEMENTS.size + 1) / 2) * 70 * ui
            y += para("body", L("Los elementos caen de las criaturas en la campaña, el infinito y las pruebas. Los jefes sueltan más. Sirven para fabricar bombillas.", "Elements drop from creatures in the campaign, endless mode and trials. Bosses drop more. Use them to craft bulbs."), 14 * ui, y + 4 * ui, vw - 28 * ui, 10.5f, DIM) + 10 * ui
        }
    }
    btns.removeAll { it.id.isEmpty() }
    listEnd(y + vscroll - top)
    topBar(sv, L("COLECCIÓN", "COLLECTION")); helpBtn(if (collTab == 0) "trials" else "coll")
    tabs("coll", listOf(L("FAROS", "LIGHTHOUSES"), L("BOMBILLAS", "BULBS"), L("ELEMENTOS", "ELEMENTS")), collTab, 58 * ui)
}

/* ---------- Logros ---------- */
fun Hud.drawAchs(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val top = 92 * ui
    listBegin(top)
    var y = top + 4 * ui - vscroll
    val list = Achs.list.sortedWith(compareBy<AchDef> { it.id in sv.ach }.thenByDescending { achProg(it.id, sv).let { p -> p.first.toFloat() / p.second } })
    for (a2 in list) {
        val done = a2.id in sv.ach; val (v, gl) = achProg(a2.id, sv)
        val extra = listOfNotNull(a2.fxText, a2.title?.let { L("Título: ", "Title: ") + it }, a2.gear?.let { gearDef(it)?.name }, if (a2.el.isNotEmpty()) a2.el.entries.joinToString(" ") { (k, n) -> "${elemDef(k)?.name} ×$n" } else null).joinToString(" · ")
        val h = if (extra.isEmpty()) 74 * ui else 90 * ui
        panel(10 * ui, y, vw - 20 * ui, h, if (done) Color(0.1f, 0.26f, 0.22f, 0.95f) else ROW)
        tex(a.img("art/logros/ach-${a2.id}.png"), 16 * ui, y + 10 * ui, 52 * ui, 52 * ui, if (done) 1f else 0.45f)
        text("bold", a2.name, 76 * ui, y + 15 * ui, 12f, if (done) GOOD else WHITE)
        text("body", a2.desc, 76 * ui, y + 32 * ui, 10f, DIM)
        if (extra.isNotEmpty()) text("body", extra, 76 * ui, y + 70 * ui, 9f, GOLD)
        val bw = vw - 190 * ui
        panel(76 * ui, y + 46 * ui, bw, 10 * ui, Color(0f, 0f, 0f, 0.5f))
        val p = min(1f, v.toFloat() / gl); if (p > 0.02f) panel(76 * ui, y + 46 * ui, max(10 * ui, bw * p), 10 * ui, if (done) GOOD else TEAL)
        text("bold", "$v/$gl", 76 * ui + bw / 2, y + 51 * ui, 8f, WHITE, 1, false)
        tex(a.coralIcon, vw - 100 * ui, y + 36 * ui, 20 * ui, 20 * ui)
        text("title", a2.reward.toString(), vw - 76 * ui, y + 46 * ui, 12f, CORALC)
        if (done) text("title", "✓", vw - 30 * ui, y + 20 * ui, 18f, GOOD, 1)
        if (done && a2.titleEs != null) { val on = sv.coll.title == a2.id; text("bold", if (on) L("TÍTULO PUESTO", "TITLE ON") else L("USAR TÍTULO", "USE TITLE"), vw - 30 * ui, y + 70 * ui, 8.5f, if (on) GOOD else TEAL, 2); lbtn("title:${a2.id}", vw - 120 * ui, y + 58 * ui, 110 * ui, 26 * ui) }
        y += h + 6 * ui
    }
    listEnd(y + vscroll - top)
    topBar(sv, L("LOGROS", "ACHIEVEMENTS")); helpBtn("achs")
    text("bold", "${sv.ach.size}/${Achs.list.size}  ·  " + L("Bajas: ${sv.stats.kills} · Jefes: ${sv.stats.bosses} · Partidas: ${sv.stats.runs}", "Kills: ${sv.stats.kills} · Bosses: ${sv.stats.bosses} · Runs: ${sv.stats.runs}"), vw / 2, 74 * ui, 10f, DIM, 1)
}

/* ---------- Bestiario ---------- */
fun Hud.drawBestiary(sv: Save) {
    btns.clear()
    rect(0f, 0f, vw, vh, BG)
    val top = 58 * ui
    listBegin(top)
    var y = top + 6 * ui - vscroll
    val B = Texts.beasts ?: return
    var zone = -9
    val cw = (vw - 30 * ui) / 2
    var col = 0
    for (i in 0 until B.size) {
        val b = B.get(i); val z = b.getInt("zone")
        if (z != zone) {
            if (col == 1) { y += 96 * ui; col = 0 }
            zone = z
            text("title", if (z < 0) L("PIRATAS", "PIRATES") else L(ZONES[z].name, ZONES[z].nameEn), 14 * ui, y + 12 * ui, 13f, GOLD)
            y += 28 * ui
        }
        val id = b.getString("id"); val seen = !b.getBoolean("discover") || id in sv.seen
        val x = 10 * ui + col * (cw + 10 * ui)
        panel(x, y, cw, 88 * ui, if (seen) ROW else Color(0.07f, 0.1f, 0.13f, 0.9f))
        val img = a.img("art/catalogo/enemigo-${BEAST_FILE[id]}.png")
        if (img != null) { if (seen) tex(img, x + 6 * ui, y + 6 * ui, 76 * ui, 76 * ui) else { scene.batch.setColor(0f, 0.02f, 0.05f, 0.9f); scene.batch.draw(img, x + 6 * ui, y + 6 * ui, 76 * ui, 76 * ui, 0, 0, img.width, img.height, false, true); scene.batch.setColor(Color.WHITE) } }
        para("bold", if (seen) Texts.beastName(b) else "???", x + 86 * ui, y + 30 * ui, cw - 92 * ui, 11f, if (seen) WHITE else DIM)
        if (seen) lbtn("beast:$i", x, y, cw, 88 * ui)
        col++
        if (col == 2) { col = 0; y += 96 * ui }
    }
    if (col == 1) y += 96 * ui
    listEnd(y + vscroll - top)
    topBar(sv, L("BESTIARIO", "BESTIARY")); helpBtn("bestiary")
}
fun Hud.drawBeastCard(i: Int) {
    val b = Texts.beasts?.get(i) ?: return
    rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.85f))
    val x = 14 * ui; val w = vw - 28 * ui; val y0 = 40 * ui
    panel(x, y0, w, vh - 80 * ui, Color(0.05f, 0.13f, 0.2f, 0.98f))
    val id = b.getString("id")
    tex(a.img("art/catalogo/enemigo-${BEAST_FILE[id]}.png"), vw / 2 - 80 * ui, y0 + 10 * ui, 160 * ui, 160 * ui)
    text("title", Texts.beastName(b), vw / 2, y0 + 186 * ui, 20f, WHITE, 1)
    var y = y0 + 206 * ui
    val et = EType.entries.firstOrNull { it.key == id }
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
    var y = by + 32 * ui
    // pausa
    panel(vw - 44 * ui, by + 18 * ui, 34 * ui, 30 * ui, GLASS); text("title", "II", vw - 27 * ui, by + 33 * ui, 13f, WHITE, 1, false); btns.add(Hud.Btn("pause", vw - 48 * ui, by + 14 * ui, 42 * ui, 38 * ui))
    // jefe
    g.boss?.let { bo ->
        val nm = when (bo.type) { EType.CAPTAIN -> t("CAPITÁN PIRATA"); EType.MEGA -> t("MEGA BARCO PIRATA") + " · " + g.megaLabel(bo); else -> L(g.zone.boss, g.zone.boss) }
        val bw = vw - 90 * ui
        text("title", nm, 12 * ui, y + 4 * ui, 11f, Color(1f, 0.55f, 0.6f, 1f))
        panel(12 * ui, y + 14 * ui, bw, 9 * ui, Color(0f, 0f, 0f, 0.6f))
        val fr = g.bossFrac(bo).toFloat(); if (fr > 0.01f) panel(12 * ui, y + 14 * ui, max(9 * ui, bw * fr), 9 * ui, Color(1f, 0.36f, 0.48f, 1f))
        y += 30 * ui
    }
    // misión de los modos
    when (g.mode) {
        Mode.ESCOLTA -> { text("bold", L("Entregas ${g.deliveries}/${MR.escoltaTotal}", "Deliveries ${g.deliveries}/${MR.escoltaTotal}"), 12 * ui, y + 4 * ui, 11f, Color(0.56f, 0.91f, 1f, 1f)); y += 18 * ui }
        Mode.TRAVESIA -> {
            val bw = vw - 90 * ui
            text("bold", L("Travesía ${(g.missionProgress * 100).toInt()}%", "Voyage ${(g.missionProgress * 100).toInt()}%"), 12 * ui, y + 4 * ui, 11f, Color(0.56f, 0.91f, 1f, 1f))
            panel(12 * ui, y + 14 * ui, bw, 7 * ui, Color(0f, 0f, 0f, 0.5f)); panel(12 * ui, y + 14 * ui, max(7 * ui, bw * g.missionProgress.toFloat()), 7 * ui, TEAL); y += 26 * ui
        }
        else -> {}
    }
    g.trial?.let { T -> val nm = TRIAL_NAMES[T.type]?.let { L(it.first, it.second) } ?: ""; text("bold", L("Hunde $nm: ${min(T.kills, T.n)}/${T.n}", "Sink $nm: ${min(T.kills, T.n)}/${T.n}") + (if (T.hpMin > 0) L(" · vida ≥${Math.round(T.hpMin * 100)}%", " · health ≥${Math.round(T.hpMin * 100)}%") else ""), 12 * ui, y + 4 * ui, 11f, if (T.kills >= T.n) GOOD else GOLD); y += 18 * ui }
    // Costa: lo que viene y ¡QUE VENGAN!
    if (g.mode == Mode.COSTA) {
        g.costaPreview()?.let { pv ->
            val s = L("Próxima: ", "Next: ") + pv.entries.joinToString("  ") { (k, n) -> t(KIND_INFO[k]!!.name) + " $n" }
            text("bold", s, vw / 2, y + 6 * ui, 10f, Color(1f, 0.86f, 0.6f, 1f), 1); y += 18 * ui
            if (g.wave >= 1 && g.pauseT > 0.3) bigButton("early", L("¡QUE VENGAN! +${g.earlyBonus}", "BRING THEM! +${g.earlyBonus}"), vw / 2 - 90 * ui, panelTop - 120 * ui, 180 * ui, 40 * ui, Color(1f, 0.85f, 0.45f, 1f))
        }
        abil("volley", "art/botones/boton-andanada.png", L("ANDANADA", "VOLLEY"), 12 * ui, panelTop - 132 * ui, 54 * ui, (1 - g.volleyCd / COSTA.volleyCd).toFloat(), now, armed = pendingTool == "volley")
    }
    // herramientas del Arsenal
    for ((i, id) in g.toolList.withIndex()) {
        val cd = if (id == "buque") g.fleetCd else g.toolCds[id] ?: 0.0
        val mx = if (id == "buque") g.toolMax("buque") else g.toolMax(id)
        val busy = id == "buque" && (g.fleet != null || g.fleetAt >= 0)
        abil("tool:$id", "art/botones/boton-$id.png", gearDef(id)?.name ?: id, 12 * ui, panelTop - 132 * ui - i * 72 * ui, 54 * ui, if (busy) 0f else (1 - cd / mx).toFloat(), now, armed = pendingTool == id)
    }
    if (pendingTool != null) text("title", L("Toca el mar", "Tap the sea"), vw / 2, panelTop - 150 * ui, 14f, Color(0.5f, 1f, 0.9f, 1f), 1)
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
fun Hud.costaCards(g: Game, y: Float) {
    for ((i, s) in g.slots.withIndex()) {
        val x = gapC + i * (cardW + gapC) - scroll
        if (x > vw || x + cardW < 0) continue
        panel(x, y, cardW, cardH, Color(0.06f, 0.15f, 0.22f, 0.96f))
        val w = s.w
        if (s.open && w != null) {
            val fin = s.br > 0 && s.lv >= COSTA.maxLv
            val key = "wi-${w.key}" + (if (s.br > 0) "-${s.br}" else "") + (if (fin) "-max" else "")
            tex(a.img("art/armas/$key.png") ?: a.img("art/armas/wi-${w.key}.png"), x + 4 * ui, y + 4 * ui, 34 * ui, 34 * ui)
            val nm = if (s.br > 0) WBRANCHES.first { it.w == w && it.br == s.br }.let { if (fin) t(it.max) else t(it.name) } else t(weaponInfo(w).name)
            para("bold", nm, x + 40 * ui, y + 6 * ui, cardW - 44 * ui, 9.5f, WHITE)
            text("body", L("Nv ${s.lv}/${COSTA.maxLv}", "Lv ${s.lv}/${COSTA.maxLv}"), x + 40 * ui, y + 34 * ui, 9f, DIM, 0, false)
            val bx = x + 5 * ui; val bw2 = cardW - 10 * ui; val by2 = y + cardH - 34 * ui
            if (s.lv >= COSTA.maxLv) text("title", "MAX", x + cardW / 2, by2 + 14 * ui, 13f, TEAL, 1, false)
            else if (g.needsBranch(i)) { panel(bx, by2, bw2, 29 * ui, GOLD); text("title", L("EVOLUCIONAR", "EVOLVE"), x + cardW / 2, by2 + 14 * ui, 10.5f, Color(0.15f, 0.08f, 0f, 1f), 1, false); btns.add(Hud.Btn("branch:$i", x, y, cardW, cardH)) }
            else { val c = g.upCost(i); val can = g.pearls >= c; panel(bx, by2, bw2, 29 * ui, if (can) Color(0.2f, 0.78f, 0.72f, 1f) else OFF); tex(a.perla, bx + 6 * ui, by2 + 5 * ui, 19 * ui, 19 * ui); text("title", c.toString(), x + cardW / 2 + 8 * ui, by2 + 14 * ui, 14f, if (can) Color(0.02f, 0.1f, 0.14f, 1f) else DIM, 1, false); btns.add(Hud.Btn("upslot:$i", x, y, cardW, cardH)) }
        } else if (g.slotAvail(i)) {
            tex(a.img("art/armas/wi-libre.png"), x + cardW / 2 - 22 * ui, y + 6 * ui, 44 * ui, 44 * ui)
            panel(x + 5 * ui, y + cardH - 34 * ui, cardW - 10 * ui, 29 * ui, TEAL)
            text("title", L("ABRIR", "OPEN"), x + cardW / 2, y + cardH - 20 * ui, 12f, Color(0.02f, 0.1f, 0.14f, 1f), 1, false)
            btns.add(Hud.Btn("wpick:$i", x, y, cardW, cardH))
        } else {
            tex(a.img("art/armas/wi-bloq.png"), x + cardW / 2 - 22 * ui, y + 6 * ui, 44 * ui, 44 * ui, 0.6f)
            text("bold", L("Ola ${COSTA.slotWave[i]}", "Wave ${COSTA.slotWave[i]}"), x + cardW / 2, y + cardH - 20 * ui, 11f, DIM, 1, false)
        }
    }
}

/** Ventanas encima de la partida: elegir arma, elegir rama, pausa y ficha de criatura nueva. */
fun Hud.overlays(g: Game, now: Float) {
    val wp = wpick; val bp = bpick
    if (wp >= 0) {
        rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.75f))
        btns.add(Hud.Btn("closepick", 0f, 0f, vw, vh))
        text("title", L("ELIGE UN ARMA", "CHOOSE A WEAPON"), vw / 2, vh * 0.2f, 22f, TEAL, 1)
        var y = vh * 0.25f
        for (w in WEAPONS) {
            val c = g.openCost(wp, w.id); val can = g.pearls >= c
            panel(14 * ui, y, vw - 28 * ui, 78 * ui, ROW)
            tex(a.img("art/armas/wi-${w.id.key}.png"), 20 * ui, y + 10 * ui, 58 * ui, 58 * ui)
            text("bold", t(w.name), 86 * ui, y + 16 * ui, 13f, Col.parse(w.col))
            para("body", t(w.desc), 86 * ui, y + 28 * ui, vw - 220 * ui, 9.5f, DIM)
            val best = KIND_INFO.entries.firstOrNull { it.value.best == w.id }?.let { L("Fuerte contra: ", "Strong vs: ") + t(it.value.name) } ?: L("Fuerte contra: enjambre", "Strong vs: swarm")
            text("body", best, 86 * ui, y + 66 * ui, 9f, GOLD)
            btn("pickw:$wp:${w.id.key}", c.toString(), vw - 116 * ui, y + 22 * ui, 94 * ui, 34 * ui, Color(0.2f, 0.78f, 0.72f, 1f), can, a.perla)
            y += 86 * ui
        }
    }
    if (bp >= 0) {
        val s = g.slots[bp]; val w = s.w ?: return
        rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.78f))
        btns.add(Hud.Btn("closepick", 0f, 0f, vw, vh))
        text("title", L("ELIGE SU EVOLUCIÓN", "CHOOSE ITS EVOLUTION"), vw / 2, vh * 0.16f, 20f, GOLD, 1)
        tex(a.img("art/armas/wi-${w.key}.png"), vw / 2 - 32 * ui, vh * 0.2f, 64 * ui, 64 * ui)
        val c = g.upCost(bp); val can = g.pearls >= c
        val cw = (vw - 36 * ui) / 2; val y = vh * 0.2f + 84 * ui
        for ((k, wb) in WBRANCHES.filter { it.w == w }.withIndex()) {
            val x = 12 * ui + k * (cw + 12 * ui); val col = Col.parse(wb.col)
            panel(x, y, cw, 250 * ui, ROW)
            scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); scene.batch.setColor(col.r, col.g, col.b, 0.35f); scene.batch.draw(a.glow, x + cw / 2 - 50 * ui, y + 2 * ui, 100 * ui, 100 * ui); scene.batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA); scene.batch.setColor(Color.WHITE)
            tex(a.img("art/armas/wi-${w.key}-${wb.br}.png"), x + cw / 2 - 40 * ui, y + 12 * ui, 80 * ui, 80 * ui)
            text("title", t(wb.name), x + cw / 2, y + 108 * ui, 15f, col, 1)
            var yy = y + 122 * ui
            yy += para("body", t(wb.desc), x + 10 * ui, yy, cw - 20 * ui, 9.5f, WHITE) + 6 * ui
            for ((es, en) in wb.chips) { text("bold", "• " + L(es, en), x + 12 * ui, yy + 6 * ui, 9.5f, GOLD); yy += 15 * ui }
            text("body", L("Nivel 6: ", "Level 6: ") + t(wb.max), x + cw / 2, y + 214 * ui, 9f, DIM, 1)
            btn("pickb:$bp:${wb.br}", c.toString(), x + 10 * ui, y + 226 * ui - 4 * ui, cw - 20 * ui, 30 * ui, col, can, a.perla)
        }
    }
    if (paused) {
        rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.8f))
        text("title", L("PAUSA", "PAUSED"), vw / 2, vh * 0.22f, 32f, TEAL, 1)
        var y = vh * 0.3f
        val info = listOf(L("Oleada", "Wave") + " ${g.shownWave}", L("Criaturas hundidas: ", "Creatures sunk: ") + g.kills, L("Perlas: ", "Pearls: ") + g.pearls,
            L("Daño ", "Damage ") + Math.round(g.st.dmg) + " · " + L("Cadencia ", "Rate ") + String.format(java.util.Locale.US, "%.2f", g.st.spd) + " · " + L("Vida ", "Health ") + Math.round(g.st.hp))
        for (s in info) { text("bold", s, vw / 2, y, 13f, WHITE, 1); y += 22 * ui }
        val bl = BLESSINGS.filter { (g.bl[it.id] ?: 0) > 0 }
        if (bl.isNotEmpty()) { y += 6 * ui; y += para("body", L("Bendiciones: ", "Blessings: ") + bl.joinToString(", ") { L(it.name, it.nameEn) + " ×" + g.bl[it.id] }, 24 * ui, y, vw - 48 * ui, 10.5f, GOLD, Align.center) + 10 * ui }
        bigButton("resume", L("SEGUIR", "RESUME"), vw / 2 - 90 * ui, y + 10 * ui, 180 * ui, 50 * ui, TEAL)
        bigButton("abandon", L("ABANDONAR", "QUIT"), vw / 2 - 70 * ui, y + 76 * ui, 140 * ui, 42 * ui, Color(1f, 0.55f, 0.55f, 1f))
    }
    val tp = tip
    if (tp != null) {
        rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.55f))
        val x = 24 * ui; val w = vw - 48 * ui; val y0 = vh * 0.3f
        val th = measure("body", t(tp.text), w - 32 * ui, 12f)
        panel(x, y0, w, 96 * ui + th, Color(0.05f, 0.2f, 0.26f, 0.98f))
        text("title", t(tp.title), vw / 2, y0 + 22 * ui, 17f, TEAL, 1)
        para("body", t(tp.text), x + 16 * ui, y0 + 40 * ui, w - 32 * ui, 12f, WHITE)
        btns.clear()
        bigButton("tipok", L("ENTENDIDO", "GOT IT"), vw / 2 - 70 * ui, y0 + 50 * ui + th, 140 * ui, 38 * ui, TEAL)
        return
    }
    val nb = newBeast
    if (nb != null) {
        val B = Texts.beasts; var idx = -1
        if (B != null) for (i in 0 until B.size) if (B.get(i).getString("id") == nb) idx = i
        if (idx >= 0) {
            rect(0f, 0f, vw, vh, Color(0f, 0.02f, 0.05f, 0.75f))
            val b = B!!.get(idx); val x = 20 * ui; val w = vw - 40 * ui; val y0 = vh * 0.18f
            panel(x, y0, w, 330 * ui, Color(0.05f, 0.13f, 0.2f, 0.98f))
            text("title", L("¡CRIATURA NUEVA!", "NEW CREATURE!"), vw / 2, y0 + 20 * ui, 16f, GOLD, 1)
            tex(a.img("art/catalogo/enemigo-${BEAST_FILE[nb]}.png"), vw / 2 - 64 * ui, y0 + 34 * ui, 128 * ui, 128 * ui)
            text("title", Texts.beastName(b), vw / 2, y0 + 176 * ui, 18f, WHITE, 1)
            var yy = y0 + 194 * ui
            yy += para("body", Texts.tx(b.get("power")), x + 14 * ui, yy, w - 28 * ui, 10.5f, WHITE) + 6 * ui
            para("body", Texts.tx(b.get("weak")), x + 14 * ui, yy, w - 28 * ui, 10.5f, GOOD)
            text("bold", L("Toca para seguir", "Tap to continue"), vw / 2, y0 + 316 * ui, 10f, DIM, 1)
        }
        btns.add(Hud.Btn("closebeastnew", 0f, 0f, vw, vh))
    }
}
