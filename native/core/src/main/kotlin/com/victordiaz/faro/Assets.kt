package com.victordiaz.faro

import com.badlogic.gdx.Gdx
import com.badlogic.gdx.graphics.Color
import com.badlogic.gdx.graphics.Pixmap
import com.badlogic.gdx.graphics.Texture
import com.badlogic.gdx.graphics.g2d.BitmapFont
import com.badlogic.gdx.graphics.g2d.NinePatch
import com.badlogic.gdx.graphics.g2d.freetype.FreeTypeFontGenerator
import com.badlogic.gdx.utils.Disposable
import com.badlogic.gdx.utils.JsonReader
import com.badlogic.gdx.utils.JsonValue
import kotlin.math.*

/** Hoja de sprites: filas = direcciones, columnas = cuadros de animación. */
class Sheet(val tex: Texture, val px: Int, val dirs: Int, val frames: Int, val ox: Float, val oy: Float, val ppu: Float, val len: Float, val fps: Float)
/** Imagen fija con ancla (isla, faro...). `k` = unidades del mundo por píxel. */
class Still(val tex: Texture, val w: Int, val h: Int, val ox: Float, val oy: Float, val k: Float, val lampY: Float = 0f)
class TurretArt(val base: Texture, val head: Texture, val px: Int, val dirs: Int, val frames: Int, val ox: Float, val oy: Float, val k: Float)

/** Todo el arte del juego: PNG convertidos desde los WebP (ver tools/prepare_assets.py) y texturas generadas por código. */
class Assets : Disposable {
    private val all = ArrayList<Texture>()
    private fun tex(path: String, mip: Boolean = false): Texture {
        val t = Texture(Gdx.files.internal(path), mip)
        t.setFilter(if (mip) Texture.TextureFilter.MipMapLinearLinear else Texture.TextureFilter.Linear, Texture.TextureFilter.Linear)
        all.add(t); return t
    }
    private fun optTex(path: String): Texture? = if (Gdx.files.internal(path).exists()) tex(path) else null
    private fun gen(pm: Pixmap): Texture { val t = Texture(pm); t.setFilter(Texture.TextureFilter.Linear, Texture.TextureFilter.Linear); pm.dispose(); all.add(t); return t }

    // Texturas generadas
    lateinit var white: Texture
    lateinit var disc: Texture      // círculo suave (borde de 1 px)
    lateinit var glow: Texture      // gradiente radial blanco → transparente
    lateinit var ring: Texture      // anillo fino
    lateinit var cone: Texture      // haz: se ensancha a lo largo de x
    lateinit var panel: NinePatch   // rectángulo redondeado blanco (se tiñe)

