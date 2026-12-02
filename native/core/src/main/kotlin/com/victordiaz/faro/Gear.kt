package com.victordiaz.faro

import kotlin.math.*

// Arsenal del farero (puerto de src/gear.ts): equipo que se gana en los modos y ayuda en la campaña.

enum class GKind { RELIC, TOOL, PROV, PLAN, CARD }
enum class Rarity(val es: String, val col: String, val w: Double) { COMUN("Común", "#c9d2e0", 55.0), RARA("Rara", "#5fb3ff", 30.0), EPICA("Épica", "#c084fc", 15.0), LEGENDARIA("Legendaria", "#ffb35c", 0.0) }
const val GEAR_MAX_LV = 3

class GearDef(val id: String, val kind: GKind, val rarity: Rarity?, val nameEs: String, val descEs: String, val fx: Map<String, Double> = emptyMap(), val boss: Int = -1, val bless: String? = null) {
    val name get() = if (bless != null) BLESSINGS.first { it.id == bless }.let { L(it.name, it.nameEn) } else t(nameEs)
    val desc get() = if (bless != null) BLESSINGS.first { it.id == bless }.let { L(it.desc, it.descEn) } else t(descEs)
}
private fun g(id: String, k: GKind, r: Rarity?, n: String, d: String, fx: Map<String, Double> = emptyMap(), boss: Int = -1) = GearDef(id, k, r, n, d, fx, boss)
val GEAR: List<GearDef> = run {
    val R = GKind.RELIC
    val l = mutableListOf(
        g("brujula", R, Rarity.COMUN, "Brújula de coral", "+8% perlas por nivel", mapOf("pk" to 0.08)),
        g("caracola", R, Rarity.COMUN, "Caracola del viento", "+4% cadencia por nivel", mapOf("spd" to 0.04)),
        g("ancla", R, Rarity.COMUN, "Ancla de piedra", "+8% vida por nivel", mapOf("hp" to 0.08)),
        g("lente", R, Rarity.RARA, "Lente del naufragio", "+6% daño por nivel", mapOf("dmg" to 0.06)),
        g("farol", R, Rarity.RARA, "Farol de reserva", "−8% recarga del Destello por nivel", mapOf("fcd" to 0.08)),
        g("perla", R, Rarity.RARA, "Perla negra", "+2% crítico por nivel", mapOf("cc" to 0.02)),
        g("nacar", R, Rarity.EPICA, "Coraza de nácar", "+4% armadura y +0.3 reparación/s por nivel", mapOf("arm" to 0.04, "rep" to 0.3)),
        g("timon", R, Rarity.EPICA, "Timón del capitán", "+5% alcance y +4% daño por nivel", mapOf("rng" to 0.05, "dmg" to 0.04)),
        g("ojo-kraken", R, Rarity.LEGENDARIA, "Ojo del Kraken", "+7% daño y +7% vida por nivel", mapOf("dmg" to 0.07, "hp" to 0.07), 0),
        g("pinza-rey", R, Rarity.LEGENDARIA, "Pinza del Rey Cangrejo", "+5% armadura y +10% daño de torretas por nivel", mapOf("arm" to 0.05, "tur" to 0.1), 1),
        g("escama-hielo", R, Rarity.LEGENDARIA, "Escama de hielo", "+6% cadencia y +3% crítico por nivel", mapOf("spd" to 0.06, "cc" to 0.03), 2),
        g("nucleo-magma", R, Rarity.LEGENDARIA, "Núcleo de magma", "+10% daño por nivel", mapOf("dmg" to 0.1), 3),
        g("perla-abismo", R, Rarity.LEGENDARIA, "Perla del abismo", "+6% daño, +6% vida y +4% alcance por nivel", mapOf("dmg" to 0.06, "hp" to 0.06, "rng" to 0.04), 4),
        g("linterna", R, Rarity.LEGENDARIA, "Linterna del guardián", "+5% daño, +5% vida y +5% cadencia por nivel", mapOf("dmg" to 0.05, "hp" to 0.05, "spd" to 0.05)),
        g("corona", R, Rarity.LEGENDARIA, "Corona de las mareas", "+8% daño y +6% armadura por nivel", mapOf("dmg" to 0.08, "arm" to 0.06)),
        g("buque", GKind.TOOL, null, "Buque de guerra", "Llama al buque: rodea el faro disparando de costado."),
        g("andanada", GKind.TOOL, null, "Andanada", "Toca el mar: seis cañonazos caen en esa zona."),
        g("barril", GKind.TOOL, null, "Barril explosivo", "Toca el mar: un barril flota ahí y estalla en un área grande, aturdiendo."),
        g("red", GKind.TOOL, null, "Red gigante", "Toca el mar: atrapa a todo lo que cae dentro unos segundos."),
        g("cofre", GKind.PROV, null, "Cofre de provisiones", "Empiezas con 30% más de perlas (o +60)."),
        g("sacos", GKind.PROV, null, "Sacos de arena", "+40 de barrera durante toda la partida."),
        g("llama", GKind.PROV, null, "Llama de repuesto", "Si el faro cae, revive una vez al 40%."),
        g("brea", GKind.PROV, null, "Brea hirviente", "Las criaturas tienen 12% menos de vida en esta partida."),
        g("p-canon", GKind.PLAN, null, "Planos del cañón", "+12% daño de las torretas por nivel", mapOf("tur" to 0.12)),
        g("p-ballesta", GKind.PLAN, null, "Planos de la ballesta", "+4% cadencia del faro por nivel", mapOf("spd" to 0.04)),
        g("p-mortero", GKind.PLAN, null, "Planos del mortero", "+15% daño de tus toques por nivel", mapOf("tap" to 0.15)),
        g("p-luz", GKind.PLAN, null, "Planos de la luz de costa", "+5% alcance del haz por nivel", mapOf("rng" to 0.05)),
    )
    val CR = mapOf("coral" to Rarity.COMUN, "marea" to Rarity.COMUN, "escudo" to Rarity.COMUN, "gigante" to Rarity.COMUN, "vampiro" to Rarity.COMUN, "torretas" to Rarity.COMUN,
        "prisma" to Rarity.RARA, "doble" to Rarity.RARA, "voraz" to Rarity.RARA, "fuego" to Rarity.RARA, "hielo" to Rarity.RARA, "furia" to Rarity.RARA, "avaricia" to Rarity.RARA,
        "verdugo" to Rarity.EPICA, "tormenta" to Rarity.EPICA)
    for (b in BLESSINGS) CR[b.id]?.let { l.add(GearDef("c-" + b.id, GKind.CARD, it, b.name, b.desc, bless = b.id)) }
    l
}
fun gearDef(id: String) = GEAR.firstOrNull { it.id == id }
fun relicSlots(farero: Int) = if (farero >= 10) 3 else 2
const val TOOL_SLOTS = 2
fun cardSlots(farero: Int) = if (farero >= 15) 3 else if (farero >= 5) 2 else 1
fun cardStart(lv: Int) = if (lv >= 3) 2 else 1

