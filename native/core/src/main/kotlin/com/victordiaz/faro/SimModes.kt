package com.victordiaz.faro

import kotlin.math.hypot

// Bots de los modos (equivalentes a tests/modes.ts y tests/costa.ts de la web) para comparar el puerto.
// Uso: ./gradlew :core:simModes   (N, PERM="0,3", MODOS="aguante,escolta,travesia,asedio,costa")
private val WM = mapOf("dmg" to 3.0, "spd" to 3.0, "cc" to 1.0, "cf" to 1.0, "rng" to 1.0, "chain" to 1.0, "tA" to 1.5, "tR" to 1.0, "tN" to 1.2, "hp" to 2.0, "rep" to 1.0, "arm" to 1.0, "bar" to 1.0, "thorn" to 1.0, "vamp" to 1.0, "pk" to 2.0, "pw" to 1.0, "int" to 1.0, "ck" to 1.0, "cw" to 1.0, "fcd" to 0.5)
private fun botGear(sv: Save, perm: Int) {
    val n = System.getenv("GEAR")?.toInt() ?: if (perm <= 0) 0 else if (perm <= 2) 1 else if (perm <= 5) 2 else 3
    val gs = GearSave()
    if (n == 1) { gs.own.putAll(mapOf("brujula" to 1, "lente" to 1, "p-canon" to 1, "buque" to 1)); gs.relics.addAll(listOf("lente", "brujula")); gs.tools.add("buque") }
    if (n == 2) { gs.own.putAll(mapOf("lente" to 2, "caracola" to 2, "ancla" to 2, "p-canon" to 2, "p-ballesta" to 1, "p-luz" to 1, "buque" to 2, "andanada" to 1)); gs.relics.addAll(listOf("lente", "caracola")); gs.tools.addAll(listOf("buque", "andanada")) }
    if (n >= 3) { gs.own.putAll(mapOf("lente" to 3, "timon" to 2, "ojo-kraken" to 2, "p-canon" to 3, "p-ballesta" to 2, "p-luz" to 2, "p-mortero" to 2, "buque" to 3, "andanada" to 2, "barril" to 2)); gs.relics.addAll(listOf("lente", "ojo-kraken", "timon")); gs.tools.addAll(listOf("buque", "andanada")); sv.xp = 4000 }
    sv.gear = gs
}
private fun botTools(g: Game) {
    if (g.enemies.size > 4) g.callFleet()
    val near = g.enemies.filter { !it.dead }.minByOrNull { hypot(it.x, it.y) } ?: return
    for (id in g.toolList) if (id != "buque" && (g.toolCds[id] ?: 0.0) <= 0 && g.enemies.size > 3) g.useTool(id, near.x, near.y)
}
private fun newSave(perm: Int, xp: Int): Save {
    val sv = Save(); sv.xp = xp
    for (k in listOf("dmg", "spd", "hull", "flash", "pearl", "coral", "start", "pcrit", "prep", "pbar")) sv.perm[k] = perm
    botGear(sv, perm); return sv
}
fun playMode(mode: Mode, perm: Int, xp: Int): String {
    val g = Game(newSave(perm, xp), ZONES[0], spawnR = { 260.0 }, mode = mode)
    g.aim = Aim.PELIGRO
    var steps = 0; var minShip = 1.0
    while (!g.over && steps < 60 * 60 * 20) {
        g.update(1.0 / 60); steps++
        g.ship?.let { if (it.phase != "gap") minShip = minOf(minShip, it.hp / it.max) }
        if (g.state == State.CARDS) g.pickCard(g.cardOpts[0].id)
        if (steps % 20 == 0) g.pickups.firstOrNull { Math.abs(it.y) < 220 }?.let { g.tapAt(it.x, it.y) }
        if (steps % 30 == 0) {
            g.useFlash(); botTools(g)
            repeat(10) { val ids = g.lv.keys.filter { it != "tap" && g.isOpen(it) && g.cost(it) <= g.pearls }; if (ids.isEmpty()) return@repeat; g.buy(ids.minByOrNull { g.cost(it) / (WM[it] ?: 1e-3) }!!) }
        }
    }
    return when (mode) {
        Mode.AGUANTE -> "ola ${g.wave}"
        Mode.ESCOLTA -> "${if (g.won) "GANA" else "pierde"} (${g.deliveries} ent, barco ${Math.round(minShip * 100)}%, ola ${g.wave})"
        Mode.TRAVESIA -> "${if (g.won) "GANA" else "pierde"} (${(g.missionProgress * 100).toInt()}%, ${g.found} mej)"
        else -> "${if (g.won) "GANA" else "pierde"} (ola ${g.wave})"
    }
}
fun playCosta(perm: Int): String {
    val g = Game(newSave(perm, 0), ZONES[(System.getenv("ZI") ?: "0").toInt()], spawnR = { 330.0 }, mode = Mode.COSTA)
    g.aim = Aim.PELIGRO
    val order = listOf(Wpn.CANON, Wpn.BALLESTA, Wpn.MORTERO, Wpn.CANON, Wpn.BALLESTA, Wpn.MORTERO, Wpn.LUZ)
    var steps = 0
    while (!g.over && steps < 60 * 60 * 25) {
        g.update(1.0 / 60); steps++
        if (g.state == State.CARDS) g.pickCard(g.cardOpts[0].id)
        if (steps % 30 == 0) {
            g.useFlash()
            if (g.volleyCd <= 0) g.enemies.filter { !it.dead }.maxByOrNull { it.y }?.let { if (it.y > -200) g.volley(it.x, it.y) }
            for (k in 0 until 12) {
                var did = false
                for (i in g.slots.indices) if (!did && g.slotAvail(i) && g.pearls >= g.openCost(i, order[i])) did = g.openSlot(i, order[i])
                val saving = g.slots.indices.any { g.slotAvail(it) && g.pearls < g.openCost(it, order[it]) } && g.wave < 10
                if (saving) break
                if (!did) {
                    val o = g.slots.indices.filter { g.slots[it].open && g.slots[it].lv < COSTA.maxLv }.sortedWith(compareBy({ g.slots[it].lv }, { g.upCost(it) })).firstOrNull()
                    if (o != null && g.pearls >= g.upCost(o) && (g.slots.all { it.open } || g.wave < 1 || g.slots[o].lv < 1 + g.wave / 3.0)) did = g.upSlot(o, if (g.needsBranch(o)) 1 + o % 2 else 0)
                }
                if (!did) { val ids = g.lv.keys.filter { g.isOpen(it) && g.cost(it) <= g.pearls }; if (ids.isNotEmpty()) { g.buy(ids.minByOrNull { g.cost(it) / (WM[it] ?: (if (it == "tap") 1e-3 else 1.0)) }!!); did = true } }
                if (!did) break
            }
        }
    }
    return "${if (g.won) "GANA" else "pierde"} ola ${g.wave}"
}
fun main() {
    val n = (System.getenv("N") ?: "4").toInt()
    val perms = (System.getenv("PERM") ?: "0,3").split(",").map { it.toInt() }
    for (m in (System.getenv("MODOS") ?: "aguante,escolta,travesia,asedio,costa").split(",")) for (p in perms) {
        val xp = if (p == 0) 300 else 1500
        val r = (0 until n).map { if (m == "costa") playCosta(p) else playMode(Mode.of(m), p, xp) }
        println("%-9s taller Nv%d: %s".format(m, p, r.joinToString(" | ")))
    }
}