    val sheets = HashMap<EType, Sheet>()
    private val bossSheets = HashMap<String, Sheet>()
    lateinit var isla: Still
    lateinit var faro: Still
    val faroOwn = HashMap<String, Still>()
    val turrets = HashMap<String, TurretArt>()
    val upIcons = HashMap<String, Texture>()
    val tabIcons = ArrayList<Texture?>()
    var perla: Texture? = null
    var coralIcon: Texture? = null
    private val lazy = HashMap<String, Texture?>()
    /** Imagen opcional que se carga la primera vez que se pide (p. ej. "art/ui/logo.png"). */
    fun img(path: String): Texture? = lazy.getOrPut(path) { optTex(path) }
    val BOSS_ART = mapOf("bahia" to "jefe-kraken", "arrecife" to "jefe-rey-cangrejo", "helado" to "jefe-serpiente-hielo", "volcan" to "jefe-titan-magma", "abismo" to "jefe-leviatan")
    fun portrait(zoneId: String) = img("art/top/${BOSS_ART[zoneId]}.png")
    /* ---------- Kit de interfaz: componentes CSS de la web renderizados a PNG (native/tools/uikit.mjs) ---------- */
    class KitPart(val np: NinePatch?, val tex: Texture, val w: Float, val h: Float, val m: Float, val c: Float, val s: Float)
    val kit = HashMap<String, KitPart>()
    fun loadKit() {
        val f = Gdx.files.internal("ui/kit/kit.json"); if (!f.exists()) return
        for (e in JsonReader().parse(f)) {
            val img = Gdx.files.internal("ui/kit/${e.name}.png"); if (!img.exists()) continue
            val src = Pixmap(img)
            // la cámara va con y hacia abajo: se voltea la imagen para que el NinePatch la muestre derecha
            val pm = Pixmap(src.width, src.height, Pixmap.Format.RGBA8888); pm.blending = Pixmap.Blending.None
            for (y in 0 until src.height) for (x in 0 until src.width) pm.drawPixel(x, src.height - 1 - y, src.getPixel(x, y))
            src.dispose()
            val t = Texture(pm); t.setFilter(Texture.TextureFilter.Linear, Texture.TextureFilter.Linear); pm.dispose(); all.add(t)
            val m = e.getFloat("m"); val c = e.getFloat("c"); val sc = e.getFloat("s")
            val ins = ((m + c) * sc).toInt()
            val np = if (c > 0f) NinePatch(t, ins, ins, ins, ins) else null
            kit[e.name] = KitPart(np, t, e.getFloat("w"), e.getFloat("h"), m, c, sc)
        }
    }
    /** Dibuja el componente [name] ocupando la caja (x, y, w, h) en unidades de pantalla; [u] = píxeles de pantalla por px CSS. */
    fun drawKit(b: com.badlogic.gdx.graphics.g2d.Batch, name: String, x: Float, y: Float, w: Float, h: Float, u: Float): Boolean {
        val k = kit[name] ?: return false
        if (k.np == null) {   // pieza fija (interruptores): se escala entera
            val sx = w / k.w; val sy = h / k.h
            b.draw(k.tex, x - k.m * sx, y - k.m * sy, (k.w + 2 * k.m) * sx, (k.h + 2 * k.m) * sy)
            return true
        }
        // si la caja es más chica que dos esquinas, se achica todo el componente (si no, el NinePatch se deforma)
        val sc = min(u / k.s, min(w, h) / (2 * k.c * k.s)).coerceAtLeast(0.02f)
        val mm = k.m * k.s * sc
        k.np.draw(b, x - mm, y - mm, 0f, 0f, (w + 2 * mm) / sc, (h + 2 * mm) / sc, sc, sc, 0f)
        return true
    }
    private val rounds = HashMap<String, Texture?>()
    /** Retrato del jefe recortado en círculo (medallones del mapa). */
    fun portraitRound(zoneId: String): Texture? = rounds.getOrPut(zoneId) {
        val f = Gdx.files.internal("art/top/${BOSS_ART[zoneId]}.png"); if (!f.exists()) return@getOrPut null
        val src = Pixmap(f); val n = min(src.width, src.height)
        val pm = Pixmap(n, n, Pixmap.Format.RGBA8888); pm.blending = Pixmap.Blending.None
        val c = n / 2f
        for (y in 0 until n) for (x in 0 until n) {
            val col = src.getPixel(x + (src.width - n) / 2, y + (src.height - n) / 2)
            val d = hypot(x + 0.5f - c, y + 0.5f - c)
            val a = ((c - d) * 1.2f).coerceIn(0f, 1f)
            pm.drawPixel(x, y, (col and 0xffffff00.toInt()) or ((col and 0xff) * a).toInt())
        }
        src.dispose(); gen(pm)
    }
    /** Cualquier imagen recortada en círculo sobre un fondo oscuro (retratos pequeños del aviso de la Costa). */
    fun roundImg(path: String, n: Int = 96): Texture? = rounds.getOrPut("r:$path") {
        val f = Gdx.files.internal(path); if (!f.exists()) return@getOrPut null
        val src = Pixmap(f)
        val sc = Pixmap(n, n, Pixmap.Format.RGBA8888); sc.filter = Pixmap.Filter.BiLinear
        sc.setColor(11 / 255f, 22 / 255f, 38 / 255f, 1f); sc.fill(); sc.blending = Pixmap.Blending.SourceOver
        val m = min(src.width, src.height)
        sc.drawPixmap(src, (src.width - m) / 2, (src.height - m) / 2, m, m, 0, 0, n, n)
        val pm = Pixmap(n, n, Pixmap.Format.RGBA8888); pm.blending = Pixmap.Blending.None
        val c = n / 2f
        for (y in 0 until n) for (x in 0 until n) {
            val col = sc.getPixel(x, y); val d = hypot(x + 0.5f - c, y + 0.5f - c)
            val a = ((c - d) * 1.2f).coerceIn(0f, 1f)
            pm.drawPixel(x, y, (col and 0xffffff00.toInt()) or ((col and 0xff) * a).toInt())
        }
        src.dispose(); sc.dispose(); gen(pm)
    }
    var arpon: Still? = null
    private lateinit var f2: JsonValue
    private lateinit var enemyMeta: JsonValue

