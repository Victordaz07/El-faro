package com.victordiaz.faro

// Datos de diseño (puerto de src/data.ts). Los números son idénticos a los del juego web.

/** Idioma de los textos del juego: "es" o "en". */
object Lang {
    var code = "es"
    fun L(es: String, en: String) = if (code == "en") en else es
}
fun L(es: String, en: String) = Lang.L(es, en)

class UpDef(val id: String, val tab: Int, val name: String, val nameEn: String, val base: Int, val at: Int, val fmt: (Double) -> String) {
    val label get() = L(name, nameEn)
}

val TABS = listOf("LUZ" to "LIGHT", "MURALLA" to "WALL", "MAREAS" to "TIDES", "ISLA" to "ISLAND")

private fun pct(v: Double) = (v * 100).let { Math.round(it).toString() } + "%"
private fun f1(v: Double) = String.format(java.util.Locale.US, "%.1f", v)
private fun f2(v: Double) = String.format(java.util.Locale.US, "%.2f", v)

val DEFS: List<UpDef> = listOf(
    UpDef("dmg", 0, "Daño", "Damage", 10, 1) { f1(it) },
    UpDef("spd", 0, "Cadencia", "Fire rate", 8, 1) { f2(it) + "/s" },
    UpDef("cc", 0, "Crítico", "Crit", 7, 2) { pct(it) },
    UpDef("cf", 0, "Mult. crítico", "Crit mult.", 10, 5) { "×" + f2(it) },
    UpDef("rng", 0, "Alcance", "Range", 14, 3) { Math.round(it).toString() },
    UpDef("chain", 0, "Rebote", "Bounce", 16, 7) { pct(it) },
    UpDef("tap", 0, "Toque", "Tap", 9, 2) { f1(it) },
    UpDef("hp", 1, "Integridad", "Integrity", 8, 1) { Math.round(it).toString() },
    UpDef("rep", 1, "Reparación", "Repair", 9, 2) { f1(it) + "/s" },
    UpDef("arm", 1, "Armadura", "Armor", 10, 4) { pct(it) },
    UpDef("bar", 1, "Barrera", "Barrier", 8, 4) { Math.round(it).toString() },
    UpDef("thorn", 1, "Espinas", "Thorns", 12, 9) { pct(it) },
    UpDef("vamp", 1, "Vida/baja", "Life/kill", 14, 7) { "+" + f1(it) },
    UpDef("pk", 2, "Perlas/baja", "Pearls/kill", 10, 3) { "×" + f2(it) },
    UpDef("pw", 2, "Perlas/oleada", "Pearls/wave", 12, 3) { "+" + Math.round(it) },
    UpDef("int", 2, "Interés", "Interest", 15, 10) { pct(it) },
    UpDef("ck", 2, "Coral/baja", "Coral/kill", 12, 6) { "×" + f2(it) },
    UpDef("cw", 2, "Coral/oleada", "Coral/wave", 14, 8) { "+" + f1(it) },
    UpDef("fcd", 2, "Destello", "Flash", 12, 5) { Math.round(it).toString() + "s" },
    UpDef("tA", 3, "Arponero", "Harpooner", 60, 6) { if (it > 0) Math.round(it).toString() + L(" daño", " dmg") else L("Construir", "Build") },
    UpDef("tR", 3, "Lanzarredes", "Net launcher", 70, 8) { if (it > 0) Math.round(it).toString() + L(" daño", " dmg") else L("Construir", "Build") },
    UpDef("tN", 3, "Ancla", "Anchor", 90, 11) { if (it > 0) Math.round(it).toString() + L(" daño", " dmg") else L("Construir", "Build") },
)

class ModDef(val id: String, val name: String, val nameEn: String, val desc: String, val descEn: String, val good: Boolean = false)
val MODS = listOf(
    ModDef("niebla", "NIEBLA", "FOG", "Alcance −35%", "Range −35%"),
    ModDef("corriente", "CORRIENTE", "CURRENT", "Todos llegan por un lado", "Everything comes from one side"),
    ModDef("marea", "MAREA ALTA", "HIGH TIDE", "+40% criaturas", "+40% creatures"),
    ModDef("frenesi", "FRENESÍ", "FRENZY", "Criaturas +30% veloces", "Creatures +30% faster"),
    ModDef("caparazon", "CAPARAZÓN", "SHELL", "Criaturas +35% vida", "Creatures +35% health"),
    ModDef("tregua", "CALMA", "CALM", "+60% perlas esta oleada", "+60% pearls this wave", good = true),
)