class ToolDef(val cd: Double, val first: Double, val n: Int = 0, val R: Double = 0.0, val dmg: Double = 0.0, val stun: Double = 0.0, val fuse: Double = 0.0, val hold: Double = 0.0)
val TOOLS = mapOf(
    "buque" to ToolDef(45.0, 15.0), "andanada" to ToolDef(28.0, 8.0, n = 6, R = 30.0, dmg = 2.2),
    "barril" to ToolDef(24.0, 8.0, R = 58.0, dmg = 6.0, stun = 1.2, fuse = 1.3), "red" to ToolDef(26.0, 8.0, R = 52.0, hold = 2.6),
)
fun toolCd(id: String, lv: Int) = TOOLS[id]!!.cd * 0.88.pow(max(0, lv - 1).toDouble())
fun toolPow(lv: Int) = 1 + 0.25 * max(0, lv - 1)

class GearSave {
    val own = HashMap<String, Int>(); val prov = HashMap<String, Int>()
    val relics = ArrayList<String>(); val tools = ArrayList<String>(); var use: String? = null
    val cards = ArrayList<String>(); var frag = 0
    /** Piezas recién ganadas que el jugador todavía no ha visto (bolita del Arsenal). */
    val nuevo = ArrayList<String>()
}
val ARS_KINDS = listOf(GKind.RELIC, GKind.TOOL, GKind.PROV, GKind.PLAN, GKind.CARD)
fun newCount(gs: GearSave, kind: GKind? = null) = gs.nuevo.count { kind == null || gearDef(it)?.kind == kind }
fun clearNew(gs: GearSave, kind: GKind) { gs.nuevo.removeAll { gearDef(it)?.kind == kind } }
class Loadout { val relics = HashMap<String, Int>(); val plans = HashMap<String, Int>(); val tools = LinkedHashMap<String, Int>(); var prov: String? = null; val cards = HashMap<String, Int>() }

fun loadoutOf(gs: GearSave, farero: Int): Loadout {
    val L = Loadout()
    for (id in gs.relics.take(relicSlots(farero))) gs.own[id]?.let { L.relics[id] = it }
    for (d in GEAR) if (d.kind == GKind.PLAN) gs.own[d.id]?.let { L.plans[d.id] = it }
    for (id in gs.tools.take(TOOL_SLOTS)) gs.own[id]?.let { L.tools[id] = it }
    gs.use?.let { if ((gs.prov[it] ?: 0) > 0) L.prov = it }
    for (id in gs.cards.take(cardSlots(farero))) { val d = gearDef(id); val lv = gs.own[id]; if (d?.bless != null && lv != null) L.cards[d.bless] = cardStart(lv) }
    return L
}
fun gearBonus(L: Loadout): Bonus {
    val b = Bonus()
    fun add(id: String, lv: Int) { val d = gearDef(id) ?: return; for ((k, v) in d.fx) b.add(k, v * lv) }
    for ((id, lv) in L.relics) add(id, lv)
    for ((id, lv) in L.plans) add(id, lv)
    return b
}