    private val gens = HashMap<String, FreeTypeFontGenerator>()
    private val fonts = HashMap<String, BitmapFont>()

    fun load() {
        loadKit()
        makeGenerated()
        val js = JsonReader()
        f2 = js.parse(Gdx.files.internal("art/fase2/meta.json"))
        enemyMeta = js.parse(Gdx.files.internal("art/enemigos/meta.json"))
        val ppu = f2.getFloat("ppu")
        fun still(file: String, m: JsonValue, k: Float = 1f / ppu): Still {
            val o = m.get("o")
            return Still(tex("art/fase2/$file.png"), m.getInt("w"), m.getInt("h"), o.getFloat(0), o.getFloat(1), k, m.get("lamp")?.getFloat(1) ?: 0f)
        }
        isla = still("isla", f2.get("isla"))
        faro = still("faro", f2.get("faro"))
        for (id in listOf("granito", "mercante", "arsenal", "tormenta", "abisal", "marino", "esmeralda", "nocturno", "coral", "aurora", "solar")) {
            val m = f2.get("faro-$id") ?: continue
            if (Gdx.files.internal("art/fase2/faro-$id.png").exists()) faroOwn[id] = still("faro-$id", m)
        }
        for ((key, file) in listOf("tA" to "arponero", "tR" to "lanzarredes", "tN" to "ancla")) {
            val m = f2.get(key)
            turrets[key] = TurretArt(tex("art/fase2/torreta-$file-base.png"), tex("art/fase2/torreta-$file.png"), m.getInt("px"), m.getInt("dirs"), m.getInt("frames"),
                m.getFloat("ox"), m.getFloat("oy"), 40f * m.getFloat("scale") / m.getFloat("ppu"))
        }
        arpon = f2.get("arpon")?.let { still("arpon", it) }
        // Criaturas: tipo -> (archivo, largo relativo, cuadros por segundo)
        data class S(val file: String, val len: Float, val fps: Float)
        val map = mapOf(
            EType.CRAB to S("cangrejo", 2.8f, 9f), EType.JELLY to S("medusa", 2.7f, 5f), EType.MINI to S("medusa", 2.9f, 7f),
            EType.EEL to S("anguila", 5.2f, 8f), EType.PUFFER to S("pez-globo", 2.5f, 6f), EType.TURTLE to S("tortuga", 2.8f, 4f),
            EType.HERMIT to S("ermitano", 2.9f, 6f), EType.SARDINE to S("sardina", 3.2f, 12f),
            EType.SEAHORSE to S("caballito", 2.6f, 8f), EType.STAR to S("estrella", 2.8f, 4f), EType.STARLET to S("estrella", 2.8f, 5f),
            EType.LOBSTER to S("langosta", 3.0f, 8f), EType.LIONFISH to S("pez-leon", 3.0f, 7f), EType.NARWHAL to S("narval", 3.6f, 6f),
            EType.SEAL to S("foca", 3.0f, 6f), EType.FIREFISH to S("pez-igneo", 2.8f, 7f), EType.VOLTURTLE to S("tortuga-volcanica", 2.9f, 4f),
            EType.ANGLER to S("rape", 2.8f, 6f), EType.GHOST to S("medusa-fantasma", 2.7f, 5f),
            EType.LAVACRAB to S("cangrejo", 2.8f, 9f),
        )
        val loaded = HashMap<String, Texture>()
        for ((type, s) in map) {
            val m = enemyMeta.get(s.file) ?: continue
            val t = loaded.getOrPut(s.file) { tex("art/enemigos/${s.file}.png") }
            sheets[type] = Sheet(t, m.getInt("px"), m.getInt("dirs"), m.getInt("frames"), m.getFloat("ox"), m.getFloat("oy"), m.getFloat("ppu"), s.len, s.fps)
        }
        // Barcos y objetos (len de piratas en radios, del resto en unidades del juego)
        val bm = js.parse(Gdx.files.internal("art/barcos/meta.json"))
        fun boat(k: String, file: String, len: Float, fps: Float) { val m = bm.get(file) ?: return; boats[k] = Sheet(tex("art/barcos/$file.png"), m.getInt("px"), m.getInt("dirs"), m.getInt("frames"), m.getFloat("ox"), m.getFloat("oy"), m.getFloat("ppu"), len, fps) }
        boat("jugador", "barco-jugador", 52f, 6f); boat("suministros", "barco-suministros", 54f, 6f); boat("pirate", "barco-pirata", 5.6f, 1f)
        boat("captain", "barco-capitan", 5.6f, 1f); boat("raider", "barco-abordador", 2.6f, 8f); boat("barril", "objeto-barril", 22f, 1f)
        boat("restos", "objeto-restos", 28f, 2f); boat("cofre", "objeto-cofre", 24f, 5f); boat("guerra", "barco-guerra", 64f, 6f)
        // Mega barco por capas (casco sin armas + cada arma sola, columna = arma); si faltan, el barco entero
        if (bm.get("barco-mega-casco") != null && bm.get("barco-mega-armas") != null && Gdx.files.internal("art/barcos/barco-mega-armas.png").exists()) { boat("megaCasco", "barco-mega-casco", 230f, 1f); boat("megaArmas", "barco-mega-armas", 230f, 1f) }
        else boat("mega", "barco-mega", 230f, 1f)
        boats["pirate"]?.let { sheets[EType.PIRATE] = it }; boats["captain"]?.let { sheets[EType.CAPTAIN] = it }; boats["raider"]?.let { sheets[EType.RAIDER] = it }
        costaMeta = js.parse(Gdx.files.internal("art/costa/meta.json"))
        for (d in DEFS) optTex("art/mejoras/up-${d.id}.png")?.let { upIcons[d.id] = it }
        for (i in 0..3) tabIcons.add(optTex("art/mejoras/tab-$i.png"))
        perla = optTex("art/ui/perla.png")
        coralIcon = optTex("art/ui/coral.png")
    }

