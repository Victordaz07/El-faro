package com.victordiaz.faro

import kotlin.math.*

// Colección del farero (puerto de src/collection.ts): faros de las Pruebas, bombillas con elementos y bonos de logros.

class ElemDef(val id: String, val nameEs: String, val rare: Boolean, val zi: Int, val from: EType?, val col: String) { val name get() = t(nameEs) }
val ELEMENTS = listOf(
    ElemDef("espuma", "Sal de espuma", false, 0, null, "#bfefff"), ElemDef("nacar", "Nácar", false, 1, null, "#ffc9d9"),
    ElemDef("hielo", "Cristal de hielo", false, 2, null, "#cde9ff"), ElemDef("brasa", "Brasa marina", false, 3, null, "#ff9a52"),
    ElemDef("tinta", "Tinta abisal", false, 4, null, "#b49bff"), ElemDef("chispa", "Chispa de anguila", true, 0, EType.EEL, "#8affb0"),
    ElemDef("espina", "Espina de pez león", true, 1, EType.LIONFISH, "#ff8c6b"), ElemDef("cuerno", "Cuerno de narval", true, 2, EType.NARWHAL, "#e6f4ff"),
    ElemDef("lava", "Corazón de lava", true, 3, EType.VOLTURTLE, "#ff6a2e"), ElemDef("farolillo", "Farolillo de rape", true, 4, EType.ANGLER, "#5ee7ff"),
    ElemDef("perlanegra", "Perla negra", true, -1, null, "#9aa0c8"),
)
fun elemDef(id: String) = ELEMENTS.firstOrNull { it.id == id }
fun rollDrop(type: EType, zi: Int, elite: Boolean, r: () -> Double, k: Double = 1.0): List<String> {
    val out = ArrayList<String>()
    val common = ELEMENTS.firstOrNull { !it.rare && it.zi == zi }; val rare = ELEMENTS.firstOrNull { it.rare && it.zi == zi }
    if (type == EType.BOSS || type == EType.CAPTAIN) {
        if (common != null) repeat(2) { out.add(common.id) }
        if (rare != null && r() < 0.35) out.add(rare.id)
        if (r() < 0.12) out.add("perlanegra")
        return out
    }
    if (common != null && r() < (if (elite) 0.06 else 0.006) * k) out.add(common.id)
    val own = ELEMENTS.firstOrNull { it.from == type }
    if (own != null && own.zi <= zi && r() < 0.025 * k) out.add(own.id)
    return out
}

class TrialDef(val zi: Int, val type: EType, val n: Int, val hpMin: Double = 0.0)
class FaroDef(val id: String, val nameEs: String, val good: Map<String, Double>, val bad: Map<String, Double>, val trial: TrialDef?, val hue: Float, val sat: Float, val lum: Float) { val name get() = t(nameEs) }
val FAROS = listOf(
    FaroDef("clasico", "Faro clásico", mapOf(), mapOf(), null, 0f, 1f, 1f),
    FaroDef("marino", "Faro marino", mapOf("rng" to 0.1), mapOf("dmg" to -0.05), TrialDef(0, EType.EEL, 14), 212f, 1f, 1f),
    FaroDef("esmeralda", "Faro esmeralda", mapOf("pk" to 0.14), mapOf("hp" to -0.08), TrialDef(0, EType.SEAHORSE, 10), 150f, 0.9f, 1f),
    FaroDef("granito", "Faro de granito", mapOf("hp" to 0.18, "rep" to 0.4), mapOf("dmg" to -0.08), TrialDef(0, EType.TURTLE, 10, 0.5), 210f, 0.08f, 0.78f),
    FaroDef("coral", "Faro coral", mapOf("arm" to 0.05, "hp" to 0.08), mapOf("spd" to -0.07), TrialDef(1, EType.LOBSTER, 10), 340f, 0.85f, 1.25f),
    FaroDef("nocturno", "Faro nocturno", mapOf("cc" to 0.04, "cf" to 0.25), mapOf("spd" to -0.05), TrialDef(1, EType.LIONFISH, 14), 220f, 0.15f, 0.45f),
    FaroDef("mercante", "Faro mercante", mapOf("ck" to 0.2, "pk" to 0.06), mapOf("spd" to -0.06), TrialDef(1, EType.PUFFER, 12), 44f, 0.55f, 1.05f),
    FaroDef("aurora", "Faro aurora", mapOf("spd" to 0.1), mapOf("rng" to -0.08), TrialDef(2, EType.NARWHAL, 10), 275f, 0.95f, 1.05f),
    FaroDef("arsenal", "Faro arsenal", mapOf("tur" to 0.2), mapOf("dmg" to -0.07), TrialDef(2, EType.SEAL, 14), 18f, 0.65f, 0.62f),
    FaroDef("solar", "Faro solar", mapOf("dmg" to 0.1), mapOf("hp" to -0.1), TrialDef(3, EType.FIREFISH, 14), 38f, 1f, 1.2f),
    FaroDef("tormenta", "Faro de la tormenta", mapOf("fcd" to 0.15, "tap" to 0.2), mapOf("hp" to -0.06), TrialDef(3, EType.VOLTURTLE, 8), 200f, 0.45f, 0.88f),
    FaroDef("abisal", "Faro abisal", mapOf("dmg" to 0.08, "rng" to 0.06), mapOf("pk" to -0.12), TrialDef(4, EType.ANGLER, 10, 0.3), 252f, 0.75f, 0.48f),
)
fun faroDef(id: String) = FAROS.firstOrNull { it.id == id }
val TRIAL_NAMES = mapOf(EType.EEL to ("anguilas" to "eels"), EType.SEAHORSE to ("caballitos" to "seahorses"), EType.TURTLE to ("tortugas" to "turtles"), EType.LOBSTER to ("langostas" to "lobsters"),
    EType.LIONFISH to ("peces león" to "lionfish"), EType.PUFFER to ("peces globo" to "pufferfish"), EType.NARWHAL to ("narvales" to "narwhals"), EType.SEAL to ("focas" to "seals"),
    EType.FIREFISH to ("peces ígneos" to "firefish"), EType.VOLTURTLE to ("tortugas volcánicas" to "volcanic turtles"), EType.ANGLER to ("rapes" to "anglerfish"))
