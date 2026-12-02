package com.victordiaz.faro

import com.badlogic.gdx.Gdx
import com.badlogic.gdx.graphics.Color
import com.badlogic.gdx.graphics.Texture
import com.badlogic.gdx.graphics.g2d.GlyphLayout
import com.badlogic.gdx.graphics.glutils.HdpiUtils
import com.badlogic.gdx.graphics.GL20
import com.badlogic.gdx.utils.Align
import kotlin.math.*

/** Tarjeta animada de jefe (entrada / apuro / derrota): espejo de `src/bosscard.ts` de la web. */
object BossCardData {
    /** Zona (o "asedio") → jefe de las escenas `art/jefes-escenas/<jefe>-<momento>.png`. */
    val KIND = mapOf("bahia" to "kraken", "arrecife" to "cangrejo", "helado" to "serpiente", "volcan" to "titan", "abismo" to "leviatan", "asedio" to "capitan", "mega" to "megabarco")
    val MOMENTS = listOf("entrada", "apuro", "derrota")
    class Theme(val a: String, val b: String, val col: String, val fx: String)
    val THEME = mapOf(
        "bahia" to Theme("#2a8c9c", "#5b3a8c", "#ffffff", "bubbles"), "arrecife" to Theme("#1fa89a", "#d8566a", "#ffffff", "bubbles"),
        "helado" to Theme("#7fc8ff", "#7b6bd6", "#ebf8ff", "snow"), "volcan" to Theme("#e8561f", "#4a1f2a", "#ffaa46", "ember"),
        "abismo" to Theme("#1c3f8f", "#12082e", "#7fe9ff", "bubbles"), "asedio" to Theme("#ff9a4a", "#5b3a8c", "#ffc878", "ember"),
    )
    /** Frases [es, en] por jefe y momento (entrada, apuro, derrota). */
    val LINES = mapOf(
        "capitan" to listOf("¡Ese faro será mío antes de que termine la noche!" to "That lighthouse will be mine before the night is over!", "¡No permitiré que un simple farero me derrote!" to "I won't be beaten by a mere lighthouse keeper!", "¡Maldición! ¡Retirada!" to "Curses! Retreat!"),
        "megabarco" to listOf("¡Todos los cañones, apunten al faro!" to "All cannons, aim at the lighthouse!", "¡Nuestras armas! ¡Se están rompiendo!" to "Our guns! They are breaking!", "¡Abandonen el barco!" to "Abandon ship!"),
        "kraken" to listOf("Algo enorme despierta…" to "Something huge awakens…", "¡Mis tentáculos!" to "My tentacles!", "Hasta la vista, farero…" to "See you, keeper…"),
        "cangrejo" to listOf("¡Inclínense ante el rey!" to "Bow before the king!", "¡Mi caparazón!" to "My shell!", "¡Mi corona…!" to "My crown…!"),
        "serpiente" to listOf("El invierno llegó al faro." to "Winter has reached the lighthouse.", "¡Se rompen mis cristales!" to "My crystals are breaking!", "Me deshago como la nieve…" to "I melt away like snow…"),
        "titan" to listOf("¡La montaña despierta!" to "The mountain awakens!", "¡Mi núcleo arde!" to "My core is burning!", "Qué frío…" to "So cold…"),
        "leviatan" to listOf("Algo te observa desde la oscuridad." to "Something watches you from the dark.", "¡Mi luz se agota!" to "My light is fading!", "La luz se apaga…" to "The light goes out…"),
    )
}

class BossCard(val zone: String, val moment: Int, val char: Texture, val bg: Texture?, val quote: String, val dur: Float, val th: BossCardData.Theme) {
    var t = 0f
}

private fun hash(i: Int): Float { val x = sin(i * 127.1f + 311.7f) * 43758.5453f; return x - floor(x) }

fun Hud.showCard(zone: String, moment: Int, dur: Float, bgZone: String? = null): Boolean {
    val kind = BossCardData.KIND[zone] ?: return false
    val th = BossCardData.THEME[zone] ?: return false
    val ch = a.img("art/jefes-escenas/$kind-${BossCardData.MOMENTS[moment]}.png") ?: (if (zone == "mega") a.img("art/catalogo/enemigo-megabarco.png") else null) ?: return false
    val bg = a.img("art/jefes-escenas/fondo-${bgZone ?: zone}.png")
    val (es, en) = BossCardData.LINES[kind]!![moment]
    card = BossCard(zone, moment, ch, bg, "«" + L(es, en) + "»", dur, th)
    return true
}