    val boats = HashMap<String, Sheet>()
    /** Hoja de un jefe épico por capa (cuadros en cuadrícula de `cols`); se cargan al usarlas la primera vez. */
    class PoseSheet(val tex: Texture, val px: Int, val n: Int, val cols: Int, val ox: Float, val oy: Float, val ppu: Float)
    private val epicMeta: JsonValue? by lazy { if (Gdx.files.internal("art/jefes/epic.json").exists()) JsonReader().parse(Gdx.files.internal("art/jefes/epic.json")) else null }
    private val poses = HashMap<String, PoseSheet?>()
    /** cangrejo, serpiente, anillo, titan, leviatan, senuelo, kraken-mega, kraken-tentaculo; capa body, clawL, clawR, plates. */
    fun pose(name: String, layer: String = "body"): PoseSheet? = poses.getOrPut("$name-$layer") {
        val m = epicMeta?.get(name) ?: return@getOrPut null; val l = m.get("layers")?.get(layer) ?: return@getOrPut null
        val t = optTex("art/jefes/$name-$layer.png") ?: return@getOrPut null
        PoseSheet(t, m.getInt("px"), l.getInt("n"), l.getInt("cols"), m.getFloat("ox"), m.getFloat("oy"), m.getFloat("ppu"))
    }
    private var costaMeta: JsonValue? = null
    private val weapons = HashMap<String, TurretArt?>()
    /** Arte de un arma de la Costa (base + cabeza en 16 direcciones), con su forma evolucionada o final si existe. */
    fun weaponArt(w: String, br: Int, max: Boolean): TurretArt? {
        val keys = ArrayList<String>(); if (br > 0 && max) keys.add("arma-$w-$br-max"); if (br > 0) keys.add("arma-$w-$br"); keys.add("arma-$w")
        val K = mapOf("canon" to 27f, "ballesta" to 29f, "mortero" to 26f, "luz" to 28f)
        val B = mapOf("canon" to 36f, "ballesta" to 38f, "mortero" to 25f, "luz" to 36f)
        for (k in keys) {
            val a = weapons.getOrPut(k) {
                val m = costaMeta?.get(k); val b = img("art/costa/$k-base.png"); val h = img("art/costa/$k.png")
                if (m == null || b == null || h == null) null else TurretArt(b, h, m.getInt("px"), m.getInt("dirs"), m.getInt("frames"), m.getFloat("ox"), m.getFloat("oy"), (if (k == "arma-$w") B[w]!! else K[w]!!) / m.getFloat("ppu"))
            }
            if (a != null) return a
        }
        return null
    }

