package com.victordiaz.faro

import com.badlogic.gdx.Gdx
import com.badlogic.gdx.audio.Music
import com.badlogic.gdx.audio.Sound
import java.io.ByteArrayOutputStream
import kotlin.math.*

/** Sonido y música sintetizados (puerto de audio.ts y music.ts): se generan como WAV la primera vez, sin archivos con derechos. */
object Audio {
    private const val SR = 22050
    private const val VOL = 0.8f
    private val sounds = HashMap<String, Sound?>()
    private val lastT = HashMap<String, Long>()
    var sound = true
    var music = true
    private var musicLevel = -1
    private val tracks = HashMap<Int, Music?>()
    private var current: Music? = null
    private var rain: Music? = null

    /* ---------- Síntesis ---------- */
    private class Buf(sec: Double) { val d = FloatArray((sec * SR).toInt() + 1) }
    private val rnd = java.util.Random(7)
    private fun osc(type: String, ph: Double): Double = when (type) {
        "sine" -> sin(ph * 2 * PI)
        "square" -> if (ph % 1 < 0.5) 1.0 else -1.0
        "sawtooth" -> 2 * (ph % 1) - 1
        else -> 1 - 4 * abs((ph % 1) - 0.5) // triangle
    }
    /** Tono con caída exponencial (como tone() de la web). */
    private fun tone(b: Buf, f: Double, dur: Double, type: String, vol: Double, f2: Double? = null, delay: Double = 0.0, wrap: Boolean = false) {
        val n = ((dur + 0.05) * SR).toInt(); val s0 = (delay * SR).toInt()
        var ph = 0.0
        for (i in 0 until n) {
            val t = i.toDouble() / SR
            val fr = if (f2 != null) f * (max(20.0, f2) / f).pow(min(1.0, t / dur)) else f
            ph += fr / SR
            val env = if (t < 0.01) 0.0001 * (vol / 0.0001).pow(t / 0.01) else vol * (0.0001 / vol).pow(min(1.0, (t - 0.01) / max(0.001, dur - 0.01)))
            var k = s0 + i
            if (wrap) k %= b.d.size else if (k >= b.d.size) break
            b.d[k] += (osc(type, ph) * env).toFloat()
        }
    }
    /** Nota musical con ataque lineal (note() de music.ts). */
    private fun note(b: Buf, f: Double, t0: Double, dur: Double, type: String, vol: Double, attack: Double = 0.02) {
        val n = ((dur + 0.05) * SR).toInt(); val s0 = (t0 * SR).toInt()
        for (i in 0 until n) {
            val t = i.toDouble() / SR
            val env = if (t < attack) vol * t / attack else vol * (0.0001 / vol).pow(min(1.0, (t - attack) / max(0.001, dur - attack)))
            val k = (s0 + i) % b.d.size
            b.d[k] += (osc(type, f * t) * env).toFloat()
        }
    }
    /** Ruido filtrado (biquad como el de Web Audio). */
    private fun noise(b: Buf, dur: Double, vol: Double, freq: Double, type: String = "lowpass", delay: Double = 0.0, wrap: Boolean = false, flat: Boolean = false) {
        val w0 = 2 * PI * min(freq, SR * 0.45) / SR; val Q = if (type == "bandpass") 1.0 else 0.7071
        val alpha = sin(w0) / (2 * Q); val cw = cos(w0)
        val (b0, b1, b2) = when (type) { "highpass" -> Triple((1 + cw) / 2, -(1 + cw), (1 + cw) / 2); "bandpass" -> Triple(alpha, 0.0, -alpha); else -> Triple((1 - cw) / 2, 1 - cw, (1 - cw) / 2) }
        val a0 = 1 + alpha; val a1 = -2 * cw; val a2 = 1 - alpha
        var x1 = 0.0; var x2 = 0.0; var y1 = 0.0; var y2 = 0.0
        val n = ((dur + 0.05) * SR).toInt(); val s0 = (delay * SR).toInt()
        for (i in 0 until n) {
            val t = i.toDouble() / SR
            val x = rnd.nextDouble() * 2 - 1
            val y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
            x2 = x1; x1 = x; y2 = y1; y1 = y
            val env = if (flat) vol else if (t < 0.02) 0.0001 * (vol / 0.0001).pow(t / 0.02) else vol * (0.0001 / vol).pow(min(1.0, (t - 0.02) / max(0.001, dur - 0.02)))
            var k = s0 + i
            if (wrap) k %= b.d.size else if (k >= b.d.size) break
            b.d[k] += (y * env).toFloat()
        }
    }
    private fun wav(d: FloatArray, gain: Float): ByteArray {
        val o = ByteArrayOutputStream(); val n = d.size
        fun i32(v: Int) { o.write(v and 255); o.write(v shr 8 and 255); o.write(v shr 16 and 255); o.write(v shr 24 and 255) }
        fun i16(v: Int) { o.write(v and 255); o.write(v shr 8 and 255) }
        o.write("RIFF".toByteArray()); i32(36 + n * 2); o.write("WAVEfmt ".toByteArray()); i32(16); i16(1); i16(1); i32(SR); i32(SR * 2); i16(2); i16(16)
        o.write("data".toByteArray()); i32(n * 2)
        for (v in d) i16((max(-1f, min(1f, v * gain)) * 32767).toInt())
        return o.toByteArray()
    }
    @Synchronized private fun file(name: String, d: FloatArray, gain: Float) = Gdx.files.local("audio/$name.wav").also { if (!it.exists()) it.writeBytes(wav(d, gain), false) }