/** Investigación permanente. En la versión nativa se guarda en `Save.perm`. */
class PermDef(val id: String, val branch: Int, val name: String, val base: Int, val max: Int, val req: String? = null, val big: Boolean = false)
val PERM = listOf(
    PermDef("dmg", 0, "Lente pulida", 8, 15), PermDef("spd", 0, "Engranaje ligero", 10, 15),
    PermDef("pcrit", 0, "Prisma de cuarzo", 14, 10, "dmg"), PermDef("twin", 0, "Haz gemelo", 30, 5, "spd"),
    PermDef("turret", 0, "Planos del arponero", 120, 1, "pcrit", true),
    PermDef("hull", 1, "Muros de piedra", 8, 15), PermDef("prep", 1, "Argamasa", 12, 10, "hull"),
    PermDef("pbar", 1, "Barrera inicial", 14, 10, "hull"), PermDef("flash", 1, "Bobina de destello", 12, 10, "prep"),
    PermDef("revive", 1, "Segunda llama", 150, 1, "pbar", true),
    PermDef("pearl", 2, "Buzo experto", 9, 15), PermDef("coral", 2, "Cazador de coral", 10, 15),
    PermDef("start", 2, "Reservas del faro", 7, 15), PermDef("interest", 2, "Banquero", 20, 5, "pearl"),
    PermDef("cards", 2, "Cartógrafo", 100, 1, "start", true), PermDef("reroll", 2, "Brújula", 60, 3, "cards"),
)
fun permCost(p: PermDef, lv: Int) = Math.ceil(p.base * Math.pow(1.6, lv.toDouble())).toInt()

class Blessing(val id: String, val name: String, val nameEn: String, val desc: String, val descEn: String, val max: Int)
val BLESSINGS = listOf(
    Blessing("fuego", "Rayos ígneos", "Fire rays", "Tus rayos queman: +40% del golpe como daño en 2 s", "Your rays burn: +40% of the hit as damage over 2 s", 3),
    Blessing("prisma", "Prisma", "Prism", "+20% de rebote", "+20% bounce", 3),
    Blessing("doble", "Haz gemelo", "Twin beam", "+20% de disparar un rayo extra", "+20% chance to fire an extra ray", 3),
    Blessing("voraz", "Destello voraz", "Hungry flash", "Cada baja recarga 0.25 s el Destello", "Each kill recharges the Flash by 0.25 s", 3),
    Blessing("gigante", "Lente gigante", "Giant lens", "+20% de alcance", "+20% range", 2),
    Blessing("coral", "Coraza de coral", "Coral armor", "+12% de armadura", "+12% armor", 3),
    Blessing("marea", "Marea curativa", "Healing tide", "Al terminar cada oleada, recuperas 20% de vida", "At the end of each wave you recover 20% health", 3),
    Blessing("escudo", "Escudo vivo", "Living shield", "+30 barrera que se regenera durante la oleada", "+30 barrier that regenerates during the wave", 3),
    Blessing("avaricia", "Avaricia", "Greed", "+35% perlas, pero −15% vida máxima", "+35% pearls, but −15% max health", 2),
    Blessing("verdugo", "Verdugo", "Executioner", "Las criaturas con menos de 12% de vida mueren al instante", "Creatures under 12% health die instantly", 1),
    Blessing("torretas", "Taller de campo", "Field workshop", "Torretas +40% de daño", "Turrets +40% damage", 3),
    Blessing("hielo", "Rayos helados", "Frost rays", "Los críticos frenan a la criatura 50%", "Crits slow the creature by 50%", 1),
    Blessing("tormenta", "Hijo de la tormenta", "Storm child", "Los relámpagos caen más seguido y golpean criaturas", "Lightning strikes more often and hits creatures", 2),
    Blessing("cofre", "Cofre hundido", "Sunken chest", "Recibes un montón de perlas ahora", "You receive a pile of pearls now", 9),
    Blessing("vampiro", "Sangre de kraken", "Kraken blood", "+1.5 de vida por cada baja", "+1.5 health per kill", 3),
    Blessing("furia", "Furia del farero", "Keeper's fury", "+20% de cadencia", "+20% fire rate", 3),
)

enum class Mech { NONE, ICE, LAVA, DARK }

