package com.victordiaz.faro

import com.badlogic.gdx.Gdx
import com.badlogic.gdx.graphics.Color
import com.badlogic.gdx.graphics.GL20
import com.badlogic.gdx.graphics.OrthographicCamera
import com.badlogic.gdx.graphics.Texture
import com.badlogic.gdx.graphics.g2d.SpriteBatch
import com.badlogic.gdx.graphics.glutils.FrameBuffer
import com.badlogic.gdx.graphics.glutils.ShaderProgram
import com.badlogic.gdx.utils.Disposable
import kotlin.math.*

/** Cámara actual: pantalla = (cx + x·s, cy + y·s). Sirve para convertir toques en coordenadas del mar. */
class Cam { var cx = 0f; var cy = 0f; var s = 1f }

/** Dibuja la partida: mar (shader), isla, faro, criaturas, luces y efectos. Todo en píxeles de pantalla con el eje y hacia abajo. */
class Scene(val a: Assets) : Disposable {
    val cam = Cam()
    val camera = OrthographicCamera()
    val batch: SpriteBatch
    private val tintShader: ShaderProgram
    private val water = WaterRenderer()
    private var waterFb: FrameBuffer? = null
    private var lightFb: FrameBuffer? = null
    private var vw = 0; private var vh = 0
    /** Resolución del mar (0.3-1): baja sola si el teléfono va justo. */
    var waterRes = 0.5f
    /** Aspecto del faro puesto (colección); vacío = el de siempre. */
    var skin = ""
    /** Color de la luz (bombilla puesta), 0-1. */
    var beamRgb = floatArrayOf(1f, 236 / 255f, 160 / 255f)
    /** Fin de partida: dim = cuánto se apaga la luz (0-1); death = la noche que se cierra hacia el faro (0-1); win = destello de victoria (0-1). */
    var dim = 0f; var death = 0f; var win = 0f
    /** Círculo transparente con borde que pasa a opaco (para cerrar la noche). */
    private val hole: Texture by lazy {
        val n = 256; val pm = com.badlogic.gdx.graphics.Pixmap(n, n, com.badlogic.gdx.graphics.Pixmap.Format.RGBA8888)
        for (y in 0 until n) for (x in 0 until n) {
            val d = hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2.0)
            val al = ((d - 0.6) / 0.4).coerceIn(0.0, 1.0)
            pm.drawPixel(x, y, com.badlogic.gdx.graphics.Color.rgba8888(0f, 3 / 255f, 10 / 255f, al.toFloat()))
        }
        Texture(pm).also { pm.dispose(); it.setFilter(Texture.TextureFilter.Linear, Texture.TextureFilter.Linear) }
    }
    private var costaHalf = 200.0
    private val PK = 0.4488; private val PW_W = 1080 * PK; private val PW_H = 360 * PK; private val PW_TOP = 1 - 137.5 * PK
    private val PAINT_TORCHES = doubleArrayOf(-116.2, 0.0, 116.7); private val PAINT_TORCH_Y get() = PW_TOP + 208 * PK
    private val PS_K = 0.5; private val PS_TOP get() = PW_TOP + 283 * PK
    private val skinCache = HashMap<String, Texture>()
    /** Faro recoloreado (franjas rojas al tono del aspecto), como skinnedFaro de la web. */
    fun skinTex(id: String): Texture? {
        val f = faroDef(id) ?: return null
        if (id == "clasico") return null
        return skinCache.getOrPut(id) {
            val pm = com.badlogic.gdx.graphics.Pixmap(Gdx.files.internal("art/fase2/faro.png"))
            for (y in 0 until pm.height) for (x in 0 until pm.width) {
                val c = pm.getPixel(x, y); val r = (c ushr 24 and 255) / 255f; val gg = (c ushr 16 and 255) / 255f; val b = (c ushr 8 and 255) / 255f; val al = c and 255
                val mx = maxOf(r, gg, b); val mn = minOf(r, gg, b); val l = (mx + mn) / 2; val dd = mx - mn
                if (dd < 0.18f || mx != r) continue
                var h = (gg - b) / dd * 60; if (h < 0) h += 360
                if (h > 25 && h < 335) continue
                val sat = min(1f, dd / (1 - abs(2 * l - 1)) * f.sat); val lum = min(0.95f, l * f.lum)
                val C = (1 - abs(2 * lum - 1)) * sat; val X = C * (1 - abs((f.hue / 60) % 2 - 1)); val m = lum - C / 2
                val rgb = when ((f.hue / 60).toInt() % 6) { 0 -> floatArrayOf(C, X, 0f); 1 -> floatArrayOf(X, C, 0f); 2 -> floatArrayOf(0f, C, X); 3 -> floatArrayOf(0f, X, C); 4 -> floatArrayOf(X, 0f, C); else -> floatArrayOf(C, 0f, X) }
                pm.drawPixel(x, y, (((rgb[0] + m) * 255).toInt().coerceIn(0, 255) shl 24) or (((rgb[1] + m) * 255).toInt().coerceIn(0, 255) shl 16) or (((rgb[2] + m) * 255).toInt().coerceIn(0, 255) shl 8) or al)
            }
            Texture(pm).also { it.setFilter(Texture.TextureFilter.Linear, Texture.TextureFilter.Linear); pm.dispose() }
        }
    }
    private var slow = 0f

    private val tmp = Color()
    private val AMBIENT = mapOf(Mech.NONE to Color(112 / 255f, 126 / 255f, 162 / 255f, 1f), Mech.ICE to Color(140 / 255f, 156 / 255f, 186 / 255f, 1f),
        Mech.LAVA to Color(140 / 255f, 104 / 255f, 96 / 255f, 1f), Mech.DARK to Color(24 / 255f, 22 / 255f, 44 / 255f, 1f))
    private val TINTS = mapOf(Mech.ICE to floatArrayOf(200f, 235f, 255f, 0.28f), Mech.LAVA to floatArrayOf(255f, 120f, 50f, 0.2f), Mech.DARK to floatArrayOf(130f, 100f, 220f, 0.18f))
    private val OWN = setOf(EType.SEAHORSE, EType.STAR, EType.STARLET, EType.LOBSTER, EType.LIONFISH, EType.NARWHAL, EType.SEAL, EType.FIREFISH, EType.VOLTURTLE, EType.ANGLER, EType.GHOST, EType.BOSS, EType.PIRATE, EType.CAPTAIN, EType.RAIDER)

    init {
        val vs = """
            attribute vec4 a_position; attribute vec4 a_color; attribute vec2 a_texCoord0;
            uniform mat4 u_projTrans; varying vec4 v_color; varying vec2 v_texCoords;
            void main(){ v_color = a_color; v_color.a = v_color.a * (255.0/254.0); v_texCoords = a_texCoord0; gl_Position = u_projTrans * a_position; }
        """.trimIndent()
        val fs = """
            #ifdef GL_ES
            precision mediump float;
            #endif
            varying vec4 v_color; varying vec2 v_texCoords; uniform sampler2D u_texture; uniform vec4 u_tint;
            void main(){ vec4 c = texture2D(u_texture, v_texCoords); c.rgb = mix(c.rgb, u_tint.rgb, u_tint.a); gl_FragColor = v_color * c; }
        """.trimIndent()
        tintShader = ShaderProgram(vs, fs)
        if (!tintShader.isCompiled) throw RuntimeException("Shader de sprites: " + tintShader.log)
        batch = SpriteBatch(2000, tintShader)
        batch.shader.bind(); tintShader.setUniformf("u_tint", 0f, 0f, 0f, 0f)
    }

    private fun setTint(r: Float, g: Float, b: Float, k: Float) { batch.flush(); tintShader.setUniformf("u_tint", r, g, b, k) }
    private fun noTint() { batch.flush(); tintShader.setUniformf("u_tint", 0f, 0f, 0f, 0f) }

    fun resize(w: Int, h: Int) {
        vw = w; vh = h
        camera.setToOrtho(true, w.toFloat(), h.toFloat())
        waterFb?.dispose(); waterFb = null
        lightFb?.dispose(); lightFb = null
    }

    /* ---------- Utilidades de dibujo en pantalla ---------- */
    private fun wx(x: Double) = cam.cx + x.toFloat() * cam.s
    private fun wy(y: Double) = cam.cy + y.toFloat() * cam.s
    private fun col(c: Color, alpha: Float) { batch.setColor(c.r, c.g, c.b, alpha) }
    private fun col(r: Float, g: Float, b: Float, alpha: Float) { batch.setColor(r, g, b, alpha) }

    private fun discS(x: Float, y: Float, rx: Float, ry: Float) { batch.draw(a.disc, x - rx, y - ry, rx * 2, ry * 2) }
    private fun glowS(x: Float, y: Float, r: Float) { batch.draw(a.glow, x - r, y - r, r * 2, r * 2) }
    /** Disco en coordenadas del mundo. */
    private fun disc(x: Double, y: Double, rx: Double, ry: Double) = discS(wx(x), wy(y), (rx * cam.s).toFloat(), (ry * cam.s).toFloat())
    private fun glow(x: Double, y: Double, r: Double) = glowS(wx(x), wy(y), (r * cam.s).toFloat())

    /** Segmento de línea con grosor en unidades del mundo. */
    private fun line(x1: Double, y1: Double, x2: Double, y2: Double, th: Double) {
        val sx = wx(x1); val sy = wy(y1); val ex = wx(x2); val ey = wy(y2)
        val len = hypot(ex - sx, ey - sy); val t = max(1f, (th * cam.s).toFloat())
        val ang = Math.toDegrees(atan2((ey - sy).toDouble(), (ex - sx).toDouble())).toFloat()
        batch.draw(a.white, sx, sy - t / 2, 0f, t / 2, len + 0.5f, t, 1f, 1f, ang, 0, 0, 2, 2, false, false)
    }

    /** Contorno de una elipse (mundo) como segmentos; dash > 0 hace punteado. */
    private fun ellipseLine(x: Double, y: Double, rx: Double, ry: Double, th: Double, seg: Int = 28, dash: Boolean = false, rot: Double = 0.0) {
        var px = x + cos(rot) * rx; var py = y + sin(rot) * rx
        for (i in 1..seg) {
            val ang = i * 2 * PI / seg
            val ex = rx * cos(ang); val ey = ry * sin(ang)
            val nx = x + ex * cos(rot) - ey * sin(rot); val ny = y + ex * sin(rot) + ey * cos(rot)
            if (!dash || i % 2 == 0) line(px, py, nx, ny, th)
            px = nx; py = ny
        }
    }

    private fun rect(x: Double, y: Double, w: Double, h: Double) { batch.draw(a.white, wx(x), wy(y), (w * cam.s).toFloat(), (h * cam.s).toFloat()) }

    /** Recorte de una hoja de sprites o imagen con ancla (ox, oy en píxeles de la imagen) y escala k (unidades del mundo por píxel). */
    private fun spr(t: Texture, sx: Int, sy: Int, sw: Int, sh: Int, x: Double, y: Double, ox: Float, oy: Float, k: Float, rot: Float = 0f) {
        val dw = sw * k * cam.s; val dh = sh * k * cam.s
        val px = wx(x); val py = wy(y)
        batch.draw(t, px - ox * k * cam.s, py - oy * k * cam.s, ox * k * cam.s, oy * k * cam.s, dw, dh, 1f, 1f, rot, sx, sy, sw, sh, false, true)
    }

    /* ---------- Escena ---------- */
    fun draw(g: Game, zone: Zone, w: Int, h: Int, now: Float, offY: Float, paused: Boolean = false) {
        if (w != vw || h != vh) resize(w, h)
        val sc = worldScale(w, h)
        var sx = 0f; var sy = 0f
        if (g.shake > 0) { val k = (g.shake * 22).toFloat(); sx = (Math.random().toFloat() - 0.5f) * k; sy = (Math.random().toFloat() - 0.5f) * k }
        val costa = g.mode == Mode.COSTA
        cam.s = sc; cam.cx = w / 2f + sx; cam.cy = offY + sy
        if (costa) costaHalf = (w / 2f / sc + 10).toDouble()
        val t = g.t.toFloat()

        // Mar en un framebuffer de menor resolución
        val res = waterRes
        val ww = max(1, (w * res).toInt()); val wh = max(1, (h * res).toInt())
        if (waterFb == null || waterFb!!.width != ww || waterFb!!.height != wh) { waterFb?.dispose(); waterFb = FrameBuffer(com.badlogic.gdx.graphics.Pixmap.Format.RGB565, ww, wh, false).also { it.colorBufferTexture.setFilter(Texture.TextureFilter.Linear, Texture.TextureFilter.Linear) } }
        waterFb!!.begin()
        Gdx.gl.glViewport(0, 0, ww, wh)
        water.render(ww, wh, res, zone, now, cam.cx, cam.cy, cam.s, g.lamp.toFloat(), (if (costa) 0f else 1f) * (1 - dim), min(0.4f, (g.lightning * 0.5).toFloat()), beamRgb,
            if (g.mode == Mode.TRAVESIA) g.voyage.toFloat() else 0f, if (costa) 2f else if (g.mode == Mode.TRAVESIA) 1f else 0f)
        waterFb!!.end()
        Gdx.gl.glViewport(0, 0, Gdx.graphics.backBufferWidth, Gdx.graphics.backBufferHeight)

        batch.projectionMatrix = camera.combined
        batch.begin()
        batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        batch.setColor(1f, 1f, 1f, 1f)
        batch.disableBlending()
        batch.draw(waterFb!!.colorBufferTexture, 0f, 0f, w.toFloat(), h.toFloat())
        batch.enableBlending()

        drawUnder(g, zone, t, now)

        if (costa) drawCostaPainted(now)
        else if (g.mode != Mode.TRAVESIA) {
            col(0f, 0.04f, 0.1f, 0.3f); disc(3.0, 6.0, 42.0, 25.0)
            batch.setColor(1f, 1f, 1f, 1f)
            val isl = a.isla
            spr(isl.tex, 0, 0, isl.w, isl.h, 0.0, 0.0, isl.ox, isl.oy, isl.k)
        }
        for (p in g.pickups) drawPickup(p, t)

        // Profundidad: lo que está detrás del faro se dibuja antes
        class L(val y: Double, val draw: () -> Unit)
        val layers = ArrayList<L>()
        if (!costa) layers.add(L(2.0) { if (g.mode == Mode.TRAVESIA) drawPlayerShip(t) else drawTower(g, zone, t) })
        g.ship?.let { sh -> if (sh.phase != "gap") layers.add(L(sh.y) { drawSupplyShip(sh, t) }) }
        g.fleet?.let { f -> layers.add(L(f.y) { drawWarship(f, t) }) }
        for (e in g.enemies) if (e.type != EType.MEGAGUN) layers.add(L(e.cg?.let { it.hull.y + 0.01 } ?: e.y) {
            val boat = e.type in SHIP_SET
            if (boat && e.type != EType.MEGA && e.stun <= 0 && !g.hidden(e)) shipWake(e, t)
            if (e.type == EType.MEGA) drawMega(e, g, t) else if (e.type == EType.CAPGUN) drawCapGun(e, g, now) else drawEnemy(e, g, zone, t)
            if (boat && !g.hidden(e)) shipDamage(e, t)
        })
        if (!costa) for (k in listOf("tA", "tR", "tN")) if ((g.lv[k] ?: 0) > 0) layers.add(L((TURRET_POS[k]!!.second) + 0.5) { drawTurret(g, k) })
        layers.sortBy { it.y }
        for (l in layers) l.draw()
        if (costa) { drawPaintedWall(g, now); for (i in g.slots.indices) drawSlot(g, i, t, now); drawCostaArrows(g, now) }
        drawProjectiles(g, now)

        if (g.frozen > 0) {
            col(0.75f, 0.92f, 1f, min(0.32, g.frozen * 0.2).toFloat()); disc(0.0, -24.0, 20.0, 36.0)
        }
        // Arpones con su cuerda
        for (b in g.bolts) {
            if (b.kind != "harpoon") continue
            val tp = TURRET_POS["tA"]!!
            col(0.79f, 0.64f, 0.42f, 0.75f); line(tp.first, tp.second - 8, b.x, b.y, 1.0)
            val ang = atan2(b.y - b.py, b.x - b.px)
            val ar = a.arpon
            batch.setColor(1f, 1f, 1f, 1f)
            if (ar != null) {
                val k = ar.k * 22f / ar.k // 22 unidades de largo
                val kk = 22f / ar.w
                spr(ar.tex, 0, 0, ar.w, ar.h, b.x, b.y, ar.ox + 6f / kk, ar.oy, kk, Math.toDegrees(ang).toFloat())
                @Suppress("UNUSED_VARIABLE") val u = k
            } else { col(0.85f, 0.82f, 0.76f, 1f); line(b.x - 14 * cos(ang), b.y - 14 * sin(ang), b.x, b.y, 2.0) }
        }
        batch.setColor(1f, 1f, 1f, 1f)
        batch.end()

        drawLighting(g, zone, now)

        batch.begin()
        batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
        drawGlows(g, zone, t, now)
        batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        drawTexts(g)
        drawScreenFx(g, zone, w, h, now)
        drawEnd(g, w, h)
        batch.end()

        // Adapta la resolución del mar según lo que tarda cada cuadro
        if (!paused) {
            val dt = Gdx.graphics.deltaTime
            slow = slow * 0.95f + dt * 0.05f
            if (slow > 1f / 40f && waterRes > 0.32f) { waterRes = max(0.3f, waterRes - 0.02f) }
            else if (slow < 1f / 55f && waterRes < 0.7f) waterRes = min(0.7f, waterRes + 0.004f)
        }
    }

    /** Debajo de todo: alcance, estelas, salpicaduras, redes, hundimientos y grietas de lava. */
    private fun drawUnder(g: Game, zone: Zone, t: Float, now: Float) {
        // Alcance (punteado)
        val ring = when (zone.id) { "bahia" -> Color(120 / 255f, 200 / 255f, 1f, 1f); "arrecife" -> Color(1f, 160 / 255f, 140 / 255f, 1f); "helado" -> Color(200 / 255f, 235 / 255f, 1f, 1f); "volcan" -> Color(1f, 170 / 255f, 90 / 255f, 1f); else -> Color(170 / 255f, 140 / 255f, 1f, 1f) }
        col(ring, 0.16f); ellipseLine(0.0, 0.0, g.range, g.range, 1.0, 72, true)
        for (f in g.fx) {
            val k = (f.t / f.max).toFloat()
            when (f.kind) {
                "wake" -> { col(210 / 255f, 235 / 255f, 1f, k * 0.22f); val r = (if (f.r > 0) f.r else 8.0) * (1.1 + (1 - k) * 1.3); ellipseLine(f.x, f.y, r, r * 0.55, 1.2, 14) }
                "splash" -> { col(220 / 255f, 240 / 255f, 1f, k * 0.7f); val r = (if (f.r > 0) f.r else 8.0) * (1 + (1 - k) * 2.2); ellipseLine(f.x, f.y, r, r * 0.6, 1.6, 18) }
                "slam" -> {
                    val r = (if (f.r > 0) f.r else 80.0) * (0.3 + (1 - k) * 0.7)
                    col(201 / 255f, 164 / 255f, 106 / 255f, k); ellipseLine(f.x, f.y, r, r * 0.85, 6.0 * k + 1.0, 32)
                    col(230 / 255f, 245 / 255f, 1f, k * 0.6f); ellipseLine(f.x, f.y, r * 0.8, r * 0.68, 2.0, 28)
                }
                "net" -> { batch.setColor(1f, 1f, 1f, min(1f, k * 2.5f)); drawNet(f.x, f.y, if (f.r > 0) f.r else 40.0, 0f) }
                "spout" -> {
                    val up = sin((1 - k) * PI); val hgt = (if (f.r > 0) f.r else 7.0) * 4 * up
                    col(225 / 255f, 242 / 255f, 1f, 0.75f * k)
                    for (i in 0 until 6) { val yy = f.y - hgt * i / 6.0; disc(f.x, yy, 3.5 * (1 - i / 7.0), 2.0) }
                    for (j in 0 until 6) { val aa = -PI / 2 + (j - 2.5) * 0.45; val d = (1 - k) * 16; disc(f.x + cos(aa) * d, f.y - hgt * 0.7 + sin(aa) * d + (1 - k) * (1 - k) * 22, 1.5 * k + 0.5, 1.5 * k + 0.5) }
                }
                "netfly" -> {
                    val p = 1 - k
                    val nx = f.x + (f.tx - f.x) * p; val ny = f.y + (f.ty - f.y) * p - sin(p * PI) * 45
                    col(201 / 255f, 164 / 255f, 106 / 255f, 0.6f); line(f.x, f.y, nx, ny, 1.0)
                    col(0f, 0.04f, 0.1f, 0.25f * p); disc(f.x + (f.tx - f.x) * p, f.y + (f.ty - f.y) * p, (if (f.r > 0) f.r else 40.0) * (0.2 + 0.7 * p), (if (f.r > 0) f.r else 40.0) * (0.15 + 0.5 * p))
                    batch.setColor(1f, 1f, 1f, 1f); drawNet(nx, ny, (if (f.r > 0) f.r else 40.0) * (0.2 + 0.8 * p), ((1 - p) * 2.5).toFloat())
                }
            }
        }
        // Criaturas hundiéndose
        for (f in g.fx) if (f.kind == "wreck") drawWreck(f, now)
        for (f in g.fx) {
            val ek = f.ek ?: continue
            val k = 1 - f.t / f.max
            if (f.kind == "krdie") {
                // Jefe épico vencido: cierra los ojos y se hunde despacio entre burbujas
                val W = (if (f.r > 0) f.r else 80.0) * 3.5
                val js = if (ek == "kraken") a.pose("kraken-mega") else a.pose(ek)
                surfaceFoam(f.x, f.y, W * 0.5 * (1 - k * 0.4), W * 0.16 * (1 - k * 0.4), now, 1 - k)
                if (js != null) {
                    val d = if (ek == "kraken") intArrayOf(14, 15) else EPIC_DEAD[ek] ?: intArrayOf(0, 0)
                    drawPose(js, if (k < 0.18) d[0] else d[1], W, f.x, f.y, max(0.0, (k - 0.3) / 0.7).pow(1.4) * W * (if (ek == "kraken") 0.5 else 0.55), 0.0)
                }
                col(210 / 255f, 240 / 255f, 1f, (0.7 * (1 - k)).toFloat())
                for (i in 0 until 14) { val ph = (k * 1.6 + i / 14.0) % 1.0; val an = i * 2.39; val br = 1.5 + ph * 2.5; disc(f.x + cos(an) * W * 0.4 * (0.3 + ph), f.y + sin(an) * W * 0.12 - ph * 30, br, br) }
                batch.setColor(Color.WHITE)
            } else if (f.kind == "sink") {
                val ps = when (ek) { "coil" -> a.pose("anillo"); "lure" -> a.pose("senuelo"); "tentacle" -> a.pose("kraken-tentaculo"); else -> null } ?: continue
                val H = when (ek) { "coil" -> 50.0; "lure" -> 62.0; else -> 108.0 }; val size = when (ek) { "coil" -> 118.0; "lure" -> 62.0; else -> 108.0 }
                batch.setColor(1f, 1f, 1f, min(1.0, f.t / f.max * 1.5).toFloat())
                drawPose(ps, 0, size, f.x, f.y, k * H, 0.0)
                batch.setColor(Color.WHITE)
            }
        }
        for (f in g.fx) {
            if (f.kind != "sink") continue
            val et = f.et ?: continue
            val sh = a.sheets[et] ?: continue
            val k = (f.t / f.max).toFloat()
            val kk = (f.r * sh.len * 1.18 / sh.ppu * (0.55 + 0.45 * k)).toFloat()
            val dir = ((((f.h % (2 * PI)) + 2 * PI) % (2 * PI)) / (2 * PI / sh.dirs)).roundToInt() % sh.dirs
            batch.setColor(1f, 1f, 1f, k * k)
            spr(sh.tex, 0, dir * sh.px, sh.px, sh.px, f.x, f.y + (1 - k) * 5, sh.ox, sh.oy, kk, ((1 - k) * 0.9f * 57.2958f))
            col(210 / 255f, 240 / 255f, 1f, k * 0.6f)
            for (i in 0 until 4) { val an = i * 1.7 + f.x; disc(f.x + cos(an) * f.r * (1.4 - k), f.y + sin(an) * f.r * 0.6 * (1.4 - k), 1.2 + (1 - k) * 1.5, 1.2 + (1 - k) * 1.5) }
        }
        // Lava: zonas de erupción
        for (h in g.hazards) {
            val k = (1 - h.t / 1.3).toFloat(); val pulse = 0.5f + 0.5f * sin(now * 20)
            col(1f, 90 / 255f, 30 / 255f, 0.12f + 0.2f * k); disc(h.x, h.y, h.r, h.r * 0.7)
            col(1f, 140 / 255f, 60 / 255f, 0.5f + 0.5f * pulse); ellipseLine(h.x, h.y, h.r, h.r * 0.7, 2.0, 24, true)
            col(1f, 200 / 255f, 120 / 255f, k); disc(h.x, h.y, h.r * k, h.r * 0.7 * k)
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }

    private fun drawNet(x: Double, y: Double, r: Double, spin: Float) {
        // Red simple dibujada con líneas (el modelo pintado llega con el pulido)
        val c = batch.color; val al = c.a
        col(0.9f, 0.85f, 0.69f, al * 0.9f)
        val n = 8
        for (i in 0 until n) { val an = i * PI / n + spin; line(x + cos(an) * r, y + sin(an) * r * 0.75, x - cos(an) * r, y - sin(an) * r * 0.75, 0.9) }
        for (k in listOf(0.35, 0.7, 1.0)) ellipseLine(x, y, r * k, r * k * 0.75, 0.9, 16)
        batch.setColor(1f, 1f, 1f, 1f)
    }

    private fun drawTower(g: Game, zone: Zone, t: Float) {
        col(0f, 0f, 0f, 0.25f); disc(9.0, -3.0, 17.0, 6.0)
        batch.setColor(1f, 1f, 1f, 1f)
        val own = a.faroOwn[skin]
        val f = own ?: a.faro
        val tex = if (own == null) skinTex(skin) ?: f.tex else f.tex
        spr(tex, 0, 0, f.w, f.h, 0.0, 0.0, f.ox, f.oy, f.k)
        // barrera
        if (g.shield > 0) {
            val k = (g.shield / max(1.0, g.st.bar)).toFloat()
            col(125 / 255f, 211 / 255f, 252 / 255f, 0.06f * k); disc(0.0, -20.0, 44.0, 46.0)
            col(125 / 255f, 211 / 255f, 252 / 255f, 0.25f + 0.55f * k); ellipseLine(0.0, -20.0, 44.0, 46.0, 2.5, 36, true, t * 0.4)
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }

    private fun drawTurret(g: Game, key: String) {
        val art = a.turrets[key] ?: return
        val p = TURRET_POS[key]!!
        val aim: Double; val fire: Double
        if (key == "tN") {
            var best: Enemy? = null; var bd = 1e9
            for (e in g.enemies) { val d = hypot(e.x - p.first, e.y - p.second); if (!e.dead && d < bd) { bd = d; best = e } }
            aim = if (best != null) atan2(best.y - p.second, best.x - p.first) else PI / 2
            fire = if (g.slamT > 0) 1 - g.slamT / 0.5 else -1.0
        } else {
            val idx = if (key == "tA") 0 else 1
            aim = g.tAim[idx]
            fire = if (g.tFire[idx] > 0) 1 - g.tFire[idx] / (if (key == "tA") 0.3 else 0.36) else -1.0
        }
        val dir = ((((aim % (2 * PI)) + 2 * PI) % (2 * PI)) / (2 * PI / art.dirs)).roundToInt() % art.dirs
        val frame = if (fire < 0) 0 else min(art.frames - 1, 1 + floor(fire * (art.frames - 1)).toInt())
        col(0f, 0.04f, 0.1f, 0.3f); disc(p.first + 2, p.second + 2, 8.0, 3.5)
        batch.setColor(1f, 1f, 1f, 1f)
        spr(art.base, 0, 0, art.px, art.px, p.first, p.second, art.ox, art.oy, art.k)
        spr(art.head, frame * art.px, dir * art.px, art.px, art.px, p.first, p.second, art.ox, art.oy, art.k)
        col(127 / 255f, 240 / 255f, 224 / 255f, 1f)
        val n = min(g.lv[key] ?: 0, 5)
        for (i in 0 until n) disc(p.first - (n - 1) * 1.5 + i * 3, p.second + 6, 0.9, 0.9)
        batch.setColor(1f, 1f, 1f, 1f)
    }

    /** Cañón del costado del capitán pirata (Asedio): tubo oscuro hacia afuera con su barrita de vida. */
    private fun drawCapGun(e: Enemy, g: Game, time: Float) {
        if (e.dead || g.hidden(e)) return
        val c = cos(e.hd); val s = sin(e.hd) * 0.6; val fl = e.hitT > 0
        col(0f, 0f, 0f, 0.35f); disc(e.x, e.y + 2, 7.0, 4.0)
        if (fl) col(1f, 1f, 1f, 1f) else col(0.15f, 0.15f, 0.17f, 1f); line(e.x, e.y - 2, e.x + c * 9, e.y - 2 + s * 9, 5.0)
        if (fl) col(1f, 1f, 1f, 1f) else col(0.23f, 0.23f, 0.26f, 1f); disc(e.x, e.y - 2, 4.5, 4.5)
        col(1f, (140 + 60 * sin(time * 6.0 + e.id)).toFloat() / 255f, 60 / 255f, 0.9f); disc(e.x + c * 9, e.y - 2 + s * 9, 1.6, 1.6)
        val w = 16.0; val fr = max(0.0, e.hp / e.max)
        col(8 / 255f, 14 / 255f, 24 / 255f, 0.85f); rect(e.x - w / 2 - 1, e.y - 13, w + 2, 4.0)
        col(1f, 0.7f, 0.36f, 1f); rect(e.x - w / 2, e.y - 12, w * fr, 2.0)
        batch.setColor(Color.WHITE)
    }

    /* ---------- Jefes épicos ---------- */
    /** Un cuadro de una hoja de poses; con `sink` > 0 se hunde recortado en la línea del agua (y). */
    private fun drawPose(sh: Assets.PoseSheet, f0: Int, size: Double, x: Double, y: Double, sink: Double, flash: Double) {
        val f = f0.coerceIn(0, sh.n - 1)
        val k = (size / sh.ppu).toFloat(); val sx = (f % sh.cols) * sh.px; val sy = (f / sh.cols) * sh.px
        val clip = sink > 0
        if (clip) {
            batch.flush(); val cut = wy(y)
            com.badlogic.gdx.graphics.glutils.HdpiUtils.glScissor(0, (vh - cut).toInt().coerceAtLeast(0), vw, cut.toInt().coerceIn(0, vh))
            Gdx.gl.glEnable(GL20.GL_SCISSOR_TEST)
        }
        val c = batch.color.cpy()
        spr(sh.tex, sx, sy, sh.px, sh.px, x, y + sink, sh.ox, sh.oy, k)
        if (flash > 0) { batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); batch.setColor(1f, 1f, 1f, min(1.0, flash).toFloat()); spr(sh.tex, sx, sy, sh.px, sh.px, x, y + sink, sh.ox, sh.oy, k); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA); batch.color = c }
        if (clip) { batch.flush(); Gdx.gl.glDisable(GL20.GL_SCISSOR_TEST) }
    }
    /** Espuma y remolino donde algo rompe la superficie. */
    private fun surfaceFoam(x: Double, y: Double, rx: Double, ry: Double, t: Float, a: Double) {
        col(0f, 10 / 255f, 25 / 255f, (0.35 * a).toFloat()); disc(x, y + 2, rx, ry)
        col(225 / 255f, 242 / 255f, 1f, (0.55 * a).toFloat())
        for (i in 0 until 2) ellipseLine(x, y + 2, rx * (0.9 + i * 0.25 + 0.05 * sin(t * 3.0 + i)), ry * (0.9 + i * 0.25), 1.6, 22, true, i.toDouble())
        batch.setColor(Color.WHITE)
    }
    private fun swirl(x: Double, y: Double, W: Double, t: Float, born: Double) {
        col(200 / 255f, 235 / 255f, 1f, (0.55 * (1 - born) + 0.15).toFloat())
        for (i in 0 until 4) ellipseLine(x, y, W * (0.25 + i * 0.13), W * (0.08 + i * 0.045), 2.0, 24, true, t * (1.2 + i * 0.3))
        batch.setColor(Color.WHITE)
    }
    private val EPIC_DEAD = mapOf("cangrejo" to intArrayOf(10, 11), "serpiente" to intArrayOf(13, 14), "titan" to intArrayOf(15, 16), "leviatan" to intArrayOf(12, 13))
    private fun epicFrame(e: Enemy, t: Float): Int {
        val k = e.kr!!; val idle = floor(t * 6.0).toInt() % 8
        val wind = if (k.st == "wind") 1 - k.t / KRAKEN.ramWind else if (k.st == "ram") 1.0 else -1.0
        return when (k.kind) {
            "cangrejo" -> if (k.shell > 0) (if (k.shell > EPX.shell.time - 0.3 || k.shell < 0.3) 8 else 9) else idle
            "serpiente" -> if (k.at > 0) 8 + min(3, floor((1 - k.at / EPX.breath.wind) * 4).toInt()) else if (wind >= 0) 9 + min(3, floor(wind * 4).toInt()) else idle
            "titan" -> if (k.at > 0 && k.shellCd < 0) 12 + min(2, floor((1 - k.at / EPX.slam.wind) * 3).toInt()) else if (k.at > 0) 8 + min(3, floor((1 - k.at / EPX.toss.wind) * 4).toInt()) else idle
            else -> if (wind >= 0) 8 + min(3, floor(wind * 4).toInt()) else idle
        }
    }
    /** Mega Kraken: reposo, rugido al preparar la embestida; asoma desde el fondo al aparecer. */
    private fun drawKraken(e: Enemy, time: Float, sh: Assets.PoseSheet) {
        val k = e.kr!!; val t = time + e.wob.toFloat(); val W = e.r * 3.5
        val rising = k.st == "enter"; val born = if (rising) min(1.0, k.t / KRAKEN.emerge) else 1.0
        var f = floor(t * 6.0).toInt() % 8
        if (k.st == "wind") f = 8 + min(4, floor((1 - k.t / KRAKEN.ramWind) * 5).toInt())
        else if (k.st == "ram") f = 12 + (floor(t * 10.0).toInt() % 2)
        else if (rising && born > 0.75) f = 8 + floor((born - 0.75) * 16).toInt()
        val y = e.y + sin(t * 1.3) * 1.5
        if (rising) swirl(e.x, y, W, t, born)
        surfaceFoam(e.x, y, W * 0.5, W * 0.16, t, born)
        batch.setColor(Color.WHITE)
        drawPose(sh, f, W, e.x, y, (1 - born) * W * 0.42, if (e.hitT > 0) e.hitT * 5 else 0.0)
    }
    /** Jefe épico: el cuerpo (sin piezas) y encima las piezas vivas pegadas a él (pinzas, placas). */
    private fun drawEpic(e: Enemy, time: Float, g: Game, name: String) {
        val sh = a.pose(name) ?: return
        val k = e.kr!!; val t = time + e.wob.toFloat(); val W = epicW(e)
        val rising = k.st == "enter"; val born = if (rising) min(1.0, k.t / KRAKEN.emerge) else 1.0
        var sink = (1 - born) * W * 0.45
        if (k.kind == "leviatan" && k.sub > 0) { val T = EPX.dive.time; val s2 = if (k.sub > T - 0.7) (T - k.sub) / 0.7 else if (k.sub < 0.7) k.sub / 0.7 else 1.0; sink = s2 * W * 0.5 }
        val y = e.y + sin(t * 1.3) * 1.5
        if (rising) swirl(e.x, y, W, t, born)
        surfaceFoam(e.x, y, W * 0.5, W * 0.16, t, max(0.25, born * (1 - sink / (W * 0.6))))
        batch.setColor(Color.WHITE)
        drawPose(sh, epicFrame(e, t), W, e.x, y, sink, if (e.hitT > 0) e.hitT * 5 else 0.0)
        for (o in g.enemies) {
            if (o.dead || o.bp?.hull !== e) continue
            val b = o.bp!!; val of = if (o.hitT > 0) o.hitT * 5 else 0.0
            if (b.kind == "claw") {
                val f = if (b.hold > 0) 7 else if (o.lungeT > 0) 4 + min(3, floor((1 - o.lungeT / EPX.claw.reach) * 4).toInt()) else floor(t * 5.0).toInt() % 4
                a.pose(name, if (b.i == 0) "clawL" else "clawR")?.let { drawPose(it, f, W, e.x, y, sink, of) }
            } else if (b.kind == "plate") a.pose(name, "plates")?.let { drawPose(it, b.i, W, e.x, y, sink, of) }
        }
        if (k.kind == "cangrejo" && k.shell > 0) { col(1f, 190 / 255f, 140 / 255f, (0.35 + 0.2 * sin(t * 8.0)).toFloat()); ellipseLine(e.x, y - W * 0.1, W * 0.36, W * 0.2, 3.0, 32) }
        if (k.kind == "titan" && k.cov > 0) {
            batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
            col(1f, 0.8f, 0.45f, (0.45 + 0.25 * sin(t * 9.0)).toFloat()); glow(e.x, y - W * 0.08, W * 0.16)
            batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        }
        batch.setColor(Color.WHITE)
    }
    private fun partBar(e: Enemy, y: Double) {
        if (e.hp >= e.max) return
        val w = 30.0; val fr = max(0.0, e.hp / e.max)
        col(8 / 255f, 14 / 255f, 24 / 255f, 0.85f); rect(e.x - w / 2 - 1, y, w + 2, 5.0)
        col(1f, 0.6f, 0.84f, 1f); rect(e.x - w / 2, y + 1, w * fr, 3.0)
        batch.setColor(Color.WHITE)
    }
    /** Piezas sueltas (anillos, señuelos); las pegadas solo muestran su barra. */
    private fun drawPart(e: Enemy, time: Float) {
        val b = e.bp!!; val t = time + e.wob.toFloat()
        if (b.kind == "claw" || b.kind == "plate") { if (b.hull.kr?.st != "enter") partBar(e, e.y - e.r - 10); return }
        val coil = b.kind == "coil"; val sh = a.pose(if (coil) "anillo" else "senuelo")
        val size = if (coil) 118.0 else 62.0; val H = if (coil) 50.0 else 62.0
        var sink = 0.0
        if (b.dive > 0) sink = (1 - b.dive / EPX.coil.dive) * H else if (b.wind > 0) sink = (b.wind / (if (coil) EPX.coil.wind else 1.0)) * H
        val y = e.y + (if (coil) sin(t * 2.0) * 1.2 else 0.0)
        surfaceFoam(e.x, y, if (coil) 46.0 else 18.0, if (coil) 9.0 else 6.0, t, 1.0)
        if (!coil) { batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); col(190 / 255f, 250 / 255f, 1f, (0.4 + 0.2 * sin(t * 4.0)).toFloat()); glow(e.x, y - H * 0.75 + sink, 34.0); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA) }
        batch.setColor(Color.WHITE)
        if (sh != null) drawPose(sh, floor(t * 5.0).toInt() % 6, size, e.x, y, sink, if (e.hitT > 0) e.hitT * 5 else 0.0)
        else { col(0.18f, 0.44f, 0.56f, 1f); disc(e.x, y - H * 0.4 + sink, if (coil) 44.0 else 10.0, if (coil) 18.0 else 14.0) }
        if (sink < H * 0.5) partBar(e, e.y - H - 4 + sink)
        batch.setColor(Color.WHITE)
    }
    /** Tentáculo: sube del agua, se mece, se alza y cae; tras varios golpes se hunde. */
    private fun drawTentacle(e: Enemy, time: Float) {
        val tn = e.tn!!; val t = time + e.wob.toFloat(); val H = 108.0
        var sink = 0.0; var f = floor(t * 5.0).toInt() % 6
        if (tn.dive > 0) sink = (1 - tn.dive / KRAKEN.tentDive) * H
        else if (tn.wind > 0) sink = (tn.wind / KRAKEN.tentWind) * H
        else if (e.lungeT > 0) f = 6 + min(5, floor((1 - e.lungeT / KRAKEN.tentAnim) * 6).toInt())
        if (tn.wind > 0) { col(1f, 70 / 255f, 110 / 255f, (0.25 + 0.25 * sin(t * 14.0)).toFloat()); disc(e.x, -4.0, 24.0, 7.0) } // aviso donde va a golpear
        surfaceFoam(e.x, e.y, 20.0, 7.0, t, 1.0)
        batch.setColor(Color.WHITE)
        val sh = a.pose("kraken-tentaculo")
        if (sh != null) drawPose(sh, f, H, e.x, e.y, sink, if (e.hitT > 0) e.hitT * 5 else 0.0)
        else if (tn.dive <= 0) { col(0.66f, 0.26f, 0.5f, 1f); line(e.x, e.y, e.x + sin(t * 2.2) * 6, e.y - H * 0.6 + sink, 12.0) }
        if (e.hp < e.max && sink < H * 0.5) { val w = 32.0; val fr = max(0.0, e.hp / e.max); val yy = e.y - H * 0.95 + sink; col(8 / 255f, 14 / 255f, 24 / 255f, 0.85f); rect(e.x - w / 2 - 1, yy, w + 2, 5.0); col(1f, 0.6f, 0.84f, 1f); rect(e.x - w / 2, yy + 1, w * fr, 3.0) }
        batch.setColor(Color.WHITE)
    }

    private fun drawEnemy(e: Enemy, g: Game, zone: Zone, t0: Float) {
        if (e.type == EType.TENTACLE) { drawTentacle(e, t0); return }
        if (e.type == EType.BPART) { drawPart(e, t0); return }
        e.kr?.let { k -> if (e.type == EType.BOSS) {
            if (k.kind == "kraken") { val ks = a.pose("kraken-mega"); if (ks != null) { drawKraken(e, t0, ks); return } }
            else if (a.pose(k.kind) != null) { drawEpic(e, t0, g, k.kind); return }
        } }
        val t = t0 + e.wob.toFloat()
        val lunge = if (e.lungeT > 0) sin((1 - e.lungeT / 0.24) * PI) * e.r * 0.75 else 0.0
        val x = e.x + cos(e.hd) * lunge; val y = e.y + sin(e.hd) * lunge
        col(0f, 0.04f, 0.1f, 0.35f); disc(x + 2, y + 4, e.r * 1.05, e.r * 0.7)
        if (e.type != EType.BOSS) {
            val bob = sin(t * 3 + e.wob).toFloat()
            col(225 / 255f, 242 / 255f, 1f, 0.28f + 0.12f * bob)
            ellipseLine(x, y + 2, e.r * (1.15 + 0.08 * bob), e.r * (0.62 + 0.05 * bob), 1.2, 14)
        }
        if (e.type == EType.BOSS && e.enraged) { col(1f, 60 / 255f, 90 / 255f, 0.25f + 0.2f * sin(t * 10)); disc(x, y, e.r + 22, e.r + 22) }
        if (e.type == EType.SEAL && e.under) {
            col(0f, 15 / 255f, 30 / 255f, 0.45f); disc(x, y + 2, e.r * 1.2, e.r * 0.6)
            col(210 / 255f, 240 / 255f, 1f, 0.7f)
            for (i in 0 until 3) { val p = (t * 1.5 + i / 3.0) % 1; disc(x + sin(i * 2.1 + t) * 4, y - p * 12, 1 + p, 1 + p) }
            batch.setColor(1f, 1f, 1f, 1f); return
        }
        val sh = if (e.type == EType.BOSS) a.bossSheet(zone.id) else a.sheets[e.type]
        if (sh != null) {
            val dir = ((((e.hd % (2 * PI)) + 2 * PI) % (2 * PI)) / (2 * PI / sh.dirs)).roundToInt() % sh.dirs
            val moving = e.stun <= 0
            val frame = if (moving) floor(t * sh.fps * (if (e.slowT > 0) 0.5 else 1.0)).toInt().mod(sh.frames) else 0
            var k = (e.r * sh.len * 1.18 / sh.ppu).toFloat()
            val dist = hypot(e.x, e.y)
            if (e.type == EType.PUFFER && dist < 95) k *= (1 + ((95 - dist) / 95) * 0.45 + 0.04 * sin(t * 20)).toFloat()
            val born = min(1.0, e.age / 0.35).toFloat()
            var alpha = 1f
            if (born < 1) { k *= 0.5f + 0.5f * born; alpha = born }
            if (g.phased(e)) alpha *= 0.28f
            // Tinte por zona (las criaturas de paleta propia, jefes y piratas no lo llevan)
            if (e.type == EType.LAVACRAB) setTint(1f, 110 / 255f, 40 / 255f, 0.5f)
            else if (e.type !in OWN) TINTS[zone.mech]?.let { setTint(it[0] / 255f, it[1] / 255f, it[2] / 255f, it[3]) }
            batch.setColor(1f, 1f, 1f, alpha)
            spr(sh.tex, frame * sh.px, dir * sh.px, sh.px, sh.px, x, y, sh.ox, sh.oy, k)
            noTint()
            if (e.hitT > 0) {
                batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
                batch.setColor(1f, 1f, 1f, min(1.0, e.hitT * 6).toFloat())
                spr(sh.tex, frame * sh.px, dir * sh.px, sh.px, sh.px, x, y, sh.ox, sh.oy, k)
                batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
            }
            batch.setColor(1f, 1f, 1f, 1f)
        } else { col(Col.parse(COLORS[e.type] ?: "#fff"), 1f); disc(x, y, e.r, e.r); batch.setColor(1f, 1f, 1f, 1f) }
        if (e.elite) {
            batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
            col(1f, 210 / 255f, 122 / 255f, 0.45f); glow(x, y, e.r * 2)
            batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        }
        if (e.hp < e.max && e.type != EType.BOSS) {
            val w = max(14.0, e.r * 2)
            col(0f, 0f, 0f, 0.6f); rect(x - w / 2 - 1, y - e.r - 9, w + 2, 4.0)
            if (e.elite) col(1f, 210 / 255f, 122 / 255f, 1f) else if (e.armor > 0) col(232 / 255f, 195 / 255f, 158 / 255f, 1f) else col(1f, 107 / 255f, 107 / 255f, 1f)
            rect(x - w / 2, y - e.r - 8, w * max(0.0, e.hp / e.max), 2.0)
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }

    /* ---------- Iluminación: la escena queda en penumbra salvo donde hay luz ---------- */
    private fun drawLighting(g: Game, zone: Zone, now: Float) {
        val lw = max(1, (vw * 0.4f).toInt()); val lh = max(1, (vh * 0.4f).toInt())
        if (lightFb == null || lightFb!!.width != lw || lightFb!!.height != lh) { lightFb?.dispose(); lightFb = FrameBuffer(com.badlogic.gdx.graphics.Pixmap.Format.RGB565, lw, lh, false).also { it.colorBufferTexture.setFilter(Texture.TextureFilter.Linear, Texture.TextureFilter.Linear) } }
        val fb = lightFb!!
        fb.begin()
        Gdx.gl.glViewport(0, 0, lw, lh)
        val amb = AMBIENT[zone.mech]!!
        Gdx.gl.glClearColor(amb.r, amb.g, amb.b, 1f)
        Gdx.gl.glClear(GL20.GL_COLOR_BUFFER_BIT)
        val cam2 = OrthographicCamera(); cam2.setToOrtho(true, vw.toFloat(), vh.toFloat())
        // La lightmap se dibuja con la misma cámara de pantalla, pero en un viewport más pequeño
        batch.projectionMatrix = cam2.combined
        batch.begin()
        batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
        val pulse = 0.85f + 0.15f * sin(now * 6)
        fun light(x: Double, y: Double, r: Double, rr: Int, gg: Int, bb: Int, al: Double) {
            if (al <= 0.01) return
            batch.setColor(rr / 255f, gg / 255f, bb / 255f, min(1.0, al).toFloat()); glow(x, y, r)
        }
        if (g.mode == Mode.COSTA) {
            light(0.0, 60.0, 260.0, 255, 190, 130, 0.35)
            for (x in PAINT_TORCHES) light(x, PAINT_TORCH_Y, 70.0, 255, 170, 90, 0.6 * pulse)
            for (sl in g.slots) if (sl.on && sl.w == Wpn.LUZ) { light(sl.tx, sl.ty, 60.0, 255, 240, 180, 0.7); light(sl.x, COSTA.gunY, 40.0, 255, 240, 180, 0.5) }
            for (sl in g.slots) if (sl.fire > 0) light(sl.x, COSTA.gunY, 40.0, 255, 190, 110, sl.fire * 3)
        } else {
            val lit = 1 - dim
            light(0.0, LAMP_Y, 150.0, 255, 214, 150, 0.75 * pulse * lit)
            if (g.mode != Mode.TRAVESIA) light(0.0, 0.0, 95.0, 255, 200, 150, 0.35 * lit)
            if (zone.mech == Mech.DARK) light(0.0, 0.0, g.range * 0.95, 90, 80, 140, 0.35)
            batch.setColor(beamRgb[0], beamRgb[1], beamRgb[2], 0.85f * lit)
            val lx = wx(0.0); val ly = wy(LAMP_Y)
            batch.draw(a.cone, lx, ly - 78f * cam.s, 0f, 78f * cam.s, 330f * cam.s, 156f * cam.s, 1f, 1f, Math.toDegrees(g.lamp).toFloat(), 0, 0, 256, 128, false, true)
        }
        g.fleet?.let { f -> light(f.x, f.y, 70.0, 255, 220, 160, 0.55); light(f.x + cos(f.hd) * 60, f.y + sin(f.hd) * 60, 60.0, 255, 240, 200, 0.35) }
        g.ship?.let { sp -> if (sp.phase != "gap") light(sp.x, sp.y, 50.0, 255, 210, 150, 0.4) }
        for (p in g.pickups) light(p.x, p.y, 30.0, 255, 220, 140, 0.35)
        for (b in g.bolts) if (b.kind == "cball") light(b.x, b.y, 26.0, 255, 160, 70, 0.5)
        for (sh in g.shells) { val (px, py, hh) = g.shellPos(sh); light(px, py - hh, 22.0, 255, 160, 80, 0.4) }
        for (b in g.bolts) if (b.kind == "light") { if (b.crit) light(b.x, b.y, 46.0, 255, 210, 90, 0.55) else light(b.x, b.y, 30.0, 255, 236, 160, 0.55) }
        for (f in g.fireballs) { if (f.ball || f.t < 0) continue; val (px, py, hh) = g.fireballPos(f); light(px, py - hh, 40.0, 255, 140, 50, 0.6) }
        for (e in g.enemies) {
            when (e.type) {
                EType.ANGLER -> { val an = atan2(-e.y, -e.x); light(e.x + cos(an) * 16, e.y + sin(an) * 16 - 8, 34.0, 94, 231, 255, 0.55) }
                EType.FIREFISH, EType.LAVACRAB, EType.VOLTURTLE -> light(e.x, e.y, if (e.type == EType.VOLTURTLE) 34.0 else 26.0, 255, 120, 40, 0.4)
                EType.SEAHORSE -> light(e.x, e.y, 22.0, 126, 240, 192, 0.3)
                EType.JELLY, EType.MINI -> light(e.x, e.y, e.r * 3, 200, 120, 255, 0.28)
                EType.EEL -> if (e.chargeT > 0) light(e.x, e.y, 50.0, 100, 255, 180, 0.8 * (1 - e.chargeT / 0.5))
                else -> {}
            }
            if (e.burnT > 0) light(e.x, e.y, e.r * 3, 255, 130, 40, 0.45)
            val kr = e.kr
            if (kr != null && e.type == EType.BOSS && kr.sub <= 0) {
                // Jefe épico: luz propia (el Leviatán brilla como criatura del fondo; más fuerte en mundos oscuros)
                val dark = zone.mech == Mech.DARK; val lev = kr.kind == "leviatan"; val W = e.r * 3.5; val cy = e.y - W * 0.28
                if (lev) light(e.x, cy, W * 0.95, 150, 130, 255, 0.75 + (if (dark) 0.2 else 0.0)) else light(e.x, cy, W * 0.75, 200, 210, 255, 0.35 + (if (dark) 0.2 else 0.0))
                if (lev) for (sx in intArrayOf(-1, 1)) light(e.x + sx * W * 0.16, cy - W * 0.05, W * 0.22, 120, 255, 220, 0.6)
            } else if (e.bp?.kind == "lure") light(e.x, e.y - 14, 70.0, 140, 255, 220, 0.7)
            if (e.type in SHIP_SET && e.hp < e.max * 0.34 && !g.hidden(e)) light(e.x, e.y - e.r * 0.3, e.r * 2.6, 255, 140, 50, 0.35 + 0.1 * sin(now * 11.0 + e.id))
            if (e.elite) light(e.x, e.y, e.r * 3, 255, 210, 120, 0.3)
        }
        for (h in g.hazards) light(h.x, h.y, h.r * 2.2, 255, 110, 40, 0.35 + 0.35 * (1 - h.t / 1.3))
        for (f in g.fx) {
            val k = f.t / f.max
            when (f.kind) {
                "boom" -> light(f.x, f.y, (if (f.r > 0) f.r else 40.0) * 2.4, 255, 150, 60, k)
                "wreck" -> light(f.x, f.y, (if (f.r > 0) f.r else 16.0) * (if (f.c == "big") 5 else 4), 255, 140, 50, 0.7 * k)
                "cannon" -> light(f.x, f.y, if (f.c == "big") 60.0 else 45.0, 255, 190, 100, k)
                "nova" -> light(0.0, LAMP_Y * 0.5, 260.0, 255, 240, 180, k * 0.9)
                "strike" -> light(f.x, f.y, 90.0, 200, 220, 255, k)
                "ring" -> light(f.x, f.y, 120.0, 255, 200, 140, k * 0.4)
                "slam" -> light(f.x, f.y, if (f.r > 0) f.r else 80.0, 255, 220, 170, k * 0.25)
                "zap" -> for (p in listOf(0.0, 0.5, 1.0)) light(f.x + (f.tx - f.x) * p, f.y + (f.ty - f.y) * p, 55.0, 120, 255, 190, k * 0.8)
                "sting" -> light(f.x, f.y, 40.0, 210, 140, 255, k * 0.6)
            }
        }
        if (g.lightning > 0) { batch.setColor(200 / 255f, 215 / 255f, 1f, min(0.9, g.lightning * 2.4).toFloat()); batch.draw(a.white, 0f, 0f, vw.toFloat(), vh.toFloat()) }
        batch.end()
        fb.end()
        Gdx.gl.glViewport(0, 0, Gdx.graphics.backBufferWidth, Gdx.graphics.backBufferHeight)
        batch.projectionMatrix = camera.combined
        // Multiplica la escena por la lightmap
        batch.begin()
        batch.setBlendFunction(GL20.GL_DST_COLOR, GL20.GL_ZERO)
        batch.setColor(1f, 1f, 1f, 1f)
        batch.disableBlending()
        batch.enableBlending()
        batch.draw(fb.colorBufferTexture, 0f, 0f, vw.toFloat(), vh.toFloat())
        batch.end()
    }

    /** Brillos aditivos encima de la penumbra: resplandor de la linterna, haz, rayos, efectos de luz. */
    private fun drawGlows(g: Game, zone: Zone, t: Float, now: Float) {
        val pulse = 0.75f + 0.25f * sin(t * 6)
        if (g.mode == Mode.COSTA) drawCostaBeams(g)
        else {
            val lit = 1 - dim
            col(beamRgb[0], beamRgb[1], beamRgb[2], 0.85f * pulse * lit); glow(0.0, LAMP_Y, 30.0)
            val lx = wx(0.0); val ly = wy(LAMP_Y); val ang = Math.toDegrees(g.lamp).toFloat()
            for ((len, wd, al) in listOf(Triple(300f, 50f, 0.13f), Triple(280f, 24f, 0.22f))) {
                batch.setColor(beamRgb[0], beamRgb[1], beamRgb[2], al * lit)
                batch.draw(a.cone, lx, ly - wd * cam.s, 0f, wd * cam.s, len * cam.s, wd * 2 * cam.s, 1f, 1f, ang, 0, 0, 256, 128, false, true)
            }
        }
        g.fleet?.let { f -> val bl = 0.5f + 0.5f * sin(now * 4); col(1f, 0.3f, 0.3f, 0.6f * bl); glow(f.x - 10, f.y - 6, 6.0); col(0.25f, 0.9f, 0.8f, 0.6f * (1 - bl)); glow(f.x + 10, f.y - 6, 6.0); col(1f, 0.92f, 0.7f, 0.8f); glow(f.x, f.y - 22, 8.0) }
        for (f in g.fx) {
            val k = (f.t / f.max).toFloat()
            val c = Col.parse(f.c)
            when (f.kind) {
                "ring" -> { col(c, k); ellipseLine(f.x, f.y, 30 + (1 - k) * 120.0, 30 + (1 - k) * 120.0, 4.0, 36) }
                "breath" -> {
                    // Aliento helado: chorro ancho de escarcha de la boca de la Serpiente al blanco
                    val al = min(1f, k * 1.6f); val len = hypot(f.tx - f.x, f.ty - f.y); val an = atan2(f.ty - f.y, f.tx - f.x)
                    val ux = cos(an); val uy = sin(an)
                    for (i in 0 until 10) { val p = i / 10.0; val wd = 6 + 24 * p; col(0.6f + 0.2f * (1 - p).toFloat(), 0.92f, 1f, al * (0.5f - 0.3f * p.toFloat())); glow(f.x + ux * len * p, f.y + uy * len * p, wd * 1.4) }
                    col(235 / 255f, 252 / 255f, 1f, al * 0.8f)
                    for (i in 0 until 14) { val p = ((i / 14.0) + (1 - k) * 0.8) % 1.0; val off = sin(i * 2.3) * 22 * p; val r = 2 + p * 2.5; disc(f.x + ux * len * p - uy * off, f.y + uy * len * p + ux * off, r, r) }
                }
                "nova" -> { val r = 30 + (1 - k) * 240.0; col(1f, 236 / 255f, 160 / 255f, k * 0.5f); glow(0.0, LAMP_Y * 0.5, r) }
                "zap" -> {
                    val segs = 9; val nx = -(f.ty - f.y); val ny = f.tx - f.x; val nl = hypot(nx, ny).let { if (it == 0.0) 1.0 else it }
                    var px = f.x; var py = f.y
                    for (i in 1..segs) {
                        val p = i.toDouble() / segs; val j = if (i == segs) 0.0 else (Math.random() - 0.5) * 16
                        val qx = f.x + (f.tx - f.x) * p + nx / nl * j; val qy = f.y + (f.ty - f.y) * p + ny / nl * j
                        col(80 / 255f, 240 / 255f, 160 / 255f, 0.35f * k); line(px, py, qx, qy, 7.0)
                        col(230 / 255f, 1f, 245 / 255f, k); line(px, py, qx, qy, 2.2)
                        px = qx; py = qy
                    }
                }
                "bite" -> {
                    val r = (if (f.r > 0) f.r else 8.0) * 0.9; val cc = 1 - k
                    col(1f, 240 / 255f, 230 / 255f, k)
                    for (sgn in listOf(-1, 1)) { val an = f.h + PI + sgn * (0.9 - cc * 0.8); ellipseLine(f.x, f.y, r, r, 2.0, 8, false, an - 0.5) }
                }
                "sting" -> {
                    col(230 / 255f, 170 / 255f, 1f, k)
                    for (i in 0 until 5) { val aa = Math.random() * 2 * PI; val rr = 6 + (1 - k) * 14; line(f.x, f.y, f.x + cos(aa) * rr, f.y + sin(aa) * rr, 1.4) }
                }
                "bash" -> { col(220 / 255f, 240 / 255f, 1f, k * 0.9f); val r = 6 + (1 - k) * 20.0; ellipseLine(f.x, f.y, r, r * 0.7, 3 * k + 0.5) }
                "tap" -> { col(c, k); val rr = (if (f.r > 0) f.r else 6.0) * (0.8 + (1 - k) * 1.4); ellipseLine(f.x, f.y, rr, rr, 2.2 * k + 0.5, 20) }
                "heal" -> {
                    val rr = (if (f.r > 0) f.r else 80.0) * (0.3 + (1 - k) * 0.7)
                    col(126 / 255f, 240 / 255f, 192 / 255f, k * 0.7f); ellipseLine(f.x, f.y, rr, rr * 0.8, 2.0, 26)
                    col(180 / 255f, 1f, 220 / 255f, k)
                    for (i in 0 until 6) { val aa = i * 1.05 + f.x; val px2 = f.x + cos(aa) * rr * 0.6; val py2 = f.y + sin(aa) * rr * 0.5 - (1 - k) * 12; rect(px2 - 2.5, py2 - 0.6, 5.0, 1.2); rect(px2 - 0.6, py2 - 2.5, 1.2, 5.0) }
                }
                "crack" -> {
                    col(1f, 210 / 255f, 190 / 255f, k)
                    for (i in 0 until 7) { val aa = i / 7.0 * 2 * PI + f.x; val r0 = (if (f.r > 0) f.r else 10.0) * 0.6; val r1 = r0 + (1 - k) * 22; line(f.x + cos(aa) * r0, f.y + sin(aa) * r0, f.x + cos(aa) * r1, f.y + sin(aa) * r1, 1.6) }
                }
                "spray" -> { col(c, min(1f, k * 1.6f)); disc(f.x, f.y, 1.3 + k, 1.3 + k) }
                "strike" -> {
                    col(240 / 255f, 245 / 255f, 1f, k); glow(f.x, f.y, (if (f.r > 0) f.r else 30.0) * 1.5)
                    col(230 / 255f, 240 / 255f, 1f, 0.9f * k); line(f.x + 6, f.y - 120, f.x - 4, f.y - 60, 2.0); line(f.x - 4, f.y - 60, f.x + 5, f.y - 40, 2.0); line(f.x + 5, f.y - 40, f.x, f.y, 2.0)
                }
                "boom" -> { val r = (if (f.r > 0) f.r else 40.0) * (0.4 + (1 - k) * 0.9); col(1f, 160 / 255f, 60 / 255f, k * 0.8f); glow(f.x, f.y, r); col(1f, 240 / 255f, 180 / 255f, k); glow(f.x, f.y, r * 0.45) }
                "p" -> { col(c, k); val s = 1.2 + k * 2.4; rect(f.x - s / 2, f.y - s / 2, s, s) }
                "cannon" -> {
                    val r = if (f.r > 0) f.r else 10.0; val big = f.c == "big"
                    col(1f, 0.85f, 0.5f, k); glow(f.x + cos(f.h) * r * 0.8, f.y + sin(f.h) * r * 0.8, r * (if (big) 1.8 else 1.3) * (0.6 + k))
                    col(1f, 0.97f, 0.85f, k); glow(f.x + cos(f.h) * r * 0.6, f.y + sin(f.h) * r * 0.6, r * 0.6)
                }
            }
        }
        // Rayos del faro
        for (b in g.bolts) {
            if (b.kind != "light") continue
            val tx = b.px - (b.x - b.px) * 2; val ty = b.py - (b.y - b.py) * 2
            val (r, gg, bb) = if (b.crit) Triple(1f, 214 / 255f, 90 / 255f) else if (b.bounce) Triple(140 / 255f, 220 / 255f, 1f) else Triple(1f, 236 / 255f, 160 / 255f)
            col(r, gg, bb, 0.25f); line(tx, ty, b.x, b.y, if (b.crit) 10.0 else 7.0)
            col(r, gg, bb, 1f); line(tx, ty, b.x, b.y, if (b.crit) 3.5 else 2.2)
        }
        // Bolas de fuego
        for (f in g.fireballs) {
            if (f.t < 0) continue
            val (px, py, hh) = g.fireballPos(f)
            if (f.ball) { col(1f, 0.6f, 0.25f, 0.5f); glow(px, py - hh, 9.0); continue }
            col(1f, 160 / 255f, 60 / 255f, 0.95f); glow(px, py - hh, 14.0)
            col(1f, 250 / 255f, 220 / 255f, 1f); glow(px, py - hh, 6.0)
        }
        // Relámpago
        if (g.lightning > 0.15 && g.bolt.isNotEmpty()) {
            for ((w, al) in listOf(9.0 to 0.25f, 2.5 to 1f)) {
                col(220 / 255f, 230 / 255f, 1f, al)
                for (i in 1 until g.bolt.size) line(g.bolt[i - 1].first, g.bolt[i - 1].second, g.bolt[i].first, g.bolt[i].second, w)
            }
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }

    private fun drawTexts(g: Game) {
        for (x in g.texts) {
            val age = x.max - x.t; val pop = if (age < 0.12) 1 + (0.12 - age) * 4 else 1.0
            val px = ((if (x.big) 15 else 11) * pop * cam.s).roundToInt().coerceIn(8, 80)
            val f = a.font("bold", (px / 2) * 2)
            val al = min(1.0, x.t * 2.5).toFloat()
            val layout = com.badlogic.gdx.graphics.g2d.GlyphLayout(f, x.s)
            val sxp = wx(x.x) - layout.width / 2; val syp = wy(x.y) - layout.height / 2
            f.setColor(0f, 10 / 255f, 20 / 255f, 0.75f * al)
            for ((dx, dy) in listOf(-1.5f to 0f, 1.5f to 0f, 0f to -1.5f, 0f to 1.5f)) f.draw(batch, x.s, sxp + dx, syp + dy)
            val c = Col.parse(x.c)
            f.setColor(c.r, c.g, c.b, al)
            f.draw(batch, x.s, sxp, syp)
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }

    /* ---------- Barcos: estela, daño y hundimiento ---------- */
    private val SHIP_SET = setOf(EType.PIRATE, EType.RAIDER, EType.CAPTAIN, EType.MEGA)
    private fun hash(n: Int): Double { val x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x) }
    /** Estela de un barco en marcha: espuma en la proa y una V que se abre detrás; al aparecer, salpica. */
    private fun shipWake(e: Enemy, t: Float) {
        val ux = cos(e.hd); val uy = sin(e.hd); val r = e.r; val L = r * (if (e.type == EType.RAIDER) 2.2 else 3.2)
        val sx = e.x - ux * r * 0.9; val sy = e.y - uy * r * 0.9 + r * 0.2
        for (sg in intArrayOf(-1, 1)) {
            val ex = sx - ux * L - uy * sg * L * 0.45 + sin(t * 4.0 + sg) * 1.5; val ey = sy - uy * L + ux * sg * L * 0.45
            // degradado a lo largo: tramos que se desvanecen
            for (i in 0 until 6) { val p0 = i / 6.0; val p1 = (i + 1) / 6.0; col(235 / 255f, 247 / 255f, 1f, (0.55 * (1 - p0)).toFloat()); line(sx + (ex - sx) * p0, sy + (ey - sy) * p0, sx + (ex - sx) * p1, sy + (ey - sy) * p1, 1.6) }
        }
        val bx = e.x + ux * r * 1.05; val by = e.y + uy * r * 1.05 + r * 0.25; val w = sin(t * 9.0 + e.id) * 0.8
        col(240 / 255f, 250 / 255f, 1f, 0.6f)
        for (sg in intArrayOf(-1, 1)) disc(bx - uy * sg * r * 0.3, by + ux * sg * r * 0.3, r * 0.28 + w, r * 0.12)
        if (e.age < 0.6) { val k = e.age / 0.6; col(230 / 255f, 245 / 255f, 1f, (0.7 * (1 - k)).toFloat()); ellipseLine(e.x, e.y + r * 0.2, r * (1 + k * 1.6), r * (0.45 + k * 0.7), 2.0, 24) }
        batch.setColor(Color.WHITE)
    }
    /** Humo y llamas de un barco dañado (encima del sprite). */
    private fun shipDamage(e: Enemy, t: Float) {
        val p = e.hp / e.max
        if (p > 0.66) return
        val r = if (e.type == EType.MEGA) MEGA.L * 0.22 else e.r; val n = if (p < 0.34) 4 else 2
        for (j in 0 until n) {
            val ox = (hash(e.id * 7 + j) - 0.5) * r * 1.1; val oy = -r * 0.35 + (hash(e.id * 3 + j) - 0.5) * r * 0.4
            for (i in 0 until 4) {
                val q = ((t * 0.6 + i / 4.0 + j * 0.37) % 1.0)
                if (p < 0.34) col(45 / 255f, 43 / 255f, 48 / 255f, (0.45 * (1 - q)).toFloat()) else col(120 / 255f, 122 / 255f, 130 / 255f, (0.45 * (1 - q)).toFloat())
                val rr = r * (0.12 + q * 0.3); disc(e.x + ox + sin(q * 5 + j) * 3 + q * 6, e.y + oy - q * r * 2.4, rr, rr)
            }
            if (p < 0.34) {
                batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
                val fl = 0.7 + 0.3 * sin(t * 17.0 + j * 2)
                col(1f, 0.55f, 0.2f, 0.75f); glow(e.x + ox, e.y + oy - r * 0.08, r * 0.32 * fl * 1.4)
                col(1f, 0.94f, 0.7f, 0.9f); glow(e.x + ox, e.y + oy - r * 0.08, r * 0.16 * fl)
                batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
            }
        }
        batch.setColor(Color.WHITE)
    }
    /** Barco hundiéndose: explosiones encadenadas, se inclina y se va al fondo entre humo, tablas y burbujas. */
    private fun drawWreck(f: Fx, now: Float) {
        val k = 1 - f.t / f.max; val big = f.c == "big"; val mega = f.et == EType.MEGA
        val r = if (mega) MEGA.L * 0.3 else if (f.r > 0) f.r else 16.0; val seed = abs(floor(f.x * 13.1 + f.y * 7.7).toInt())
        val sink = max(0.0, (k - 0.18) / 0.82).pow(1.6); val side = if (hash(seed) < 0.5) -1 else 1
        // Remolino de espuma
        for (i in 0 until 3) {
            val rr = r * (1.1 + i * 0.35 + k * 0.6)
            col(225 / 255f, 242 / 255f, 1f, (0.45 * sin(k * PI)).toFloat())
            ellipseLine(f.x, f.y + r * 0.25, rr, rr * 0.42, 1.6, 20, true, now * (1.4 + i * 0.5) * side)
        }
        // Casco: se inclina y se hunde, recortado en la línea de flotación
        val wl = r * (if (mega) 0.15 else 0.35)
        val cutY = wy(f.y + wl)
        batch.flush()
        com.badlogic.gdx.graphics.glutils.HdpiUtils.glScissor(0, (vh - cutY).toInt().coerceAtLeast(0), vw, cutY.toInt().coerceIn(0, vh))
        Gdx.gl.glEnable(GL20.GL_SCISSOR_TEST)
        val dy = sink * r * (if (mega) 2.6 else 2.2)
        val rot = (side * sink * (if (big) 0.42 else 0.6) + sin(now * 3.0 + seed) * 0.03 * (1 - k)) * 57.2958
        val alpha = (1 - max(0.0, (k - 0.86) / 0.14)).toFloat(); val dark = (1 - 0.5 * min(1.0, k * 2.5)).toFloat()
        batch.setColor(dark, dark, dark, alpha)
        if (mega) {
            (a.boats["megaCasco"] ?: a.boats["mega"])?.let { sp -> val hs = megaHd(f.h); val dir = (hs / (2 * PI / MEGA.dirs)).roundToInt().mod(MEGA.dirs); spr(sp.tex, 0, dir * sp.px, sp.px, sp.px, f.x, f.y + dy, sp.ox, sp.oy, (MEGA.L / sp.ppu).toFloat(), rot.toFloat()) }
        } else {
            val sh = f.et?.let { a.sheets[it] }
            if (sh != null) {
                val kk = (f.r * sh.len * 1.18 / sh.ppu).toFloat(); val dir = ((((f.h % (2 * PI)) + 2 * PI) % (2 * PI)) / (2 * PI / sh.dirs)).roundToInt() % sh.dirs
                spr(sh.tex, 0, dir * sh.px, sh.px, sh.px, f.x, f.y + dy, sh.ox, sh.oy, kk, rot.toFloat())
            } else { col(0.23f * dark, 0.16f * dark, 0.11f * dark, alpha); disc(f.x, f.y + dy, r * 1.3, r * 0.55) }
        }
        batch.flush(); Gdx.gl.glDisable(GL20.GL_SCISSOR_TEST)
        // Tablas y barriles que flotan y se alejan
        val planks = if (mega) 12 else if (big) 9 else 5
        for (j in 0 until planks) {
            val an = hash(seed + j * 5) * 2 * PI; val d = r * (0.5 + k * (0.9 + hash(seed + j) * 1.3))
            val px = f.x + cos(an) * d; val py = f.y + sin(an) * d * 0.45 + r * 0.2 + sin(now * 2.0 + j) * 1.2
            val al = (min(1.0, k * 6) * (1 - k * k)).toFloat()
            if (j % 4 == 3) { col(0.35f, 0.24f, 0.13f, al); disc(px, py, r * 0.13, r * 0.11) }
            else { col(0.54f, 0.35f, 0.2f, al); val ra = an + k * (hash(seed + j * 9) - 0.5) * 3; line(px - cos(ra) * r * 0.22, py - sin(ra) * r * 0.22, px + cos(ra) * r * 0.22, py + sin(ra) * r * 0.22, r * 0.09) }
        }
        // Columna de humo negro
        val puffs = if (mega) 10 else if (big) 8 else 5
        for (j in 0 until puffs) {
            val q = (k * 1.5 + j.toDouble() / puffs) % 1.0; val fade = (1 - q) * (1 - k * 0.7) * min(1.0, k * 8)
            if (j % 2 == 1) col(40 / 255f, 38 / 255f, 44 / 255f, (0.45 * fade).toFloat()) else col(70 / 255f, 68 / 255f, 76 / 255f, (0.45 * fade).toFloat())
            val rr = r * (0.14 + q * 0.38); disc(f.x + (hash(seed + j * 3) - 0.5) * r * 0.9 + q * r * 1.1, f.y - r * 0.4 - q * r * 3.4 + sink * r, rr, rr)
        }
        // Explosiones encadenadas y fuego sobre la cubierta
        batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
        val N = if (mega) 8 else if (big) 6 else 3
        for (i in 0 until N) {
            val st = (i.toDouble() / N) * 0.62; val q = (k - st) / 0.13
            if (q < 0 || q >= 1) continue
            val ex = f.x + (hash(seed + i * 11) - 0.5) * r * 1.7; val ey = f.y + (hash(seed + i * 17) - 0.5) * r * 0.6 - r * 0.35 + sink * r * 0.8
            val er = r * (0.35 + q * 0.75) * (if (mega || big) 1.25 else 0.95)
            col(1f, 0.6f, 0.25f, (0.85 * (1 - q)).toFloat()); glow(ex, ey, er * 1.3)
            col(1f, 0.97f, 0.84f, (1 - q).toFloat()); glow(ex, ey, er * 0.55)
        }
        if (k < 0.75) { val fl = (1 - k / 0.75) * (0.75 + 0.25 * sin(now * 19.0 + seed)); col(1f, 0.75f, 0.4f, (0.6 * fl).toFloat()); glow(f.x, f.y - r * 0.3 + sink * r, r * 0.9) }
        batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        // Burbujas al final
        if (k > 0.45) {
            col(215 / 255f, 240 / 255f, 1f, (0.7 * (1 - k)).toFloat())
            for (j in 0 until (if (big || mega) 14 else 7)) { val ph = (k * 2.2 + j / 7.0) % 1.0; val an = j * 2.39; val br = 1.2 + ph * 2.2; disc(f.x + cos(an) * r * 0.7 * (0.3 + ph), f.y + r * 0.25 + sin(an) * r * 0.25 - ph * 10, br, br) }
        }
        batch.setColor(Color.WHITE)
    }

    /** Derrota: todo se oscurece y la noche se cierra en círculo hacia el faro; victoria: destello cálido. */
    private fun drawEnd(g: Game, w: Int, h: Int) {
        if (dim > 0 || death > 0) {
            col(0f, 4 / 255f, 12 / 255f, 0.4f * dim); batch.draw(a.white, 0f, 0f, w.toFloat(), h.toFloat())
            if (death > 0) {
                val p = g.deathPoint(); val sx = wx(p[0]); val sy = wy(p[1])
                val maxR = hypot(max(sx, w - sx), max(sy, h - sy)) * 1.05f
                val k = min(1f, death); val e = k * k * (3 - 2 * k)
                val R = max(1f, maxR * (1 - e))
                batch.setColor(1f, 1f, 1f, 1f)
                batch.draw(hole, sx - R, sy - R, R * 2, R * 2)
                col(0f, 3 / 255f, 10 / 255f, 1f)
                batch.draw(a.white, 0f, 0f, w.toFloat(), max(0f, sy - R)); batch.draw(a.white, 0f, sy + R, w.toFloat(), max(0f, h - sy - R))
                batch.draw(a.white, 0f, sy - R, max(0f, sx - R), R * 2); batch.draw(a.white, sx + R, sy - R, max(0f, w - sx - R), R * 2)
                if (k < 0.97f) { batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); col(1f, 150 / 255f, 70 / 255f, (1 - k) * 0.45f); glowS(sx, sy, R * 0.35f + 6); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA) }
            }
        }
        if (win > 0) {
            val k = sin(min(1f, win) * PI.toFloat())
            batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
            col(1f, 236 / 255f, 180 / 255f, 0.35f * k); glowS(w / 2f, h / 2f, max(w, h) * 0.9f)
            col(1f, 200 / 255f, 120 / 255f, 0.1f * k); batch.draw(a.white, 0f, 0f, w.toFloat(), h.toFloat())
            batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        }
        batch.setColor(Color.WHITE)
    }

    private fun drawScreenFx(g: Game, zone: Zone, w: Int, h: Int, now: Float) {
        if (g.hurtT > 0) { col(1f, 30 / 255f, 40 / 255f, min(0.35, g.hurtT * 0.7).toFloat()); batch.draw(a.white, 0f, 0f, w.toFloat(), h.toFloat()) }
        if (g.frozen > 0) { col(200 / 255f, 240 / 255f, 1f, min(0.22, g.frozen * 0.1).toFloat()); batch.draw(a.white, 0f, 0f, w.toFloat(), h.toFloat()) }
        if (g.lightning > 0) { col(215 / 255f, 228 / 255f, 1f, (min(0.5, g.lightning * 1.4) * (if (Math.random() < 0.3) 0.4 else 1.0)).toFloat()); batch.draw(a.white, 0f, 0f, w.toFloat(), h.toFloat()) }
        // Clima simple: lluvia / nieve / ceniza
        val wk = when (zone.id) { "helado" -> 1; "volcan" -> 2; else -> 0 }
        val n = 70
        for (i in 0 until n) {
            val sp = 0.45f + (i * 37 % 100) / 180f
            val px = ((i * 53 % 100) / 100f + (if (wk == 0) -now * 0.03f else sin(now * 0.4f + i) * 0.02f)).mod(1f) * w
            val py = (((i * 29 % 100) / 100f) + now * sp * (if (wk == 0) 1.1f else 0.18f)).mod(1f) * h
            if (wk == 0) { col(180 / 255f, 205 / 255f, 235 / 255f, 0.22f); batch.draw(a.white, px, py, 0f, 0f, 1.2f * cam.s * 0.6f, 14f * cam.s * 0.6f, 1f, 1f, 8f, 0, 0, 2, 2, false, false) }
            else if (wk == 1) { col(1f, 1f, 1f, 0.7f); discS(px, py, 1.6f * cam.s * 0.7f, 1.6f * cam.s * 0.7f) }
            else { col(255 / 255f, 150 / 255f, 90 / 255f, 0.55f); discS(px, py, 1.2f * cam.s * 0.7f, 1.2f * cam.s * 0.7f) }
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }

    /* ---------- Modos: barcos, objetos, Costa ---------- */
    private fun dirOf(h: Double, dirs: Int) = ((((h % (2 * PI)) + 2 * PI) % (2 * PI)) / (2 * PI / dirs)).roundToInt() % dirs
    private fun sheet(sp: Sheet, x: Double, y: Double, h: Double, frame: Int, k: Float, dy: Double = 0.0) {
        spr(sp.tex, (frame.mod(sp.frames)) * sp.px, dirOf(h, sp.dirs) * sp.px, sp.px, sp.px, x, y + dy, sp.ox, sp.oy, k)
    }
    private fun drawPlayerShip(t: Float) {
        col(225 / 255f, 242 / 255f, 1f, 0.35f)
        for (sg in listOf(-1.0, 1.0)) { line(sg * 10, 14.0, sg * 20, 45.0, 2.0); line(sg * 20, 45.0, sg * 34, 80.0, 2.0) }
        col(0f, 0.04f, 0.1f, 0.35f); disc(3.0, 6.0, 19.0, 26.0)
        batch.setColor(1f, 1f, 1f, 1f)
        val sp = a.boats["jugador"] ?: return
        sheet(sp, 0.0, sin(t * 1.4) * 0.8, -PI / 2, floor(t * sp.fps).toInt(), sp.len / sp.ppu, 4.0)
        col(0.23f, 0.16f, 0.11f, 1f); line(0.0, LAMP_Y + 14, 0.0, LAMP_Y + 6, 1.6)
        col(0.16f, 0.18f, 0.23f, 1f); rect(-4.0, LAMP_Y - 3, 8.0, 8.0); col(1f, 0.9f, 0.54f, 1f); rect(-3.0, LAMP_Y - 2, 6.0, 6.0)
        batch.setColor(1f, 1f, 1f, 1f)
    }
    private fun drawSupplyShip(s: Ship, t: Float) {
        val h = if (s.phase == "out") s.ang else s.ang + PI
        col(0f, 0.04f, 0.1f, 0.35f); disc(s.x + 2, s.y + 5, 26.0, 11.0)
        batch.setColor(1f, 1f, 1f, 1f)
        val sp = a.boats["suministros"]
        if (sp != null) {
            val fr = floor(t * sp.fps).toInt()
            sheet(sp, s.x, s.y + sin(t * 1.5) * 0.8, h, fr, sp.len / sp.ppu, 3.0)
            if (s.hitT > 0) { batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); batch.setColor(1f, 1f, 1f, min(1f, s.hitT.toFloat() * 3)); sheet(sp, s.x, s.y, h, fr, sp.len / sp.ppu, 3.0); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA) }
        } else { col(0.35f, 0.23f, 0.13f, 1f); disc(s.x, s.y, 24.0, 10.0) }
        // barra de vida del barco
        val w = 40.0; val fr = max(0.0, s.hp / max(1.0, s.max))
        col(0f, 0f, 0f, 0.6f); rect(s.x - w / 2 - 1, s.y - 38, w + 2, 5.0)
        if (fr > 0.5) col(0.3f, 0.85f, 0.55f, 1f) else col(1f, 0.42f, 0.42f, 1f); rect(s.x - w / 2, s.y - 37, w * fr, 3.0)
        if (s.phase == "dock") { col(0.56f, 0.91f, 1f, 1f); rect(s.x - w / 2, s.y - 32, w * (1 - s.t / MR.unload), 2.0) }
        batch.setColor(1f, 1f, 1f, 1f)
    }
    private fun drawWarship(f: Fleet, t: Float) {
        col(0f, 0.04f, 0.1f, 0.35f); disc(f.x + 3, f.y + 6, 24.0, 15.0)
        col(235 / 255f, 247 / 255f, 1f, 0.75f)
        for (sg in listOf(-1, 1)) disc(f.x + cos(f.hd) * 16 - sin(f.hd) * sg * 6, f.y + sin(f.hd) * 16 + cos(f.hd) * sg * 6 + 3, 5.0, 2.2)
        batch.setColor(1f, 1f, 1f, 1f)
        val own = a.boats["guerra"]; val sp = own ?: a.boats["jugador"] ?: return
        sheet(sp, f.x, f.y, f.hd, floor(t * sp.fps).toInt(), sp.len / sp.ppu * (if (own != null) 1f else 1.4f), 5.0)
    }
    private fun drawPickup(p: Pickup, t: Float) {
        val bob = sin(t * 2.4 + p.id) * 1.5
        col(1f, 226 / 255f, 140 / 255f, 0.45f + 0.3f * sin(t * 4 + p.id)); ellipseLine(p.x, p.y + 3 + bob, 15.0, 8.0, 1.5, 18)
        batch.setColor(1f, 1f, 1f, 1f)
        val sp = a.boats[p.kind]
        if (sp != null) sheet(sp, p.x, p.y + bob, t * 0.35 + p.id * 1.7, floor(t * sp.fps + p.id).toInt(), sp.len / sp.ppu, 3.0)
        else { col(0.54f, 0.35f, 0.19f, 1f); disc(p.x, p.y + bob, 9.0, 6.0) }
        batch.setColor(1f, 1f, 1f, 1f)
    }
    private fun drawMega(e: Enemy, g: Game, t: Float) {
        val casco = a.boats["megaCasco"]; val armas = a.boats["megaArmas"]
        val sp = casco ?: a.boats["mega"]; val m = e.mega!!; val L = MEGA.L
        val hs = megaHd(e.hd); val open = g.megaOpen(e)
        val sx = abs(cos(hs)); val sy = abs(sin(hs))
        val rx = L * (0.18 + 0.32 * sx); val ry = L * (0.1 + 0.07 * sx + 0.08 * sy)
        col(0f, 0.04f, 0.1f, 0.38f); disc(e.x, e.y + 6, rx, ry)
        col(225 / 255f, 242 / 255f, 1f, 0.3f + 0.1f * sin(t * 2)); ellipseLine(e.x, e.y + 6, rx * 1.08, ry * 1.12, 1.6, 30)
        batch.setColor(1f, 1f, 1f, 1f)
        if (sp != null) {
            val k = (L / sp.ppu).toFloat(); val dir = (hs / (2 * PI / MEGA.dirs)).roundToInt().mod(MEGA.dirs)
            val by = e.y + sin(t * 1.5) * 1.6
            spr(sp.tex, 0, dir * sp.px, sp.px, sp.px, e.x, by, sp.ox, sp.oy, k)
            if (armas != null) {
                // encima, solo las armas que siguen enteras
                val k2 = (L / armas.ppu).toFloat()
                for (i in MEGA.guns.indices) {
                    val gun = g.enemies.firstOrNull { it.gun?.hull === e && it.gun!!.i == i && !it.dead }
                    if (m.dead[i] && gun == null) continue
                    spr(armas.tex, i * armas.px, dir * armas.px, armas.px, armas.px, e.x, by, armas.ox, armas.oy, k2)
                    if (gun != null && gun.hitT > 0) { batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); batch.setColor(1f, 1f, 1f, min(1f, gun.hitT.toFloat() * 6)); spr(armas.tex, i * armas.px, dir * armas.px, armas.px, armas.px, e.x, by, armas.ox, armas.oy, k2); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA); batch.setColor(Color.WHITE) }
                }
            }
            if (open && e.hitT > 0) { batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); batch.setColor(1f, 1f, 1f, min(1f, e.hitT.toFloat() * 6)); spr(sp.tex, 0, dir * sp.px, sp.px, sp.px, e.x, e.y, sp.ox, sp.oy, k); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA) }
        } else { col(0.29f, 0.2f, 0.11f, 1f); disc(e.x, e.y - 20, L * 0.3, L * 0.14) }
        for ((i, gd) in MEGA.guns.withIndex()) {
            val (qx0, qy0) = megaPt(hs, gd.p); val qx = e.x + qx0; val qy = e.y + qy0
            val gun = g.enemies.firstOrNull { it.gun?.hull === e && it.gun!!.i == i && !it.dead }
            if (m.dead[i] && gun == null) {
                if (armas == null) { col(0.06f, 0.05f, 0.04f, 0.82f); disc(qx, qy + 2, 11.0, 7.0) } // sin capas: tapa el arma horneada
                val f = 0.5f + 0.5f * sin(t * 9 + i * 2.1f)
                for (s2 in 0 until 3) { val ph = (t * 0.7 + s2 / 3.0 + i * 0.13) % 1; col(0.24f, 0.24f, 0.26f, (0.5 * (1 - ph)).toFloat()); disc(qx + sin(ph * 6 + s2) * 4, qy - 4 - ph * 26, 3 + ph * 5, 3 + ph * 5) }
                batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); col(1f, 0.67f, 0.27f, 0.55f * f); glow(qx, qy, 11.0); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
                continue
            }
            if (gun == null) continue
            if (gun.gun!!.on) {
                val pu = 0.5f + 0.5f * sin(t * 7 + i)
                col(1f, 0.59f, 0.27f, 0.55f + 0.35f * pu); ellipseLine(qx, qy, 15.0 + pu * 2.5, 15.0 + pu * 2.5, 2.0, 22)
                val w = 30.0; val fr = max(0.0, gun.hp / gun.max)
                col(0.03f, 0.05f, 0.09f, 0.8f); rect(qx - w / 2 - 1, qy - 26, w + 2, 6.0)
                if (fr > 0.5) col(1f, 0.7f, 0.36f, 1f) else col(1f, 0.42f, 0.42f, 1f); rect(qx - w / 2, qy - 25, w * fr, 4.0)
            }
            if (gun.hitT > 0) { batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); col(1f, 0.94f, 0.78f, min(1f, gun.hitT.toFloat() * 7) * 0.8f); glow(qx, qy, 14.0); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA) }
        }
        if (open) { val w = 120.0; val fr = max(0.0, e.hp / e.max); col(0.03f, 0.05f, 0.09f, 0.85f); rect(e.x - w / 2 - 1, e.y - L * 0.62, w + 2, 8.0); col(1f, 0.89f, 0.48f, 1f); rect(e.x - w / 2, e.y - L * 0.62 + 1, w * fr, 6.0) }
        batch.setColor(1f, 1f, 1f, 1f)
    }

    /** Costa pintada: suelo del pueblo, rompeolas y espuma. */
    private fun drawCostaPainted(now: Float) {
        val suelo = a.img("art/costa/pintado-suelo.png"); val romp = a.img("art/costa/pintado-rompeolas.png")
        batch.setColor(1f, 1f, 1f, 1f)
        if (suelo != null) {
            val sw = 1080 * PS_K; val sh = 1280 * PS_K; val E = max(0.0, costaHalf - sw / 2)
            if (E > 0) {
                batch.draw(suelo, wx(-sw / 2 - E), wy(PS_TOP), ((E + 1) * cam.s).toFloat(), (sh * cam.s).toFloat(), 0, 0, 10, 1280, false, true)
                batch.draw(suelo, wx(sw / 2 - 1), wy(PS_TOP), ((E + 1) * cam.s).toFloat(), (sh * cam.s).toFloat(), 1070, 0, 10, 1280, false, true)
            }
            batch.draw(suelo, wx(-sw / 2), wy(PS_TOP), (sw * cam.s).toFloat(), (sh * cam.s).toFloat(), 0, 0, 1080, 1280, false, true)
            val sy = PW_TOP + 293 * PK - 4
            for (i in 0 until 8) { col(0f, 0.03f, 0.08f, 0.5f * (1 - i / 8f)); rect(-costaHalf, sy + i * 2.75, costaHalf * 2, 2.8) }
        }
        for (i in 0 until 10) { col(200 / 255f, 230 / 255f, 245 / 255f, 0.14f * i / 10f); rect(-costaHalf, -64 + i * 5.6, costaHalf * 2, 5.7) }
        batch.setColor(1f, 1f, 1f, 1f)
        if (romp != null) {
            val rw = 540.0; val rh = 80.0; val ry = -49.0; val n0 = ceil(costaHalf / rw).toInt()
            for (n in -n0..n0) batch.draw(romp, wx(n * rw - rw / 2), wy(ry), (rw * cam.s).toFloat(), (rh * cam.s).toFloat(), 0, 0, 1080, 160, n % 2 != 0, true)
        }
        for (k in 0..1) {
            col(235 / 255f, 246 / 255f, 1f, 0.45f - k * 0.15f)
            var x = -costaHalf; var py = 0.0
            while (x <= costaHalf) { val y = -12 - k * 6 + sin(x * 0.05 + now * (1.2 + k * 0.3) + k * 2) * 2; if (x > -costaHalf && ((x + now * 30 * (if (k == 1) -1 else 1)) / 30).toInt() % 2 == 0) line(x - 10, py, x, y, 2.0 - k * 0.5); py = y; x += 10.0 }
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }
    private fun drawPaintedWall(g: Game, now: Float) {
        val m = a.img("art/costa/pintado-muralla.png") ?: return
        batch.setColor(1f, 1f, 1f, 1f)
        val E = max(0.0, costaHalf - PW_W / 2)
        if (E > 0) {
            batch.draw(m, wx(-PW_W / 2 - E), wy(PW_TOP), ((E + 1) * cam.s).toFloat(), (PW_H * cam.s).toFloat(), 118, 0, 8, 360, false, true)
            batch.draw(m, wx(PW_W / 2 - 1), wy(PW_TOP), ((E + 1) * cam.s).toFloat(), (PW_H * cam.s).toFloat(), 954, 0, 8, 360, false, true)
        }
        batch.draw(m, wx(-PW_W / 2), wy(PW_TOP), (PW_W * cam.s).toFloat(), (PW_H * cam.s).toFloat(), 0, 0, 1080, 360, false, true)
        batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
        for (x in PAINT_TORCHES) { val f = 1 + 0.22 * sin(now * 11 + x) + 0.1 * sin(now * 17 + x * 2); col(1f, 0.7f, 0.3f, 0.55f); glow(x, PAINT_TORCH_Y - 3, 17 * f) }
        batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        // grietas y humo según la vida perdida
        val lost = 1 - g.hp / g.st.hp
        if (lost > 0.3) { col(0.1f, 0.08f, 0.07f, (0.5 * min(1.0, (lost - 0.3) * 2)).toFloat()); for (i in 0 until 6) { val x = (i - 2.5) * 60 + 13; line(x, -20.0, x + 8, -8.0, 1.5); line(x + 8, -8.0, x + 3, 2.0, 1.2) } }
        if (lost > 0.6) for (i in 0 until 4) { val x = (i - 1.5) * 90.0; val ph = (now * 0.6 + i * 0.3) % 1; col(0.25f, 0.25f, 0.28f, (0.5 * (1 - ph)).toFloat()); disc(x, -20 - ph * 40, 4 + ph * 8, 4 + ph * 8) }
        batch.setColor(1f, 1f, 1f, 1f)
    }
    private var nextSlot = -1
    private fun drawSlot(g: Game, i: Int, t: Float, now: Float) {
        val s = g.slots[i]; val x = s.x; val y = -3.0
        if (i == 0) { nextSlot = -1; g.slots.forEachIndexed { j, sl -> if (!sl.open && !g.slotAvail(j) && (nextSlot < 0 || COSTA.slotWave[j] < COSTA.slotWave[nextSlot])) nextSlot = j } }
        if (!s.open) { col(0.03f, 0.06f, 0.12f, 0.34f); disc(x, y + 2, 17.0, 8.4) }
        val w = s.w
        if (s.open && w != null) { drawWeapon(s, w, x, y, t); return }
        if (g.slotAvail(i)) {
            val p = 0.5f + 0.5f * sin(now * 4 + i)
            col(63 / 255f, 215 / 255f, 196 / 255f, 0.55f + 0.4f * p); ellipseLine(x, y, 15.0 + p * 2, 7.8 + p, 2.0, 22)
            col(190 / 255f, 1f, 245 / 255f, 0.8f + 0.2f * p); rect(x - 5, y - 1, 10.0, 2.0); rect(x - 1, y - 5, 2.0, 10.0)
            smallText(WEAPONS.minOf { g.openCost(i, it.id) }.toString(), x, y + 20, "#8fe9ff")
        } else {
            col(0.12f, 0.14f, 0.18f, 0.55f); rect(x - 4.5, y - 1, 9.0, 6.5); ellipseLine(x, y - 1, 3.0, 3.0, 1.6, 10)
            if (i == nextSlot) smallText(L("Ola ", "Wave ") + COSTA.slotWave[i], x, y + 20, "#d2dceb")
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }
    private fun smallText(s: String, x: Double, y: Double, c: String) {
        val f = a.font("bold", ((9 * cam.s).roundToInt() / 2 * 2).coerceAtLeast(8))
        val lay = com.badlogic.gdx.graphics.g2d.GlyphLayout(f, s); val px = wx(x) - lay.width / 2; val py = wy(y) - lay.height / 2
        f.setColor(0f, 0.04f, 0.08f, 0.8f); for ((dx, dy) in listOf(-1f to 0f, 1f to 0f, 0f to -1f, 0f to 1f)) f.draw(batch, s, px + dx, py + dy)
        f.color = Col.parse(c); f.draw(batch, s, px, py); f.setColor(1f, 1f, 1f, 1f)
    }
    private fun drawWeapon(s: Slot, w: Wpn, x: Double, y: Double, t: Float) {
        val fin = s.br > 0 && s.lv >= COSTA.maxLv
        val art = a.weaponArt(w.key, s.br, fin)
        val dy = 9.0
        if (s.br > 0) { val bc = Col.parse(WBRANCHES.first { it.w == w && it.br == s.br }.col); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE); col(bc, 0.35f + 0.15f * sin(t * 3 + x.toFloat())); glow(x, y - 6 + dy, 24.0); batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA) }
        col(0f, 0.04f, 0.1f, 0.28f); disc(x + 1, y + 3 + dy, 12.0, 5.0)
        batch.setColor(1f, 1f, 1f, 1f)
        if (art != null) {
            val k = if (s.br > 0) (if (fin) 1.12f else 1f) else 1 + 0.07f * (s.lv - 1)
            val dir = dirOf(s.aim, art.dirs)
            val frame = if (s.fire > 0) min(art.frames - 1, 1 + floor((1 - s.fire / 0.22) * (art.frames - 1)).toInt()) else 0
            spr(art.base, 0, 0, art.px, art.px, x, y - 3 + dy, art.ox, art.oy, art.k * k)
            spr(art.head, frame * art.px, dir * art.px, art.px, art.px, x, y - 3 + dy, art.ox, art.oy, art.k * k)
        } else { col(Col.parse(weaponInfo(w).col), 1f); disc(x, y - 6, 9.0, 9.0) }
        col(Col.parse(weaponInfo(w).col), 1f)
        for (i in 0 until s.lv) disc(x + (i - (s.lv - 1) / 2.0) * 5.4, y + 13, 1.9, 1.9)
        batch.setColor(1f, 1f, 1f, 1f)
    }
    private fun drawCostaBeams(g: Game) {
        for (s in g.slots) {
            if (!s.on || s.w != Wpn.LUZ) continue
            val sy = COSTA.gunY - 12; val d = hypot(s.tx - s.x, s.ty - sy); val ang = Math.toDegrees(atan2(s.ty - sy, s.tx - s.x)).toFloat()
            val wd = (5 + s.lv * 1.5) * 1.8
            batch.setColor(1f, 0.94f, 0.7f, 0.45f)
            batch.draw(a.cone, wx(s.x), wy(sy) - (wd * cam.s).toFloat(), 0f, (wd * cam.s).toFloat(), (d * cam.s).toFloat(), (wd * 2 * cam.s).toFloat(), 1f, 1f, ang, 0, 0, 256, 128, false, true)
            col(1f, 0.96f, 0.78f, 0.7f); glow(s.tx, s.ty, 24.0 + s.lv * 3)
        }
    }
    private fun drawCostaArrows(g: Game, now: Float) {
        val arr = g.costaArrows; if (arr.isEmpty()) return
        val top = (130 * cam.s / cam.s - cam.cy / cam.s + 120).toDouble()
        val topY = ((vh * 0.13f) - cam.cy) / cam.s
        @Suppress("UNUSED_VARIABLE") val u = top
        for ((i, a2) in arr.withIndex()) {
            val c = when (a2.second) { CKind.ARMOR -> Color(201 / 255f, 210 / 255f, 224 / 255f, 1f); CKind.FAST -> Color(143 / 255f, 233 / 255f, 1f, 1f); else -> Color(1f, 179 / 255f, 92 / 255f, 1f) }
            val p = 0.55f + 0.45f * sin(now * 5 - i * 0.6f); val y = topY + sin(now * 5 - i) * 2.5
            col(c, (0.85f - i * 0.15f) * p)
            for (r in 0 until 6) rect(a2.first - 9 + r * 1.5, y + r * 1.8, 18 - r * 3.0, 1.9)
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }
    /** Balas de cañón, virotes, bombas en arco, barriles, humo y astillas (encima de la escena). */
    private fun drawProjectiles(g: Game, now: Float) {
        for (f in g.fx) {
            val k = (f.t / f.max).toFloat()
            when (f.kind) {
                "smoke" -> { val r = (if (f.r > 0) f.r else 6.0) * (1 + (1 - k) * 1.6); col(0.75f, 0.76f, 0.8f, 0.4f * k); disc(f.x, f.y, r, r) }
                "chip" -> { col(Col.parse(f.c), k); rect(f.x - 1.2, f.y - 1.2, 2.4, 2.4) }
            }
        }
        for (b in g.bolts) {
            if (b.kind == "cball") {
                val vx = b.x - b.px; val vy = b.y - b.py; val n = hypot(vx, vy).let { if (it == 0.0) 1.0 else it }; val ux = vx / n; val uy = vy / n
                for (i in 1..4) { col(0.72f, 0.75f, 0.78f, 0.3f - i * 0.06f); disc(b.x - ux * (8 + i * 8), b.y - uy * (8 + i * 8) - i, 2.4 + i * 1.1, 2.4 + i * 1.1) }
                batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
                col(1f, 0.55f, 0.2f, 0.6f); line(b.x, b.y, b.x - ux * 30, b.y - uy * 30, 5.0)
                col(1f, 0.85f, 0.5f, 0.6f); glow(b.x, b.y, 10.0)
                batch.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
                col(0.12f, 0.13f, 0.16f, 1f); disc(b.x, b.y, 4.3, 4.3); col(0.55f, 0.58f, 0.64f, 1f); disc(b.x - 1.2, b.y - 1.2, 1.6, 1.6)
            } else if (b.kind == "quarrel") {
                val an = atan2(b.y - b.py, b.x - b.px)
                col(0.54f, 0.42f, 0.24f, 1f); line(b.x - cos(an) * 9, b.y - sin(an) * 9, b.x + cos(an) * 2, b.y + sin(an) * 2, 1.6)
                col(0.85f, 0.87f, 0.9f, 1f); line(b.x + cos(an) * 1, b.y + sin(an) * 1, b.x + cos(an) * 6, b.y + sin(an) * 6, 2.4)
            }
        }
        for (sh in g.shells) {
            val (px, py, hh) = g.shellPos(sh); val k = max(0.0, min(1.0, sh.t / sh.max)).toFloat()
            if (sh.kind == "barrel") {
                val blink = (sin(now * (8 + k * 20)) + 1) / 2
                col(1f, (120 - 80 * k) / 255f, 70 / 255f, 0.35f + 0.5f * blink); ellipseLine(sh.tx, sh.ty, sh.R, sh.R * 0.62, 2.0, 26, true)
                batch.setColor(1f, 1f, 1f, 1f)
                val sp = a.boats["barril"]
                if (sp != null) sheet(sp, sh.tx, sh.ty + sin(now * 3) * 1.5, now * 0.6, 0, sp.len / sp.ppu * 1.2f) else { col(0.48f, 0.29f, 0.16f, 1f); disc(sh.tx, sh.ty - 4, 8.0, 9.0) }
                col(1f, 0.9f, 0.6f, 0.6f + 0.4f * blink); disc(sh.tx + 2, sh.ty - 16, 2.0 + blink * 1.5, 2.0 + blink * 1.5)
                continue
            }
            if (sh.t < 0) continue
            col(1f, 0.67f, 0.31f, 0.25f + 0.4f * k); ellipseLine(sh.tx, sh.ty, sh.R * (0.5 + 0.5 * k), sh.R * (0.5 + 0.5 * k) * 0.7, 1.4, 22, true)
            col(0f, 0.04f, 0.1f, 0.3f); disc(px, py, 4.0, 2.0)
            col(0.48f, 0.29f, 0.16f, 1f); disc(px, py - hh, 4.6, 4.6); col(1f, 0.7f, 0.36f, 1f); disc(px - 1, py - hh - 1, 1.8, 1.8)
        }
        for (f in g.fireballs) {
            if (f.t < 0 || !f.ball) continue
            val (px, py, hh) = g.fireballPos(f)
            col(0f, 0.04f, 0.1f, 0.3f); disc(px, py, 5.0, 2.5)
            col(0.12f, 0.13f, 0.16f, 1f); disc(px, py - hh, 4.5, 4.5); col(0.54f, 0.58f, 0.64f, 1f); disc(px - 1.5, py - hh - 1.5, 1.6, 1.6)
        }
        batch.setColor(1f, 1f, 1f, 1f)
    }

    /** Convierte un toque de pantalla en coordenadas del mar. */
    fun toWorld(px: Float, py: Float) = ((px - cam.cx) / cam.s).toDouble() to ((py - cam.cy) / cam.s).toDouble()

    override fun dispose() { batch.dispose(); tintShader.dispose(); water.dispose(); waterFb?.dispose(); lightFb?.dispose() }
}


/** Píxeles por unidad del mundo. Antes era min(ancho, alto) / 400, pero en pantallas casi cuadradas
 *  (Galaxy Z Fold abierto, tablets) el mundo quedaba enorme y en la Costa la muralla se iba debajo de la barra.
 *  Ahora también se limita por el alto: en un celular normal (alto ≥ 1.6 × ancho) no cambia nada. */
fun worldScale(w: Int, h: Int): Float = min(w / 400f, h / 640f)
