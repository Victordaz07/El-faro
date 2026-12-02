package com.victordiaz.faro

import kotlin.math.*

// Progresión del farero, premio diario, cofre del faro y misiones (puerto de data.ts / save.ts).

/** Experiencia que pide el nivel lv para pasar al siguiente. */
fun xpNeed(lv: Int) = 80 + 55 * (lv - 1)
fun runXp(wave: Int, kills: Int, bosses: Int) = wave * 12 + kills / 4 + bosses * 60
fun levelCoral(lv: Int) = 8 + 3 * lv
class LvInfo(val lv: Int, val rest: Int, val need: Int)
fun levelOf(xp: Int): LvInfo { var lv = 1; var rest = xp; while (rest >= xpNeed(lv)) { rest -= xpNeed(lv); lv++ }; return LvInfo(lv, rest, xpNeed(lv)) }

val STREAK = intArrayOf(10, 15, 20, 30, 40, 55, 100)
fun chestRate(bestWave: Int) = 1.5 + bestWave * 0.15
const val CHEST_HOURS = 8.0
const val DAILY_BONUS = 25

class MDef(val kind: String, val text: (Int) -> String, val goals: IntArray, val rewards: IntArray)
val MPOOL = listOf(
    MDef("kills", { L("Hunde $it criaturas", "Sink $it creatures") }, intArrayOf(80, 160, 260), intArrayOf(8, 14, 22)),
    MDef("wave", { L("Llega a la oleada $it", "Reach wave $it") }, intArrayOf(8, 12, 18), intArrayOf(8, 14, 24)),
    MDef("boss", { L("Derrota $it jefe" + (if (it > 1) "s" else ""), "Defeat $it boss" + (if (it > 1) "es" else "")) }, intArrayOf(1, 2), intArrayOf(12, 22)),
    MDef("buys", { L("Compra $it mejoras", "Buy $it upgrades") }, intArrayOf(30, 60), intArrayOf(8, 14)),
    MDef("crits", { L("Asesta $it críticos", "Land $it crits") }, intArrayOf(25, 70), intArrayOf(8, 15)),
    MDef("runs", { L("Juega $it partidas", "Play $it runs") }, intArrayOf(2, 4), intArrayOf(6, 12)),
    MDef("flash", { L("Usa el Destello $it veces", "Use the Flash $it times") }, intArrayOf(3, 8), intArrayOf(6, 12)),
)
class Mission(val kind: String, val goal: Int, val reward: Int, var prog: Int = 0, var claimed: Boolean = false) {
    val text get() = MPOOL.first { it.kind == kind }.text(goal)
    val done get() = prog >= goal
}

/** Fecha local como la del juego web: "2026-11-28" sin ceros a la izquierda. */
fun today(): String { val d = java.time.LocalDate.now(); return "${d.year}-${d.monthValue}-${d.dayOfMonth}" }

/** Mismo generador que save.ts (FNV + mezcla), para que las misiones del día sean iguales en web y Android. */
private fun dateRng(seed: String): () -> Double {
    var h = -2128831035 // 2166136261
    for (c in seed) h = (h xor c.code) * 16777619
    return {
        h = (h xor (h ushr 15)) * -2048144789 // 2246822507
        h = (h xor (h ushr 13)) * -1028477387 // 3266489909
        h = h xor (h ushr 16)
        (h.toLong() and 0xffffffffL) / 4294967296.0
    }
}
fun makeDaily(date: String): MutableList<Mission> {
    val r = dateRng(date); val pool = MPOOL.toMutableList(); val out = ArrayList<Mission>()
    repeat(3) {
        val m = pool.removeAt(floor(r() * pool.size).toInt())
        val g = floor(r() * m.goals.size).toInt()
        out.add(Mission(m.kind, m.goals[g], m.rewards[g]))
    }
    return out
}

fun Save.ensureDaily() { val d = today(); if (dailyDate != d) { dailyDate = d; missions = makeDaily(d); dailyBonus = false } }
fun Save.track(kind: String, n: Int, isMax: Boolean = false) {
    ensureDaily()
    for (m in missions) if (m.kind == kind && !m.claimed) m.prog = if (isMax) max(m.prog, n) else m.prog + n
}
fun Save.readyMissions(): Int { ensureDaily(); return missions.count { !it.claimed && it.done } + (if (!dailyBonus && missions.all { it.claimed }) 1 else 0) }
fun Save.dailyPending() = streakLast != today()
/** Coral que juntó el cofre del faro y si ya está lleno. */
fun Save.chest(now: Long = System.currentTimeMillis()): Pair<Int, Boolean> {
    val h = max(0.0, (now - chestFrom) / 3.6e6)
    return floor(min(h, CHEST_HOURS) * chestRate(bestWave)).toInt() to (h >= CHEST_HOURS)
}

/** Desafío diario: zona (rota entre las 3 primeras) y semilla iguales para todos ese día (como save.ts). */
fun challengeZone(date: String = today()): Int { var h = 0L; for (c in date) h = (h * 31 + c.code) and 0xffffffffL; return (h % 3).toInt() }
fun challengeSeed(date: String = today()): Long { var h = 7L; for (c in date) h = (h * 131 + c.code) and 0xffffffffL; return h }

/** Pasos del tutorial (los mismos de la web): oleada en que aparecen, título y texto. */
class TutStep(val at: Int, val title: String, val text: String)
val TUT = listOf(
    TutStep(0, "Las perlas ● compran mejoras", "Tu faro dispara solo. Toca una mejora para comprarla; mantén presionado para comprar varias."),
    TutStep(1, "¡Toca a las criaturas!", "Tú también puedes golpear: toca una criatura. Los puntos sobre OBJETIVO son tus toques; se recargan solos."),
    TutStep(2, "El Destello ⚡", "Aturde y daña a todo lo que esté cerca. Guárdalo para cuando te rodeen o para el jefe."),
    TutStep(3, "Elige a quién disparar", "Toca OBJETIVO para cambiar. PELIGRO prioriza peces globo, anguilas, élites y jefes."),
    TutStep(5, "Bendiciones", "Cada 5 oleadas eliges una carta que dura toda la partida. Combínalas con tus mejoras."),
    TutStep(6, "Torretas en la isla", "En la pestaña ISLA construyes un Arponero, un Lanzarredes y un Ancla que disparan solos."),
)