val TRIAL_START = intArrayOf(13, 9, 10, 13, 14)
class TrialSpec(val zi: Int, val type: EType, val hpMin: Double, val n: Int, val waves: Int, val start: Int, val bossMini: Boolean)
fun trialSpec(f: FaroDef, tier: Int): TrialSpec { val T = f.trial!!; val tt = tier.coerceIn(1, 3); return TrialSpec(T.zi, T.type, T.hpMin, Math.round(T.n * (1 + 0.5 * (tt - 1))).toInt(), 5 + tt, TRIAL_START[T.zi] + (tt - 1) * 3, tt < 3) }

class BulbDef(val id: String, val nameEs: String, val rgb: String, val good: Map<String, Double>, val bad: Map<String, Double>, val recipe: Map<String, Int>) { val name get() = t(nameEs) }
val BULBS = listOf(
    BulbDef("calida", "Bombilla de aceite", "255,236,160", mapOf(), mapOf(), mapOf()),
    BulbDef("turquesa", "Bombilla de espuma", "140,250,230", mapOf("spd" to 0.08, "chain" to 0.06), mapOf("dmg" to -0.05), mapOf("espuma" to 5)),
    BulbDef("rosa", "Bombilla de nácar", "255,170,200", mapOf("splash" to 0.3), mapOf("rng" to -0.15), mapOf("nacar" to 5, "espuma" to 2)),
    BulbDef("verde", "Bombilla de bengala", "170,255,150", mapOf("burn" to 0.25), mapOf("spd" to -0.06), mapOf("brasa" to 5)),
    BulbDef("helada", "Bombilla de escarcha", "215,240,255", mapOf("slow" to 0.5), mapOf("dmg" to -0.08), mapOf("hielo" to 5, "cuerno" to 1)),
    BulbDef("violeta", "Bombilla abisal", "205,170,255", mapOf("rng" to 0.2, "dmg" to 0.1), mapOf("spd" to -0.15), mapOf("tinta" to 5, "farolillo" to 1)),
    BulbDef("relampago", "Bombilla relámpago", "170,255,190", mapOf("chain" to 0.2), mapOf("dmg" to -0.1), mapOf("espuma" to 4, "chispa" to 2)),
    BulbDef("prisma", "Bombilla prisma", "235,215,255", mapOf("cc" to 0.05, "cf" to 0.3), mapOf("rng" to -0.08), mapOf("hielo" to 3, "nacar" to 3, "espina" to 1)),
    BulbDef("magma", "Bombilla de magma", "255,150,90", mapOf("dmg" to 0.18, "splash" to 0.15), mapOf("spd" to -0.12, "rng" to -0.1), mapOf("brasa" to 4, "lava" to 2)),
    BulbDef("perla", "Bombilla de perla negra", "200,205,255", mapOf("dmg" to 0.06, "spd" to 0.06, "pk" to 0.06), mapOf(), mapOf("perlanegra" to 2, "tinta" to 4, "espuma" to 4)),
)
fun bulbDef(id: String) = BULBS.firstOrNull { it.id == id }
fun recipeFor(b: BulbDef, lv: Int): Map<String, Int> {
    val k = if (lv <= 1) 1.0 else if (lv == 2) 1.8 else 3.0
    return b.recipe.mapValues { (id, n) -> if (elemDef(id)!!.rare) n * min(3, lv) else ceil(n * k).toInt() }
}