class Zone(
    val id: String, val name: String, val nameEn: String, val hp: Double, val dmg: Double, val reward: Double,
    val boss: String, val mech: Mech, val sky0: String, val sky1: String, val tint: String, val minion: EType,
)
val ZONES = listOf(
    Zone("bahia", "Bahía Tranquila", "Calm Bay", 1.0, 1.0, 1.0, "KRAKEN", Mech.NONE, "#10405a", "#04101c", "#4b2377", EType.JELLY),
    Zone("arrecife", "Arrecife Rojo", "Red Reef", 1.7, 1.4, 1.8, "REY CANGREJO", Mech.NONE, "#4a1e2e", "#12060c", "#8a2a1a", EType.CRAB),
    Zone("helado", "Mar Helado", "Frozen Sea", 2.2, 1.6, 2.4, "SERPIENTE DE HIELO", Mech.ICE, "#2d5a78", "#08141f", "#2f7fa6", EType.TURTLE),
    Zone("volcan", "Volcán Submarino", "Undersea Volcano", 2.6, 1.8, 2.8, "TITÁN DE MAGMA", Mech.LAVA, "#4a2410", "#120604", "#b3401a", EType.PUFFER),
    Zone("abismo", "El Abismo", "The Abyss", 3.2, 2.2, 3.5, "LEVIATÁN", Mech.DARK, "#1a1240", "#03020a", "#1f6f6a", EType.EEL),
)

/** Dificultad global (todos los modos): multiplica vida y daño de las criaturas. */
object DIFFICULTY { const val hp = 1.25; const val dmg = 1.1 }

enum class EType {
    CRAB, JELLY, MINI, SARDINE, EEL, PUFFER, TURTLE, HERMIT, BOSS,
    SEAHORSE, STAR, STARLET, LOBSTER, LIONFISH, NARWHAL, SEAL, FIREFISH, VOLTURTLE, LAVACRAB, ANGLER, GHOST,
    PIRATE, RAIDER, CAPTAIN;
    /** Nombre de archivo del arte (hojas de sprites). */
    val key get() = name.lowercase()
}

class Proto(val hp: Double, val spd: Double, val r: Double, val dmg: Double, val rew: Double, val stop: Double, val atk: Double, val armor: Double)
private fun pr(hp: Double, spd: Double, r: Double, dmg: Double, rew: Double, stop: Double, atk: Double, armor: Double) = Proto(hp, spd, r, dmg, rew, stop, atk, armor)
val P: Map<EType, Proto> = mapOf(
    EType.CRAB to pr(20.0, 26.0, 10.0, 5.0, 2.0, 36.0, 0.9, 0.0),
    EType.JELLY to pr(12.0, 46.0, 9.0, 3.5, 2.0, 34.0, 0.8, 0.0),
    EType.MINI to pr(4.0, 64.0, 5.0, 1.5, 1.0, 32.0, 0.7, 0.0),
    EType.SARDINE to pr(5.0, 80.0, 5.0, 1.2, 1.0, 32.0, 0.7, 0.0),
    EType.EEL to pr(14.0, 36.0, 9.0, 6.0, 4.0, 150.0, 2.0, 0.0),
    EType.PUFFER to pr(18.0, 30.0, 11.0, 24.0, 3.0, 36.0, 0.0, 0.0),
    EType.TURTLE to pr(60.0, 16.0, 13.0, 9.0, 6.0, 40.0, 1.4, 0.0),
    EType.HERMIT to pr(30.0, 22.0, 11.0, 7.0, 5.0, 36.0, 1.0, 4.0),
    EType.BOSS to pr(160.0, 15.0, 32.0, 15.0, 40.0, 72.0, 2.2, 0.0),
    EType.SEAHORSE to pr(20.0, 30.0, 9.0, 0.0, 5.0, 118.0, 2.6, 0.0),
    EType.STAR to pr(26.0, 28.0, 10.0, 5.0, 3.0, 36.0, 1.0, 0.0),
    EType.STARLET to pr(7.0, 42.0, 6.0, 2.0, 1.0, 33.0, 0.8, 0.0),
    EType.LOBSTER to pr(36.0, 20.0, 12.0, 8.0, 6.0, 38.0, 1.2, 0.0),
    EType.LIONFISH to pr(21.0, 34.0, 9.0, 3.0, 4.0, 34.0, 1.0, 0.0),
    EType.NARWHAL to pr(46.0, 22.0, 12.0, 20.0, 7.0, 38.0, 1.3, 0.0),
    EType.SEAL to pr(29.0, 36.0, 10.0, 6.0, 5.0, 35.0, 1.0, 0.0),
    EType.FIREFISH to pr(19.0, 32.0, 9.0, 7.0, 5.0, 155.0, 2.6, 0.0),
    EType.VOLTURTLE to pr(84.0, 14.0, 14.0, 10.0, 8.0, 40.0, 1.5, 0.0),
    EType.LAVACRAB to pr(6.0, 55.0, 6.0, 2.0, 1.0, 32.0, 0.8, 0.0),
    EType.ANGLER to pr(34.0, 26.0, 11.0, 6.0, 7.0, 36.0, 1.2, 0.0),
    EType.GHOST to pr(23.0, 38.0, 9.0, 5.0, 5.0, 34.0, 0.9, 0.0),
    EType.PIRATE to pr(60.0, 20.0, 16.0, 11.0, 8.0, 180.0, 3.4, 0.0),
    EType.RAIDER to pr(13.0, 58.0, 8.0, 4.0, 3.0, 34.0, 0.9, 0.0),
    EType.CAPTAIN to pr(150.0, 13.0, 26.0, 16.0, 60.0, 190.0, 2.4, 0.0),
)

