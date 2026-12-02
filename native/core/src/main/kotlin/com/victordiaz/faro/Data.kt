package com.victordiaz.faro

// Datos de diseño (puerto de src/data.ts). Los números son idénticos a los del juego web.

/** Idioma de los textos del juego: "es" o "en". */
object Lang {
    var code = "es"
    /** Diccionario español → inglés (sale de src/i18n.ts, ver native/tools/export_data.ts). */
    var en: Map<String, String> = emptyMap()
    fun L(es: String, en: String) = if (code == "en") en else es
}
fun L(es: String, en: String) = Lang.L(es, en)
/** Traduce un texto escrito en español (como t() de la web). */
fun t(es: String): String = if (Lang.code == "en") Lang.en[es] ?: es else es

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
class PermDef(val id: String, val branch: Int, val name: String, val base: Int, val max: Int, val req: String? = null, val big: Boolean = false) {
    val desc get() = t(PERM_DESC[id] ?: "")
}
val PERM_DESC = mapOf("dmg" to "+10% daño", "spd" to "+5% cadencia", "pcrit" to "+2% crítico", "twin" to "+5% de disparar doble", "turret" to "Empiezas con un Arponero construido",
    "hull" to "+10% integridad", "prep" to "+0.3 reparación/s", "pbar" to "+15 barrera", "flash" to "−8% recarga del Destello", "revive" to "Una vez por partida, el faro revive al 40%",
    "pearl" to "+10% perlas", "coral" to "+10% coral", "start" to "+25 perlas al empezar", "interest" to "+1% interés por oleada", "cards" to "Eliges entre 4 cartas en vez de 3", "reroll" to "+1 re-tirada de cartas por partida")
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
fun permCost(p: PermDef, lv: Int) = Math.ceil(p.base * 1.4 * Math.pow(1.7, lv.toDouble())).toInt()
const val CORAL_KILL = 0.015; const val CORAL_WAVE = 1.0; const val CORAL_MODE = 12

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
    PIRATE, RAIDER, CAPTAIN, MEGA, MEGAGUN, CAPGUN, TENTACLE, BPART;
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
    EType.MEGA to pr(70.0, 28.0, 40.0, 0.0, 140.0, 0.0, 99.0, 0.0),
    EType.MEGAGUN to pr(10.0, 0.0, 15.0, 5.0, 14.0, 0.0, 2.6, 0.0),
    EType.CAPGUN to pr(1.0, 0.0, 8.0, 0.0, 10.0, 0.0, 99.0, 0.0),
    // Tentáculo del Kraken y pieza de un jefe épico (la vida, el daño y el tamaño los ajusta cada jefe)
    EType.TENTACLE to pr(10.0, 0.0, 14.0, 6.0, 5.0, 0.0, 3.2, 0.0),
    EType.BPART to pr(10.0, 0.0, 16.0, 6.0, 6.0, 0.0, 3.0, 0.0),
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
    EType.ANGLER to "#5ee7ff", EType.GHOST to "#e8e6ff", EType.PIRATE to "#6b4a2c", EType.RAIDER to "#a0764a", EType.CAPTAIN to "#3b2a20", EType.MEGA to "#3b2a20", EType.MEGAGUN to "#ff7a2e", EType.CAPGUN to "#ff7a2e", EType.TENTACLE to "#b04a8a", EType.BPART to "#ff9ad5",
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

/* ---------- Modos de juego ---------- */
object MR {
    const val escoltaTotal = 6; const val shipHp = 24.0; const val shipSpeed = 30.0; const val dock = 70.0; const val unload = 10.0; const val gap = 3.0; const val aggro = 0.9
    const val travSpeed = 16.0; const val travTotal = 2600.0; const val travHp = 1.3
    const val asedioWaves = 12; const val asedioHp = 1.25
    const val costaWaves = 15
}
class ModeInfo(val id: String, val unlock: String, val name: String, val desc: String)
val MODES = listOf(
    ModeInfo("costa", "0-3", "Modo Costa", "Defiende tu muralla en la costa: piratas y monstruos vienen del mar. Arma huecos con cañón, ballesta, mortero y luz a medida que avanzas. 15 oleadas."),
    ModeInfo("aguante", "0-2", "Aguante", "Sin comprar nada: juegas con tu investigación y tu nivel de farero. ¿Cuántas oleadas aguantas?"),
    ModeInfo("escolta", "0-4", "Escolta", "Llegan barcos con comida y suministros. Protégelos hasta que descarguen: si hunden uno, pierdes. Gana con 6 entregas."),
    ModeInfo("travesia", "0-6", "Travesía", "Navega hasta una isla lejana. No hay tienda: mejora tu barco tocando barriles, restos y cofres a la deriva."),
    ModeInfo("asedio", "0-8", "Asedio pirata", "Barcos piratas rodean el faro cañoneando: los que escapan vuelven con refuerzos. Resiste 12 oleadas y al capitán, que pasa una y otra vez."),
    ModeInfo("endless", "0-10", "Infinito", "Oleadas sin fin, con todas las mejoras desde el principio. Llega lo más lejos que puedas."),
)
/** Qué fabrica cada modo para el Arsenal. */
val MODE_GEAR = mapOf("travesia" to "Reliquias", "asedio" to "Herramientas", "escolta" to "Provisiones", "costa" to "Planos", "aguante" to "Cartas", "endless" to "Fragmentos")