class Drop(val id: String, val lv: Int, val isNew: Boolean, var n: Int = 1)
fun grant(gs: GearSave, id: String, n: Int = 1): Drop {
    val d = gearDef(id)!!
    if (d.kind == GKind.PROV) { val isNew = id !in gs.prov; gs.prov[id] = (gs.prov[id] ?: 0) + n; if (isNew && id !in gs.nuevo) gs.nuevo.add(id); return Drop(id, 0, isNew, n) }
    val isNew = (gs.own[id] ?: 0) == 0
    gs.own[id] = min(GEAR_MAX_LV, (gs.own[id] ?: 0) + 1)
    // Nada se equipa solo: queda marcado como nuevo y el jugador decide
    if (isNew && id !in gs.nuevo) gs.nuevo.add(id)
    return Drop(id, gs.own[id]!!, isNew)
}
private fun <T> pickW(items: List<T>, w: (T) -> Double, r: () -> Double): T {
    var k = r() * items.sumOf { w(it) }
    for (x in items) { k -= w(x); if (k <= 0) return x }
    return items.last()
}
fun rollRelic(gs: GearSave, r: () -> Double): Drop? {
    val pool = GEAR.filter { it.kind == GKind.RELIC && it.rarity != Rarity.LEGENDARIA && (gs.own[it.id] ?: 0) < GEAR_MAX_LV && it.id != "linterna" && it.id != "corona" }
    return if (pool.isEmpty()) null else grant(gs, pickW(pool, { it.rarity!!.w }, r).id)
}
fun rollCard(gs: GearSave, r: () -> Double): Drop? {
    val pool = GEAR.filter { it.kind == GKind.CARD && (gs.own[it.id] ?: 0) < GEAR_MAX_LV }
    return if (pool.isEmpty()) null else grant(gs, pickW(pool, { it.rarity!!.w }, r).id)
}
private val TOOL_ORDER = listOf("buque", "andanada", "barril", "red")
fun rollTool(gs: GearSave, r: () -> Double): Drop? {
    TOOL_ORDER.firstOrNull { (gs.own[it] ?: 0) == 0 }?.let { return grant(gs, it) }
    val up = TOOL_ORDER.filter { gs.own[it]!! < GEAR_MAX_LV }
    return if (up.isEmpty()) null else grant(gs, up[floor(r() * up.size).toInt()])
}
fun rollProv(gs: GearSave, r: () -> Double): Drop { val p = GEAR.filter { it.kind == GKind.PROV }; return grant(gs, p[floor(r() * p.size).toInt()].id) }
fun rollPlan(gs: GearSave, r: () -> Double): Drop? { val p = GEAR.filter { it.kind == GKind.PLAN && (gs.own[it.id] ?: 0) < GEAR_MAX_LV }; return if (p.isEmpty()) null else grant(gs, p[floor(r() * p.size).toInt()].id) }

/** Recompensas de equipo según el modo jugado (puerto de gearRewards). */
fun gearRewards(gs: GearSave, mode: String, won: Boolean, wave: Int, progress: Double, deliveries: Int, chests: Int, boss: Int, firstBoss: Boolean, r: () -> Double = { Math.random() }): List<Drop> {
    val out = ArrayList<Drop>()
    fun push(d: Drop?) { if (d != null) out.add(d) }
    when (mode) {
        "travesia" -> { if (won) push(rollRelic(gs, r)); gs.frag += chests }
        "asedio" -> if (won) push(rollTool(gs, r)) else if (wave >= 6 && (gs.own["buque"] ?: 0) == 0) push(grant(gs, "buque"))
        "escolta" -> repeat(deliveries / 2 + (if (won) 1 else 0)) { push(rollProv(gs, r)) }
        "costa" -> repeat(wave / 8 + (if (won) 1 else 0)) { push(rollPlan(gs, r)) }
        "aguante" -> repeat(min(3, wave / 8)) { push(rollCard(gs, r)) }
        "campaign" -> if (won && boss >= 0) { val leg = GEAR.firstOrNull { it.boss == boss }; if (leg != null && (firstBoss || (gs.own[leg.id] ?: 0) < GEAR_MAX_LV)) push(grant(gs, leg.id)) }
    }
    val merged = ArrayList<Drop>()
    for (d in out) { val m = merged.firstOrNull { it.id == d.id && gearDef(d.id)!!.kind == GKind.PROV }; if (m != null) m.n += d.n else merged.add(d) }
    return merged
}
fun fragReward(wave: Int) = wave / 3 + (wave / 10) * 2
private val FORGE = mapOf(Rarity.COMUN to intArrayOf(6, 14), Rarity.RARA to intArrayOf(10, 22), Rarity.EPICA to intArrayOf(16, 34), Rarity.LEGENDARIA to intArrayOf(24, 50))
fun forgeCost(d: GearDef, lv: Int): Int? = if (d.kind == GKind.PROV || lv < 1 || lv >= GEAR_MAX_LV) null else FORGE[d.rarity ?: Rarity.RARA]!![lv - 1]
fun forge(gs: GearSave, id: String): Boolean { val d = gearDef(id) ?: return false; val c = forgeCost(d, gs.own[id] ?: 0) ?: return false; if (gs.frag < c) return false; gs.frag -= c; gs.own[id] = gs.own[id]!! + 1; return true }