/** (tipo, oleada mínima, peso, mundo donde aparece). */
class Row(val type: EType, val minW: Int, val wt: Double, val home: Int)
val TABLE = listOf(
    Row(EType.CRAB, 1, 10.0, 0), Row(EType.JELLY, 1, 7.0, 0), Row(EType.SARDINE, 6, 3.0, 0), Row(EType.EEL, 4, 4.0, 0),
    Row(EType.PUFFER, 5, 3.0, 0), Row(EType.TURTLE, 7, 3.0, 0), Row(EType.HERMIT, 9, 3.0, 0),
    Row(EType.SEAHORSE, 5, 2.0, 0), Row(EType.STAR, 8, 3.0, 0),
    Row(EType.LOBSTER, 4, 3.0, 1), Row(EType.LIONFISH, 6, 3.0, 1),
    Row(EType.NARWHAL, 5, 2.5, 2), Row(EType.SEAL, 4, 3.0, 2),
    Row(EType.FIREFISH, 5, 3.0, 3), Row(EType.VOLTURTLE, 7, 2.5, 3),
    Row(EType.ANGLER, 5, 2.5, 4), Row(EType.GHOST, 4, 3.0, 4),
)

const val TAP_MAX = 5
const val LAMP_Y = -48.0
const val BOSS_ENRAGE = 40.0

val COLORS: Map<EType, String> = mapOf(
    EType.CRAB to "#ff7a5c", EType.JELLY to "#d28bff", EType.MINI to "#e3b3ff", EType.SARDINE to "#cfe3f2", EType.EEL to "#4ade80",
    EType.PUFFER to "#ffd166", EType.TURTLE to "#9be15d", EType.HERMIT to "#e8c39e", EType.BOSS to "#ffd27a",
    EType.SEAHORSE to "#7ef0c0", EType.STAR to "#ff9f6b", EType.STARLET to "#ffbe8f", EType.LOBSTER to "#e0442e", EType.LIONFISH to "#ff8c6b",
    EType.NARWHAL to "#cfe6f5", EType.SEAL to "#9fb3c4", EType.FIREFISH to "#ff8a3d", EType.VOLTURTLE to "#6b5a4e", EType.LAVACRAB to "#ff7a2e",
    EType.ANGLER to "#5ee7ff", EType.GHOST to "#e8e6ff", EType.PIRATE to "#6b4a2c", EType.RAIDER to "#a0764a", EType.CAPTAIN to "#3b2a20",
)

/** Posición de cada torreta sobre la isla (centros de las plataformas de isla-base). */
val TURRET_POS = mapOf("tA" to (-24.0 to -2.0), "tR" to (24.0 to -2.0), "tN" to (0.0 to 5.0))

/** Azar sembrado (el mismo de la versión web, para que el desafío diario sea igual). */
class Mulberry(seed: Long) {
    private var a: Int = seed.toInt()
    fun next(): Double {
        a += 0x6d2b79f5
        var t = a
        t = (t xor (t ushr 15)) * (t or 1)
        t = t xor (t + (t xor (t ushr 7)) * (t or 61))
        return ((t xor (t ushr 14)).toLong() and 0xFFFFFFFFL).toDouble() / 4294967296.0
    }
}