/* ---------- Modo Costa ---------- */
enum class Wpn(val key: String) { CANON("canon"), BALLESTA("ballesta"), MORTERO("mortero"), LUZ("luz") }
object COSTA {
    const val half = 175.0
    val slotX = doubleArrayOf(0.0, 52.0, -52.0, 104.0, -104.0, 156.0, -156.0)
    val slotWave = intArrayOf(0, 1, 3, 5, 7, 9, 11)
    val slotCost = intArrayOf(0, 25, 48, 78, 110, 160, 220)
    const val maxLv = 6; const val hp = 19.0; const val gunY = -8.0; const val pause = 9.0; const val early = 0.9
    const val volleyCd = 24.0; const val volleyDmg = 1.7
}
object FLEET { const val recharge = 45.0; const val first = 15.0; const val speed = 46.0; const val leg = 150.0; const val R = 150.0; const val startY = 400.0; const val range = 200.0; const val cd = 1.15; const val dmg = 1.3; const val shots = 2 }
enum class CKind { ARMOR, FAST, SWARM }
fun costaKind(t: EType): CKind = when (t) {
    EType.TURTLE, EType.HERMIT, EType.PIRATE, EType.CAPTAIN, EType.MEGA, EType.MEGAGUN, EType.CAPGUN, EType.BOSS, EType.VOLTURTLE, EType.LOBSTER -> CKind.ARMOR
    EType.SARDINE, EType.EEL, EType.RAIDER, EType.SEAHORSE, EType.NARWHAL, EType.LAVACRAB -> CKind.FAST
    else -> CKind.SWARM
}
val KIND_POOL = mapOf(CKind.ARMOR to listOf(EType.TURTLE, EType.HERMIT, EType.PIRATE), CKind.FAST to listOf(EType.RAIDER, EType.EEL, EType.SARDINE, EType.SEAHORSE), CKind.SWARM to listOf(EType.CRAB, EType.JELLY, EType.STAR, EType.PUFFER))
class KindInfo(val name: String, val col: String, val best: Wpn)
val KIND_INFO = mapOf(CKind.ARMOR to KindInfo("Blindados", "#c9d2e0", Wpn.CANON), CKind.FAST to KindInfo("Rápidos", "#8fe9ff", Wpn.BALLESTA), CKind.SWARM to KindInfo("Enjambre", "#ffb35c", Wpn.MORTERO))
val WEAK = mapOf(
    Wpn.CANON to mapOf(CKind.ARMOR to 1.8, CKind.FAST to 0.4, CKind.SWARM to 0.7),
    Wpn.BALLESTA to mapOf(CKind.ARMOR to 0.35, CKind.FAST to 1.8, CKind.SWARM to 0.9),
    Wpn.MORTERO to mapOf(CKind.ARMOR to 0.6, CKind.FAST to 0.6, CKind.SWARM to 1.8),
    Wpn.LUZ to mapOf(CKind.ARMOR to 0.5, CKind.FAST to 1.2, CKind.SWARM to 1.4),
)
class WBranch(val w: Wpn, val br: Int, val name: String, val desc: String, val col: String, val chips: List<Pair<String, String>>, val max: String)
val WBRANCHES = listOf(
    WBranch(Wpn.CANON, 1, "Bombarda", "Bala enorme y lenta que también golpea alrededor.", "#ff8a3d", listOf("Daño ×1.9" to "Damage ×1.9", "Cadencia ×0.7" to "Rate ×0.7", "Área" to "Area"), "Coloso"),
    WBranch(Wpn.CANON, 2, "Metralla", "Dispara tres balas a la vez a criaturas distintas.", "#9fc4ff", listOf("Daño ×0.55" to "Damage ×0.55", "3 balas" to "3 shots"), "Tormenta de plomo"),
    WBranch(Wpn.BALLESTA, 1, "Escorpión", "Virote pesado que atraviesa corazas: ya no sufre contra blindados.", "#d9b37a", listOf("Daño ×2.3" to "Damage ×2.3", "Cadencia ×0.55" to "Rate ×0.55"), "Gran Escorpión"),
    WBranch(Wpn.BALLESTA, 2, "Repetidora", "Casi el doble de rápida y un virote más.", "#7dffb0", listOf("Cadencia ×1.6" to "Rate ×1.6", "+1 virote" to "+1 bolt"), "Ráfaga"),
    WBranch(Wpn.MORTERO, 1, "Incendiario", "Las criaturas alcanzadas arden unos segundos.", "#ff5a2a", listOf("Quema" to "Burns"), "Volcán"),
    WBranch(Wpn.MORTERO, 2, "Racimo", "La bomba se parte en cuatro explosiones más.", "#ffd45a", listOf("4 explosiones extra" to "4 extra blasts"), "Colmena"),
    WBranch(Wpn.LUZ, 1, "Cegadora", "Cada poco deslumbra y aturde a todo lo que alumbra.", "#fff3b0", listOf("Aturde" to "Stuns"), "Faro solar"),
    WBranch(Wpn.LUZ, 2, "Lupa ardiente", "Haz más estrecho que quema el doble.", "#ffb347", listOf("Daño ×2" to "Damage ×2"), "Rayo del sol"),
)
class WeaponInfo(val id: Wpn, val name: String, val desc: String, val cost: Int, val up: Int, val col: String)
val WEAPONS = listOf(
    WeaponInfo(Wpn.CANON, "Cañón", "Bala pesada: mucho daño a un solo objetivo.", 22, 30, "#c9d2e0"),
    WeaponInfo(Wpn.BALLESTA, "Ballesta", "Dispara muy rápido. Desde el nivel 3 lanza dos virotes.", 22, 26, "#d9b37a"),
    WeaponInfo(Wpn.MORTERO, "Mortero", "Lento, pero su bomba explota en área sobre los grupos.", 40, 40, "#ff9a52"),
    WeaponInfo(Wpn.LUZ, "Luz de costa", "Haz que quema, frena y revela a los fantasmas.", 32, 34, "#ffe9a8"),
)
fun weaponInfo(w: Wpn) = WEAPONS.first { it.id == w }