    /** Hoja del jefe de una zona (se carga solo cuando hace falta). */
    fun bossSheet(zoneId: String): Sheet? {
        bossSheets[zoneId]?.let { return it }
        val m = f2.get("jefes")?.get(zoneId) ?: return null
        val s = Sheet(tex("art/fase2/${m.getString("file")}.png"), m.getInt("px"), m.getInt("dirs"), m.getInt("frames"), m.getFloat("ox"), m.getFloat("oy"), m.getFloat("ppu"), 2.7f, 5f)
        bossSheets[zoneId] = s
        return s
    }

    private fun makeGenerated() {
        var pm = Pixmap(2, 2, Pixmap.Format.RGBA8888); pm.setColor(Color.WHITE); pm.fill(); white = gen(pm)
        val D = 128
        // disco suave
        pm = Pixmap(D, D, Pixmap.Format.RGBA8888); pm.blending = Pixmap.Blending.None
        for (y in 0 until D) for (x in 0 until D) {
            val d = hypot(x + 0.5 - D / 2.0, y + 0.5 - D / 2.0) / (D / 2.0)
            val a = ((1.0 - d) * (D / 2.0) / 1.5).coerceIn(0.0, 1.0)
            pm.drawPixel(x, y, rgba(1f, 1f, 1f, a.toFloat()))
        }
        disc = gen(pm)
        // resplandor radial
        pm = Pixmap(D, D, Pixmap.Format.RGBA8888); pm.blending = Pixmap.Blending.None
        for (y in 0 until D) for (x in 0 until D) {
            val d = (hypot(x + 0.5 - D / 2.0, y + 0.5 - D / 2.0) / (D / 2.0)).coerceIn(0.0, 1.0)
            val a = (1 - d).pow(1.7)
            pm.drawPixel(x, y, rgba(1f, 1f, 1f, a.toFloat()))
        }
        glow = gen(pm)
        // anillo
        pm = Pixmap(D, D, Pixmap.Format.RGBA8888); pm.blending = Pixmap.Blending.None
        for (y in 0 until D) for (x in 0 until D) {
            val d = hypot(x + 0.5 - D / 2.0, y + 0.5 - D / 2.0)
            val edge = D / 2.0 - 1.0
            val a = (1.0 - abs(d - (edge - 2.2)) / 2.4).coerceIn(0.0, 1.0)
            pm.drawPixel(x, y, rgba(1f, 1f, 1f, a.toFloat()))
        }
        ring = gen(pm)
        // haz: ancho creciente, se apaga con la distancia
        val CW = 256; val CH = 128
        pm = Pixmap(CW, CH, Pixmap.Format.RGBA8888); pm.blending = Pixmap.Blending.None
        for (y in 0 until CH) for (x in 0 until CW) {
            val k = x / (CW - 1.0)
            val half = (0.04 + 0.96 * k) * (CH / 2.0)
            val dy = abs(y + 0.5 - CH / 2.0)
            val edge = ((half - dy) / 6.0).coerceIn(0.0, 1.0)
            val a = (1 - k) * edge
            pm.drawPixel(x, y, rgba(1f, 1f, 1f, a.toFloat()))
        }
        cone = gen(pm)
        // rectángulo redondeado para paneles (nine-patch)
        val S = 64; val R = 22.0
        pm = Pixmap(S, S, Pixmap.Format.RGBA8888); pm.blending = Pixmap.Blending.None
        for (y in 0 until S) for (x in 0 until S) {
            val cx = x + 0.5; val cy = y + 0.5
            val qx = max(R - cx, cx - (S - R)); val qy = max(R - cy, cy - (S - R))
            // distancia al rectángulo interior: dentro de las bandas solo cuentan las esquinas
            val dist = hypot(max(qx, 0.0), max(qy, 0.0))
            val a = (R + 0.5 - dist).coerceIn(0.0, 1.0)
            pm.drawPixel(x, y, rgba(1f, 1f, 1f, a.toFloat()))
        }
        val pt = gen(pm)
        panel = NinePatch(pt, 24, 24, 24, 24)
    }
    /** Rectángulo redondeado: las esquinas se achican si el panel es pequeño (si no, el NinePatch se deforma). */
    fun rounded(b: com.badlogic.gdx.graphics.g2d.Batch, x: Float, y: Float, w: Float, h: Float, r: Float = 12f) {
        if (w <= 0f || h <= 0f) return
        val k = (min(r, min(w, h) / 2f) / 24f).coerceAtLeast(0.01f)
        panel.draw(b, x, y, 0f, 0f, w / k, h / k, k, k, 0f)
    }

