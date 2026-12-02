package com.victordiaz.faro

import kotlin.math.floor

// Mercado del puerto (puerto de src/market.ts) y logros (progreso por id, textos en data/achievements.json).

class Offer(val id: String, val kind: String, val item: String, val n: Int, val price: Int)
class MarketSave { var date = ""; val bought = ArrayList<String>() }
object PRICE { const val common3 = 45; const val rare = 130; const val pearl = 320; const val prov = 90 }
private val PROVS = listOf("cofre", "sacos", "llama", "brea")
private fun mrng(seed: String): () -> Double {
    var h = -2128831035
    for (c in seed) h = (h xor c.code) * 16777619
    return { h = (h xor (h ushr 15)) * -2048144789; h = (h xor (h ushr 13)) * -1028477387; h = h xor (h ushr 16); (h.toLong() and 0xffffffffL) / 4294967296.0 }
}
fun dailyOffers(date: String, worlds: Int): List<Offer> {
    val r = mrng("mercado-$date")
    val commons = ELEMENTS.filter { !it.rare && it.zi < worlds }; val rares = ELEMENTS.filter { it.rare && it.zi >= 0 && it.zi < worlds }
    fun <T> pick(a: List<T>) = a[floor(r() * a.size).toInt()]
    val out = ArrayList<Offer>()
    out.add(Offer("o1", "el", pick(commons).id, 3, PRICE.common3))
    var c2 = pick(commons)
    if (commons.size > 1) while (c2.id == out[0].item) c2 = pick(commons)
    out.add(Offer("o2", "el", c2.id, 3, PRICE.common3))
    out.add(if (r() < 0.2) Offer("o3", "el", "perlanegra", 1, PRICE.pearl) else Offer("o3", "el", pick(rares).id, 1, PRICE.rare))
    out.add(Offer("o4", "prov", pick(PROVS), 1, PRICE.prov))
    return out
}
fun sellPrice(id: String) = if (id == "perlanegra") 45 else if (elemDef(id)?.rare == true) 16 else 4
fun buyOffer(m: MarketSave, o: Offer, coral: Int, coll: CollSave, gear: GearSave): Int {
    if (o.id in m.bought || coral < o.price) return 0
    if (o.kind == "el") addElems(coll, List(o.n) { o.item }) else grant(gear, o.item, o.n)
    m.bought.add(o.id); return o.price
}
fun sellElem(coll: CollSave, id: String): Int { if ((coll.el[id] ?: 0) <= 0) return 0; coll.el[id] = coll.el[id]!! - 1; return sellPrice(id) }
fun trade(coll: CollSave, from: String, to: String): Boolean {
    val a = elemDef(from) ?: return false; val b = elemDef(to) ?: return false
    if (a.rare || from == to) return false
    if (b.rare && b.zi != a.zi) return false
    val give = if (b.rare) 10 else 5; val get = if (b.rare) 1 else 3
    if ((coll.el[from] ?: 0) < give) return false
    coll.el[from] = coll.el[from]!! - give; coll.el[to] = (coll.el[to] ?: 0) + get
    if (b.rare) coll.rares++
    return true
}

/* ---------- Logros ---------- */
class AchDef(val id: String, val nameEs: String, val nameEn: String, val descEs: String, val descEn: String, val reward: Int,
             val el: Map<String, Int>, val fx: Map<String, Double>, val fxEs: String?, val fxEn: String?, val gear: String?, val titleEs: String?, val titleEn: String?) {
    val name get() = L(nameEs, nameEn); val desc get() = L(descEs, descEn); val fxText get() = fxEs?.let { L(it, fxEn ?: it) }; val title get() = titleEs?.let { L(it, titleEn ?: it) }
}
object Achs { var list: List<AchDef> = emptyList() }
/** Progreso [actual, meta] de un logro. */
fun achProg(id: String, sv: Save): Pair<Int, Int> {
    val s = sv.stats; val c = sv.coll
    fun n(v: Int, g: Int) = minOf(v, g) to g
    fun b(v: Boolean) = (if (v) 1 else 0) to 1
    val research = sv.perm.values.sum()
    val zones = (0 until 5).count { it == 0 || sv.stars(it - 1, 10) > 0 } // progreso real, aunque todo esté abierto para probar
    val worldBosses = (0 until 5).count { sv.stars(it, 10) > 0 }
    return when (id) {
        "w5" -> n(sv.bestWave, 5); "w20" -> n(sv.bestWave, 20); "w30" -> n(sv.bestWave, 30); "w40" -> n(sv.bestWave, 40)
        "k500" -> n(s.kills, 500); "k5000" -> n(s.kills, 5000); "b1" -> n(s.bosses, 1); "b10" -> n(s.bosses, 10)
        "el10" -> n(s.elites, 10); "puf" -> n(s.puffers, 100); "crit" -> n(s.crits, 1000); "cards" -> n(s.cards, 20)
        "tur" -> b(s.allTurrets); "clean" -> b(s.noScratch10); "runs" -> n(s.runs, 25); "daily" -> n(s.dailyDone, 3)
        "res" -> n(research, 25); "z3" -> n(zones, 3); "z5" -> n(zones, 5)
        "trial1" -> n(c.trials.size, 1); "faros5" -> n(c.faros.size, 5); "faros12" -> n(c.faros.size, 12)
        "trials9" -> n(c.trials.values.count { it >= 3 }, 9); "bulb1" -> n(c.bulbs.size, 2); "bulb3" -> n(c.bulbs.values.maxOrNull() ?: 0, 3)
        "bulbs6" -> n(c.bulbs.size, 7); "rare10" -> n(c.rares, 10); "pearl1" -> n(c.pf, 1); "bosses5" -> n(worldBosses, 5)
        "stars60" -> n(sv.totalStars(), 60); "eel300" -> n(s.by["eel"] ?: 0, 300); "crab1k" -> n(s.by["crab"] ?: 0, 1000); "jelly500" -> n(s.by["jelly"] ?: 0, 500)
        else -> 0 to 1
    }
}
/** Bono permanente de los logros conseguidos. */
fun achFxOf(ach: Set<String>): Bonus { val b = Bonus(); for (a in Achs.list) if (a.id in ach) for ((k, v) in a.fx) b.add(k, v); return b }
/** Revisa los logros: los nuevos quedan por reclamar (no dan nada solos). Devuelve los conseguidos ahora. */
fun checkAchs(sv: Save): List<AchDef> {
    val got = ArrayList<AchDef>()
    for (a in Achs.list) {
        if (a.id in sv.ach) continue
        val (v, g) = achProg(a.id, sv)
        if (v < g) continue
        sv.ach.add(a.id); sv.achClaim.add(a.id)
        got.add(a)
    }
    return got
}
/** Reclama un logro cumplido: da su coral, elementos, reliquia o título. */
fun claimAch(sv: Save, id: String): AchDef? {
    if (!sv.achClaim.remove(id)) return null
    val a = Achs.list.firstOrNull { it.id == id } ?: return null
    sv.coral += a.reward
    for ((eid, n) in a.el) addElems(sv.coll, List(n) { eid })
    a.gear?.let { grant(sv.gear, it) }
    if (a.titleEs != null && a.id !in sv.coll.titles) sv.coll.titles.add(a.id)
    sv.achFx = achFxOf(sv.ach - sv.achClaim)
    return a
}