/* ---------- Mega barco pirata ---------- */
class MegaGunDef(val k: String, val g: Int, val p: DoubleArray, val hp: Double, val dmg: Double, val rate: Double)
class MegaPhase(val t: String, val g: Int, val h: Double)
object MEGA {
    const val L = 230.0; const val stopY = -205.0; const val dirs = 24; val elev = 32 * PI_ / 180
    val waves = intArrayOf(8, 12)
    val guns = listOf(
        MegaGunDef("bow", 1, doubleArrayOf(0.0, 0.2873, 0.2241), 1.5, 2.4, 4.2), MegaGunDef("mortar", 1, doubleArrayOf(0.0, 0.2449, 0.0486), 1.3, 1.8, 5.4),
        MegaGunDef("cannon", 2, doubleArrayOf(-0.1365, 0.2539, 0.1016), 1.0, 1.0, 2.7), MegaGunDef("cannon", 2, doubleArrayOf(-0.1568, 0.2448, -0.0576), 1.0, 1.0, 2.7),
        MegaGunDef("cannon", 2, doubleArrayOf(-0.1608, 0.2482, -0.2086), 1.0, 1.0, 2.7), MegaGunDef("cannon", 3, doubleArrayOf(0.1365, 0.2539, 0.1016), 1.0, 1.0, 2.7),
        MegaGunDef("cannon", 3, doubleArrayOf(0.1568, 0.2448, -0.0576), 1.0, 1.0, 2.7), MegaGunDef("cannon", 3, doubleArrayOf(0.1608, 0.2482, -0.2086), 1.0, 1.0, 2.7),
        MegaGunDef("ballista", 4, doubleArrayOf(-0.1061, 0.3714, -0.3637), 1.1, 0.8, 1.7), MegaGunDef("ballista", 4, doubleArrayOf(0.1061, 0.3714, -0.3637), 1.1, 0.8, 1.7),
    )
    val phases = listOf(MegaPhase("enter", 0, PI_ / 2), MegaPhase("fight", 1, PI_ / 2), MegaPhase("turn", 0, 0.0), MegaPhase("fight", 2, 0.0),
        MegaPhase("turn", 0, PI_), MegaPhase("fight", 3, PI_), MegaPhase("turn", 0, PI_ * 1.5), MegaPhase("fight", 4, PI_ * 1.5), MegaPhase("flee", 0, PI_ * 1.5))
    const val turn = 0.85; const val enterSpd = 70.0; const val driftSpd = 5.0; const val fleeSpd = 9.0; const val rest = 0.9
}
const val PI_ = Math.PI
fun megaPt(h: Double, p: DoubleArray): Pair<Double, Double> {
    val th = PI_ / 2 - h; val c = Math.cos(th); val s = Math.sin(th)
    val X = p[0] * c + p[2] * s; val Z = -p[0] * s + p[2] * c
    return X * MEGA.L to (Z * Math.sin(MEGA.elev) - p[1] * Math.cos(MEGA.elev)) * MEGA.L
}
fun megaHd(h: Double): Double { val st = PI_ * 2 / MEGA.dirs; return Math.round((((h % (PI_ * 2)) + PI_ * 2) % (PI_ * 2)) / st) * st }