    /** Recetas de cada efecto (las mismas notas y ruidos que sfx de la web). */
    private fun bubbles(b: Buf, n: Int, base: Double, delay: Double = 0.0) { for (i in 0 until n) tone(b, base + rnd.nextDouble() * base, 0.06, "sine", 0.05, base * 2.4, delay + i * (0.05 + rnd.nextDouble() * 0.07)) }
    private fun clicks(b: Buf, n: Int, freq: Double, delay: Double = 0.0, gap: Double = 0.07) { for (i in 0 until n) { noise(b, 0.04, 0.2, freq, "highpass", delay + i * gap); tone(b, freq / 3, 0.04, "square", 0.04, freq / 6, delay + i * gap) } }
    /** Voz de cada jefe épico (0 Kraken, 1 Rey Cangrejo, 2 Serpiente, 3 Titán, 4 Leviatán). */
    private fun epicVoice(b: Buf, k: Int, len: Double, vol: Double, delay: Double = 0.0) {
        when (k) {
            0 -> { tone(b, 62.0, len, "sawtooth", vol, 40.0, delay); tone(b, 93.0, len * 0.9, "sawtooth", vol * 0.5, 55.0, delay + 0.08); noise(b, len, vol, 260.0, "lowpass", delay); bubbles(b, 6, 180.0, delay + len * 0.3) }
            1 -> { tone(b, 180.0, len * 0.7, "square", vol * 0.35, 95.0, delay); tone(b, 240.0, len * 0.6, "sawtooth", vol * 0.3, 120.0, delay + 0.05); noise(b, len * 0.6, vol * 0.7, 1300.0, "bandpass", delay); clicks(b, 4, 2600.0, delay + len * 0.4) }
            2 -> { noise(b, len, vol * 0.9, 4200.0, "highpass", delay); tone(b, 140.0, len, "sawtooth", vol * 0.4, 70.0, delay); listOf(1760.0, 2349.0, 2794.0).forEachIndexed { i, f -> tone(b, f, 0.35, "sine", 0.05, f * 0.9, delay + len * 0.5 + i * 0.07) } }
            3 -> { tone(b, 42.0, len * 1.2, "sine", vol * 1.4, 30.0, delay); tone(b, 70.0, len, "sawtooth", vol * 0.6, 38.0, delay); noise(b, len * 1.2, vol * 1.1, 160.0, "lowpass", delay); clicks(b, 5, 1500.0, delay + 0.1, 0.11) }
            else -> { tone(b, 110.0, len, "sine", vol, 220.0, delay); tone(b, 220.0, len * 0.8, "sine", vol * 0.6, 95.0, delay + len * 0.45); tone(b, 55.0, len * 1.1, "triangle", vol * 0.6, 40.0, delay); noise(b, len, vol * 0.5, 220.0, "lowpass", delay) }
        }
    }
    private fun epicSound(b: Buf, d: Int) {
        val k = d / 10; val m = d % 10
        when (m) {
            0 -> { noise(b, 2.6, 0.18, 140.0, "lowpass"); tone(b, 38.0, 2.8, "sine", 0.22, 52.0); bubbles(b, 10, 120.0, 0.4); epicVoice(b, k, 1.4, 0.12, 1.6) }
            1 -> epicVoice(b, k, 1.3, 0.2)
            2 -> { epicVoice(b, k, 1.6, 0.22); listOf(262.0, 311.0, 392.0).forEachIndexed { i, f -> tone(b, f, 0.3, "triangle", 0.08, null, 0.4 + i * 0.1) } }
            3 -> { noise(b, 0.6, 0.35, 320.0); tone(b, 70.0, 0.5, "sine", 0.3, 34.0); epicVoice(b, k, 0.6, 0.1, 0.05) }
            4 -> { epicVoice(b, k, 0.5, 0.12); noise(b, 0.3, 0.2, 900.0) }
            5 -> { epicVoice(b, k, 2.2, 0.22); noise(b, 3.2, 0.2, 180.0, "lowpass", 0.6); bubbles(b, 14, 140.0, 1.2); listOf(392.0, 523.0, 659.0, 784.0, 1046.0, 1319.0).forEachIndexed { i, f -> tone(b, f, 0.3, "triangle", 0.12, null, 2.4 + i * 0.09) } }
            else -> when (k) {
                0 -> { noise(b, 0.25, 0.18, 600.0); tone(b, 90.0, 0.25, "sine", 0.14, 45.0) }
                1 -> clicks(b, 6, 3000.0, 0.0, 0.05)
                2 -> { noise(b, 0.9, 0.18, 5000.0, "highpass"); tone(b, 2637.0, 0.5, "sine", 0.05, 1760.0) }
                3 -> { tone(b, 48.0, 0.8, "sine", 0.28, 30.0); noise(b, 0.9, 0.3, 200.0) }
                else -> { tone(b, 180.0, 1.2, "sine", 0.12, 60.0); bubbles(b, 8, 90.0, 0.3) }
            }
        }
    }
    private fun make(k: String): Buf {
        val b = Buf(if (k.startsWith("epic") || k.startsWith("wreck") || k == "lightout") 4.3 else 2.6)
        if (k.startsWith("epic")) { epicSound(b, k.substring(4).toInt()); return b }
        when (k) {
            "shot" -> tone(b, 1200.0, 0.06, "square", 0.025, 500.0)
            "crit" -> tone(b, 1500.0, 0.1, "sawtooth", 0.05, 2600.0)
            "kill" -> tone(b, 360.0, 0.14, "triangle", 0.12, 120.0)
            "hurt" -> { noise(b, 0.18, 0.22, 700.0); tone(b, 120.0, 0.18, "sawtooth", 0.07, 60.0) }
            "buy" -> tone(b, 700.0, 0.07, "sine", 0.12, 1100.0)
            "wave" -> listOf(523.0, 659.0, 784.0).forEachIndexed { i, f -> tone(b, f, 0.16, "triangle", 0.1, null, i * 0.09) }
            "boss" -> { tone(b, 90.0, 1.3, "sawtooth", 0.16, 45.0); noise(b, 1.1, 0.18, 200.0) }
            "bossdown" -> listOf(392.0, 523.0, 659.0, 784.0, 1046.0).forEachIndexed { i, f -> tone(b, f, 0.22, "triangle", 0.12, null, i * 0.08) }
            "flash" -> { tone(b, 300.0, 0.5, "sine", 0.2, 1800.0); noise(b, 0.4, 0.15, 3000.0, "highpass") }
            "thunder" -> noise(b, 1.7, 0.3, 240.0, "lowpass", 0.15)
            "over" -> listOf(440.0, 349.0, 262.0).forEachIndexed { i, f -> tone(b, f, 0.35, "triangle", 0.14, null, i * 0.22) }
            "coin" -> listOf(880.0, 1320.0).forEachIndexed { i, f -> tone(b, f, 0.12, "sine", 0.12, null, i * 0.07) }
            "click" -> tone(b, 900.0, 0.04, "sine", 0.07)
            "zap" -> { noise(b, 0.22, 0.22, 3500.0, "bandpass"); tone(b, 180.0, 0.2, "square", 0.06, 90.0); tone(b, 1400.0, 0.08, "sawtooth", 0.04, 600.0, 0.02) }
            "charge" -> tone(b, 300.0, 0.45, "sine", 0.035, 1200.0)
            "tap" -> { tone(b, 880.0, 0.05, "triangle", 0.05, 520.0); noise(b, 0.03, 0.08, 3000.0, "highpass") }
            "tapmiss" -> tone(b, 420.0, 0.04, "sine", 0.025, 360.0)
            "heal" -> { tone(b, 660.0, 0.18, "sine", 0.03, 990.0); tone(b, 990.0, 0.2, "sine", 0.02, 1320.0, 0.06) }
            "crack" -> { noise(b, 0.18, 0.2, 1800.0, "bandpass"); tone(b, 220.0, 0.12, "square", 0.05, 110.0) }
            "fire" -> { noise(b, 0.3, 0.12, 900.0); tone(b, 160.0, 0.3, "sawtooth", 0.03, 80.0) }
            "poison" -> tone(b, 300.0, 0.25, "sine", 0.03, 180.0)
            "newtype" -> { tone(b, 520.0, 0.12, "triangle", 0.06, 780.0); tone(b, 780.0, 0.2, "triangle", 0.05, 1040.0, 0.1) }
            "bite" -> { noise(b, 0.05, 0.12, 2500.0, "highpass"); tone(b, 500.0, 0.05, "square", 0.03, 300.0) }
            "harpoon" -> { noise(b, 0.12, 0.12, 1800.0, "bandpass"); tone(b, 260.0, 0.1, "triangle", 0.06, 140.0) }
            "net" -> noise(b, 0.25, 0.1, 900.0, "bandpass")
            "slam" -> { tone(b, 80.0, 0.3, "sine", 0.25, 40.0); noise(b, 0.2, 0.15, 300.0) }
            "frost" -> { listOf(1568.0, 2093.0, 2637.0).forEachIndexed { i, f -> tone(b, f, 0.3, "sine", 0.05, null, i * 0.05) }; noise(b, 0.6, 0.1, 5000.0, "highpass") }
            "warn" -> repeat(2) { tone(b, 880.0, 0.08, "square", 0.05, null, it * 0.15) }
            "erupt" -> { noise(b, 0.7, 0.3, 250.0); tone(b, 60.0, 0.5, "sawtooth", 0.12, 30.0) }
            "revive" -> listOf(262.0, 330.0, 392.0, 523.0, 659.0).forEachIndexed { i, f -> tone(b, f, 0.3, "triangle", 0.12, null, i * 0.07) }
            "card" -> listOf(523.0, 784.0).forEachIndexed { i, f -> tone(b, f, 0.18, "triangle", 0.1, null, i * 0.08) }
            "ach" -> listOf(659.0, 784.0, 988.0, 1319.0).forEachIndexed { i, f -> tone(b, f, 0.2, "triangle", 0.1, null, i * 0.08) }
            "boom" -> { noise(b, 0.5, 0.35, 500.0); tone(b, 160.0, 0.4, "sawtooth", 0.12, 40.0) }
            "enrage" -> { tone(b, 70.0, 1.0, "sawtooth", 0.2, 140.0); noise(b, 0.8, 0.2, 400.0) }
            "megahorn" -> { tone(b, 55.0, 1.6, "sawtooth", 0.2, 48.0); tone(b, 82.0, 1.5, "sawtooth", 0.14, 70.0, 0.35); tone(b, 110.0, 1.2, "square", 0.05, 96.0, 0.35); noise(b, 1.3, 0.2, 180.0) }
            "megaturn" -> { noise(b, 1.2, 0.14, 500.0); tone(b, 95.0, 1.1, "sawtooth", 0.05, 62.0); tone(b, 160.0, 0.5, "square", 0.025, 120.0, 0.2) }
            "megashot0", "megashot1" -> { val big = k == "megashot1"; noise(b, if (big) 0.7 else 0.45, if (big) 0.34 else 0.26, if (big) 260.0 else 420.0); tone(b, if (big) 70.0 else 105.0, if (big) 0.55 else 0.35, "sine", if (big) 0.3 else 0.22, if (big) 32.0 else 45.0); tone(b, if (big) 150.0 else 210.0, 0.15, "sawtooth", 0.05, 70.0) }
            "megashot2" -> { noise(b, 0.12, 0.14, 2200.0, "bandpass"); tone(b, 300.0, 0.12, "triangle", 0.07, 130.0) }
            "megabreak" -> { noise(b, 0.5, 0.3, 700.0); tone(b, 140.0, 0.4, "sawtooth", 0.12, 38.0); noise(b, 0.2, 0.12, 4000.0, "highpass", 0.05) }
            "megaflee" -> { tone(b, 150.0, 1.3, "sawtooth", 0.12, 60.0); tone(b, 112.0, 1.4, "sawtooth", 0.09, 50.0, 0.25); noise(b, 1.0, 0.1, 300.0) }
            "shiphit" -> { noise(b, 0.09, 0.14, 1400.0, "bandpass"); tone(b, 150.0, 0.08, "triangle", 0.06, 90.0) }
            "wreck0", "wreck1" -> {
                val big = k == "wreck1"; val n = if (big) 4 else 2
                for (i in 0 until n) { val d = i * (if (big) 0.42 else 0.3); noise(b, 0.6, 0.3 - i * 0.03, 420.0 - i * 40, "lowpass", d); tone(b, 130.0 - i * 15, 0.45, "sawtooth", 0.1, 38.0, d) }
                tone(b, 220.0, if (big) 1.6 else 1.0, "sawtooth", 0.035, 70.0, 0.4); noise(b, if (big) 1.8 else 1.1, 0.12, 900.0, "bandpass", 0.5)
                noise(b, if (big) 2.2 else 1.3, 0.16, 220.0, "lowpass", if (big) 1.2 else 0.7)
                // burbujas
                for (i in 0 until (if (big) 12 else 6)) { val d = (if (big) 1.0 else 0.6) + i * (if (big) 0.13 else 0.15); tone(b, 160.0 + (i * 37 % 90), 0.06, "sine", 0.05, 320.0 + (i * 53 % 120), d) }
            }
            "lightout" -> {
                noise(b, 1.4, 0.16, 3500.0, "highpass", 0.2)
                tone(b, 520.0, 1.6, "sine", 0.09, 70.0, 0.3); tone(b, 260.0, 1.8, "triangle", 0.07, 45.0, 0.45)
                tone(b, 48.0, 2.2, "sine", 0.24, 32.0, 0.9); noise(b, 2.0, 0.18, 140.0, "lowpass", 0.9)
            }
            "megasunk" -> {
                listOf(0.0, 0.22, 0.5, 0.85).forEachIndexed { i, d -> noise(b, 0.7, 0.34 - i * 0.04, 380.0 - i * 50, "lowpass", d); tone(b, 120.0 - i * 18, 0.6, "sawtooth", 0.14, 30.0, d) }
                noise(b, 1.8, 0.16, 160.0, "lowpass", 0.2)
            }
            "elite" -> listOf(880.0, 660.0).forEachIndexed { i, f -> tone(b, f, 0.15, "square", 0.05, null, i * 0.1) }
        }
        // recorta el silencio del final
        var end = b.d.size - 1; while (end > 0 && abs(b.d[end]) < 0.0005f) end--
        val o = Buf((end + SR / 50).toDouble() / SR); System.arraycopy(b.d, 0, o.d, 0, min(o.d.size, end + 1))
        return o
    }
    private val GATE = mapOf("shot" to 70, "crit" to 60, "kill" to 45, "hurt" to 140, "buy" to 50, "zap" to 90, "charge" to 200, "tap" to 40, "tapmiss" to 60, "heal" to 250,
        "crack" to 120, "fire" to 150, "poison" to 300, "bite" to 70, "harpoon" to 120, "slam" to 200, "erupt" to 150, "boom" to 80, "megaturn" to 600, "megashot0" to 160, "megashot1" to 160, "megashot2" to 90, "megabreak" to 100, "elite" to 400, "shiphit" to 110)

