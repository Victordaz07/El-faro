package com.victordiaz.faro

import com.badlogic.gdx.graphics.GL20
import com.badlogic.gdx.graphics.Texture
import com.badlogic.gdx.graphics.g2d.SpriteBatch
import kotlin.math.*

/** Fondo animado del menú (puerto de menufx.ts): pintura con acercamiento lento, mar que ondula en franjas,
 *  capa del faro quieta, haz de dos lentes que gira, farol que late, lluvia y relámpagos. */
class MenuFx(private val a: Assets) {
    private val LAMP_X = 0.2796f; private val LAMP_Y = 0.2047f
    private val SEA_Y = 0.325f
    private val FG = floatArrayOf(29f / 1080, 275f / 1920, 845f / 1080, 818f / 1920)
    private var nextBolt = 5f; var flash = 0f
    private fun hash(i: Int): Float { val x = sin(i * 127.1f + 311.7f) * 43758.547f; return x - floor(x) }

    fun draw(b: SpriteBatch, W: Float, H: Float, t: Float, dt: Float) {
        val img = a.img("art/top/menu-fondo.jpg") ?: return
        val fg = a.img("art/top/menu-faro.png")
        val iw = img.width.toFloat(); val ih = img.height.toFloat()
        b.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        b.setColor(6 / 255f, 27 / 255f, 44 / 255f, 1f); b.draw(a.white, 0f, 0f, W, H); b.setColor(1f, 1f, 1f, 1f)
        val zoom = 1.04f + 0.025f * sin(t * 0.045f)
        val s = max(W / iw, H / ih) * zoom
        val dw = iw * s; val dh = ih * s
        val ox = (W - dw) * 0.42f + sin(t * 0.03f) * 6; val oy = max(0f, H * 0.27f - dh * LAMP_Y)
        fun kx(x: Float) = ox + x * dw / 1080
        fun ky(y: Float) = oy + y * dh / 1920
        // Cielo quieto hasta el horizonte; mar en franjas que se corren como olas
        val seaY = ky(1920 * SEA_Y)
        val skyH = seaY - oy
        b.draw(img, ox, oy, dw, skyH, 0, 0, iw.toInt(), (skyH / s).toInt().coerceAtLeast(1), false, true)
        if (oy > 0) { for (i in 0 until 10) { b.setColor(6 / 255f, 27 / 255f, 44 / 255f, 1f - i / 10f); b.draw(a.white, 0f, oy + i * 4, W, 4f) }; b.setColor(1f, 1f, 1f, 1f) }
        val strip = 4f
        var y = seaY
        val end = min(H, oy + dh)
        while (y < end) {
            val k = min(1f, (y - seaY) / max(1f, (H - seaY) * 0.6f))
            val dx = sin(y * 0.05f + t * 1.5f) * (1.5f + k * 6) + sin(y * 0.013f - t * 0.6f) * k * 4
            val dy = sin(y * 0.035f - t * 1.9f) * (0.5f + k * 5)
            val srcY = ((y - oy + dy) / s).toInt().coerceIn(0, ih.toInt() - 2)
            b.draw(img, ox + dx, y, dw, strip + 0.6f, 0, srcY, iw.toInt(), max(1, (strip / s).roundToInt()), false, true)
            y += strip
        }
        if (fg != null) b.draw(fg, kx(FG[0] * 1080), ky(FG[1] * 1920), dw * FG[2], dh * FG[3], 0, 0, fg.width, fg.height, false, true)
        // Haz: dos lentes opuestas; la que mira de frente brilla más
        val lx = ox + dw * LAMP_X; val ly = oy + dh * LAMP_Y
        val ang = t * 0.62f
        b.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE)
        for (k in 0..1) {
            val aa = ang + k * PI.toFloat()
            val ca = cos(aa); val face = 0.5f + 0.5f * sin(aa)
            val len = max(W, H) * 0.95f * abs(ca) + 30
            val wid = dw * (0.05f + 0.1f * face)
            val al = (0.12f + 0.25f * face)
            b.setColor(1f, 236 / 255f, 175 / 255f, al)
            val rot = if (ca >= 0) 4f else 176f
            b.draw(a.cone, lx, ly - wid, 0f, wid, len, wid * 2, 1f, 1f, rot, 0, 0, 256, 128, false, true)
        }
        // Polvo dentro del haz
        val ca = cos(ang); val face = max(0f, sin(ang))
        if (abs(ca) > 0.08f) for (i in 0 until 40) {
            val L = max(W, H) * 0.9f * abs(ca); val d = ((hash(i) * L + t * (30 + hash(i + 3) * 40)) % L) + 10
            val off = (hash(i + 9) - 0.5f) * (8 + d * 0.22f) + sin(t * 1.5f + i) * 2
            val al = (1 - d / L) * (0.3f + 0.3f * sin(t * 3 + i * 1.7f)) * abs(ca)
            if (al <= 0) continue
            b.setColor(1f, 240 / 255f, 200 / 255f, al); b.draw(a.white, lx + sign(ca) * d, ly + d * 0.06f + off, 2f, 2f)
        }
        // Farol
        val pr = dw * 0.05f * (1 + 0.12f * sin(t * 3.1f)) * (1 + face * 0.9f)
        b.setColor(1f, 244 / 255f, 210 / 255f, 0.45f + face * 0.4f); b.draw(a.glow, lx - pr, ly - pr, pr * 2, pr * 2)
        val fp = face.pow(3)
        if (fp > 0.02f) { b.setColor(1f, 240 / 255f, 205 / 255f, 0.5f * fp); b.draw(a.glow, lx - W * 0.7f, ly - 2f, W * 1.4f, 4f) }
        b.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        // Lluvia
        b.setColor(190 / 255f, 210 / 255f, 235 / 255f, 0.25f)
        for (i in 0 until 90) {
            val sp = 0.7f + hash(i + 40) * 0.6f
            val px = ((hash(i) - t * 0.05f) % 1f + 1f) % 1f * W
            val py = ((hash(i + 17) + t * sp) % 1f) * H
            b.draw(a.white, px, py, 0f, 0f, 1.3f, H * 0.025f, 1f, 1f, 10f, 0, 0, 2, 2, false, true)
        }
        // Relámpagos
        nextBolt -= dt
        if (nextBolt <= 0) { flash = 1f; nextBolt = 7 + (Math.random() * 9).toFloat() }
        if (flash > 0) {
            val f = flash * (0.6f + 0.4f * sin(flash * 40))
            b.setColor(200 / 255f, 225 / 255f, 1f, 0.22f * f); b.draw(a.white, 0f, 0f, W, H)
            flash = max(0f, flash - dt * 2.2f)
        }
        b.setColor(1f, 1f, 1f, 1f)
    }
}