/** Criaturas especiales que muestran su ficha la primera vez. */
val CREATURES = listOf(EType.SEAHORSE, EType.STAR, EType.LOBSTER, EType.LIONFISH, EType.NARWHAL, EType.SEAL, EType.FIREFISH, EType.VOLTURTLE, EType.ANGLER, EType.GHOST, EType.PIRATE, EType.RAIDER)
private val PEARL_CURVE2 = intArrayOf(0, 0, 16, 37, 62, 106, 160, 253, 383, 566, 743, 960, 1177, 1570, 1872, 2308, 2949, 3542, 4414, 5254, 6285, 6985)
fun pearlsAt(w: Int) = Math.round(0.9 * PEARL_CURVE2[min(w, PEARL_CURVE2.size - 1)]).toInt()
private fun min(a: Int, b: Int) = if (a < b) a else b

/** Ficha corta de cada criatura nueva (CREATURES de la web: nombre y descripción en es/en). */
val CREATURE_TXT = mapOf(
    "seahorse" to arrayOf("Caballito sanador", "Healer seahorse", "Se queda lejos y cura a las criaturas cercanas. Elimínalo primero: tócalo o pon el objetivo en PELIGRO.", "Stays back and heals nearby creatures. Take it out first: tap it or set the target to DANGER."),
    "star" to arrayOf("Estrella de mar", "Starfish", "Al hundirse se parte en dos estrellas pequeñas.", "When it sinks, it splits into two small stars."),
    "lobster" to arrayOf("Langosta acorazada", "Armored lobster", "Su caparazón resiste la luz del faro. Tócala, o usa el Arponero y el Ancla, para romperlo.", "Its shell resists the light. Tap it, or use the Harpooner and the Anchor, to crack it."),
    "lionfish" to arrayOf("Pez león", "Lionfish", "Sus púas envenenan el faro: pierde vida durante unos segundos después de cada picadura.", "Its spines poison the lighthouse: it loses health for a few seconds after every sting."),
    "narwhal" to arrayOf("Narval", "Narwhal", "Se detiene, apunta y embiste con fuerza. Tócalo mientras apunta para aturdirlo.", "It stops, aims and rams hard. Tap it while it aims to stun it."),
    "seal" to arrayOf("Foca", "Seal", "Se sumerge y la luz no la alcanza. Tócala bajo el agua para sacarla a la superficie.", "It dives where the light can't reach. Tap it underwater to bring it up."),
    "firefish" to arrayOf("Pez ígneo", "Firefish", "Lanza bolas de fuego desde lejos. Toca las bolas en el aire para apagarlas.", "Lobs fireballs from afar. Tap the fireballs in the air to put them out."),
    "volturtle" to arrayOf("Tortuga volcánica", "Volcanic turtle", "Muy resistente. Al hundirse suelta cuatro cangrejitos de lava.", "Very tough. When it sinks, it releases four little lava crabs."),
    "angler" to arrayOf("Rape abisal", "Abyssal anglerfish", "Su farolillo debilita tu luz: el faro dispara más lento mientras esté cerca.", "Its lure weakens your light: the lighthouse fires slower while it is close."),
    "ghost" to arrayOf("Medusa fantasma", "Ghost jelly", "A ratos se vuelve intangible y la luz la atraviesa. Tus toques sí la alcanzan.", "Every so often it turns intangible and the light passes through. Your taps still reach it."),
    "pirate" to arrayOf("Barco pirata", "Pirate ship", "Pasa rodeando el faro y dispara cañonazos en arco. Si se escapa, vuelve con otro barco: húndelo antes de que salga. Toca las balas para desviarlas.", "Sails around the lighthouse lobbing cannonballs. If it escapes it comes back with another ship: sink it before it leaves. Tap the balls to deflect them."),
    "raider" to arrayOf("Bote de abordaje", "Boarding boat", "Rápido y frágil: rema directo a tu isla. Que no se junten muchos.", "Fast and fragile: rows straight at your island. Don't let them pile up."),
)

/** Beta de pruebas: todo abierto (niveles, mundos, modos, Costa por mundo, Pruebas, Infinito y ranuras del Arsenal).
 *  Poner en false para volver a los desbloqueos normales. No cambia la partida ni los bots. */
const val UNLOCK_ALL = true
/** Nivel de farero con que se cuentan las ranuras del Arsenal. */
fun fareroFor(xp: Int) = if (UNLOCK_ALL) 99 else levelOf(xp).lv