    private fun rgba(r: Float, g: Float, b: Float, a: Float): Int =
        ((r * 255).toInt() shl 24) or ((g * 255).toInt() shl 16) or ((b * 255).toInt() shl 8) or (a * 255).toInt()

    /** Fuente en píxeles. kind: "title" (Lilita One), "body" (Nunito 600), "bold" (Nunito 800). */
    fun font(kind: String, px: Int): BitmapFont {
        val key = "$kind$px"
        return fonts.getOrPut(key) {
            val file = when (kind) { "title" -> "fonts/lilita.ttf"; "bold" -> "fonts/nunito-bold.ttf"; else -> "fonts/nunito.ttf" }
            val g = gens.getOrPut(file) { FreeTypeFontGenerator(Gdx.files.internal(file)) }
            val p = FreeTypeFontGenerator.FreeTypeFontParameter()
            p.size = px; p.flip = true; p.minFilter = Texture.TextureFilter.Linear; p.magFilter = Texture.TextureFilter.Linear
            p.characters = FreeTypeFontGenerator.DEFAULT_CHARS + "¡¿áéíóúüñÁÉÍÓÚÜÑ←→↑↓×−✦◆●★☆✓✝⚡♾‹›…–—’“”•·"
            p.borderWidth = 0f
            g.generateFont(p)
        }
    }

    override fun dispose() {
        all.forEach { it.dispose() }
        fonts.values.forEach { it.dispose() }
        gens.values.forEach { it.dispose() }
    }
}

/** Convierte "#rrggbb" o "rgba(r,g,b,a)" en Color (con caché). */
object Col {
    private val cache = HashMap<String, Color>()
    fun parse(s: String): Color = cache.getOrPut(s) {
        try {
            if (s.startsWith("#")) Color.valueOf(s.substring(1).let { if (it.length == 3) it.map { c -> "$c$c" }.joinToString("") else it })
            else if (s.startsWith("rgba")) { val p = s.substring(s.indexOf('(') + 1, s.indexOf(')')).split(","); Color(p[0].trim().toFloat() / 255f, p[1].trim().toFloat() / 255f, p[2].trim().toFloat() / 255f, p[3].trim().toFloat()) }
            else Color.WHITE
        } catch (e: Exception) { Color.WHITE }
    }
}
