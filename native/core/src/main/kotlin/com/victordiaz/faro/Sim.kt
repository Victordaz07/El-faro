package com.victordiaz.faro

// Simulación de balance en la JVM (equivalente a `npm run sim` de la versión web, sin equipo).
// Uso: ./gradlew :core:sim   (ZONA, PERM, N como variables de entorno)
private val W = mapOf("dmg" to 3.0, "spd" to 3.0, "cc" to 1.0, "cf" to 1.0, "rng" to 1.0, "chain" to 1.0, "tA" to 1.5, "tR" to 1.0, "tN" to 1.2, "hp" to 2.0, "rep" to 1.0, "arm" to 1.0, "bar" to 1.0, "thorn" to 1.0, "vamp" to 1.0, "pk" to 2.0, "pw" to 1.0, "int" to 1.0, "ck" to 1.0, "cw" to 1.0, "fcd" to 0.5, "tap" to 0.0)

fun play(zoneIdx: Int, permLv: Int, smart: Boolean, tapper: Boolean = false, level: Pair<Int, Int>? = null, seed: Long? = null): Game {
    val save = Save()
    for (k in listOf("dmg", "spd", "hull", "flash", "pearl", "coral", "start", "pcrit", "prep", "pbar")) save.perm[k] = permLv
    val rnd = java.util.Random(seed ?: System.nanoTime())
    val g = Game(save, ZONES[zoneIdx], level = level, seed = seed, rnd = rnd)
    if (smart) g.aim = Aim.PELIGRO
    var steps = 0
    while (!g.over && steps < 60 * 60 * 30) {
        g.update(1.0 / 60)
        steps++
        if (g.state == State.CARDS) g.pickCard(g.cardOpts[0].id)
        if (g.level != null && g.state == State.PAUSE) g.skipPrep()
        if (tapper && steps % 30 == 15) {
            val f = g.fireballs.firstOrNull()
            if (f != null) { val (px, py, h) = g.fireballPos(f); g.tapAt(px, py - h) }
            else {
                val T = mapOf(EType.SEAHORSE to 5, EType.NARWHAL to 4, EType.LOBSTER to 4, EType.SEAL to 3, EType.ANGLER to 4, EType.GHOST to 3, EType.PUFFER to 3)
                val e = g.enemies.filter { !it.dead }.sortedWith(compareByDescending<Enemy> { T[it.type] ?: 0 }.thenBy { Math.hypot(it.x, it.y) }).firstOrNull()
                if (e != null) g.tapAt(e.x, e.y)
            }
        }
        if (steps % 30 == 0) {
            if (smart) g.useFlash()
            repeat(8) {
                val ids = g.lv.keys.filter { g.isOpen(it) && g.cost(it) <= g.pearls }
                if (ids.isEmpty()) return@repeat
                val w = { k: String -> if (k == "tap") (if (tapper) 0.4 else 0.0) else W[k]!! }
                val id = if (smart) ids.minByOrNull { g.cost(it) / w(it) }!! else ids[rnd.nextInt(ids.size)]
                g.buy(id)
            }
        }
    }
    return g
}

fun main() {
    val n = (System.getenv("N") ?: "5").toInt()
    System.getenv("NIVELES")?.let { nv ->
        // Campaña: cuántas veces gana el bot cada nivel (CASOS = mundo:investigación)
        val cs = System.getenv("CASOS")?.split(",")?.map { it.split(":").let { p -> p[0].toInt() to p[1].toInt() } } ?: listOf(0 to 2)
        for ((zi, perm) in cs) for (lv in nv.split(",").map { it.toInt() }) {
            val r = (0 until n).map { play(zi, perm, true, level = zi to lv) }
            println("%-16s inv %-2d nivel %2d: gana %d/%d  %s".format(ZONES[zi].name, perm, lv, r.count { it.won }, n, r.joinToString(" ") { if (it.won) "✓" else "ola ${it.shownWave}" }))
        }
        return
    }
    val cases = System.getenv("CASOS")?.split(",")?.map { it.split(":").let { p -> p[0].toInt() to p[1].toInt() } }
        ?: listOf(0 to 0, 0 to 3, 1 to 3, 2 to 5, 3 to 7, 4 to 10)
    for ((zi, perm) in cases) {
        val smart = (0 until n).map { play(zi, perm, true) }
        val rnd = play(zi, perm, false)
        val tap = (0 until 3).map { play(zi, perm, true, true).wave }
        println("%-16s taller Nv%-2d | bot listo: %s | al azar: ola %d | tocando: %s".format(
            ZONES[zi].name, perm, smart.joinToString("  ") { "ola ${it.wave} (+${it.earned}◆)" }, rnd.wave, tap.joinToString(", ")))
    }
}