    fun play(k: String) {
        if (!sound) return
        val g = GATE[k] ?: if (k.startsWith("epic")) (if (k.endsWith("4") || k.endsWith("6")) 350 else 120) else 0; val now = System.currentTimeMillis()
        if (g > 0 && now - (lastT[k] ?: 0) < g) return
        lastT[k] = now
        val s = sounds.getOrPut(k) { try { Gdx.audio.newSound(file("sfx-$k-v1", make(k).d, VOL)) } catch (e: Exception) { null } }
        s?.play(if (k == "shot") 0.8f + (Math.random() * 0.2).toFloat() else 1f, if (k == "shot" || k == "kill") 0.9f + (Math.random() * 0.25).toFloat() else 1f, 0f)
    }

    /** Prepara todos los efectos en segundo plano (la primera vez se escriben los WAV). */
    fun warmup() { Thread { for (k in GATE.keys + listOf("wave", "boss", "bossdown", "flash", "thunder", "over", "coin", "click", "newtype", "net", "frost", "warn", "revive", "card", "ach", "enrage", "megahorn", "megaflee", "megasunk")) try { file("sfx-$k-v1", make(k).d, VOL) } catch (_: Exception) {} }.start() }

    /* ---------- Música: Am – F – C – G, más intensa en partida y con jefe ---------- */
    private val PROG = arrayOf(doubleArrayOf(220.0, 261.63, 329.63), doubleArrayOf(174.61, 220.0, 261.63), doubleArrayOf(196.0, 261.63, 329.63), doubleArrayOf(196.0, 246.94, 293.66))
    private val BASS = doubleArrayOf(110.0, 87.31, 130.81, 98.0)
    private fun track(level: Int): FloatArray {
        val bpm = if (level == 2) 128.0 else if (level == 1) 96.0 else 72.0
        val sd = 60 / bpm / 2; val steps = 32
        val b = Buf(steps * sd)
        for (step in 0 until steps) {
            val t = step * sd; val bar = step / 8 % 4; val s = step % 8; val ch = PROG[bar]
            if (s == 0) for (f in ch) { note(b, f, t, sd * 8.5, "triangle", 0.045, 0.4); note(b, f * 1.004, t, sd * 8.5, "sine", 0.035, 0.6) }
            if (level >= 1) { val pat = intArrayOf(0, 1, 2, 1, 0, 2, 1, 2); val f = ch[pat[s]] * (if (s % 4 == 3) 2 else 1) * 2; note(b, f, t, sd * 0.9, if (level == 2) "sawtooth" else "square", if (level == 2) 0.018 else 0.014) }
            else if (s == 4) note(b, ch[2] * 2, t, sd * 3, "sine", 0.025, 0.05)
            if (level == 2) {
                if (s % 2 == 0) note(b, BASS[bar], t, sd * 1.6, "sawtooth", 0.06)
                if (s % 4 == 0) tone(b, 140.0, 0.2, "sine", 0.5, 40.0, t, true)
                noise(b, 0.05, if (s % 2 == 1) 0.05 else 0.025, 7000.0, "highpass", t, true)
            } else if (level == 1 && s == 0) note(b, BASS[bar], t, sd * 7, "sine", 0.07, 0.1)
        }
        // pasa bajos suave a 2600 Hz (como la web)
        val a = 1 - exp(-2 * PI * 2600 / SR); var y = 0f
        for (i in b.d.indices) { y += (a * (b.d[i] - y)).toFloat(); b.d[i] = y }
        return b.d
    }
    /* ---------- Música grabada (Suno): ánimo 0 Calma, 1 Puerto, 2 Tormenta, 3 Clásica (la de arriba) ---------- */
    var mood = 0
    /** Pista de la partida en curso: el mundo o el modo (`bahia`, `costa`…); las que no tienen archivo caen a la procedural. */
    var base = "bahia"
    private val MOODS = arrayOf("calma", "puerto", "tormenta")
    private val rec = HashMap<String, Music?>()
    private var recName = ""
    private fun recorded(id: String): Music? {
        if (mood !in 0..2) return null
        val key = MOODS[mood] + "-" + id
        return rec.getOrPut(key) { try { val f = Gdx.files.internal("music/$key.mp4"); if (f.exists()) Gdx.audio.newMusic(f).also { it.isLooping = true } else null } catch (e: Throwable) { null } }
    }
    private fun stopRec() { rec[recName]?.stop(); recName = "" }
    /** 0 = menú, 1 = partida, 2 = jefe. */
    fun setMusic(level: Int) {
        // El jefe sigue con la pista grabada que ya suena (como el '*' de la web)
        if (level == 2 && recName.isNotEmpty() && music && rec[recName]?.isPlaying == true) { musicLevel = 2; return }
        val id = if (level == 0) "menu" else base
        val r = if (music) recorded(id) else null
        if (r != null) {
            val key = MOODS[mood] + "-" + id
            if (recName == key && r.isPlaying) { musicLevel = level; return }
            current?.stop(); stopRec(); musicLevel = level
            recName = key; r.volume = 0.8f; r.play()
            if (rain == null || rain?.isPlaying == true) rain?.stop()
            return
        }
        stopRec(); setProcedural(level)
    }
    private fun setProcedural(level: Int) {
        if (level == musicLevel && (current?.isPlaying == true || !music)) return
        musicLevel = level
        current?.stop()
        if (!music) { current = null; return }
        val m = tracks.getOrPut(level) { try { Gdx.audio.newMusic(file("music-$level-v1", track(level), 0.32f * 2.2f)).also { it.isLooping = true } } catch (e: Exception) { null } }
        current = m; m?.volume = 1f; m?.play()
        if (rain == null) try {
            val b = Buf(4.0); noise(b, 4.0, 0.045, 1400.0, "bandpass", 0.0, true, true)
            rain = Gdx.audio.newMusic(file("rain-v1", b.d, VOL * 2.5f)).also { it.isLooping = true; it.volume = 1f }
        } catch (_: Exception) {}
        if (sound) rain?.play() else rain?.stop()
    }
    fun applySettings() { if (!music) { current?.stop(); stopRec() } else { val l = musicLevel; musicLevel = -1; setMusic(if (l < 0) 0 else l) }; if (!sound) rain?.stop() else if (recName.isEmpty()) rain?.play() }
    /** Cambia el ánimo de la música (Calma / Puerto / Tormenta / Clásica) y la vuelve a pedir. */
    fun changeMood(m: Int) { mood = m; stopRec(); current?.stop(); val l = musicLevel; musicLevel = -1; setMusic(if (l < 0) 0 else l) }
    fun pause() { current?.pause(); rec[recName]?.pause(); rain?.pause() }
    fun resume() { if (music) { current?.play(); rec[recName]?.play() }; if (sound && recName.isEmpty()) rain?.play() }
}