class CollSave {
    val faros = HashMap<String, Int>().apply { put("clasico", 1) }
    val bulbs = HashMap<String, Int>().apply { put("calida", 1) }
    val el = HashMap<String, Int>(); var rares = 0; var pf = 0
    val titles = ArrayList<String>(); var title = ""
    val trials = HashMap<String, Int>()
}
fun canPay(c: CollSave, r: Map<String, Int>) = r.all { (id, n) -> (c.el[id] ?: 0) >= n }
fun craftBulb(c: CollSave, id: String): Boolean {
    val b = bulbDef(id) ?: return false; val lv = c.bulbs[id] ?: 0
    if (lv >= 3) return false
    val r = recipeFor(b, lv + 1); if (!canPay(c, r)) return false
    for ((k, n) in r) c.el[k] = (c.el[k] ?: 0) - n
    c.bulbs[id] = lv + 1; return true
}
fun addElems(c: CollSave, ids: List<String>) { for (id in ids) { c.el[id] = (c.el[id] ?: 0) + 1; if (elemDef(id)?.rare == true) c.rares++; if (id == "perlanegra") c.pf++ } }
fun winTrial(c: CollSave, id: String, tier: Int): Boolean { val before = c.faros[id] ?: 0; c.trials[id] = max(c.trials[id] ?: 0, tier); c.faros[id] = max(before, tier); return c.faros[id]!! > before }
fun nextTier(c: CollSave, id: String) = min(3, (c.trials[id] ?: 0) + 1)

private fun lvMul(lv: Int) = 1 + 0.5 * (max(1, lv) - 1)
fun fxOf(good: Map<String, Double>, bad: Map<String, Double>, lv: Int): Bonus { val b = Bonus(); for ((k, v) in good) b.add(k, v * lvMul(lv)); for ((k, v) in bad) b.add(k, v); return b }
/** Todo lo que la colección aporta a una partida: faro y bombilla puestos y logros. */
fun collBonus(c: CollSave, faro: String, bulb: String, achFx: Bonus): Bonus {
    val f = if ((c.faros[faro] ?: 0) > 0) faro else "clasico"; val u = if ((c.bulbs[bulb] ?: 0) > 0) bulb else "calida"
    val b = Bonus()
    b.plus(faroDef(f)!!.let { fxOf(it.good, it.bad, c.faros[f] ?: 1) }); b.plus(bulbDef(u)!!.let { fxOf(it.good, it.bad, c.bulbs[u] ?: 1) }); b.plus(achFx)
    return b
}
private val FX_NAME = mapOf("dmg" to ("daño" to "damage"), "spd" to ("cadencia" to "fire rate"), "hp" to ("vida" to "health"), "cc" to ("crítico" to "crit"), "rng" to ("alcance" to "range"),
    "pk" to ("perlas" to "pearls"), "fcd" to ("recarga del Destello" to "Flash cooldown"), "arm" to ("armadura" to "armor"), "tur" to ("daño de torretas" to "turret damage"),
    "tap" to ("daño de toque" to "tap damage"), "rep" to ("reparación/s" to "repair/s"), "ck" to ("coral" to "coral"), "cf" to ("daño crítico" to "crit damage"),
    "chain" to ("rebote" to "bounce"), "splash" to ("daño en área" to "splash damage"), "burn" to ("quemadura" to "burn"), "slow" to ("frena" to "slow"))
/** Líneas de texto de un bono ("+10% alcance"), con si es bueno. */
fun fxLines(b: Bonus): List<Pair<String, Boolean>> {
    val out = ArrayList<Pair<String, Boolean>>()
    for (k in Bonus.KEYS) {
        val v = b.get(k); if (v == 0.0) continue
        val nm = FX_NAME[k]!!.let { L(it.first, it.second) }
        val txt = when (k) {
            "rep" -> "${if (v > 0) "+" else "−"}${Math.round(abs(v) * 10) / 10.0} $nm"
            "fcd" -> "${if (v > 0) "−" else "+"}${Math.round(abs(v) * 100)}% $nm"
            "slow" -> L("$nm ${Math.round(v * 100)}% al golpear", "hits slow by ${Math.round(v * 100)}%")
            else -> "${if (v > 0) "+" else "−"}${Math.round(abs(v) * 100)}% $nm"
        }
        out.add(txt to (v > 0))
    }
    return out
}