/** Dibuja la tarjeta en curso (se llama con el HUD de la partida). */
fun Hud.drawCard(dt: Float) {
    val c = card ?: return
    c.t += dt
    if (c.t >= c.dur) { card = null; return }
    val big = c.moment == 0
    val w = if (big) min(vw * 0.52f, 210f * ui) else min(vw * 0.40f, 160f * ui)
    val h = w * 1.25f
    val p = (c.t / 0.55f).coerceIn(0f, 1f).let { 1f - (1f - it).pow(3) }
    val fade = (min(p, ((c.dur - c.t) / 0.35f).coerceIn(0f, 1f)))
    val x0 = (if (big) (vw - w) / 2 else vw - 10 * ui - w) + (1f - p) * 0.7f * w
    val y0 = vh * (if (big) 0.12f else 0.17f)
    val b = scene.batch
    val th = c.th
    val ca = Color.valueOf(th.a); val cb = Color.valueOf(th.b); val col = Color.valueOf(th.col)
    ca.a = fade; cb.a = fade
    // marco blanco con la sombra de la tarjeta
    pill(x0, y0, w, h, Color(cb.r, cb.g, cb.b, fade), Color(1f, 1f, 1f, 0.92f * fade), 10 * ui)
    b.flush()
    val inset = 2 * ui
    HdpiUtils.glScissor((x0 + inset).toInt(), (vh - (y0 + h - inset)).toInt().coerceAtLeast(0), (w - 2 * inset).toInt(), (h - 2 * inset).toInt())
    Gdx.gl.glEnable(GL20.GL_SCISSOR_TEST)
    // fondo con parallax lento
    val drift = sin(c.t * 1.25f) * 0.035f * w
    val bgs = 1.12f + 0.03f * sin(c.t * 1.25f)
    if (c.bg != null) {
        b.setColor(1f, 1f, 1f, fade)
        b.draw(c.bg, x0 + w / 2 - w * bgs / 2 + drift, y0 + h / 2 - h * bgs / 2, w * bgs, h * bgs, 0, 0, c.bg.width, c.bg.height, false, true)
    } else { rect(x0, y0, w, h, ca) }
    // partículas del mundo
    val up = th.fx != "snow"
    for (i in 0 until 26) {
        val sp = (if (th.fx == "ember") 0.16f + hash(i + 40) * 0.2f else 0.07f + hash(i + 40) * 0.13f)
        val py = ((hash(i + 7) + (if (up) -1 else 1) * c.t * sp) % 1f + 1f) % 1f
        val px = (hash(i) + sin(c.t * 1.6f + hash(i + 90) * 6.28f) * 0.03f) % 1f
        val r = (if (th.fx == "ember") 1f + hash(i + 20) * 1.8f else 1.4f + hash(i + 20) * 3f) * (w / 220f)
        val al = (if (th.fx == "ember") 0.45f + 0.4f * sin(c.t * 6f + hash(i + 90) * 6.28f) else 0.5f).coerceIn(0.1f, 1f) * fade
        disc(x0 + px * w, y0 + py * h, r, Color(col.r, col.g, col.b, al))
    }
    // personaje: respira y se balancea; en la derrota se hunde
    val breath = 1f + 0.022f * (1f + sin(c.t * 2.6f))
    val chH = h * 0.92f * breath; val chW = chH * c.char.width / c.char.height
    val sink = if (c.moment == 2) (c.t / 2.4f).coerceIn(0f, 1f) * 0.26f * h else 0f
    val bottom = y0 + h * 0.94f + sink
    val dim = if (c.moment == 2) 0.8f else 1f
    b.setColor(dim, dim, dim, fade)
    b.draw(c.char, x0 + w / 2 - chW / 2, bottom - chH, chW / 2, chH, chW, chH, 1f, 1f, sin(c.t * 2.6f) * 1.1f, 0, 0, c.char.width, c.char.height, false, true)
    b.setColor(Color.WHITE)
    // frase abajo, sobre un degradado oscuro
    for (i in 0 until 6) rect(x0, y0 + h - h * 0.3f + i * h * 0.05f, w, h * 0.05f + 1, Color(0.03f, 0.05f, 0.12f, (0.12f * (i + 1)) * fade))
    val f = a.font("title", fontPx(if (big) 13.5f else 11.5f))
    val gl2 = GlyphLayout(); gl2.setText(f, c.quote, Color(1f, 1f, 1f, fade), w - 14 * ui, Align.center, true)
    f.setColor(0f, 0f, 0f, 0.8f * fade); f.draw(b, c.quote, x0 + 7 * ui + ui, y0 + h - 8 * ui - gl2.height + ui * 1.4f, w - 14 * ui, Align.center, true)
    f.setColor(1f, 1f, 1f, fade); f.draw(b, c.quote, x0 + 7 * ui, y0 + h - 8 * ui - gl2.height, w - 14 * ui, Align.center, true)
    f.setColor(Color.WHITE)
    b.flush(); Gdx.gl.glDisable(GL20.GL_SCISSOR_TEST)
}
