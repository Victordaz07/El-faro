package com.victordiaz.faro

import kotlin.math.*

// Lógica pura de una partida (puerto 1:1 de src/game.ts). Sin gráficos: se puede simular en la JVM.
// Todos los modos: campaña, infinito, Aguante, Escolta, Travesía, Asedio, Costa (con el mega barco) y Pruebas del faro.

enum class Aim(val es: String, val en: String) { CERCA("CERCANO", "NEAREST"), PELIGRO("PELIGRO", "DANGER"), FUERTE("FUERTE", "STRONGEST"), DEBIL("DÉBIL", "WEAKEST") }
enum class GEvent { SHOT, ELEM, CRIT, KILL, HURT, WAVE, BOSS, BOSSDOWN, OVER, FLASH, BUY, THUNDER, BOOM, ENRAGE, ELITE, CARDS, REVIVE, FROSTWARN, FROST, ERUPT, HARPOON, NET, SLAM, ZAP, CHARGE, BITE, COMBO, WIN, TAP, TAPMISS, HEAL, CRACK, FIRE, POISON, NEWTYPE,
    DELIVERY, SUNK, PICKUP, CANNON, EARLY, VOLLEY, BLIND, FLEET, MEGAHORN, MEGATURN, MEGASHOT, MEGABREAK, MEGAFLEE, MEGASUNK, ESCAPE, CAPHORN, SHIPHIT, WRECK,
    /** Jefe épico: d = índice del jefe (EPIC_KINDS) × 10 + momento (EPIC_SND). */
    EPIC }
enum class State { SPAWN, CLEAR, PAUSE, CARDS }
enum class Mode(val key: String) { CAMPAIGN("campaign"), ENDLESS("endless"), AGUANTE("aguante"), ESCOLTA("escolta"), TRAVESIA("travesia"), ASEDIO("asedio"), COSTA("costa"), PRUEBA("prueba");
    companion object { fun of(k: String) = entries.first { it.key == k } } }

class Stats(
    val dmg: Double, val spd: Double, val cc: Double, val cf: Double, val rng: Double, val chain: Double, val twin: Double,
    val hp: Double, val rep: Double, val arm: Double, val bar: Double, val thorn: Double, val vamp: Double,
    val pk: Double, val pw: Double, val int: Double, val ck: Double, val cw: Double, val fcd: Double,
    val tA: Double, val tR: Double, val tN: Double, val tap: Double, val tapCd: Double,
)

/** Bonos de equipo y colección (claves como en la web: dmg, spd, hp, cc, rng, pk, fcd, arm, tur, tap, rep, ck, cf, chain, splash, burn, slow). */
class Bonus {
    private val m = DoubleArray(KEYS.size)
    fun get(k: String) = KEYS.indexOf(k).let { if (it < 0) 0.0 else m[it] }
    fun add(k: String, v: Double) { val i = KEYS.indexOf(k); if (i >= 0) m[i] += v }
    fun plus(o: Bonus) { for (i in m.indices) m[i] += o.m[i] }
    val dmg get() = m[0]; val spd get() = m[1]; val hp get() = m[2]; val cc get() = m[3]; val rng get() = m[4]; val pk get() = m[5]
    val fcd get() = m[6]; val arm get() = m[7]; val tur get() = m[8]; val tap get() = m[9]; val rep get() = m[10]; val ck get() = m[11]
    val cf get() = m[12]; val chain get() = m[13]; val splash get() = m[14]; val burn get() = m[15]; val slow get() = m[16]
    companion object { val KEYS = listOf("dmg", "spd", "hp", "cc", "rng", "pk", "fcd", "arm", "tur", "tap", "rep", "ck", "cf", "chain", "splash", "burn", "slow") }
}

class MegaState(var ph: Int, var wait: Double, val dead: BooleanArray, val lvl: Int, var exit: Double, var said: Double)
class MegaGun(val hull: Enemy, val i: Int, var on: Boolean, var atk: Double)

class Enemy(
    val id: Int, var x: Double, var y: Double, val type: EType, var hp: Double, var max: Double, var spd: Double, var r: Double,
    var dmg: Double, var rew: Double, val stop: Double, var atkRate: Double, var atk: Double, var armor: Double,
) {
    var dead = false; var wob = 0.0; var stun = 0.0; var hitT = 0.0; var elite = false
    var age = 0.0; var summonT = 5.0; var enraged = false; var wakeT = 0.0
    var slowT = 0.0; var burn = 0.0; var burnT = 0.0
    var chargeT = 0.0; var lungeT = 0.0
    var shell = 0.0; var shellMax = 0.0
    var phase = 0.0; var under = false; var mode = 0
    var hd = 0.0; var toShip = false
    var mini = false
    var mega: MegaState? = null; var gun: MegaGun? = null
    /** Asedio: ruta en L (barcos piratas) o pasadas por los lados (capitán); cañón pegado al capitán. */
    var route: Route? = null; var cap: CapState? = null; var cg: CapGun? = null
    /** Jefe épico: su pelea; pieza (pinza, anillo, placa, señuelo) y tentáculo del Kraken. */
    var kr: EpicState? = null; var bp: PartState? = null; var tn: TentState? = null
}
/* ---------- Jefes épicos (Kraken, Rey Cangrejo, Serpiente de Hielo, Titán de Magma, Leviatán) ---------- */
class EpicState(val kind: String, var st: String, var t: Double, var tent: Double, var ram: Double, var hp0: Double, var cut: Int, var out: Int,
                val cy: Double, var act: Double, var at: Double, var shell: Double, var shellCd: Double, var sub: Double, var nx: Double, var cov: Double)
class PartState(val hull: Enemy, val kind: String, val i: Int, var wind: Double, var dive: Double, var act: Double, var hold: Double)
class TentState(val hull: Enemy, var wind: Double, var hits: Int, var dive: Double, var hit: Boolean)
/** Orden de los jefes épicos (también el mundo que custodian) y momentos con sonido propio. */
val EPIC_KINDS = listOf("kraken", "cangrejo", "serpiente", "titan", "leviatan")
object EPIC_SND { const val rise = 0; const val roar = 1; const val expose = 2; const val hit = 3; const val part = 4; const val die = 5; const val special = 6 }
/** Qué parte de la dureza de cada mundo se lleva a la Costa; peso de los golpes de los jefes épicos en la campaña; vida en Infinito/Pruebas. */
const val COSTA_WORLD = 0.5
const val EPIC_CAMP_DMG = 0.4
const val EPIC_END = 1.0; const val EPIC_TRIAL = 1.0
/** Refuerzo del mega barco: vida y daño de sus armas y del casco; la segunda vez vuelve mucho más duro. */
object MEGA_POWER { const val gunHp = 10.0; const val gunDmg = 1.8; const val hull = 6.0; const val secondHp = 3.6; const val secondDmg = 0.75 }
object KRAKEN {
    const val r = 80.0; const val stopY = -185.0; const val enterSpd = 24.0; const val emerge = 3.2; const val camp = 2.0
    const val hp = 19.0
    const val tentHp = 6.5; const val tentEvery = 3.2; const val tentMax = 4; const val tentTotal = 8; const val tentWind = 1.6; const val tentRate = 3.4
    const val tentY = -62.0; const val tentAnim = 0.7; const val tentHits = 3; const val tentDive = 0.8; const val tentDmg = 4.2; const val tentBody = 0.025
    const val ramEvery = 18.0; const val ramWind = 3.2; const val ramBreak = 0.05; const val ramDmg = 0.14
}
class EpicCfg(val r: Double, val y: Double, val hp: Double, val camp: Double, val parts: Int, val max: Int, val partHp: Double, val partDmg: Double, val partR: Double,
              val body: CKind, val part: CKind, val ramEvery: Double, val ramDmg: Double, val summon: Double, val brk: Double)
val EPIC = mapOf(
    "cangrejo" to EpicCfg(74.0, -130.0, 14.0, 2.2, 2, 2, 90.0, 1.1, 22.0, CKind.ARMOR, CKind.FAST, 13.0, 0.22, 11.0, 0.07),
    "serpiente" to EpicCfg(64.0, -195.0, 26.0, 2.2, 4, 3, 60.0, 1.6, 20.0, CKind.SWARM, CKind.SWARM, 15.0, 0.16, 10.0, 0.07),
    "titan" to EpicCfg(78.0, -190.0, 34.0, 1.8, 6, 6, 8.0, 1.0, 18.0, CKind.ARMOR, CKind.ARMOR, Double.POSITIVE_INFINITY, 0.0, 12.0, 1.0),
    "leviatan" to EpicCfg(80.0, -185.0, 38.0, 2.4, 3, 3, 22.0, 0.0, 16.0, CKind.ARMOR, CKind.SWARM, 6.5, 0.28, 8.0, 0.12),
)
/** Detalles de cada mecánica (s, o fracción de la vida del faro/muralla). */
object EPX {
    object claw { const val every = 6.5; const val reach = 0.55; const val hold = 3.6; const val tick = 0.5; const val ox = 0.33; const val oy = 0.05; const val dps = 0.07 }
    object shell { const val every = 15.0; const val time = 4.0; const val mul = 0.25 }
    object coil { const val wind = 1.2; const val stay = 8.0; const val dive = 0.8; const val rate = 3.2; const val hit = 0.06 }
    object breath { const val every = 9.0; const val wind = 1.3; const val freeze = 5.0; const val campFreeze = 4.5; const val hit = 0.02 }
    object toss { const val every = 3.4; const val wind = 0.55; const val hit = 0.038 }
    object slam { const val every = 13.0; const val wind = 0.9; const val pools = 3; const val pw = 0.03; const val hit = 0.04 }
    object core { const val time = 12.0; const val mul = 1.5; const val regrow = 3 }
    object lure { const val pull = 0.6 }
    object dive { const val every = 13.0; const val time = 3.4 }
}
/** Dónde va cada placa del Titán sobre el cuerpo (fracciones del ancho dibujado). */
val TITAN_PLATES = arrayOf(doubleArrayOf(-0.068, -0.143), doubleArrayOf(0.071, -0.143), doubleArrayOf(-0.065, -0.03), doubleArrayOf(0.069, -0.03), doubleArrayOf(-0.234, -0.234), doubleArrayOf(0.237, -0.234))
/** Ancho dibujado de un jefe épico (1 unidad del modelo) en unidades del juego. */
fun epicW(e: Enemy) = e.r * 3.5
val PART_KIND = mapOf("claw" to "cangrejo", "coil" to "serpiente", "plate" to "titan", "lure" to "leviatan")
val MEGA_KIND = mapOf("bow" to CKind.ARMOR, "mortar" to CKind.ARMOR, "cannon" to CKind.ARMOR, "ballista" to CKind.FAST)
class Route(val pts: List<DoubleArray>, var i: Int)
class CapState(var side: Int, var gap: Double, var passes: Int, var guns: Int)
class CapGun(val hull: Enemy, val i: Int)
/** Barcos: al golpearlos saltan astillas y humo. */
val SHIP_TYPES = setOf(EType.PIRATE, EType.RAIDER, EType.CAPTAIN, EType.CAPGUN, EType.MEGA, EType.MEGAGUN)
/** Asedio pirata (30 nov): barcos que pasan en L y vuelven si escapan; capitán que pasa por los 4 lados. */
object SIEGE {
    const val shipHp = 2.7; const val shipDmg = 1.1; const val shipSpd = 1.35; const val shipRate = 2.0
    val lane = doubleArrayOf(125.0, 170.0)
    const val back = 6.0; const val maxShips = 7
    const val capHp = 25.0; const val capLane = 138.0; const val capSpd = 46.0; const val capGap = 3.0
    const val guns = 4; const val gunHp = 0.09; const val capBall = 0.11; const val capRate = 1.6
    /** Desde la oleada lateFrom + 1, cada oleada da a los barcos este extra de vida. */
    const val late = 0.14; const val lateFrom = 8
    val gunAt = arrayOf(doubleArrayOf(0.45, 0.42), doubleArrayOf(-0.25, 0.42), doubleArrayOf(0.45, -0.42), doubleArrayOf(-0.25, -0.42))
}
class Fireball(val sx: Double, val sy: Double, val tx: Double, val ty: Double, var t: Double, val max: Double, val d: Double, val ball: Boolean = false, val toShip: Boolean = false) { var gone = false }
class Bolt(var x: Double, var y: Double, var px: Double, var py: Double, var t: Enemy?, val d: Double, val crit: Boolean, val bounce: Boolean, val kind: String, val speed: Double,
           val w: Wpn? = null, val br: Int = 0, val fin: Boolean = false, val straight: Boolean = false) {
    var gone = false; var vx = Double.NaN; var vy = 0.0; var left = 0.0
}
class Net(val x: Double, val y: Double, val R: Double, var t: Double, val hold: Double = 0.0)
class Fx(val kind: String, var x: Double, var y: Double, var vx: Double, var vy: Double, var t: Double, val max: Double, val c: String, val r: Double = 0.0) {
    var tx = 0.0; var ty = 0.0; var et: EType? = null; var h = 0.0
    /** Jefe épico o pieza (krdie, hundimiento de pieza). */
    var ek: String? = null
}
class Txt(val x: Double, var y: Double, val s: String, val c: String, var t: Double, val max: Double, val big: Boolean)
class Hazard(val x: Double, var y: Double, var t: Double, val r: Double, val pw: Double? = null)
/** Barco de suministros (Escolta). */
class Ship(var x: Double, var y: Double, var hp: Double, var max: Double, var phase: String, var t: Double, var ang: Double, var n: Int, var hitT: Double)
/** Objetos a la deriva en la Travesía. */
class Pickup(var x: Double, var y: Double, val kind: String, val id: Int)
/** Hueco de la muralla (Costa). */
class Slot(val x: Double) { var ice = 0.0; var open = false; var w: Wpn? = null; var lv = 0; var cd = 0.4; var aim = -PI / 2; var fire = 0.0; var on = false; var tx = 0.0; var ty = 0.0; var br = 0; var pulse = 2.0; var say = -99.0 }
/** Bomba en arco (mortero, Andanada, racimo, barril). */
class Shell(val sx: Double, val sy: Double, val tx: Double, val ty: Double, var t: Double, val max: Double, val R: Double, val d: Double, val kind: String, val burn: Boolean = false, val cluster: Boolean = false, val fin: Boolean = false) { var gone = false }
class Fleet(var s: Double, var x: Double, var y: Double, var hd: Double, var cd: Double, var fire: Double, var side: Int)
class Plan(val w: Int, val q: List<EType>, val xs: List<Double>, val rng: Mulberry, val theme: CKind?)
class Trial(val id: String, val tier: Int, val type: EType, val n: Int, val hpMin: Double, val mini: Boolean, var kills: Int = 0, var failed: Boolean = false)

/** Guardado (lo que la partida necesita y lo que guarda la app). */
class Save {
    var perm: MutableMap<String, Int> = HashMap()
    var xp = 0
    var coral = 0
    var bestWave = 0
    var streakDay = 0; var streakLast = ""
    var chestFrom = 0L
    var dailyDate = ""; var missions: MutableList<Mission> = ArrayList(); var dailyBonus = false
    var lang = ""; var music = true; var sound = true; var mood = 0
    /** Estrellas por nivel de campaña: 'mundo-nivel' → 1..3. */
    val camp: MutableMap<String, Int> = HashMap()
    /** Mejor oleada del modo infinito por zona y récords de cada modo. */
    val zoneBest: MutableMap<String, Int> = HashMap()
    val modes: MutableMap<String, Int> = HashMap()
    var gear = GearSave()
    var coll = CollSave()
    var skin = "clasico"; var beam = "calida"
    val ach = HashSet<String>()
    /** Logros cumplidos sin reclamar (su premio se da al tocar RECLAMAR). */
    val achClaim = LinkedHashSet<String>()
    /** Bono permanente de los logros conseguidos (se calcula al cargar, no se guarda). */
    var achFx = Bonus()
    val seen = HashSet<String>()
    val stats = LifeStats()
    var market = MarketSave()
    /** Pasos del tutorial ya vistos y desafío diario (fecha, puntos, oleada). */
    var tut = 0; var chDate = ""; var chScore = 0; var chWave = 0
    var name = ""; var rankUid = ""; var rankRefresh = ""
    var authEmail = ""; var authName = ""; var authProv = ""; var syncAt = 0L; var pgName = ""
    val bestZone get() = zoneBest.maxByOrNull { it.value }?.key ?: "bahia"
    fun stars(zi: Int, n: Int) = camp["$zi-$n"] ?: 0
    fun levelUnlocked(zi: Int, n: Int) = UNLOCK_ALL || (zi == 0 && n == 1) || (if (n == 1) zi > 0 && stars(zi - 1, 10) > 0 else stars(zi, n - 1) > 0)
    fun totalStars() = camp.values.sum()
    fun endlessUnlocked() = UNLOCK_ALL || stars(0, 10) > 0
    fun unlocked(code: String) = UNLOCK_ALL || code.split("-").let { stars(it[0].toInt(), it[1].toInt()) > 0 }
    fun nextLevel(): Pair<Int, Int> { for (zi in 0 until 5) for (n in 1..10) if (levelUnlocked(zi, n) && stars(zi, n) == 0) return zi to n; return 4 to 10 }
}
class LifeStats { var kills = 0; var bosses = 0; var elites = 0; var puffers = 0; var crits = 0; var runs = 0; var cards = 0; var time = 0.0; var flashes = 0; var dailyDone = 0
    var noScratch10 = false; var allTurrets = false; val by = HashMap<String, Int>() }

/** La investigación pesa un 28% menos desde que existe el Arsenal. */
const val RESEARCH_W = 0.72

val LEVEL_WAVES = intArrayOf(5, 6, 6, 7, 7, 8, 8, 9, 9, 10)
val LEVEL_START = intArrayOf(1, 2, 4, 6, 8, 10, 12, 14, 17, 20)
private val PEARL_CURVE = intArrayOf(0, 0, 16, 37, 62, 106, 160, 253, 383, 566, 743, 960, 1177, 1570, 1872, 2308, 2949, 3542, 4414, 5254, 6285, 6985)
private val LEVEL_PEARL_MULT = doubleArrayOf(1.0, 1.55, 2.2, 1.75, 1.3, 1.15, 1.0, 1.0, 0.5, 0.9)
fun levelPearls(n: Int) = Math.round(LEVEL_PEARL_MULT[n - 1] * (PEARL_CURVE.getOrElse(LEVEL_START[n - 1]) { 0 })).toInt()
fun starsFor(r: Double) = if (r >= 0.7) 3 else if (r >= 0.35) 2 else 1

class LevelInfo(val zi: Int, val n: Int, val start: Int, val waves: Int, val boss: Boolean, val g: Int)

class Game(
    val save: Save,
    val zone: Zone,
    val emit: (GEvent, Int) -> Unit = { _, _ -> },
    val spawnR: () -> Double = { 260.0 },
    level: Pair<Int, Int>? = null,
    seed: Long? = null,
    val daily: Boolean = false,
    private val rnd: java.util.Random = java.util.Random(),
    mode: Mode? = null,
    gearOpt: Loadout? = null,
    trial: Pair<String, Int>? = null,
) {
    val lv = HashMap<String, Int>()
    val bl = HashMap<String, Int>()
    val perm: Map<String, Int> = if (daily) emptyMap() else save.perm
    var st: Stats
    var hp: Double
    var shield = 0.0
    var pearls: Int
    var coral = 0.0
    var wave = 0
    var enemies = ArrayList<Enemy>()
    var bolts = ArrayList<Bolt>()
    var fireballs = ArrayList<Fireball>()
    var taps = TAP_MAX.toDouble(); var tapT = 0.0; var poisonT = 0.0; var poisonDps = 0.0; var dim = 0
    val seenRun = HashSet<EType>()
    var nets = ArrayList<Net>()
    var fx = ArrayList<Fx>()
    var texts = ArrayList<Txt>()
    var hazards = ArrayList<Hazard>()
    var aim = Aim.CERCA
    var mod: ModDef? = null
    var cd = 0.0; var lamp = 0.0; var hurtT = 0.0; var shake = 0.0; var t = 0.0; var over = false
    var state = State.PAUSE
    var pauseT = 1.0
    var queue = ArrayDeque<EType>()
    var spawnT = 0.0
    var waveTotal = 1
    /** Asedio: barcos que escaparon y vuelven (con uno más) dentro de t segundos. */
    class Back(var t: Double, var n: Int)
    var siegeBack = ArrayList<Back>()
    var escaped = 0
    /** Mitad del ancho y alto visibles (unidades del juego); la pone FaroGame. */
    var viewHalf: () -> DoubleArray = { doubleArrayOf(spawnR(), spawnR()) }
    var waveDone = 0
    var current = 0.0
    var flashCd = 4.0
    var lightning = 0.0
    var nextLightning = 6.0
    var bolt: List<Pair<Double, Double>> = emptyList()
    var cardOpts: List<Blessing> = emptyList()
    var rerolls: Int
    var revived = false
    var frostT = 18.0; var frozen = 0.0; private var frostWarned = false
    var eruptT = 10.0
    val tcd = doubleArrayOf(0.0, 2.0, 1.0) // tA, tR, tN
    val tAim = doubleArrayOf(-2.4, -0.7)
    var slamT = 0.0
    val tFire = doubleArrayOf(0.0, 0.0)
    var tapsUsed = 0; var combo = 0; var comboT = 0.0; var bestCombo = 0
    var kills = 0; var crits = 0; var buys = 0; var bosses = 0; var flashes = 0; var earned = 0; var elites = 0; var puffers = 0; var cards = 0
    var hpLost10 = 0.0
    var pearlsEarned = 0; var pearlsSpent = 0
    val pearlsStart: Int
    val seed: Long = seed ?: (Math.random() * 1e9).toLong()
    var level: LevelInfo? = null
    var won = false
    val mode: Mode = if (trial != null) Mode.PRUEBA else if (level != null) Mode.CAMPAIGN else mode ?: Mode.ENDLESS
    // Escolta / Travesía
    var ship: Ship? = null; var deliveries = 0; var voyage = 0.0
    var pickups = ArrayList<Pickup>()
    var pickT = 3.0; var found = 0; var chests = 0
    // Costa
    val slots = COSTA.slotX.map { Slot(it) }
    var plan: Plan? = null
    var costaXs = ArrayDeque<Double>()
    var volleyCd = 6.0
    var shells = ArrayList<Shell>()
    // Buque y herramientas
    var fleet: Fleet? = null; var fleetAt = -1.0; var fleetCd = FLEET.first
    val gear: Loadout = if (daily) Loadout() else gearOpt ?: loadoutOf(save.gear, levelOf(save.xp).lv)
    var gb = gearBonus(this.gear)
    var cb = if (daily) Bonus() else collBonus(save.coll, save.skin, save.beam, save.achFx)
    val toolCds = HashMap<String, Double>()
    var spareLife = false
    val killsBy = HashMap<EType, Int>()
    val drops = ArrayList<String>()
    var trial: Trial? = null
    private var miniPending = 0
    private var nid = 1
    private var wr = Mulberry(0)
    private var rerollCount = 0
    private val rr get() = rnd.nextDouble()

    val fleetOk get() = mode != Mode.COSTA && mode != Mode.TRAVESIA && gear.tools.containsKey("buque")
    val toolList: List<String> get() = if (mode == Mode.COSTA) emptyList() else gear.tools.keys.filter { it != "buque" || mode != Mode.TRAVESIA }
    fun toolMax(id: String) = toolCd(id, gear.tools[id] ?: 1)
    fun callFleet(): Boolean {
        if (!fleetOk || over || fleet != null || fleetCd > 0) return false
        fleetAt = t; fleetCd = toolMax("buque"); toolCds["buque"] = fleetCd
        return true
    }
    fun useTool(id: String, x: Double = 0.0, y: Double = -120.0): Boolean {
        if (over || id !in toolList) return false
        if (id == "buque") return callFleet()
        if ((toolCds[id] ?: 0.0) > 0) return false
        val Pw = toolPow(gear.tools[id] ?: 1); val T = TOOLS[id]!!
        when (id) {
            "andanada" -> {
                for (i in 0 until T.n) {
                    val jx = (rr - 0.5) * 46; val jy = (rr - 0.5) * 30; val fly = 0.6 + hypot(x, y) / 700
                    shells.add(Shell((i - 2.5) * 6, -12.0, x + jx, y + jy, -i * 0.1, fly, T.R, st.dmg * T.dmg * Pw, "volley"))
                }
                fx.add(Fx("cannon", 0.0, -12.0, 0.0, 0.0, 0.4, 0.4, "big", 6.0).also { it.h = atan2(y + 12, x) })
                shake = max(shake, 0.12); emit(GEvent.VOLLEY, 0)
            }
            "barril" -> {
                shells.add(Shell(x, y, x, y, 0.0, T.fuse, T.R, st.dmg * T.dmg * Pw, "barrel"))
                fx.add(Fx("splash", x, y, 0.0, 0.0, 0.5, 0.5, "#bfe8ff", 12.0)); emit(GEvent.NET, 0)
            }
            "red" -> {
                nets.add(Net(x, y, T.R, 0.35, T.hold * Pw))
                fx.add(Fx("netfly", 0.0, -10.0, 0.0, 0.0, 0.35, 0.35, "#e8d9b0", T.R).also { it.tx = x; it.ty = y }); emit(GEvent.NET, 0)
            }
        }
        toolCds[id] = toolMax(id)
        return true
    }

    init {
        for (id in this.gear.tools.keys) toolCds[id] = TOOLS[id]?.first ?: 10.0
        if (this.gear.tools.containsKey("buque")) fleetCd = TOOLS["buque"]!!.first
        spareLife = this.gear.prov == "llama"
        for (d in DEFS) lv[d.id] = 0
        for (b in BLESSINGS) bl[b.id] = 0
        for ((id, n) in this.gear.cards) { val b = BLESSINGS.firstOrNull { it.id == id }; if (b != null) bl[id] = min(b.max, n) }
        if ((perm["turret"] ?: 0) > 0) lv["tA"] = 1
        rerolls = perm["reroll"] ?: 0
        st = stats()
        hp = st.hp
        pearls = 20 + Math.round(25 * (perm["start"] ?: 0) * RESEARCH_W).toInt()
        if (this.mode == Mode.AGUANTE) {
            val Lf = levelOf(save.xp).lv; val base = min(12, 2 + floor(Lf * 0.7).toInt())
            for (k in listOf("dmg", "spd", "hp", "rep", "cc", "rng", "arm", "bar")) lv[k] = base
            for (k in listOf("cf", "chain", "vamp", "thorn", "fcd")) lv[k] = base / 2
            if (Lf >= 3) lv["tA"] = 1 + Lf / 5
            if (Lf >= 6) lv["tN"] = 1 + Lf / 8
            st = stats(); hp = st.hp
        }
        if (this.mode == Mode.TRAVESIA) { lv["dmg"] = 2; lv["spd"] = 2; lv["hp"] = 2; st = stats(); hp = st.hp }
        if (this.mode == Mode.COSTA) { val s0 = slots[0]; s0.open = true; s0.w = Wpn.CANON; s0.lv = 1; pearls += 15; pauseT = 5.0; plan = costaPlan(1) }
        if (this.mode == Mode.ESCOLTA) ship = Ship(0.0, 0.0, 0.0, 0.0, "gap", 4.0, 0.0, 0, 0.0)
        if (level != null) {
            val (zi, n) = level
            this.level = LevelInfo(zi, n, LEVEL_START[n - 1], LEVEL_WAVES[n - 1], n == LEVEL_WAVES.size, zi * 10 + n)
            wave = LEVEL_START[n - 1] - 1
            pearls += levelPearls(n)
            pauseT = if (pearls > 60) 6.0 else 1.2
        }
        if (trial != null) {
            val f = faroDef(trial.first)
            if (f?.trial != null) {
                val sp = trialSpec(f, trial.second)
                this.trial = Trial(trial.first, trial.second, sp.type, sp.n, sp.hpMin, sp.bossMini)
                this.level = LevelInfo(sp.zi, 4 + trial.second, sp.start, sp.waves, true, 50)
                wave = sp.start - 1
                pearls += Math.round(0.8 * pearlsAt(sp.start)).toInt()
                pauseT = 6.0
            }
        }
        if (this.gear.prov == "cofre") pearls = if (level != null) Math.round(pearls * 1.3).toInt() else pearls + 60
        pearlsStart = pearls
    }

    private fun Q(k: String) = (perm[k] ?: 0) * RESEARCH_W
    private fun B(k: String) = (bl[k] ?: 0).toDouble()

    fun stats(l: Map<String, Int> = lv): Stats {
        val G = gb; val C = cb
        fun v(k: String) = (l[k] ?: 0).toDouble()
        val a = v("arm") * 0.04
        val dmg = (12 + 3.5 * v("dmg")) * (1 + 0.1 * Q("dmg")) * (1 + G.dmg) * (1 + C.dmg)
        val tm = (1 + 0.4 * B("torretas")) * (1 + G.tur) * (1 + C.tur)
        fun turret(lvl: Double, k: Double) = if (lvl > 0) dmg * k * (1 + 0.35 * (lvl - 1)) * tm else 0.0
        return Stats(
            dmg = dmg,
            spd = (1.2 + 0.1 * v("spd")) * (1 + 0.05 * Q("spd")) * (1 + 0.2 * B("furia")) * (1 + G.spd) * (1 + C.spd),
            cc = min(0.75, 0.02 + 0.02 * v("cc") + 0.02 * Q("pcrit") + G.cc + C.cc),
            cf = 1.5 + 0.12 * v("cf") + C.cf,
            rng = min(340.0, 200 + 12 * v("rng")) * (1 + 0.2 * B("gigante")) * (1 + G.rng) * (1 + C.rng),
            chain = min(0.8, 0.07 * v("chain") + 0.2 * B("prisma") + C.chain),
            twin = min(0.7, 0.05 * Q("twin") + 0.2 * B("doble")),
            hp = (120 + 16 * v("hp")) * (1 + 0.1 * Q("hull")) * max(0.5, 1 - 0.15 * B("avaricia")) * (1 + G.hp) * (1 + C.hp),
            rep = 0.3 * v("rep") + 0.3 * Q("prep") + G.rep + C.rep,
            arm = min(0.75, a / (1 + a) + 0.12 * B("coral") + G.arm + C.arm),
            bar = 10 * v("bar") + 15 * Q("pbar") + 30 * B("escudo") + (if (gear.prov == "sacos") 40 else 0),
            thorn = 0.4 * v("thorn"),
            vamp = 0.5 * v("vamp") + 1.5 * B("vampiro"),
            pk = (1 + 0.12 * v("pk")) * (1 + 0.1 * Q("pearl")) * (1 + 0.35 * B("avaricia")) * (1 + G.pk) * (1 + C.pk),
            pw = 3 * v("pw") * (1 + 0.1 * Q("pearl")),
            int = min(0.25, 0.02 * v("int") + 0.01 * Q("interest")),
            ck = (1 + 0.15 * v("ck")) * (1 + 0.1 * Q("coral")) * (1 + C.ck),
            cw = 0.2 * v("cw") * (1 + 0.1 * Q("coral")),
            fcd = 25 * 0.92.pow(Q("flash")) * max(0.5, 1 - 0.06 * v("fcd")) * max(0.5, 1 - G.fcd) * max(0.5, 1 - C.fcd),
            tA = turret(v("tA"), 1.1), tR = turret(v("tR"), 0.35), tN = turret(v("tN"), 0.7),
            tap = dmg * (0.8 + 0.25 * v("tap")) * (1 + G.tap) * (1 + C.tap),
            tapCd = max(0.35, 0.75 - 0.04 * v("tap")),
        )
    }

    private fun refresh() {
        val old = st.hp
        st = stats()
        if (st.hp > old) hp += st.hp - old
        hp = min(hp, st.hp)
    }

    val flashMax get() = st.fcd
    val range get() = st.rng * (if (mod?.id == "niebla") 0.65 else 1.0) * (if (zone.mech == Mech.DARK) 0.85 else 1.0)

    fun cost(id: String): Int {
        val d = DEFS.first { it.id == id }
        return ceil(d.base * (if (d.tab == 3) 1.6 else 1.3).pow(lv[id]!!.toDouble())).toInt()
    }
    fun preview(id: String): Stats = stats(lv + (id to (lv[id]!! + 1)))

    fun isOpen(id: String): Boolean {
        val d = DEFS.firstOrNull { it.id == id } ?: return false
        if (mode == Mode.AGUANTE || mode == Mode.TRAVESIA) return false
        if (mode == Mode.COSTA) return id !in setOf("tA", "tR", "tN", "chain")
        if (mode == Mode.ESCOLTA || mode == Mode.ASEDIO) return true
        val lvl = level
        return lvl == null || d.at <= lvl.g || lv[id]!! > 0
    }
    val shownWave get() = level?.let { max(1, wave - it.start + 1) } ?: wave
    val lastWave get() = level?.let { it.start + it.waves - 1 } ?: if (mode == Mode.ASEDIO) MR.asedioWaves else if (mode == Mode.COSTA) MR.costaWaves else Int.MAX_VALUE
    val totalWaves get() = level?.waves ?: if (mode == Mode.ASEDIO) MR.asedioWaves else if (mode == Mode.COSTA) MR.costaWaves else 0
    val zoneIndex get() = max(0, ZONES.indexOfFirst { it.id == zone.id })
    fun skipPrep() { if (state == State.PAUSE && pauseT > 0.3) pauseT = 0.3 }

    fun buy(id: String): Boolean {
        if (over || state == State.CARDS || !isOpen(id)) return false
        if (!pay(cost(id))) return false
        lv[id] = lv[id]!! + 1
        refresh()
        flashCd = min(flashCd, st.fcd)
        buys++
        emit(GEvent.BUY, 0)
        return true
    }

    /** Las perlas solo salen por aquí (mejoras y huecos). */
    private fun pay(c: Int): Boolean {
        if (pearls < c) return false
        pearls -= c; pearlsSpent += c
        return true
    }
    private fun gain(n: Number) { val k = max(0, Math.round(n.toDouble()).toInt()); pearls += k; pearlsEarned += k }

    /* ---------- Costa: huecos y armas ---------- */
    fun slotAvail(i: Int) = mode == Mode.COSTA && !slots[i].open && wave >= COSTA.slotWave[i]
    fun openCost(i: Int, w: Wpn) = COSTA.slotCost[i] + weaponInfo(w).cost
    fun upCost(i: Int): Int { val s = slots[i]; val w = s.w ?: return Int.MAX_VALUE; return if (s.lv < COSTA.maxLv) ceil(weaponInfo(w).up * 1.5.pow(s.lv - 1.0)).toInt() else Int.MAX_VALUE }
    fun openSlot(i: Int, w: Wpn): Boolean {
        if (over || !slotAvail(i) || !pay(openCost(i, w))) return false
        val s = slots[i]; s.open = true; s.w = w; s.lv = 1; s.cd = 0.4
        buys++
        fx.add(Fx("ring", s.x, COSTA.gunY, 0.0, 0.0, 0.5, 0.5, "#ffe9a8")); emit(GEvent.BUY, 0)
        return true
    }
    fun needsBranch(i: Int) = slots[i].let { it.open && it.lv == 3 && it.br == 0 }
    fun upSlot(i: Int, br: Int = 0): Boolean {
        val s = slots[i]
        if (over || !s.open || s.lv >= COSTA.maxLv) return false
        if (needsBranch(i) && br == 0) return false
        if (!pay(upCost(i))) return false
        if (needsBranch(i)) s.br = br
        s.lv++; buys++
        fx.add(Fx("ring", s.x, COSTA.gunY, 0.0, 0.0, 0.5, 0.5, "#ffe9a8")); emit(GEvent.BUY, 0)
        return true
    }
    class WStat(var dmg: Double, var rate: Double, var range: Double, var R: Double, var n: Int)
    fun weaponStat(w: Wpn, lvl: Int, br: Int = 0): WStat {
        val L1 = lvl - 1.0; val sm = st.spd / 1.2; val rm = st.rng / 200
        val o = when (w) {
            Wpn.CANON -> WStat(st.dmg * 2.1 * (1 + 0.5 * L1), 0.5 * sm * (1 + 0.04 * L1), 270 * rm, 0.0, 1)
            Wpn.BALLESTA -> WStat(st.dmg * 0.55 * (1 + 0.4 * L1), 1.6 * sm * (1 + 0.04 * L1), 300 * rm, 0.0, if (lvl >= 3) 2 else 1)
            Wpn.MORTERO -> WStat(st.dmg * 2.6 * (1 + 0.5 * L1), 0.28 * sm * (1 + 0.04 * L1), 290 * rm, 40.0 + 4 * lvl, 1)
            Wpn.LUZ -> WStat(st.dmg * 1.3 * (1 + 0.4 * L1), 1.0, 230 * rm, 30.0 + 3 * lvl, 1 + lvl / 2)
        }
        if (w == Wpn.CANON && br == 1) { o.dmg *= 1.9; o.rate *= 0.7; o.R = 26.0 }
        if (w == Wpn.CANON && br == 2) { o.dmg *= 0.55; o.n = 3 }
        if (w == Wpn.BALLESTA && br == 1) { o.dmg *= 2.3; o.rate *= 0.55 }
        if (w == Wpn.BALLESTA && br == 2) { o.dmg *= 0.7; o.rate *= 1.6; o.n += 1 }
        if (w == Wpn.LUZ && br == 2) { o.dmg *= 2; o.R *= 0.8 }
        if (br > 0 && lvl >= COSTA.maxLv) {
            if (w == Wpn.CANON && br == 1) o.R = 36.0
            if (w == Wpn.CANON && br == 2) o.n = 5
            if (w == Wpn.BALLESTA && br == 2) o.n += 1
            if (w == Wpn.MORTERO && br == 1) o.R *= 1.2
            if (w == Wpn.LUZ && br == 2) o.n += 1
        }
        return o
    }
    fun weakMul(w: Wpn, br: Int, e: Enemy): Double {
        if (e.type == EType.MEGA) return 1.0
        val k = if (e.type == EType.MEGAGUN) MEGA_KIND[MEGA.guns[e.gun!!.i].k]!! else e.bp?.let { EPIC[PART_KIND[it.kind]]!!.part } ?: e.kr?.let { if (it.kind != "kraken") EPIC[it.kind]!!.body else null } ?: costaKind(e.type)
        if (w == Wpn.BALLESTA && br == 1 && k == CKind.ARMOR) return 1.1
        return WEAK[w]!![k]!!
    }
    private fun hitW(e: Enemy, d: Double, w: Wpn, br: Int, crit: Boolean, show: Boolean = true): Double {
        val m = weakMul(w, br, e); val dealt = damage(e, d * m, w == Wpn.BALLESTA && br == 1, if (w == Wpn.LUZ) "area" else "turret")
        if (show && dealt > 0.5) {
            val big = crit || m > 1.2
            text(e.x + (rr - 0.5) * 10, e.y - 12, Math.round(dealt).toString() + (if (crit) "!" else ""), if (m > 1.2) "#ffe27a" else if (m < 0.8) "#9aa3b2" else "#e6fbff", big, if (big) 0.7 else 0.45)
        }
        val sl = slots.firstOrNull { it.w == w }
        if (sl != null && t - sl.say > 3 && (m > 1.2 || m < 0.6) && !e.dead) {
            sl.say = t
            text(e.x, e.y - 26, if (m > 1.2) t("¡EFICAZ!") else t("RESISTE"), if (m > 1.2) "#ffe27a" else "#9aa3b2", true, 0.9)
        }
        return dealt
    }

    /** Planea la oleada w de la Costa con su propia semilla. */
    private fun costaPlan(w: Int): Plan {
        val kw = wave; val kr = wr
        wave = w; wr = Mulberry(seed + w * 7919L + 13)
        val n = floor(5 + w * 1.5).toInt(); val q = ArrayList<EType>()
        val kinds = listOf(CKind.ARMOR, CKind.FAST, CKind.SWARM)
        val theme = if (w >= 3 && w != lastWave && w !in MEGA.waves) kinds[(w + floor(wr.next() * 3).toInt()) % 3] else null
        fun one(): EType {
            if (theme != null && wr.next() < 0.7) { val pool = KIND_POOL[theme]!!.filter { it != EType.PIRATE || w >= 2 }; return pool[floor(wr.next() * pool.size).toInt()] }
            return pick()
        }
        if (w == lastWave) { q.add(EType.BOSS); repeat(n / 3) { q.add(one()) } } else repeat(n) { q.add(one()) }
        if (w in MEGA.waves) { q.clear(); q.add(EType.MEGA) }
        val xs = q.map { (wr.next() * 2 - 1) * (COSTA.half + 25) }
        val rng = wr
        wave = kw; wr = kr
        return Plan(w, q, xs, rng, theme)
    }
    /** Lo que trae la próxima oleada por clase (aviso entre oleadas). */
    /** Aviso de la Costa: qué trae la próxima oleada por clase (cuántas, qué criaturas), la clase temática y si hay jefe. */
    class Preview(val w: Int, val c: Map<CKind, Int>, val types: Map<CKind, Map<EType, Int>>, val theme: CKind?, val boss: Boolean)
    fun costaPreviewFull(): Preview? {
        val p = plan ?: return null
        if (mode != Mode.COSTA || state != State.PAUSE) return null
        val c = HashMap<CKind, Int>(); val types = HashMap<CKind, HashMap<EType, Int>>()
        for (ty in p.q) { val k = costaKind(ty); c[k] = (c[k] ?: 0) + (if (ty == EType.SARDINE) 4 else 1); val m = types.getOrPut(k) { HashMap() }; m[ty] = (m[ty] ?: 0) + 1 }
        return Preview(p.w, c, types, p.theme, p.q.any { it == EType.BOSS || it == EType.CAPTAIN || it == EType.MEGA })
    }
    fun costaPreview(): Map<CKind, Int>? {
        val p = plan ?: return null
        if (mode != Mode.COSTA || state != State.PAUSE) return null
        val c = HashMap<CKind, Int>()
        for (ty in p.q) { val k = costaKind(ty); c[k] = (c[k] ?: 0) + (if (ty == EType.SARDINE) 4 else 1) }
        return c
    }
    val costaArrows: List<Pair<Double, CKind>> get() {
        if (mode != Mode.COSTA) return emptyList()
        val p = plan
        if (state == State.PAUSE && p != null) return p.xs.take(4).mapIndexed { i, x -> x to costaKind(p.q[i]) }
        if (state == State.SPAWN) return costaXs.take(3).mapIndexed { i, x -> x to costaKind(queue.elementAtOrElse(i) { EType.CRAB }) }
        return emptyList()
    }
    val earlyBonus get() = if (mode == Mode.COSTA && state == State.PAUSE && wave >= 1) ceil(max(0.0, pauseT - 0.3) * COSTA.early * (1 + wave * 0.15)).toInt() else 0
    fun callEarly(): Int {
        if (mode != Mode.COSTA || state != State.PAUSE || over || pauseT <= 0.3) return 0
        val b = earlyBonus
        if (b > 0) { gain(b); text(0.0, -95.0, "+" + b + L(" perlas por valentía", " pearls for bravery"), "#ffe27a", true, 1.2) }
        pauseT = 0.0; emit(GEvent.EARLY, 0)
        return b
    }
    fun volley(x: Double, y: Double): Boolean {
        if (mode != Mode.COSTA || over || volleyCd > 0) return false
        val guns = slots.filter { it.open && it.w != null && it.w != Wpn.LUZ }
        if (guns.isEmpty()) return false
        for ((i, s) in guns.withIndex()) {
            val W = weaponStat(s.w!!, s.lv, s.br); val d = W.dmg * W.n * COSTA.volleyDmg * (if (s.w == Wpn.BALLESTA) 1.3 else 1.0)
            val jx = (rr - 0.5) * 36; val jy = (rr - 0.5) * 22; val fly = 0.55 + hypot(x - s.x, y) / 900
            shells.add(Shell(s.x, COSTA.gunY, x + jx, y + jy, -i * 0.09, fly, 34.0, d, "volley"))
            s.fire = 0.22; s.aim = atan2(y - COSTA.gunY, x - s.x)
            fx.add(Fx("cannon", s.x, COSTA.gunY, 0.0, 0.0, 0.35, 0.35, "", 14.0).also { it.h = s.aim })
        }
        volleyCd = COSTA.volleyCd; shake = max(shake, 0.12); emit(GEvent.VOLLEY, 0)
        return true
    }

    fun cycleAim() { aim = Aim.entries[(aim.ordinal + 1) % Aim.entries.size] }
    val allTurrets get() = lv["tA"]!! > 0 && lv["tR"]!! > 0 && lv["tN"]!! > 0

    /* ---------- Cartas ---------- */
    /** Solo para capturas: abre la elección de bendición. */
    fun testGain(n: Int) = gain(n)
    fun testCards() { rerolls = max(rerolls, 1); bl["fuego"] = 1; dealCards(); state = State.CARDS }
    private fun dealCards() {
        val r = Mulberry(seed * 7 + wave * 13L + rerollCount * 101L)
        val n = if ((perm["cards"] ?: 0) > 0) 4 else 3
        val pool = BLESSINGS.filter { bl[it.id]!! < it.max }.toMutableList()
        val out = ArrayList<Blessing>()
        while (out.size < n && pool.isNotEmpty()) out.add(pool.removeAt(floor(r.next() * pool.size).toInt()))
        cardOpts = out
    }
    fun reroll(): Boolean {
        if (state != State.CARDS || rerolls <= 0) return false
        rerolls--; rerollCount++; dealCards(); return true
    }
    fun pickCard(id: String) {
        if (state != State.CARDS) return
        BLESSINGS.firstOrNull { it.id == id } ?: return
        bl[id] = bl[id]!! + 1; cards++
        if (id == "cofre") { val p = 40 + wave * 14; gain(p); text(0.0, -95.0, "+$p" + L(" perlas", " pearls"), "#8fe9ff", true, 1.4) }
        refresh()
        if (id == "escudo") shield = st.bar
        cardOpts = emptyList(); state = State.PAUSE; pauseT = 0.8
    }

    fun useFlash(): Boolean {
        if (over || flashCd > 0 || state == State.CARDS) return false
        flashCd = st.fcd; flashes++; frozen = 0.0; for (sl in slots) sl.ice = 0.0 // el Destello derrite el hielo
        for (e in enemies.toList()) {
            if (e.dead) continue
            val d = hypot(e.x, e.y)
            if (d > 240) continue
            damage(e, st.dmg * 4 * (if (e.type == EType.BOSS) 0.4 else 1.0), true, "area")
            if (e.type == EType.SEAL) e.under = false
            e.stun = if (e.type == EType.BOSS) 0.6 else 1.6
            if (d > 1 && e.type != EType.BOSS) { if (mode == Mode.COSTA) e.y -= 28 else { e.x += e.x / d * 28; e.y += e.y / d * 28 } }
        }
        fx.add(Fx("nova", 0.0, 0.0, 0.0, 0.0, 0.6, 0.6, "#fff3b0"))
        shake = max(shake, 0.18); emit(GEvent.FLASH, 0)
        return true
    }

    fun fireballPos(f: Fireball): Triple<Double, Double, Double> {
        val k = f.t / f.max
        return Triple(f.sx + (f.tx - f.sx) * k, f.sy + (f.ty - f.sy) * k, sin(k * PI) * 55)
    }

    fun tapAt(x: Double, y: Double): String {
        if (over || state == State.CARDS) return "miss"
        for (p in pickups) if ((p.x - x).pow(2) + (p.y - y).pow(2) < 26 * 26) { collect(p); return "pickup" }
        for (f in fireballs) {
            val (px, py, h) = fireballPos(f)
            if ((px - x).pow(2) + (py - h - y).pow(2) < 22 * 22) {
                f.gone = true
                burst(px, py - h, "#ffb35c", 10, 90.0)
                text(px, py - h - 8, if (f.ball) t("¡DESVIADO!") else t("¡APAGADA!"), "#ffd2a0", false, 0.7)
                emit(GEvent.TAP, 0)
                return "ball"
            }
        }
        var best: Enemy? = null; var bd = Double.POSITIVE_INFINITY
        for (e in enemies) {
            if (e.dead || ((e.type == EType.MEGAGUN || e.type == EType.MEGA || e.type == EType.CAPGUN || e.type == EType.TENTACLE || e.type == EType.BPART || e.cap != null || e.kr != null) && hidden(e))) continue
            val d = hypot(e.x - x, e.y - y)
            if (d < e.r + (if (e.type == EType.BOSS) 8 else 16) && d < bd) { bd = d; best = e }
        }
        if (best == null) { fx.add(Fx("tap", x, y, 0.0, 0.0, 0.3, 0.3, "rgba(220,240,255,.5)", 6.0)); emit(GEvent.TAPMISS, 0); return "miss" }
        if (taps < 1) { fx.add(Fx("tap", x, y, 0.0, 0.0, 0.3, 0.3, "rgba(255,120,120,.6)", 6.0)); emit(GEvent.TAPMISS, 0); return "empty" }
        taps -= 1; tapsUsed++
        val e = best
        if (e.type == EType.NARWHAL && e.mode == 1) { e.mode = 0; e.chargeT = 0.0; e.stun = 1.6; text(e.x, e.y - 16, t("¡ATURDIDO!"), "#fff3b0", true, 0.8) }
        if (e.type == EType.SEAL && e.under) { e.under = false; e.phase = 2.2; e.stun = max(e.stun, 0.8) }
        val dealt = damage(e, st.tap, true, "tap")
        fx.add(Fx("tap", e.x, e.y, 0.0, 0.0, 0.35, 0.35, "#ffffff", e.r))
        burst(e.x, e.y, "#e6fbff", 5, 70.0)
        if (dealt > 0 && !e.dead) text(e.x + 8, e.y - 12, Math.round(dealt).toString(), "#e6fbff", false, 0.5)
        emit(GEvent.TAP, 0)
        return "hit"
    }

    /** Se rindió desde la pausa: sin animación de derrota. */
    var quit = false
    fun abandon() { if (!over) { revived = true; quit = true; gameOver() } }
    private fun siegeLate() = 1 + SIEGE.late * max(0, wave - SIEGE.lateFrom)

    /* ---------- Oleadas ---------- */
    private fun startWave() {
        val w = wave
        val lvl = level
        val boss = if (lvl != null) lvl.boss && w == lastWave else if (mode == Mode.ASEDIO || mode == Mode.COSTA) w == lastWave else if (mode == Mode.ENDLESS) w % 10 == 0 else w % 10 == 0 && mode != Mode.TRAVESIA
        wr = Mulberry(seed + w * 7919L)
        mod = null
        val megaWave = mode == Mode.COSTA && w in MEGA.waves
        if (!boss && !megaWave && w >= 6 && (w >= 15 || wr.next() < 0.45)) {
            val pool = MODS.filter { (!it.good || wr.next() < 0.35) && (w >= 11 || it.id != "marea") }
            mod = pool[floor(wr.next() * pool.size).toInt()]
        }
        var n = floor((5 + w * 1.5) * (1 + 0.1 * zoneIndex)).toInt()
        if (mod?.id == "marea") n = floor(n * 1.4).toInt()
        val q = ArrayList<EType>()
        if (boss) { q.add(if (mode == Mode.ASEDIO) EType.CAPTAIN else EType.BOSS); repeat(n / 3) { q.add(pick()) } }
        else repeat(n) { q.add(pick()) }
        if (megaWave) q.add(EType.MEGA)
        val T = trial
        if (T != null) {
            for (i in q.indices) if (q[i] != EType.BOSS && wr.next() < 0.38) q[i] = T.type
            if (boss && T.mini) { val bi = q.indexOf(EType.BOSS); if (bi >= 0) q[bi] = T.type; miniPending = 1 }
        }
        current = wr.next() * PI * 2
        if (mode == Mode.COSTA) {
            val p = plan?.takeIf { it.w == w } ?: costaPlan(w)
            q.clear(); q.addAll(p.q)
            costaXs = ArrayDeque(p.xs)
            plan = if (w < lastWave) costaPlan(w + 1) else null
            wr = p.rng
        }
        queue = ArrayDeque(q)
        waveTotal = q.sumOf { (if (it == EType.SARDINE) 4 else 1).toInt() }
        waveDone = 0; spawnT = 0.4; state = State.SPAWN
        shield = st.bar
        emit(if (boss) GEvent.BOSS else GEvent.WAVE, w)
    }

    private fun pick(): EType {
        if ((mode == Mode.ASEDIO || mode == Mode.COSTA) && wr.next() < 0.5) return if (wave >= 2 && wr.next() < 0.4) EType.PIRATE else EType.RAIDER
        val zi = zoneIndex
        val opts = ArrayList<Pair<EType, Double>>()
        for (r in TABLE) {
            if (r.home > zi) continue
            val from = if (r.home == zi || r.home == 0) r.minW else max(2, r.minW - 3)
            if (wave >= from) opts.add(r.type to (if (r.home == zi && r.home > 0) r.wt * 1.3 else r.wt))
        }
        var tot = 0.0; for (o in opts) tot += o.second
        var x = wr.next() * tot
        for (o in opts) { x -= o.second; if (x <= 0) return o.first }
        return EType.CRAB
    }

    private fun scale(): Pair<Double, Double> {
        val w = wave
        var hs = 1.075.pow(w - 1.0) * 1.065.pow(max(0, w - 10).toDouble()) * 1.03.pow(max(0, w - 20).toDouble()) * zone.hp
        if (mod?.id == "caparazon") hs *= 1.35
        val lvl = level
        if (lvl != null) {
            hs *= 0.8
            hs *= 1 + 0.04 * min(7, lvl.n - 1)
            if (lvl.zi == 0 && lvl.n <= 3) hs /= DIFFICULTY.hp
        }
        if (gear.prov == "brea") hs *= 0.88
        if (mode == Mode.ASEDIO) hs *= 1.1 * (1 + MR.asedioHp * min(1.0, (w - 1.0) / (MR.asedioWaves - 1)).pow(2))
        if (mode == Mode.TRAVESIA) hs *= 1.2 * (1 + MR.travHp * min(1.0, voyage / MR.travTotal).pow(2))
        // Costa: cada mundo pesa menos que en la campaña
        if (mode == Mode.COSTA) hs *= (1 + (zone.hp - 1) * COSTA_WORLD) / zone.hp * (1 + COSTA.hp * min(1.0, (w - 1.0) / 14).pow(2))
        val zd = if (mode == Mode.COSTA) 1 + (zone.dmg - 1) * COSTA_WORLD else zone.dmg
        return hs * DIFFICULTY.hp to 1.05.pow(w - 1.0) * zd * DIFFICULTY.dmg
    }

    class Goal(val x: Double, val y: Double, val ship: Boolean)
    fun goal(e: Enemy): Goal {
        val s = ship
        if (e.toShip && s != null && mode == Mode.ESCOLTA && (s.phase == "in" || s.phase == "dock")) return Goal(s.x, s.y, true)
        if (mode == Mode.COSTA) return Goal(max(-COSTA.half, min(COSTA.half, e.x)), 0.0, false)
        return Goal(0.0, 0.0, false)
    }

    private fun make(type: EType, x: Double, y: Double, elite: Boolean = false): Enemy {
        val p = P[type]!!; val (hs, ds) = scale(); val w = wave
        val hpMul = if (type == EType.BOSS) 1.15.pow(w.toDouble()) * zone.hp * DIFFICULTY.hp else hs
        val em = if (elite) 3 else 1
        val e = Enemy(nid++, x, y, type, p.hp * hpMul * em, p.hp * hpMul * em,
            p.spd * (if (mod?.id == "frenesi") 1.3 else 1.0) * (0.92 + rr * 0.16),
            p.r * (if (elite) 1.3 else 1.0), p.dmg * ds * (if (elite) 1.5 else 1.0), p.rew * (if (elite) 3 else 1),
            p.stop, p.atk, rr * 0.5, p.armor * (1 + w * 0.12))
        e.elite = elite; e.wob = rr * 6; e.phase = rr * 3
        e.hd = if (mode == Mode.COSTA) PI / 2 else atan2(-y, -x)
        e.toShip = mode == Mode.ESCOLTA && type != EType.BOSS && rr < MR.aggro
        if (type == EType.LOBSTER) { e.shell = e.max * 0.7; e.shellMax = e.shell }
        if (type == EType.CAPTAIN) { e.hp = p.hp * 1.15.pow(w.toDouble()) * zone.hp * (if (mode == Mode.ASEDIO) SIEGE.capHp else 1.0); e.max = e.hp }
        if (mode == Mode.ASEDIO && type == EType.RAIDER) { e.hp *= siegeLate(); e.max = e.hp }
        if (mode == Mode.ASEDIO && type == EType.PIRATE) {
            e.hp *= SIEGE.shipHp * siegeLate(); e.max = e.hp; e.dmg *= SIEGE.shipDmg; e.spd *= SIEGE.shipSpd; e.atkRate *= SIEGE.shipRate
            val r = lRoute(); e.route = r; e.x = r.pts[0][0]; e.y = r.pts[0][1]
            e.hd = atan2(r.pts[1][1] - e.y, r.pts[1][0] - e.x)
        }
        if (type == EType.BOSS && epicHere) {
            // Jefe épico: emerge frente a la muralla (Costa) o frente al faro (campaña), al norte
            val kind = epicKind(); val costa = mode == Mode.COSTA
            val cr = if (kind == "kraken") KRAKEN.r else EPIC[kind]!!.r; val cyy = if (kind == "kraken") KRAKEN.stopY else EPIC[kind]!!.y
            val chp = if (kind == "kraken") KRAKEN.hp else EPIC[kind]!!.hp; val ccamp = if (kind == "kraken") KRAKEN.camp else EPIC[kind]!!.camp
            val cy = if (costa) cyy else -min(spawnR() * 0.56, 152.0) + (if (kind == "serpiente") 34 else 0)
            e.hp = if (costa) p.hp * hs * chp else e.max * ccamp * (if (mode == Mode.ENDLESS) EPIC_END else if (mode == Mode.PRUEBA) EPIC_TRIAL else 1.0); e.max = e.hp
            e.r = if (costa) cr else cr * (if (kind == "serpiente") 0.62 else 0.8); e.x = 0.0; e.y = cy; e.hd = PI / 2; e.summonT = 9.0
            e.kr = EpicState(kind, "enter", 0.0, 0.3, if (kind == "kraken") KRAKEN.ramEvery else EPIC[kind]!!.ramEvery, 0.0, 0, 0, cy, 4.0, 0.0, 0.0, EPX.shell.every, 0.0, EPX.dive.every, 0.0)
        }
        val T = trial
        if (miniPending > 0 && T != null && type == T.type) {
            miniPending--
            e.mini = true; e.elite = true; e.hp = e.max * 9; e.max = e.hp; e.r *= 1.6; e.dmg *= 2; e.rew *= 4; e.spd *= 0.8
            if (type == EType.LOBSTER) { e.shell = e.max * 0.7; e.shellMax = e.shell }
        }
        enemies.add(e)
        fx.add(Fx("splash", x, y, 0.0, 0.0, 0.45, 0.45, "#bfe8ff", e.r * 0.8))
        if (mode == Mode.ASEDIO && type == EType.CAPTAIN) {
            e.dmg *= SIEGE.capBall; e.atkRate *= SIEGE.capRate
            e.cap = CapState(0, 0.0, 0, SIEGE.guns)
            capPass(e)
            for (i in 0 until SIEGE.guns) { val gn = make(EType.CAPGUN, e.x, e.y); gn.hp = e.max * SIEGE.gunHp; gn.max = gn.hp; gn.cg = CapGun(e, i) }
            waveTotal += SIEGE.guns
        }
        return e
    }

    /* ---------- Asedio pirata ---------- */
    private fun lRoute(): Route {
        val vh = viewHalf(); val Rx = vh[0] + 45; val Ry = vh[1] + 45; val D = SIEGE.lane[0] + wr.next() * (SIEGE.lane[1] - SIEGE.lane[0])
        val sx = if (wr.next() < 0.5) -1 else 1; val sy = if (wr.next() < 0.5) -1 else 1
        val a = doubleArrayOf(sx * D, -sy * Ry); val c = doubleArrayOf(sx * D, sy * D); val b = doubleArrayOf(-sx * Rx, sy * D)
        return Route(if (wr.next() < 0.5) listOf(a, c, b) else listOf(b, c, a), 1)
    }
    private fun capPass(e: Enemy) {
        val vh = viewHalf(); val X = vh[0] + 55; val Y = vh[1] + 55; val D = SIEGE.capLane; val k = e.cap!!.side % 4
        val P2 = listOf(listOf(doubleArrayOf(-D, Y), doubleArrayOf(-D, -Y)), listOf(doubleArrayOf(-X, -D), doubleArrayOf(X, -D)), listOf(doubleArrayOf(D, -Y), doubleArrayOf(D, Y)), listOf(doubleArrayOf(X, D), doubleArrayOf(-X, D)))
        e.route = Route(P2[k], 1); e.x = P2[k][0][0]; e.y = P2[k][0][1]
        e.hd = atan2(P2[k][1][1] - e.y, P2[k][1][0] - e.x)
    }
    private fun followRoute(e: Enemy, dt: Double): Boolean {
        val r = e.route!!; val tx = r.pts[r.i][0]; val ty = r.pts[r.i][1]
        val dx = tx - e.x; val dy = ty - e.y; val d = hypot(dx, dy).let { if (it == 0.0) 1.0 else it }
        val sp = e.spd * dt * (if (e.slowT > 0) 0.5 else 1.0)
        if (d <= sp) { e.x = tx; e.y = ty; r.i++; return r.i >= r.pts.size }
        e.x += dx / d * sp; e.y += dy / d * sp
        var dh = atan2(dy, dx) - e.hd
        while (dh > PI) dh -= PI * 2; while (dh < -PI) dh += PI * 2
        e.hd += dh * min(1.0, dt * 3)
        e.wakeT -= dt
        if (e.wakeT <= 0) { e.wakeT = 0.35; fx.add(Fx("wake", e.x, e.y, 0.0, 0.0, 0.9, 0.9, "", e.r)) }
        return false
    }
    private fun broadside(e: Enemy, shots: Int): Boolean {
        val tg = goal(e)
        if (hypot(e.x - tg.x, e.y - tg.y) > max(200.0, range) + 10) return false
        for (i in 0 until shots) {
            val sp = (i - (shots - 1) / 2.0) * 16
            fireballs.add(Fireball(e.x, e.y, tg.x + sp, tg.y - 10 + abs(sp) * 0.3, -i * 0.12, 1.6, e.dmg, true, false))
        }
        fx.add(Fx("cannon", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "", e.r).also { it.h = atan2(tg.y - e.y, tg.x - e.x) })
        emit(GEvent.CANNON, 0)
        e.lungeT = 0.24
        return true
    }
    private fun siegeShip(e: Enemy, dt: Double) {
        e.atk -= dt * (if (e.slowT > 0) 0.6 else 1.0); e.lungeT = max(0.0, e.lungeT - dt)
        if (e.atk <= 0 && broadside(e, 1)) e.atk = e.atkRate
        if (!followRoute(e, dt)) return
        e.dead = true; escaped++
        siegeBack.add(Back(SIEGE.back, 2))
        waveTotal++
        text(0.0, -120.0, t("¡UN BARCO ESCAPÓ!"), "#ffb35c", true, 1.4)
        text(0.0, -98.0, t("Volverá con refuerzos"), "#ffd9a0", false, 1.4)
        emit(GEvent.ESCAPE, 0)
    }
    private fun siegeReturns(dt: Double) {
        for (b in siegeBack) b.t -= dt
        val ready = siegeBack.filter { it.t <= 0 }
        if (ready.isEmpty()) return
        var alive = enemies.count { !it.dead && it.type == EType.PIRATE }
        for (b in ready) {
            while (b.n > 0 && alive < SIEGE.maxShips) { make(EType.PIRATE, 0.0, 0.0); b.n--; alive++; b.t = 1.2 }
            if (b.n > 0) b.t = 2.0
        }
        siegeBack.removeAll { it.n <= 0 }
    }
    private fun captainUpdate(e: Enemy, dt: Double) {
        val c = e.cap!!
        if (c.gap > 0) { c.gap -= dt; if (c.gap <= 0) { capPass(e); text(0.0, -140.0, t("¡VUELVE EL CAPITÁN!"), "#ff8a5c", true, 1.2); emit(GEvent.CAPHORN, 0) }; return }
        e.atk -= dt * (if (e.slowT > 0) 0.6 else 1.0); e.lungeT = max(0.0, e.lungeT - dt)
        if (e.atk <= 0 && broadside(e, 1 + c.guns)) {
            e.atk = e.atkRate
            if (wr.next() < 0.3) { make(EType.RAIDER, e.x, e.y); waveTotal++ }
        }
        if (followRoute(e, dt)) { c.passes++; c.side++; c.gap = SIEGE.capGap; e.x = 99999.0; e.y = 99999.0 }
    }
    private fun capGunUpdate(e: Enemy) {
        val h = e.cg!!.hull
        if (h.dead) { e.dead = true; waveDone++; return }
        val at = SIEGE.gunAt[e.cg!!.i]; val f = at[0]; val sd = at[1]; val c = cos(h.hd); val sn = sin(h.hd)
        e.x = h.x + (c * f - sn * sd) * h.r; e.y = h.y + (sn * f + c * sd) * h.r
        e.hd = h.hd + (if (sd > 0) PI / 2 else -PI / 2)
    }
    private fun killCapGun(e: Enemy) {
        val h = e.cg!!.hull
        h.cap?.let { it.guns = max(0, it.guns - 1) }
        waveDone++
        val pr = max(1, Math.round(e.rew * st.pk * (1 + 0.06 * (wave - 1))).toInt())
        gain(pr); kills++
        text(e.x, e.y - 10, "+$pr", "#8fe9ff")
        fx.add(Fx("boom", e.x, e.y, 0.0, 0.0, 0.6, 0.6, "#ffb35c", 30.0))
        burst(e.x, e.y, "#ff9a3d", 14, 120.0); burst(e.x, e.y, "#3a3a40", 8, 70.0)
        shake = max(shake, 0.2)
        emit(GEvent.MEGABREAK, 0)
        text(h.x, h.y - h.r - 26, if ((h.cap?.guns ?: 0) > 0) t("¡CAÑÓN DESTRUIDO!") else t("¡Solo le queda el cañón de proa!"), "#ffe27a", true, 1.3)
    }
    fun capLabel(b: Enemy): String {
        val c = b.cap!!
        if (c.gap > 0) return L("FUERA DE VISTA", "OUT OF SIGHT")
        return if (c.guns > 0) L("CAÑONES ${c.guns} + PROA", "CANNONS ${c.guns} + BOW") else L("SOLO PROA", "BOW ONLY")
    }

    private fun spawn(type: EType) {
        val R = spawnR()
        val a = if (mode == Mode.TRAVESIA) -PI / 2 + (wr.next() - 0.5) * 2.4 else if (mod?.id == "corriente") current + (wr.next() - 0.5) * 1.4 else wr.next() * PI * 2
        var x = cos(a) * R; var y = sin(a) * R
        if (mode == Mode.COSTA) { x = if (costaXs.isNotEmpty()) costaXs.removeFirst() else (wr.next() * 2 - 1) * (COSTA.half + 25); y = -R * 1.1 }
        if (type == EType.MEGA) { spawnMega(); return }
        if (type == EType.SARDINE) { repeat(4) { make(EType.SARDINE, x + (rr - 0.5) * 30, y + (rr - 0.5) * 30) }; return }
        if (type !in seenRun && type in CREATURES) { seenRun.add(type); emit(GEvent.NEWTYPE, CREATURES.indexOf(type)) }
        val elite = type != EType.BOSS && wave >= 12 && wr.next() < 0.06 + (wave - 12) * 0.004
        if (elite) emit(GEvent.ELITE, 0)
        make(type, x, y, elite)
    }

    private fun burst(x: Double, y: Double, c: String, n: Int, sp: Double = 90.0) {
        repeat(n) { val a = rr * PI * 2; val v = sp * (0.4 + rr); fx.add(Fx("p", x, y, cos(a) * v, sin(a) * v, 0.55, 0.55, c)) }
    }
    private fun text(x: Double, y: Double, s: String, c: String, big: Boolean = false, tt: Double = 0.8) { texts.add(Txt(x, y, s, c, tt, tt, big)) }

    fun phased(e: Enemy) = e.type == EType.GHOST && e.phase % 3 > 1.8
    fun megaOpen(e: Enemy) = e.mega?.let { MEGA.phases[it.ph].t == "flee" } ?: false
    /** Jefe épico: Costa, nivel del jefe de la campaña, Infinito (cada 10 oleadas) y la Prueba del faro de nivel 3. */
    val epicHere get() = mode == Mode.COSTA || mode == Mode.ENDLESS || (mode == Mode.CAMPAIGN && level?.boss == true) || (mode == Mode.PRUEBA && (trial?.tier ?: 0) >= 3)
    fun epicKind() = EPIC_KINDS.getOrElse(zoneIndex) { "kraken" }
    private fun epicSnd(kind: String, m: Int) = emit(GEvent.EPIC, EPIC_KINDS.indexOf(kind) * 10 + m)
    fun epicTotal(e: Enemy) = if (e.kr!!.kind == "kraken") KRAKEN.tentTotal else EPIC[e.kr!!.kind]!!.parts
    /** El cuerpo se puede dañar: sin piezas (el Titán, solo con el núcleo al descubierto) y sin sumergirse. */
    fun krakenOpen(e: Enemy): Boolean {
        val k = e.kr ?: return false
        if (k.st == "enter" || k.sub > 0 || k.cut < epicTotal(e)) return false
        return k.kind != "titan" || k.cov > 0
    }
    fun hidden(e: Enemy) = (e.type == EType.BOSS && e.kr != null && !krakenOpen(e)) || (e.bp?.let { it.dive > 0 || it.wind > 0.5 || it.hull.kr?.st == "enter" } ?: false) || (e.tn?.let { it.dive > 0 || it.wind > KRAKEN.tentWind * 0.5 } ?: false) || (e.type == EType.SEAL && e.under) || phased(e) || (e.type == EType.MEGAGUN && !e.gun!!.on) || (e.type == EType.MEGA && !megaOpen(e)) || (e.cap?.let { it.gap > 0 } ?: false) || (e.type == EType.CAPGUN && (e.cg?.hull?.cap?.let { it.gap > 0 } ?: false))

    private fun damage(e: Enemy, d0: Double, pierce: Boolean = false, src: String = "beam"): Double {
        var d = d0
        if (e.dead) return 0.0
        if (phased(e) && src != "tap" && src != "area") return 0.0
        if ((e.type == EType.MEGAGUN || e.type == EType.MEGA || e.type == EType.CAPGUN || e.type == EType.TENTACLE || e.type == EType.BPART || e.cap != null || e.kr != null) && hidden(e)) return 0.0
        run {
            val h = if (e.kr != null) e else e.bp?.hull
            if (h?.kr?.kind == "cangrejo" && h.kr!!.shell > 0 && src != "tap") d *= EPX.shell.mul // encerrado en el caparazón
            if (e.kr?.kind == "titan") d *= EPX.core.mul // núcleo de magma al descubierto
        }
        if (e.shell > 0) {
            val k = if (src == "beam") 0.25 else if (src == "tap") 2.0 else 1.0
            val used = min(e.shell, d * k)
            e.shell -= used; e.hitT = 0.12
            d -= used / k
            if (e.shell <= 0.01) {
                e.shell = 0.0
                text(e.x, e.y - 16, t("¡CAPARAZÓN ROTO!"), "#ffb08a", true, 0.9)
                burst(e.x, e.y, "#e0442e", 14, 120.0)
                fx.add(Fx("crack", e.x, e.y, 0.0, 0.0, 0.45, 0.45, "#ffd2c2", e.r))
                emit(GEvent.CRACK, 0)
            }
            if (d <= 0.001) return used
        }
        val dealt = if (pierce || e.armor == 0.0) d else max(d * 0.15, d - e.armor)
        e.hp -= dealt
        if (e.hitT <= 0 && e.type in SHIP_TYPES) shipHit(e, dealt)
        e.hitT = 0.12
        if (bl["verdugo"]!! > 0 && e.type != EType.BOSS && e.hp > 0 && e.hp < e.max * 0.12) { e.hp = 0.0; text(e.x, e.y - 14, "✝", "#fff", false, 0.6) }
        if (e.hp <= 0) kill(e)
        return dealt
    }

    private fun kill(e: Enemy, reward: Boolean = true) {
        if (e.dead) return
        e.dead = true
        if (e.type == EType.MEGAGUN) { killMegaGun(e); return }
        if (e.type == EType.CAPGUN) { killCapGun(e); return }
        waveDone++
        if (!reward) return
        kills++
        combo++; comboT = 1.3; bestCombo = max(bestCombo, combo)
        if (combo % 10 == 0) {
            val bonus = Math.round((1.5 + wave * 0.4) * min(5.0, combo / 10.0)).toInt()
            gain(bonus)
            text(0.0, -110.0, "COMBO ×$combo  +$bonus", "#7ff0e0", true, 1.1)
            emit(GEvent.COMBO, combo)
        }
        if (e.elite) elites++
        if (e.type == EType.PUFFER) puffers++
        killsBy[e.type] = (killsBy[e.type] ?: 0) + 1
        trial?.let { if (e.type == it.type) it.kills++ }
        if (e.mini) { bosses++; shake = 0.5; emit(GEvent.BOSSDOWN, 0) }
        if (!daily && (mode == Mode.CAMPAIGN || mode == Mode.ENDLESS || mode == Mode.PRUEBA)) {
            for (id in rollDrop(e.type, zoneIndex, e.elite, { rr }, (if (trial != null) 0.4 else 1.0) * min(1.0, 0.35 + 0.065 * wave))) { drops.add(id); emit(GEvent.ELEM, 0); text(e.x, e.y - 18, "✦", "#ffe9a8", true, 1.1) }
        }
        var pr = max(1, Math.round(e.rew * st.pk * (1 + 0.06 * (wave - 1))).toInt())
        if (mod?.id == "tregua") pr = Math.round(pr * 1.6).toInt()
        gain(pr)
        coral += CORAL_KILL * e.rew * st.ck * zone.reward
        if (st.vamp > 0) hp = min(st.hp, hp + st.vamp)
        if (bl["voraz"]!! > 0) flashCd = max(0.0, flashCd - 0.25 * bl["voraz"]!!)
        text(e.x, e.y, "+$pr", "#8fe9ff")
        burst(e.x, e.y, COLORS[e.type] ?: "#fff", if (e.type == EType.BOSS) 46 else if (e.elite) 20 else 9, if (e.type == EType.BOSS) 170.0 else 90.0)
        fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "#bfe8ff", e.r))
        if (e.type == EType.MEGA) megaSunk(e)
        else if (e.type == EType.PIRATE || e.type == EType.RAIDER || e.type == EType.CAPTAIN) wreck(e)
        else if (e.type != EType.BOSS) fx.add(Fx("sink", e.x, e.y, 0.0, 0.0, 0.55, 0.55, "", e.r).also { it.et = e.type; it.h = e.hd })
        if (e.type == EType.STAR) for (i in 0..1) { make(EType.STARLET, e.x + (if (i == 1) 9 else -9), e.y + (if (i == 1) 4 else -4)); waveTotal++ }
        if (e.type == EType.VOLTURTLE) {
            for (i in 0 until 4) { val a = i / 4.0 * PI * 2; make(EType.LAVACRAB, e.x + cos(a) * 12, e.y + sin(a) * 12); waveTotal++ }
            fx.add(Fx("boom", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "#ff8a3d", 34.0))
        }
        if (e.type == EType.JELLY && wave >= 6) for (i in 0..1) { make(EType.MINI, e.x + (if (i == 1) 8 else -8), e.y); waveTotal++ }
        val hull = e.tn?.hull ?: e.bp?.hull
        if (hull?.kr != null && !hull.dead) partCut(hull, e)
        e.kr?.let { k ->
            // Cierra los ojos y se hunde; sus piezas se hunden con él
            fx.add(Fx("krdie", e.x, e.y, 0.0, 0.0, 4.5, 4.5, "", e.r).also { it.ek = k.kind })
            epicSnd(k.kind, EPIC_SND.die)
            for (o in enemies) if ((o.tn?.hull === e || o.bp?.hull === e) && !o.dead) {
                o.dead = true; waveDone++
                if (o.tn != null || o.bp?.kind == "coil" || o.bp?.kind == "lure") fx.add(Fx("sink", o.x, o.y, 0.0, 0.0, 0.55, 0.55, "", o.r).also { it.ek = if (o.tn != null) "tentacle" else o.bp!!.kind; it.h = o.hd })
            }
        }
        if (e.type == EType.BOSS || e.type == EType.MEGA) {
            bosses++; shake = 0.6
            fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.9, 0.9, "#ffd27a"))
            emit(GEvent.BOSSDOWN, 0)
        } else emit(GEvent.KILL, 0)
    }

    /* ---------- Mega barco pirata ---------- */
    private fun spawnMega() {
        val second = wave > MEGA.waves[0]
        val h = make(EType.MEGA, 0.0, -spawnR() * 1.1)
        h.hd = PI / 2; h.r = 40.0
        val mul = if (second) MEGA_POWER.secondHp else 1.0; val dmul = if (second) MEGA_POWER.secondDmg else 1.0
        h.hp = h.max * mul * MEGA_POWER.hull; h.max = h.hp
        h.mega = MegaState(0, 0.0, BooleanArray(MEGA.guns.size), if (second) 2 else 1, 0.0, 14.0)
        val (hs, _) = scale()
        for ((i, gd) in MEGA.guns.withIndex()) {
            val gg = make(EType.MEGAGUN, h.x, h.y)
            gg.hp = P[EType.MEGAGUN]!!.hp * hs * gd.hp * mul * MEGA_POWER.gunHp; gg.max = gg.hp; gg.dmg = gg.dmg * gd.dmg * MEGA_POWER.gunDmg * dmul; gg.atkRate = gd.rate
            gg.gun = MegaGun(h, i, false, 1 + i * 0.35)
        }
        text(0.0, -140.0, t("¡MEGA BARCO PIRATA!"), "#ffb35c", true, 2.0)
        shake = max(shake, 0.4); emit(GEvent.MEGAHORN, 0)
    }
    private fun megaUpdate(e: Enemy, dt: Double) {
        val m = e.mega!!; val ph = MEGA.phases[m.ph]
        e.hitT = 0.0
        when (ph.t) {
            "enter" -> { e.y += MEGA.enterSpd * dt; if (e.y >= MEGA.stopY) { e.y = MEGA.stopY; m.ph++; m.wait = 0.6; text(e.x, e.y - 90, t("¡FUEGO A LA PROA!"), "#ffb35c", true, 1.2) } }
            "turn" -> { val d = ph.h - e.hd; e.hd += sign(d) * min(abs(d), MEGA.turn * dt); if (abs(ph.h - e.hd) < 0.01) { e.hd = ph.h; m.ph++; m.wait = 0.7 } }
            "fight" -> {
                e.hd = ph.h; m.wait -= dt
                val left = enemies.any { !it.dead && it.gun?.hull === e && MEGA.guns[it.gun!!.i].g == ph.g }
                if (!left) { m.exit += dt; if (m.exit >= MEGA.rest) { m.exit = 0.0; m.ph++; if (MEGA.phases[m.ph].t == "flee") megaFlee(e) else emit(GEvent.MEGATURN, 0) } } else m.exit = 0.0
                if (ph.g == 4) e.y -= MEGA.driftSpd * dt
            }
            "flee" -> {
                e.hd = ph.h
                e.y -= (MEGA.fleeSpd + max(0.0, -e.y - 300) * 0.05) * dt * (if (e.slowT > 0) 0.5 else 1.0)
                if (e.y < -spawnR() * 1.15) megaEscape(e)
            }
        }
        if (ph.t == "fight" || ph.t == "flee") {
            m.said -= dt
            if (m.said <= 0) {
                m.said = 20 + rr * 10
                if (enemies.count { !it.dead && it.gun == null && it.type != EType.MEGA } < 1) {
                    val x = (rr * 2 - 1) * (COSTA.half - 20)
                    make(if (rr < 0.3 && wave >= 8) EType.PIRATE else EType.RAIDER, x, -spawnR() * 1.1); waveTotal++
                }
            }
        }
        e.wakeT -= dt
        if (ph.t != "fight" && e.wakeT <= 0) { e.wakeT = 0.3; fx.add(Fx("wake", e.x, e.y, 0.0, 0.0, 0.9, 0.9, "", 30.0)) }
    }
    private fun megaFlee(e: Enemy) { text(e.x, e.y - 100, t("¡CASCO AL DESCUBIERTO!"), "#ffe27a", true, 1.6); emit(GEvent.MEGATURN, 0) }
    private fun megaEscape(e: Enemy) {
        e.dead = true; waveDone++
        val pr = Math.round(e.rew * st.pk * 0.35 * (1 + 0.06 * (wave - 1))).toInt()
        gain(pr); emit(GEvent.MEGAFLEE, 0)
        text(0.0, -150.0, t("¡EL MEGA BARCO HUYE!"), "#ffb35c", true, 1.8); text(0.0, -125.0, "+$pr", "#8fe9ff")
        dropMegaGuns(e)
    }
    private fun megaSunk(e: Enemy) {
        fx.add(Fx("boom", e.x, e.y, 0.0, 0.0, 0.9, 0.9, "#ffb35c", 90.0)); fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.9, 0.9, "#ffd27a"))
        burst(e.x, e.y, "#8a5530", 40, 170.0); emit(GEvent.MEGASUNK, 0)
        text(e.x, e.y - 50, t("¡MEGA BARCO HUNDIDO!"), "#ffe27a", true, 2.0)
        dropMegaGuns(e)
        fx.add(Fx("wreck", e.x, e.y, 0.0, 0.0, 3.8, 3.8, "big", e.r).also { it.et = EType.MEGA; it.h = e.hd })
    }
    /** Golpe a un barco: astillas, humo y, si fue fuerte, una chispa de fuego. */
    private fun shipHit(e: Enemy, d: Double) {
        val n = if (e.type == EType.RAIDER) 2 else 4
        repeat(n) { fx.add(Fx("chip", e.x + (rr - 0.5) * e.r, e.y - e.r * 0.3, (rr - 0.5) * 110, -50 - rr * 80, 0.55, 0.55, if (rr < 0.5) "#8a5a34" else "#c49a64")) }
        fx.add(Fx("smoke", e.x + (rr - 0.5) * e.r * 0.8, e.y - e.r * 0.4, (rr - 0.5) * 12, -16.0, 0.9, 0.9, "", 3 + e.r * 0.15))
        if (d > e.max * 0.06) fx.add(Fx("boom", e.x + (rr - 0.5) * e.r * 0.6, e.y - e.r * 0.2, 0.0, 0.0, 0.3, 0.3, "", 8 + e.r * 0.4))
        emit(GEvent.SHIPHIT, 0)
    }
    /** Barco hundido: estalla, se inclina y se va al fondo. */
    private fun wreck(e: Enemy) {
        val big = e.type == EType.CAPTAIN
        val T = if (big) 3.4 else if (e.type == EType.RAIDER) 1.3 else 2.1
        fx.add(Fx("wreck", e.x, e.y, 0.0, 0.0, T, T, if (big) "big" else "", e.r).also { it.et = e.type; it.h = e.hd })
        fx.add(Fx("boom", e.x, e.y - e.r * 0.3, 0.0, 0.0, 0.55, 0.55, "", e.r * (if (big) 2.4 else 1.8)))
        burst(e.x, e.y, "#8a5a34", if (big) 26 else 12, if (big) 150.0 else 110.0)
        repeat(if (big) 10 else 5) { fx.add(Fx("smoke", e.x + (rr - 0.5) * e.r * 1.4, e.y - e.r * 0.3, (rr - 0.5) * 30, -20 - rr * 20, 1.4, 1.4, "", 4 + e.r * 0.2)) }
        if (big) { shake = max(shake, 0.6); text(e.x, e.y - e.r - 24, t("¡CAPITÁN HUNDIDO!"), "#ffe27a", true, 2.2) }
        else if (e.type == EType.PIRATE) shake = max(shake, 0.18)
        if (e.type != EType.RAIDER) emit(GEvent.WRECK, if (big) 1 else 0)
    }

    /* ---------- Fin de partida: animación (solo visual; FaroGame la usa después de gameOver) ---------- */
    fun deathPoint(): DoubleArray {
        val sh = ship
        if (mode == Mode.ESCOLTA && sh != null && sh.hp <= 0) return doubleArrayOf(sh.x, sh.y)
        if (mode == Mode.COSTA) return doubleArrayOf(0.0, 0.0)
        return doubleArrayOf(0.0, -20.0)
    }
    fun deathBlast(i: Int) {
        val p = deathPoint(); val costa = mode == Mode.COSTA
        val x = p[0] + (if (costa) (rr - 0.5) * 300 else (rr - 0.5) * 26); val y = p[1] + (if (costa) -4 - rr * 10 else (rr - 0.5) * 40)
        fx.add(Fx("boom", x, y, 0.0, 0.0, 0.7, 0.7, "", 34.0 + i * 6))
        burst(x, y, if (i % 2 == 1) "#ffb35c" else "#ff7a3d", 16, 140.0)
        repeat(8) { fx.add(Fx("chip", x, y, (rr - 0.5) * 160, -80 - rr * 120, 0.9, 0.9, if (costa) (if (rr < 0.5) "#8a909c" else "#5d6370") else (if (rr < 0.5) "#e9e2d0" else "#b0362c"))) }
        repeat(4) { fx.add(Fx("smoke", x + (rr - 0.5) * 20, y, (rr - 0.5) * 24, -24 - rr * 16, 1.8, 1.8, "", 7.0)) }
        shake = max(shake, 0.45)
    }
    /** Avanza solo los efectos (con la partida terminada, para las animaciones finales). */
    fun tickFx(dt: Double) {
        t += dt
        shake = max(0.0, shake - dt * 1.4)
        hurtT = max(0.0, hurtT - dt)
        stepFx(dt)
    }
    private fun dropMegaGuns(e: Enemy) { for (o in enemies) if (o.gun?.hull === e && !o.dead) o.dead = true }

    /* ---------- Jefes épicos ---------- */
    /** En la campaña el faro tiene menos vida que la muralla de la Costa: los golpes pesan menos. */
    val epicDmg get() = if (mode == Mode.COSTA) 1.0 else EPIC_CAMP_DMG
    private fun bossHit(d: Double, e: Enemy) = strike(Goal(0.0, 0.0, false), d * epicDmg, e)
    /** Punto que golpean: la muralla (Costa) o el borde de la isla (campaña), según la x. */
    private fun goalAt(x: Double): DoubleArray {
        if (mode == Mode.COSTA) return doubleArrayOf(max(-COSTA.half, min(COSTA.half, x)), -6.0)
        val a = atan2(-60.0, if (x == 0.0) 0.001 else x)
        return doubleArrayOf(cos(a) * 38, sin(a) * 38)
    }
    /** Un punto del mar entre el jefe y lo que defiendes, lejos de otras piezas. */
    private fun partSpot(near: List<Enemy>, y0: Double, y1: Double): DoubleArray {
        var x = 0.0; var y = 0.0
        for (i in 0 until 10) {
            if (mode == Mode.COSTA) { x = (wr.next() * 2 - 1) * (COSTA.half - 24); y = y0 + (y1 - y0) * wr.next() }
            else { val a = -PI * (0.12 + 0.76 * wr.next()); val d = -y1 * 0.9 + (y1 - y0) * 0.6 * wr.next(); x = cos(a) * d; y = sin(a) * d }
            if (near.all { hypot(it.x - x, it.y - y) > 52 }) break
        }
        return doubleArrayOf(x, y)
    }
    private fun addPart(e: Enemy, kind: String, i: Int, x: Double, y: Double): Enemy {
        val cfg = EPIC[PART_KIND[kind]]!!; val (hs, _) = scale()
        val o = make(EType.BPART, x, y)
        o.hp = P[EType.BPART]!!.hp * hs * cfg.partHp; o.max = o.hp; o.dmg *= cfg.partDmg; o.r = cfg.partR; o.hd = PI / 2
        o.bp = PartState(e, kind, i, if (kind == "coil") EPX.coil.wind else if (kind == "lure") 1.0 else 0.0, 0.0, 0.8 + i * 1.4, 0.0)
        waveTotal++
        return o
    }
    /** Una pieza rota: con todas rotas el cuerpo queda expuesto. */
    private fun partCut(h: Enemy, part: Enemy) {
        val k = h.kr!!; val total = epicTotal(h)
        k.cut++; h.hitT = 0.3
        val left = total - k.cut
        val what = if (k.kind == "kraken") L("¡TENTÁCULO CORTADO!", "TENTACLE CUT!") else when (part.bp!!.kind) { "claw" -> L("¡PINZA ROTA!", "CLAW BROKEN!"); "coil" -> L("¡ANILLO ROTO!", "COIL BROKEN!"); "plate" -> L("¡PLACA ROTA!", "PLATE BROKEN!"); else -> L("¡SEÑUELO ROTO!", "LURE BROKEN!") }
        if (left > 0) { text(h.x, h.y - h.r - 8, what + L(" Quedan $left", " $left left"), "#ff9ad5", true, 1.1); epicSnd(k.kind, EPIC_SND.part) }
        else {
            text(h.x, h.y - h.r - 12, if (k.kind == "titan") t("¡NÚCLEO AL DESCUBIERTO!") else t("¡QUEDA EXPUESTO!"), "#7ef0c0", true, 2.0)
            shake = max(shake, 0.6); k.ram = 4.0; epicSnd(k.kind, EPIC_SND.expose)
            fx.add(Fx("ring", h.x, h.y, 0.0, 0.0, 0.9, 0.9, "#7ef0c0"))
            if (k.kind == "titan") k.cov = EPX.core.time
        }
    }
    private fun epicUpdate(e: Enemy, dt: Double) {
        val k = e.kr!!; val K = KRAKEN; val kind = k.kind; val costa = mode == Mode.COSTA
        e.hd = PI / 2
        if (e.stun > 0) e.stun -= dt
        if (k.st == "enter") {
            // Emerge de las profundidades (no se le puede apuntar mientras sube)
            e.x = 0.0; e.y = k.cy
            if (k.t == 0.0) { shake = max(shake, 0.35); text(0.0, k.cy - 30, t("¡ALGO SUBE DE LAS PROFUNDIDADES!"), "#8fe9ff", true, K.emerge); epicSnd(kind, EPIC_SND.rise) }
            k.t += dt
            if (rr < dt * 8) burst(e.x + (rr - 0.5) * e.r * 2, e.y + (rr - 0.5) * e.r * 0.6, "#cfe9ff", 3, 50.0)
            if (k.t >= K.emerge) {
                k.st = "fight"; k.t = 0.0
                text(0.0, k.cy - e.r - 20, if (costa) t("¡ATACA LA MURALLA!") else t("¡ATACA EL FARO!"), "#ff9ad5", true, 1.8)
                shake = max(shake, 0.5); epicSnd(kind, EPIC_SND.roar)
                if (kind == "cangrejo") for (i in 0 until 2) addPart(e, "claw", i, e.x, e.y)
                if (kind == "titan") for (i in 0 until 6) addPart(e, "plate", i, e.x, e.y)
                if (kind == "cangrejo" || kind == "titan") k.out = EPIC[kind]!!.parts
            }
            return
        }
        if (!e.enraged && e.age > BOSS_ENRAGE * 2) { e.enraged = true; text(e.x, e.y - e.r - 10, t("¡FURIA!"), "#ff5c7a", true, 1.4); emit(GEvent.ENRAGE, 0) }
        val fury = if (e.enraged) 1.5 else 1.0
        val open = krakenOpen(e)
        // Piezas que salen del mar de a una (tentáculos, anillos, señuelos)
        k.tent -= dt * fury
        val total = epicTotal(e); val maxOut = if (kind == "kraken") K.tentMax else EPIC[kind]!!.max
        val mine = enemies.filter { (it.tn?.hull === e || it.bp?.hull === e) && !it.dead }
        if ((kind == "kraken" || kind == "serpiente" || kind == "leviatan") && k.tent <= 0 && k.out < total && mine.size < maxOut) {
            k.tent = if (k.out < 2) 0.7 else if (kind == "kraken") K.tentEvery else 2.4; k.out++
            if (kind == "kraken") {
                val sp = if (costa) doubleArrayOf(0.0, K.tentY) else partSpot(mine, -95.0, -70.0)
                if (costa) for (i in 0 until 8) { sp[0] = (wr.next() * 2 - 1) * (COSTA.half - 20); if (mine.all { abs(it.x - sp[0]) > 46 }) break }
                val tnE = make(EType.TENTACLE, sp[0], sp[1])
                val (hs, _) = scale()
                tnE.hp = P[EType.TENTACLE]!!.hp * hs * K.tentHp; tnE.max = tnE.hp; tnE.hd = -PI / 2; tnE.atk = 0.0
                tnE.tn = TentState(e, K.tentWind, 0, 0.0, true)
                waveTotal++
            } else {
                val sp = if (kind == "serpiente") partSpot(mine, k.cy + 45, -78.0) else partSpot(mine, k.cy + 60, -110.0)
                addPart(e, if (kind == "serpiente") "coil" else "lure", k.out - 1, sp[0], sp[1])
            }
            emit(GEvent.CHARGE, 0)
        }
        when (kind) { "cangrejo" -> crabSpecial(e, dt); "serpiente" -> serpentSpecial(e, dt, fury); "titan" -> titanSpecial(e, dt, fury); "leviatan" -> leviathanDive(e, dt) }
        // Titán: el núcleo se vuelve a cubrir si no lo derribas a tiempo
        if (kind == "titan" && k.cov > 0) {
            k.cov -= dt
            if (k.cov <= 0) {
                val n = EPX.core.regrow
                for (i in 0 until n) addPart(e, "plate", i, e.x, e.y)
                k.cut -= n
                text(e.x, e.y - e.r - 12, t("¡SE VUELVE A CUBRIR!"), "#ffb08a", true, 1.6); emit(GEvent.ENRAGE, 0)
            }
        }
        // Embestida (solo con el cuerpo expuesto; el Leviatán muerde desde el principio)
        val ramEvery = if (kind == "kraken") K.ramEvery else EPIC[kind]!!.ramEvery; val ramDmg = if (kind == "kraken") K.ramDmg else EPIC[kind]!!.ramDmg
        val endY = if (costa) -e.r * 0.55 - 30 else -e.r * 0.55 - 58
        val bites = kind == "leviatan" || kind == "serpiente"
        if (k.st == "fight" && (open || (kind == "leviatan" && k.sub <= 0)) && k.shell <= 0 && k.at <= 0) {
            k.ram -= dt
            if (k.ram <= 0 && ramEvery.isFinite()) { k.st = "wind"; k.t = K.ramWind; k.hp0 = e.hp; text(e.x, e.y - e.r - 14, if (bites) t("¡VA A MORDER!") else t("¡VA A EMBESTIR!"), "#ff5c7a", true, K.ramWind); emit(GEvent.CHARGE, 0) }
        } else if (k.st == "wind") {
            k.t -= dt
            e.y = k.cy - (1 - k.t / K.ramWind) * 45 // se echa atrás para tomar impulso
            if (k.hp0 - e.hp >= e.max * (if (kind == "kraken") K.ramBreak else EPIC[kind]!!.brk)) {
                k.st = "back"; k.ram = ramEvery
                text(e.x, e.y - e.r - 14, t("¡EMBESTIDA DETENIDA!"), "#7ef0c0", true, 1.4)
                fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.6, 0.6, "#7ef0c0"))
            } else if (k.t <= 0) k.st = "ram"
        } else if (k.st == "ram") {
            e.y += 380 * dt
            if (e.y >= endY) {
                val gp = goalAt(e.x)
                bossHit(st.hp * ramDmg, e)
                shake = max(shake, 0.9)
                fx.add(Fx("bash", gp[0], gp[1], 0.0, 0.0, 0.6, 0.6, "", e.r * 1.6))
                fx.add(Fx("splash", gp[0], gp[1] - 4, 0.0, 0.0, 0.8, 0.8, "#bfe8ff", e.r))
                burst(gp[0], gp[1] - 2, "#cfe9ff", 30, 160.0)
                text(gp[0], gp[1] - 54, if (bites) t("¡MORDIDA!") else t("¡EMBESTIDA!"), "#ff5c7a", true, 1.2)
                emit(GEvent.HURT, 0); epicSnd(kind, EPIC_SND.hit)
                k.st = "back"; k.ram = ramEvery
            }
        } else if (k.st == "back") {
            e.y -= 110 * dt
            if (e.y <= k.cy) { e.y = k.cy; k.st = "fight" }
        }
        // Crías
        e.summonT -= dt
        if (e.summonT <= 0 && k.sub <= 0) {
            val every = if (kind == "kraken") 10.0 else EPIC[kind]!!.summon * (if (kind == "leviatan" && !open) 0.75 else 1.0)
            e.summonT = every / fury
            if (kind == "kraken") for (i in 0 until 3) { make(if (i > 0) EType.EEL else EType.SARDINE, e.x + (i - 1) * 50, e.y + e.r * 0.4); waveTotal += if (i > 0) 1 else 4 }
            else for (i in 0 until 3) { val ty = pick(); if (ty == EType.SARDINE) { for (j in 0 until 4) make(EType.SARDINE, e.x + (i - 1) * 50 + j * 6, e.y + e.r * 0.4); waveTotal += 4 } else { make(ty, e.x + (i - 1) * 50, e.y + e.r * 0.4); waveTotal++ } }
        }
    }
    /** Rey Cangrejo: cada tanto se encierra en el caparazón (todo le hace mucho menos, salvo los toques) y llama cangrejos. */
    private fun crabSpecial(e: Enemy, dt: Double) {
        val k = e.kr!!
        if (k.shell > 0) { k.shell -= dt; if (k.shell <= 0) k.shellCd = EPX.shell.every; return }
        if (k.st != "fight") return
        k.shellCd -= dt
        if (k.shellCd <= 0) {
            k.shell = EPX.shell.time
            text(e.x, e.y - e.r - 12, t("¡SE ENCIERRA EN SU CAPARAZÓN!"), "#ffb08a", true, 1.6)
            for (i in 0 until 3) { make(EType.CRAB, e.x + (i - 1) * 60, e.y + e.r * 0.5); waveTotal++ }
            emit(GEvent.CRACK, 0); epicSnd("cangrejo", EPIC_SND.special)
        }
    }
    /** Serpiente de Hielo: aliento que congela armas de la muralla (Costa) o el faro (campaña). */
    private fun serpentSpecial(e: Enemy, dt: Double, fury: Double) {
        val k = e.kr!!
        if (k.st != "fight") return
        if (k.at > 0) {
            k.at -= dt
            if (k.at <= 0) {
                var tx = 0.0; var ty = -30.0
                if (mode == Mode.COSTA) {
                    val armed = slots.indices.filter { slots[it].open && slots[it].w != null }
                    val i0 = if (armed.isNotEmpty()) armed[floor(wr.next() * armed.size).toInt()] else 3
                    for (i in intArrayOf(i0, i0 + (if (wr.next() < 0.5) -1 else 1))) {
                        val sl = slots.getOrNull(i) ?: continue
                        if (!sl.open) continue
                        if (sl.w == Wpn.LUZ) { text(sl.x, COSTA.gunY - 30, t("¡LA LUZ DERRITE EL HIELO!"), "#ffe27a", false, 1.2); continue }
                        sl.ice = EPX.breath.freeze
                    }
                    tx = slots.getOrNull(i0)?.x ?: 0.0; ty = COSTA.gunY
                } else frozen = max(frozen, EPX.breath.campFreeze)
                bossHit(st.hp * EPX.breath.hit, e)
                fx.add(Fx("breath", e.x, e.y - e.r * 0.9, 0.0, 0.0, 0.9, 0.9, "#9ff4ff").also { it.tx = tx; it.ty = ty })
                text(tx, ty - 40, t("¡ALIENTO HELADO!"), "#bfe8ff", true, 1.2)
                emit(GEvent.FROST, 0); epicSnd("serpiente", EPIC_SND.special)
            }
            return
        }
        k.act -= dt * fury
        if (k.act <= 0) { k.act = EPX.breath.every; k.at = EPX.breath.wind; emit(GEvent.FROSTWARN, 0) }
    }
    /** Titán de Magma: lanza rocas de lava (se apagan tocándolas) y golpea el agua dejando charcos de lava. */
    private fun titanSpecial(e: Enemy, dt: Double, fury: Double) {
        val k = e.kr!!; val W = epicW(e)
        if (k.st != "fight") return
        if (k.at > 0) {
            val slam = k.shellCd < 0 // (shellCd < 0 marca que el ataque en curso es el golpe)
            k.at -= dt
            if (k.at > 0) return
            if (!slam) {
                for (i in 0 until 2) {
                    val gp = goalAt((wr.next() * 2 - 1) * (if (mode == Mode.COSTA) COSTA.half else 60.0))
                    fireballs.add(Fireball(e.x + W * 0.3, e.y - W * 0.3, gp[0], gp[1] - 6, -i * 0.2, 1.5, st.hp * EPX.toss.hit * epicDmg, false, false))
                }
                emit(GEvent.MEGASHOT, 1)
            } else {
                k.shellCd = 0.0
                val gp = goalAt(0.0)
                bossHit(st.hp * EPX.slam.hit, e)
                shake = max(shake, 0.8)
                fx.add(Fx("boom", e.x, e.y + e.r * 0.4, 0.0, 0.0, 0.7, 0.7, "#ff8a3d", e.r * 1.4))
                for (i in 0 until EPX.slam.pools) {
                    val p2 = if (mode == Mode.COSTA) doubleArrayOf((wr.next() * 2 - 1) * (COSTA.half - 30), -26 - wr.next() * 40) else goalAt((wr.next() * 2 - 1) * 90)
                    hazards.add(Hazard(p2[0], p2[1] - (if (mode == Mode.COSTA) 0 else 20), 1.3, 36.0, EPX.slam.pw * epicDmg))
                }
                text(gp[0], gp[1] - 50, t("¡CHARCOS DE LAVA!"), "#ff8a3d", true, 1.2)
                emit(GEvent.ERUPT, 0); epicSnd("titan", EPIC_SND.special)
            }
            return
        }
        k.act -= dt * fury
        k.nx -= dt * fury
        if (k.nx <= 0) { k.nx = EPX.slam.every; k.at = EPX.slam.wind; k.shellCd = -1.0; text(e.x, e.y - e.r - 12, t("¡VA A GOLPEAR!"), "#ff8a3d", true, EPX.slam.wind); emit(GEvent.CHARGE, 0) }
        else if (k.act <= 0) { k.act = EPX.toss.every; k.at = EPX.toss.wind }
    }
    /** Leviatán: se sumerge cada tanto (no se le puede apuntar) y reaparece en otro lugar. */
    private fun leviathanDive(e: Enemy, dt: Double) {
        val k = e.kr!!
        if (k.sub > 0) {
            k.sub -= dt
            if (k.sub <= 0) {
                e.x = if (mode == Mode.COSTA) (wr.next() * 2 - 1) * (COSTA.half - 90) else (wr.next() * 2 - 1) * 70
                fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.8, 0.8, "#cfc8f0", e.r))
                emit(GEvent.CHARGE, 0)
            }
            return
        }
        if (k.st != "fight") return
        k.nx -= dt
        if (k.nx <= 0) {
            k.nx = EPX.dive.every; k.sub = EPX.dive.time
            text(e.x, e.y - e.r - 12, t("¡SE HUNDE EN LA OSCURIDAD!"), "#b57bff", true, 1.4)
            epicSnd("leviatan", EPIC_SND.special)
            fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.8, 0.8, "#cfc8f0", e.r))
        }
    }
    /** Piezas: pinzas (atrapan y aprietan), anillos (salen, golpean con la cola y se hunden), placas (fijas) y señuelos (atraen disparos). */
    private fun partUpdate(e: Enemy, dt: Double) {
        val b = e.bp!!; val h = b.hull; val k = h.kr!!; val W = epicW(h)
        if (h.dead) { e.dead = true; return }
        if (e.stun > 0) e.stun -= dt
        if (b.kind == "claw") {
            val sg = if (b.i == 0) -1 else 1
            e.x = h.x + sg * EPX.claw.ox * W; e.y = h.y + EPX.claw.oy * W + (if (b.hold > 0) 14 else 0)
            if (k.shell > 0) { b.hold = 0.0; b.act = max(b.act, 1.0); return }
            if (b.hold > 0) {
                b.hold -= dt; e.atk -= dt
                if (e.atk <= 0) {
                    e.atk = EPX.claw.tick
                    bossHit(st.hp * EPX.claw.dps * EPX.claw.tick, e)
                    val gp = goalAt(e.x)
                    fx.add(Fx("crack", gp[0], gp[1], 0.0, 0.0, 0.35, 0.35, "#ffd2c2", 16.0))
                }
                if (b.hold <= 0) b.act = EPX.claw.every
                return
            }
            if (e.lungeT > 0) { e.lungeT -= dt; if (e.lungeT <= 0) { b.hold = EPX.claw.hold; e.atk = 0.0; text(e.x, e.y - 20, t("¡TE ATRAPA!"), "#ff5c7a", false, 1.0); emit(GEvent.BITE, 0) }; return }
            b.act -= dt * (if (e.stun > 0) 0 else 1)
            if (b.act <= 0) e.lungeT = EPX.claw.reach
            return
        }
        if (b.kind == "plate") { val pp = TITAN_PLATES[b.i]; e.x = h.x + pp[0] * W; e.y = h.y + pp[1] * W; return }
        if (b.kind == "lure") { if (b.wind > 0) b.wind -= dt; e.y += sin(e.age * 1.7 + e.wob) * dt * 3; return }
        // Anillo de la Serpiente: sube, golpea con la cola, se hunde y sale en otro punto
        if (b.dive > 0) {
            b.dive -= dt
            if (b.dive <= 0) {
                val others = enemies.filter { it !== e && it.bp?.hull === h && !it.dead }
                val sp = partSpot(others, k.cy + 45, -78.0)
                e.x = sp[0]; e.y = sp[1]; b.wind = EPX.coil.wind; b.hold = 0.0; emit(GEvent.CHARGE, 0)
            }
            return
        }
        if (b.wind > 0) { b.wind -= dt; return }
        b.hold += dt
        if (b.hold >= EPX.coil.stay) { b.dive = EPX.coil.dive; fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.6, 0.6, "#bfe8ff", 22.0)); return }
        b.act -= dt * (if (e.stun > 0) 0.0 else 1.0) * (if (e.slowT > 0) 0.6 else 1.0)
        if (b.act <= 0) {
            b.act = EPX.coil.rate * (0.85 + rr * 0.3)
            e.lungeT = 0.35
            val gp = goalAt(e.x)
            bossHit(st.hp * EPX.coil.hit, e)
            fx.add(Fx("splash", gp[0], gp[1] - 4, 0.0, 0.0, 0.5, 0.5, "#bfe8ff", 22.0))
            fx.add(Fx("bash", gp[0], gp[1], 0.0, 0.0, 0.4, 0.4, "", 22.0))
            shake = max(shake, 0.2)
            emit(GEvent.BITE, 0)
        }
    }
    /** Leviatán: sus señuelos atraen los disparos (devuelve el señuelo al que apunta, o null). */
    fun lureFor(px: Double, py: Double, R: Double): Enemy? {
        var best: Enemy? = null; var bd = Double.POSITIVE_INFINITY
        for (o in enemies) {
            if (o.dead || o.bp?.kind != "lure" || hidden(o)) continue
            val d = hypot(o.x - px, o.y - py)
            if (d < R + o.r && d < bd) { bd = d; best = o }
        }
        return if (best != null && rr < EPX.lure.pull) best else null
    }
    /** Tentáculo: sale del agua (se le ve venir) y golpea cada `tentRate` s; tras `tentHits` golpes se hunde y sale en otro punto. */
    private fun tentUpdate(e: Enemy, dt: Double) {
        val tn = e.tn!!; val K = KRAKEN
        if (tn.hull.dead) { e.dead = true; return }
        if (tn.dive > 0) {
            tn.dive -= dt
            if (tn.dive <= 0) {
                val others = enemies.filter { it !== e && it.tn?.hull === tn.hull && !it.dead }
                if (mode == Mode.COSTA) { for (i in 0 until 8) { e.x = (wr.next() * 2 - 1) * (COSTA.half - 20); if (others.all { abs(it.x - e.x) > 46 }) break } }
                else { val sp = partSpot(others, -95.0, -70.0); e.x = sp[0]; e.y = sp[1] }
                tn.wind = K.tentWind; tn.hits = 0; e.atk = 0.6; emit(GEvent.CHARGE, 0)
            }
            return
        }
        if (tn.wind > 0) { tn.wind -= dt; return }
        if (e.stun > 0) e.stun -= dt
        if (e.lungeT > 0) {
            e.lungeT -= dt
            if (!tn.hit && e.lungeT <= K.tentAnim * 0.34) { tn.hit = true; tentSlam(e) }
            if (e.lungeT <= 0 && tn.hits >= K.tentHits) { tn.dive = K.tentDive; fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.6, 0.6, "#bfe8ff", 18.0)) }
            return
        }
        e.atk -= dt * (if (e.slowT > 0) 0.6 else 1.0) * (if (e.stun > 0) 0.0 else 1.0)
        if (e.atk > 0) return
        e.atk = K.tentRate * (0.9 + rr * 0.2) - K.tentAnim
        e.lungeT = K.tentAnim; tn.hit = false
    }
    private fun tentSlam(e: Enemy) {
        e.tn!!.hits++
        bossHit(e.dmg * KRAKEN.tentDmg, e)
        val gp = goalAt(e.x)
        fx.add(Fx("bash", gp[0], gp[1], 0.0, 0.0, 0.45, 0.45, "", 26.0))
        burst(gp[0], gp[1] - 2, "#d7c8b0", 10, 90.0)
        fx.add(Fx("splash", gp[0], gp[1] - 6, 0.0, 0.0, 0.5, 0.5, "#bfe8ff", 20.0))
        shake = max(shake, 0.25)
        emit(GEvent.BITE, 0); epicSnd("kraken", EPIC_SND.special)
    }
    private fun megaGunUpdate(e: Enemy, dt: Double) {
        val gu = e.gun!!; val h = gu.hull; val m = h.mega!!
        if (h.dead) { e.dead = true; return }
        val gd = MEGA.guns[gu.i]; val ph = MEGA.phases[m.ph]
        val (qx, qy) = megaPt(megaHd(h.hd), gd.p)
        e.x = h.x + qx; e.y = h.y + qy; e.hd = PI / 2
        gu.on = ph.t == "fight" && ph.g == gd.g && m.wait <= 0
        if (e.stun > 0) { e.stun -= dt; return }
        if (!gu.on) return
        gu.atk -= dt * (if (e.slowT > 0) 0.6 else 1.0)
        if (gu.atk > 0) return
        gu.atk = e.atkRate * (0.9 + rr * 0.2)
        val shots = if (gd.k == "ballista") 2 else 1
        for (i in 0 until shots) {
            val tx = max(-COSTA.half, min(COSTA.half, e.x * 0.8 + (rr - 0.5) * 50)); val ty = -12 + rr * 8
            fireballs.add(Fireball(e.x, e.y - 6, tx, ty, -i * 0.18, if (gd.k == "mortar") 2.2 else if (gd.k == "ballista") 1.1 else 1.7, e.dmg * sqrt(m.lvl.toDouble()), true, false))
        }
        fx.add(Fx("cannon", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "", if (gd.k == "bow") 15.0 else 11.0).also { it.h = atan2(-e.y, -e.x * 0.2) })
        emit(GEvent.MEGASHOT, if (gd.k == "bow" || gd.k == "mortar") 1 else if (gd.k == "ballista") 2 else 0)
    }
    private fun killMegaGun(e: Enemy) {
        val gu = e.gun!!; val h = gu.hull
        h.mega?.dead?.set(gu.i, true)
        val pr = max(1, Math.round(e.rew * st.pk * (1 + 0.06 * (wave - 1))).toInt())
        gain(pr); coral += CORAL_KILL * e.rew * st.ck * zone.reward; kills++
        text(e.x, e.y - 10, "+$pr", "#8fe9ff")
        fx.add(Fx("boom", e.x, e.y, 0.0, 0.0, 0.6, 0.6, "#ffb35c", 34.0)); fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.45, 0.45, "#fff1b8"))
        burst(e.x, e.y, "#ff9a3d", 16, 130.0); burst(e.x, e.y, "#3a3a40", 8, 70.0)
        shake = max(shake, 0.22); emit(GEvent.MEGABREAK, 0); emit(GEvent.BOOM, 0)
    }

    private fun strike(tg: Goal, d: Double, attacker: Enemy? = null) { if (tg.ship) hurtShip(d) else hurt(d, attacker) }
    fun hurtShip(d: Double) {
        val s = ship ?: return
        if (over) return
        s.hp -= d; s.hitT = 0.15
        if (s.hp <= 0) {
            s.hp = 0.0
            fx.add(Fx("boom", s.x, s.y, 0.0, 0.0, 0.8, 0.8, "#ff8a3d", 50.0)); burst(s.x, s.y, "#8a5530", 30, 150.0)
            text(s.x, s.y - 30, t("¡BARCO HUNDIDO!"), "#ff6b6b", true, 1.6); emit(GEvent.SUNK, 0)
            gameOver()
        }
    }

    private fun hurt(d0: Double, attacker: Enemy? = null, quiet: Boolean = false) {
        var d = d0 * (1 - st.arm)
        if (mode == Mode.COSTA && attacker != null && !quiet) {
            val x = max(-COSTA.half, min(COSTA.half, attacker.x))
            repeat(5) { fx.add(Fx("chip", x + (rr - 0.5) * 14, -18.0, (rr - 0.5) * 90, -60 - rr * 70, 0.7, 0.7, if (rr < 0.5) "#8a909c" else "#5d6370")) }
        }
        if (!quiet && shield > 0) { val a = min(shield, d); shield -= a; d -= a }
        if (quiet) { hp -= d; if (wave <= 10) hpLost10 += d }
        else if (d > 0) {
            hp -= d
            if (wave <= 10) hpLost10 += d
            hurtT = min(0.5, 0.25 + d * 0.01)
            shake = min(0.5, shake + 0.08 + d * 0.006)
            emit(GEvent.HURT, 0)
        }
        if (attacker != null && st.thorn > 0 && !attacker.dead) { damage(attacker, st.dmg * st.thorn, true, "area"); burst(attacker.x, attacker.y, "#7dd3fc", 3, 50.0) }
        if (hp <= 0 && !over) {
            if (((perm["revive"] ?: 0) > 0 || spareLife) && !revived) {
                revived = true
                hp = st.hp * 0.4
                for (e in enemies) { e.stun = 2.0; val dd = hypot(e.x, e.y).let { if (it == 0.0) 1.0 else it }; if (e.type != EType.BOSS) { if (mode == Mode.COSTA) e.y -= 40 else { e.x += e.x / dd * 40; e.y += e.y / dd * 40 } } }
                fx.add(Fx("nova", 0.0, 0.0, 0.0, 0.0, 0.9, 0.9, "#ffb35c"))
                text(0.0, -100.0, t("¡SEGUNDA LLAMA!"), "#ffb35c", true, 1.6)
                emit(GEvent.REVIVE, 0)
            } else gameOver()
        }
    }

    private fun zap(e: Enemy, tg: Goal = goal(e)) {
        val rx = e.x - tg.x; val ry = e.y - tg.y; val d = hypot(rx, ry).let { if (it == 0.0) 1.0 else it }; val R = if (tg.ship) 12.0 else 28.0
        val tx = tg.x + rx / d * R; val ty = tg.y + ry / d * R - 14
        fx.add(Fx("zap", e.x, e.y, 0.0, 0.0, 0.28, 0.28, "#b8ffe0").also { it.tx = tx; it.ty = ty })
        burst(tx, ty, "#b8ffe0", 8, 80.0)
        emit(GEvent.ZAP, 0)
        strike(tg, e.dmg)
    }

    private fun landNets(dt: Double) {
        for (n in nets) {
            n.t -= dt
            if (n.t > 0) continue
            fx.add(Fx("net", n.x, n.y, 0.0, 0.0, 2.5, 2.5, "#e8d9b0", n.R))
            fx.add(Fx("splash", n.x, n.y, 0.0, 0.0, 0.5, 0.5, "#bfe8ff", n.R * 0.6))
            var i = 0
            while (i < enemies.size) {
                val e = enemies[i++]
                if (e.dead || (e.x - n.x).pow(2) + (e.y - n.y).pow(2) > n.R * n.R) continue
                if (n.hold > 0) { if (e.type != EType.BOSS) e.stun = max(e.stun, n.hold); e.slowT = max(e.slowT, n.hold + 1.5); continue }
                e.slowT = 2.5 + 0.3 * (lv["tR"]!! - 1)
                damage(e, st.tR, true, "turret")
            }
        }
        nets.removeAll { it.t <= 0 }
    }

    /** Solo para capturas: pierde ya. */
    fun forceLose() { if (!over) { hp = 0.0; revived = true; gameOver() } }
    private fun gameOver() {
        over = true
        hp = max(0.0, hp)
        earned = floor(coral + wave * CORAL_WAVE * zone.reward).toInt()
        emit(GEvent.OVER, 0)
    }
    val trialMet get() = trial?.let { it.kills >= it.n && (it.hpMin == 0.0 || hp / st.hp >= it.hpMin) } ?: true
    fun winLevel() {
        if (over) return
        won = true; over = true
        earned = floor(coral + shownWave * CORAL_WAVE * zone.reward).toInt() + (if (mode != Mode.CAMPAIGN) CORAL_MODE else 0)
        emit(GEvent.WIN, 0)
    }

    /* ---------- Escolta ---------- */
    private fun updateShip(dt: Double) {
        val s = ship!!
        s.hitT = max(0.0, s.hitT - dt)
        if (s.phase == "gap") {
            s.t -= dt
            if (s.t <= 0) {
                s.ang = wr.next() * PI * 2
                s.x = cos(s.ang) * 340; s.y = sin(s.ang) * 340
                s.max = MR.shipHp * (1 + 0.3 * s.n) * 1.04.pow(wave.toDouble()); s.hp = s.max
                s.phase = "in"; emit(GEvent.DELIVERY, -1)
            }
            return
        }
        val dx = cos(s.ang) * MR.dock; val dy = sin(s.ang) * MR.dock * 0.8
        when (s.phase) {
            "in" -> {
                val ex = dx - s.x; val ey = dy - s.y; val d = hypot(ex, ey); val v = MR.shipSpeed * dt
                if (d <= v) { s.x = dx; s.y = dy; s.phase = "dock"; s.t = MR.unload } else { s.x += ex / d * v; s.y += ey / d * v }
                if (rr < dt * 3) fx.add(Fx("wake", s.x, s.y, 0.0, 0.0, 1.0, 1.0, "", 14.0))
            }
            "dock" -> {
                s.t -= dt
                if (s.t <= 0) {
                    val pr = Math.round(30 + 12.0 * s.n + wave * 3).toInt()
                    gain(pr); hp = min(st.hp, hp + st.hp * 0.25); deliveries++
                    text(s.x, s.y - 28, L("¡Entrega! +$pr perlas", "Delivered! +$pr pearls"), "#8fe9ff", true, 1.6)
                    fx.add(Fx("heal", 0.0, 0.0, 0.0, 0.0, 0.9, 0.9, "#7ef0c0", 70.0))
                    emit(GEvent.DELIVERY, deliveries)
                    if (deliveries >= MR.escoltaTotal) { winLevel(); return }
                    s.phase = "out"
                }
            }
            "out" -> {
                val v = MR.shipSpeed * 1.3 * dt
                s.x += cos(s.ang) * v; s.y += sin(s.ang) * v
                if (hypot(s.x, s.y) > 340) { s.phase = "gap"; s.t = MR.gap; s.n++ }
            }
        }
    }

    /* ---------- Travesía ---------- */
    private fun updateVoyage(dt: Double) {
        if (state == State.CARDS) return
        voyage += MR.travSpeed * dt
        for (p in pickups) p.y += MR.travSpeed * dt
        pickups.removeAll { it.y >= 330 }
        for (h in hazards) h.y += MR.travSpeed * dt
        pickT -= dt
        if (pickT <= 0) {
            pickT = 2.4 + wr.next() * 2.4
            val r = wr.next()
            pickups.add(Pickup((wr.next() - 0.5) * 300, -320.0, if (r < 0.6) "barril" else if (r < 0.85) "restos" else "cofre", nid++))
        }
        if (voyage >= MR.travTotal) winLevel()
    }
    private fun collect(p: Pickup) {
        pickups.remove(p)
        val pool = listOf("dmg", "spd", "cc", "rng", "hp", "rep", "arm", "bar", "chain", "cf")
        val n = if (p.kind == "restos") 2 else 1
        val got = ArrayList<String>()
        repeat(n) { val id = pool[floor(rr * pool.size).toInt()]; lv[id] = lv[id]!! + 1; got.add(DEFS.first { it.id == id }.label) }
        if (p.kind == "cofre") { chests++; lv["dmg"] = lv["dmg"]!! + 1; got.add(DEFS.first { it.id == "dmg" }.label) }
        refresh()
        if (p.kind == "cofre") hp = min(st.hp, hp + st.hp * 0.35)
        found += got.size
        text(p.x, p.y - 16, "+ " + got.joinToString(" · "), "#ffe9a8", true, 1.3)
        burst(p.x, p.y, "#ffd27a", 12, 90.0)
        fx.add(Fx("splash", p.x, p.y, 0.0, 0.0, 0.5, 0.5, "#bfe8ff", 14.0))
        emit(GEvent.PICKUP, 0)
    }
    val missionProgress get() = if (mode == Mode.ESCOLTA) deliveries.toDouble() / MR.escoltaTotal else if (mode == Mode.TRAVESIA) min(1.0, voyage / MR.travTotal) else 0.0
    val score get() = wave * 1000 + kills

    private fun threat(e: Enemy): Double {
        val T = when (e.type) { EType.PUFFER -> 60.0; EType.SEAHORSE -> 55.0; EType.BOSS, EType.CAPTAIN -> 45.0; EType.MEGAGUN -> 50.0; EType.PIRATE -> 40.0; EType.ANGLER -> 42.0; EType.EEL, EType.FIREFISH -> 35.0; EType.NARWHAL -> 30.0; else -> 0.0 }
        if (e.toShip && ship != null) return 50 + T
        return T + (if (e.elite) 25 else 0)
    }
    private fun target(): Enemy? {
        val R = range
        lureFor(0.0, 0.0, R)?.let { return it }
        var best: Enemy? = null; var bs = Double.NEGATIVE_INFINITY
        for (e in enemies) {
            if (e.dead || hidden(e)) continue
            val d = hypot(e.x, e.y)
            if (d > R + e.r) continue
            val s = when (aim) { Aim.CERCA -> -d; Aim.FUERTE -> e.hp; Aim.DEBIL -> -e.hp; Aim.PELIGRO -> threat(e) + (400 - d) / 8 }
            if (s > bs) { bs = s; best = e }
        }
        return best
    }
    private fun nearestTo(x: Double, y: Double, maxD: Double, vararg not: Enemy?): Enemy? {
        var b: Enemy? = null; var bd = maxD * maxD
        for (e in enemies) {
            if (e.dead || not.contains(e) || hidden(e)) continue
            val d = (e.x - x).pow(2) + (e.y - y).pow(2)
            if (d < bd) { bd = d; b = e }
        }
        return b
    }
    private fun makeLightning(tx: Double, ty: Double) {
        val x = tx + (rr - 0.5) * 200; val y = -340.0
        bolt = (0..12).map { i -> val k = i / 12.0; (x + (tx - x) * k + (rr - 0.5) * 40 * (1 - k)) to (y + (ty - y) * k) }
    }

    /* ---------- Torretas ---------- */
    private fun turrets(dt: Double) {
        val s = st
        if (s.tA > 0) {
            tcd[0] -= dt; tFire[0] = max(0.0, tFire[0] - dt)
            val (px, py) = TURRET_POS["tA"]!!
            var best: Enemy? = null
            for (e in enemies) if (!e.dead && !hidden(e) && hypot(e.x - px, e.y - py) < 250 && (best == null || e.hp + e.shell > best.hp + best.shell)) best = e
            if (best != null) {
                tAim[0] = atan2(best.y - py, best.x - px)
                if (tcd[0] <= 0) {
                    tcd[0] = 1 / (0.6 * (1 + 0.08 * (lv["tA"]!! - 1))); tFire[0] = 0.3
                    bolts.add(Bolt(px, py, px, py, best, s.tA, false, true, "harpoon", 380.0)); emit(GEvent.HARPOON, 0)
                }
            }
        }
        if (s.tR > 0) {
            tcd[1] -= dt; tFire[1] = max(0.0, tFire[1] - dt)
            if (tcd[1] <= 0) {
                val R = 45.0 + 5 * (lv["tR"]!! - 1)
                var best: Enemy? = null; var bn = 0
                for (e in enemies) {
                    if (e.dead || hypot(e.x, e.y) > 230) continue
                    var n = 0
                    for (o in enemies) if (!o.dead && (o.x - e.x).pow(2) + (o.y - e.y).pow(2) < R * R) n++
                    if (n > bn) { bn = n; best = e }
                }
                if (best != null) {
                    tcd[1] = max(2.2, 4 - 0.2 * (lv["tR"]!! - 1))
                    val (px, py) = TURRET_POS["tR"]!!
                    tAim[1] = atan2(best.y - py, best.x - px); tFire[1] = 0.36
                    fx.add(Fx("netfly", px, py - 6, 0.0, 0.0, 0.38, 0.38, "#e8d9b0", R).also { it.tx = best.x; it.ty = best.y })
                    nets.add(Net(best.x, best.y, R, 0.38)); emit(GEvent.NET, 0)
                } else tcd[1] = 0.5
            }
        }
        if (s.tN > 0) {
            tcd[2] -= dt; slamT = max(0.0, slamT - dt)
            val R = 80.0 + 6 * (lv["tN"]!! - 1)
            if (tcd[2] <= 0 && enemies.any { !it.dead && hypot(it.x, it.y) < R }) {
                tcd[2] = max(1.5, 3 - 0.15 * (lv["tN"]!! - 1)); slamT = 0.5
                fx.add(Fx("slam", 0.0, 10.0, 0.0, 0.0, 0.5, 0.5, "#c9a46a", R))
                repeat(22) {
                    val a = rr * PI * 2; val v = 25 + rr * 90; val r2 = R * (0.6 + rr * 0.4); val life = 0.4 + rr * 0.35
                    fx.add(Fx("spray", cos(a) * r2, 10 + sin(a) * r2 * 0.8, cos(a) * v, sin(a) * v * 0.6 - 40 - rr * 70, life, life, "#d8f0ff"))
                }
                var i = 0
                while (i < enemies.size) { val e = enemies[i++]; if (!e.dead && hypot(e.x, e.y) < R + e.r) damage(e, s.tN, true, "turret") }
                shake = max(shake, 0.1); emit(GEvent.SLAM, 0)
            }
        }
    }

    /* ---------- Costa: los huecos apuntan y disparan solos ---------- */
    private fun pickFor(px: Double, py: Double, R: Double, minR: Double = 0.0, dense: Double = 0.0): Enemy? {
        lureFor(px, py, R)?.let { return it }
        var best: Enemy? = null; var bs = Double.NEGATIVE_INFINITY
        for (e in enemies) {
            if (e.dead || hidden(e)) continue
            val d = hypot(e.x - px, e.y - py)
            if (d > R + e.r || d < minR) continue
            val sc = if (dense > 0) { var c = 0.0; for (o in enemies) if (!o.dead && (o.x - e.x).pow(2) + (o.y - e.y).pow(2) < dense * dense) c++; c - d / 1000 }
            else when (aim) { Aim.CERCA -> -d; Aim.FUERTE -> e.hp; Aim.DEBIL -> -e.hp; Aim.PELIGRO -> threat(e) + (400 - d) / 8 }
            if (sc > bs) { bs = sc; best = e }
        }
        return best
    }

    /** Recorrido en U del buque: sube por la derecha, rodea el faro por detrás y baja por la izquierda. */
    fun fleetPath(s: Double): Triple<Double, Double, Double> {
        val up = FLEET.startY; val arc = PI * FLEET.R
        if (s < up) return Triple(FLEET.leg, FLEET.startY - s, -PI / 2)
        if (s < up + arc) { val a = (s - up) / FLEET.R; return Triple(cos(a) * FLEET.R, -sin(a) * FLEET.R, -PI / 2 - a) }
        return Triple(-FLEET.leg, s - up - arc, PI / 2)
    }
    val fleetLen get() = FLEET.startY * 2 + PI * FLEET.R
    private fun fleetUpdate(dt: Double) {
        if (fleet == null) fleetCd = max(0.0, fleetCd - dt)
        if (gear.tools.containsKey("buque")) toolCds["buque"] = fleetCd
        for (k in toolCds.keys.toList()) if (k != "buque") toolCds[k] = max(0.0, toolCds[k]!! - dt)
        if (fleet == null && fleetAt >= 0 && t >= fleetAt) {
            fleetAt = -1.0
            val (x, y, hd) = fleetPath(0.0)
            fleet = Fleet(0.0, x, y, hd, 1.2, 0.0, 1); emit(GEvent.FLEET, 0)
        }
        val f = fleet ?: return
        f.s += FLEET.speed * dt
        if (f.s >= fleetLen) { fleet = null; return }
        val (x, y, hd) = fleetPath(f.s); f.x = x; f.y = y; f.hd = hd
        f.fire = max(0.0, f.fire - dt); f.cd -= dt
        if (f.cd > 0) return
        val tgs = ArrayList<Enemy>()
        repeat(FLEET.shots) { nearestTo(f.x, f.y, FLEET.range, *tgs.toTypedArray())?.let { tgs.add(it) } }
        if (tgs.isEmpty()) { f.cd = 0.25; return }
        f.cd = FLEET.cd; f.fire = 0.25
        for (e in tgs) {
            val a = atan2(e.y - f.y, e.x - f.x)
            f.side = if (sin(a - f.hd) >= 0) 1 else -1
            val ox = f.x + cos(f.hd + f.side * PI / 2) * 8; val oy = f.y + sin(f.hd + f.side * PI / 2) * 8
            bolts.add(Bolt(ox, oy, ox, oy, e, st.dmg * FLEET.dmg * toolPow(gear.tools["buque"] ?: 1), false, false, "cball", 380.0, straight = true))
            fx.add(Fx("cannon", ox, oy, 0.0, 0.0, 0.4, 0.4, "big", 6.0).also { it.h = a })
            fx.add(Fx("smoke", ox + cos(a) * 14, oy + sin(a) * 14, cos(a) * 22, sin(a) * 22 - 6, 1.2, 1.2, "", 8.0))
            fx.add(Fx("smoke", ox + cos(a) * 8, oy + sin(a) * 8, cos(a) * 12, sin(a) * 12 - 4, 0.9, 0.9, "", 6.0))
        }
        emit(GEvent.CANNON, 0)
    }

    /** Bala o virote en línea recta con tiro adelantado: golpea a la primera criatura que cruza. */
    private fun costaBolt(b: Bolt, dt: Double) {
        if (b.vx.isNaN()) {
            val e = b.t
            var tx = e?.x ?: b.x; var ty = e?.y ?: (b.y - 100)
            if (e != null && !e.dead) {
                val tt = hypot(tx - b.x, ty - b.y) / b.speed; val v = if (e.stun > 0) 0.0 else e.spd * (if (e.slowT > 0) 0.6 else 1.0)
                tx += cos(e.hd) * v * tt; ty += sin(e.hd) * v * tt
            }
            val d = hypot(tx - b.x, ty - b.y).let { if (it == 0.0) 1.0 else it }
            b.vx = (tx - b.x) / d; b.vy = (ty - b.y) / d; b.left = 480.0
        }
        b.px = b.x; b.py = b.y
        val step = b.speed * dt
        b.x += b.vx * step; b.y += b.vy * step; b.left -= step
        var hit: Enemy? = null; var best = Double.POSITIVE_INFINITY
        for (e in enemies) {
            if (e.dead || hidden(e)) continue
            val ex = e.x - b.px; val ey = e.y - b.py; val k = max(0.0, min(step, ex * b.vx + ey * b.vy))
            val cx = b.px + b.vx * k - e.x; val cy = b.py + b.vy * k - e.y; val r2 = e.r + 5
            if (cx * cx + cy * cy <= r2 * r2 && k < best) { best = k; hit = e }
        }
        if (hit != null) {
            val e = hit; val br = b.br
            b.gone = true
            if (b.w != null) hitW(e, b.d, b.w, br, b.crit, b.w == Wpn.CANON || b.crit || rr < 0.35)
            else { val d = damage(e, b.d, false, "turret"); if (d > 0.5) text(e.x, e.y - 12, Math.round(d).toString(), "#bfe8ff", false, 0.5) }
            if (b.crit) { crits++; emit(GEvent.CRIT, 0) }
            if (b.kind == "cball") {
                burst(e.x, e.y, "#9aa3b2", 7, 90.0)
                fx.add(Fx("boom", e.x, e.y, 0.0, 0.0, 0.3, 0.3, "#ffcf8a", if (br == 1) 26.0 else 14.0))
                fx.add(Fx("splash", e.x, e.y + 4, 0.0, 0.0, 0.45, 0.45, "#bfe8ff", 10.0))
                fx.add(Fx("spout", e.x, e.y + 2, 0.0, 0.0, 0.6, 0.6, "", 6.0))
                if (br == 1 && b.w == Wpn.CANON) {
                    val r2 = if (b.fin) 36.0 else 26.0
                    var i = 0
                    while (i < enemies.size) {
                        val o = enemies[i++]
                        if (o === e || o.dead || (o.x - e.x).pow(2) + (o.y - e.y).pow(2) >= (r2 + o.r).pow(2)) continue
                        hitW(o, b.d * 0.5, Wpn.CANON, 1, false, false)
                        if (b.fin && !o.dead) { o.burn = max(o.burn, b.d * 0.12); o.burnT = max(o.burnT, 3.0) }
                    }
                    if (b.fin && !e.dead) { e.burn = max(e.burn, b.d * 0.12); e.burnT = max(e.burnT, 3.0) }
                }
            } else {
                burst(e.x, e.y, "#e6c58f", 3, 60.0)
                if (b.fin && b.w == Wpn.BALLESTA && br == 1) {
                    nearestTo(e.x, e.y, 90.0, e)?.let { o -> hitW(o, b.d * 0.6, Wpn.BALLESTA, 1, false, false); fx.add(Fx("ring", o.x, o.y, 0.0, 0.0, 0.25, 0.25, "#ffd27a")) }
                }
            }
            return
        }
        if (b.left <= 0) {
            b.gone = true
            fx.add(Fx("splash", b.x, b.y, 0.0, 0.0, 0.45, 0.45, "#bfe8ff", if (b.kind == "cball") 9.0 else 5.0))
            if (b.kind == "cball") fx.add(Fx("spout", b.x, b.y, 0.0, 0.0, 0.7, 0.7, "", 7.0))
        }
    }

    private fun costaUpdate(dt: Double) {
        val gy = COSTA.gunY
        lamp = 0.0
        volleyCd = max(0.0, volleyCd - dt)
        for (s in slots) {
            val w = s.w ?: continue
            if (!s.open) continue
            if (s.ice > 0) { s.ice = max(0.0, s.ice - dt); if (s.ice > 0) { s.on = false; continue } }
            s.fire = max(0.0, s.fire - dt); s.cd -= dt; s.on = false
            val W = weaponStat(w, s.lv, s.br)
            val fin = s.br > 0 && s.lv >= COSTA.maxLv
            val tg = pickFor(s.x, gy, W.range, if (w == Wpn.MORTERO) 60.0 else 0.0, if (w == Wpn.MORTERO) W.R else 0.0) ?: continue
            val want = atan2(tg.y - gy, tg.x - s.x)
            s.aim += atan2(sin(want - s.aim), cos(want - s.aim)) * min(1.0, dt * 14)
            if (w == Wpn.LUZ) {
                s.on = true; s.tx = tg.x; s.ty = tg.y
                s.pulse -= dt
                val flash = s.br == 1 && s.pulse <= 0
                if (flash) { s.pulse = if (fin) 1.4 else 2.2; fx.add(Fx("ring", tg.x, tg.y, 0.0, 0.0, 0.35, 0.35, "#fff6c8")); emit(GEvent.BLIND, 0) }
                var n = 0; var i = 0
                while (i < enemies.size) {
                    val e = enemies[i++]
                    if (e.dead || n >= W.n || (e.x - tg.x).pow(2) + (e.y - tg.y).pow(2) > (W.R + e.r).pow(2)) continue
                    n++
                    hitW(e, W.dmg * dt, Wpn.LUZ, s.br, false, false)
                    e.slowT = max(e.slowT, if (s.br == 1) 0.6 else 0.3)
                    if (flash && e.type != EType.BOSS) e.stun = max(e.stun, if (fin) 1.1 else 0.6)
                }
                continue
            }
            if (s.cd > 0) continue
            s.cd += 1 / W.rate; s.fire = 0.22
            val crit = rr < st.cc; val fcrit = if (crit) st.cf else 1.0
            val mx = s.x + cos(s.aim) * 14; val my = gy + sin(s.aim) * 14
            when (w) {
                Wpn.CANON -> {
                    val tgs = arrayListOf(tg)
                    for (i in 1 until W.n) nearestTo(tg.x, tg.y, 140.0, *tgs.toTypedArray())?.let { tgs.add(it) }
                    for (t2 in tgs) bolts.add(Bolt(s.x, gy, s.x, gy, t2, W.dmg * fcrit, crit, true, "cball", if (s.br == 1) 300.0 else 340.0, Wpn.CANON, s.br, fin))
                    fx.add(Fx("cannon", s.x, gy, 0.0, 0.0, 0.35, 0.35, "", 14.0).also { it.h = s.aim })
                    fx.add(Fx("smoke", mx, my, cos(s.aim) * 14, sin(s.aim) * 14 - 6, 0.9, 0.9, "", if (s.br == 1) 9.0 else 6.0))
                    shake = max(shake, if (s.br == 1) 0.06 else 0.03); emit(GEvent.CANNON, 0)
                }
                Wpn.BALLESTA -> {
                    for (i in 0 until W.n) {
                        val t2 = if (i == 0) tg else nearestTo(tg.x, tg.y, 120.0, tg) ?: tg
                        bolts.add(Bolt(s.x + (if (i > 0) 5.0 * i else -(W.n - 1) * 2.5), gy, s.x, gy, t2, W.dmg * fcrit, crit, true, "quarrel", if (s.br == 1) 640.0 else 560.0, Wpn.BALLESTA, s.br, fin))
                    }
                    emit(GEvent.HARPOON, 0)
                }
                else -> {
                    val fly = max(0.6, min(1.2, hypot(tg.x - s.x, tg.y - gy) / 260))
                    shells.add(Shell(s.x, gy, tg.x, tg.y, 0.0, fly, W.R, W.dmg * fcrit, "mortar", s.br == 1, s.br == 2, fin))
                    fx.add(Fx("smoke", s.x, gy - 10, 0.0, -18.0, 1.0, 1.0, "", 7.0)); emit(GEvent.SLAM, 0)
                }
            }
            burst(mx, my, "#ffd9a0", 3, 50.0)
        }
    }

    fun shellPos(sh: Shell): Triple<Double, Double, Double> {
        val k = max(0.0, min(1.0, sh.t / sh.max))
        return Triple(sh.sx + (sh.tx - sh.sx) * k, sh.sy + (sh.ty - sh.sy) * k, if (sh.kind == "barrel") 0.0 else sin(k * PI) * 70)
    }

    /* ---------- Mecánicas de zona ---------- */
    private fun mechanics(dt: Double) {
        val m = zone.mech
        if (m == Mech.ICE && wave > 0) {
            frozen = max(0.0, frozen - dt); frostT -= dt
            if (frostT <= 3 && !frostWarned) { frostWarned = true; emit(GEvent.FROSTWARN, 0) }
            if (frostT <= 0) { frostT = 16 + rr * 6; frostWarned = false; frozen = 4.5; text(0.0, -100.0, t("¡ESCARCHA!"), "#bfe8ff", true, 1.2); emit(GEvent.FROST, 0) }
        }
        if (m == Mech.LAVA && wave > 0) {
            eruptT -= dt
            if (eruptT <= 0) {
                eruptT = 9 + rr * 5
                repeat(2 + wave / 12) { val a = rr * PI * 2; val d = 70 + rr * 150; hazards.add(Hazard(cos(a) * d, sin(a) * d, 1.3, 42.0)) }
            }
        }
        if (hazards.isNotEmpty()) {
            for (h in hazards.toList()) {
                h.t -= dt
                if (h.t <= 0) {
                    fx.add(Fx("boom", h.x, h.y, 0.0, 0.0, 0.7, 0.7, "#ff8a3d", h.r * 1.6)); burst(h.x, h.y, "#ff8a3d", 16, 150.0)
                    var i = 0
                    while (i < enemies.size) { val e = enemies[i++]; if (e.dead || (e.x - h.x).pow(2) + (e.y - h.y).pow(2) > (h.r + e.r).pow(2)) continue; damage(e, st.dmg * 3 + (if (e.type == EType.BOSS) 0.0 else e.max * 0.25), true, "area") }
                    hurt(st.hp * (h.pw ?: 0.02)); emit(GEvent.ERUPT, 0) // ceniza (o charco del Titán)
                }
            }
            hazards.removeAll { it.t <= 0 }
        }
    }

    /* ---------- Bucle ---------- */
    fun update(dt: Double) {
        if (over || state == State.CARDS) return
        val s = st
        t += dt
        hurtT = max(0.0, hurtT - dt); shake = max(0.0, shake - dt * 1.4); flashCd = max(0.0, flashCd - dt); lightning = max(0.0, lightning - dt)
        nextLightning -= dt
        if (nextLightning <= 0) {
            lightning = 0.4
            nextLightning = if (bl["tormenta"]!! > 0) 3 + rr * 4 else 7 + rr * 11
            val alive = enemies.filter { !it.dead && hypot(it.x, it.y) < 260 }
            if (bl["tormenta"]!! > 0 && alive.isNotEmpty()) {
                val hits = alive.shuffled(rnd).take(2 + 2 * bl["tormenta"]!!)
                makeLightning(hits[0].x, hits[0].y)
                for (e in hits) { fx.add(Fx("strike", e.x, e.y, 0.0, 0.0, 0.4, 0.4, "#dfe8ff", 30.0)); damage(e, s.dmg * 6, true, "area") }
            } else makeLightning((rr - 0.5) * 260, (rr - 0.5) * 200)
            emit(GEvent.THUNDER, 0)
        }
        hp = min(s.hp, hp + s.rep * dt)
        if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0 }
        if (taps < TAP_MAX) { tapT += dt; if (tapT >= s.tapCd) { tapT = 0.0; taps++ } } else tapT = 0.0
        if (poisonT > 0) {
            poisonT -= dt
            hurt(poisonDps * dt, null, true)
            if (poisonT <= 0) poisonDps = 0.0
            if (hp <= 0 && !over) { hurt(0.0); if (over) return }
        }
        dim = enemies.count { !it.dead && it.type == EType.ANGLER && hypot(it.x, it.y) < 160 }
        if (bl["escudo"]!! > 0 && state != State.PAUSE) shield = min(s.bar, shield + 3 * bl["escudo"]!! * dt)

        if (siegeBack.isNotEmpty()) siegeReturns(dt)
        when (state) {
            State.SPAWN -> {
                spawnT -= dt
                if (spawnT <= 0 && queue.isNotEmpty()) { spawn(queue.removeFirst()); spawnT = max(0.18, 0.95 - wave * 0.025) }
                if (queue.isEmpty()) state = State.CLEAR
            }
            State.CLEAR -> if (enemies.none { !it.dead } && siegeBack.isEmpty() && fx.none { (it.kind == "krdie" || it.kind == "wreck") && it.t > 0.3 }) {
                state = State.PAUSE; pauseT = 1.6
                var pw = Math.round(s.pw).toInt() + 3 + wave
                val it = min(floor(pearls * s.int).toInt(), (6 + wave) * max(1, lv["int"]!! + (perm["interest"] ?: 0)))
                if (it > 0) pw += it
                gain(pw)
                text(0.0, -95.0, "+$pw" + L(" perlas", " pearls") + (if (it > 0) " (+$it" + L(" interés)", " interest)") else ""), "#8fe9ff", true, 1.4)
                coral += s.cw * zone.reward
                if (bl["marea"]!! > 0) hp = min(s.hp, hp + s.hp * 0.2 * bl["marea"]!!)
                if ((level != null || mode == Mode.ASEDIO || mode == Mode.COSTA) && wave >= lastWave) {
                    val T = trial
                    if (T != null && !trialMet) { T.failed = true; gameOver(); return }
                    winLevel(); return
                }
                if (mode == Mode.AGUANTE || mode == Mode.TRAVESIA) pauseT = 0.5
                if (mode == Mode.COSTA) pauseT = COSTA.pause
                if ((if (level != null) shownWave else wave) % 5 == 0) {
                    dealCards()
                    if (cardOpts.isNotEmpty()) { state = State.CARDS; emit(GEvent.CARDS, 0); return }
                }
            }
            else -> { pauseT -= dt; if (pauseT <= 0) { wave++; startWave() } }
        }

        mechanics(dt)
        if (over) return
        if (mode == Mode.COSTA) costaUpdate(dt) else { turrets(dt); landNets(dt); fleetUpdate(dt) }

        val tg = if (mode == Mode.COSTA) null else target()
        if (tg != null) {
            val want = atan2(tg.y - LAMP_Y, tg.x)
            lamp += atan2(sin(want - lamp), cos(want - lamp)) * min(1.0, dt * 18)
        } else if (mode != Mode.COSTA) lamp += dt * 0.7
        cd -= dt * (if (frozen > 0) 0.45 else 1.0) * max(0.5, 0.72.pow(dim.toDouble()))
        if (tg != null && cd <= 0) {
            cd = max(0.0, cd + 1 / s.spd)
            fun fire(e: Enemy) { val crit = rr < s.cc; bolts.add(Bolt(0.0, LAMP_Y, 0.0, LAMP_Y, e, s.dmg * (if (crit) s.cf else 1.0), crit, false, "light", 480.0)) }
            fire(tg)
            if (s.twin > 0 && rr < s.twin) fire(nearestTo(tg.x, tg.y, 160.0, tg) ?: tg)
            emit(GEvent.SHOT, 0)
        }

        // Proyectiles
        var bi = 0
        while (bi < bolts.size) {
            val b = bolts[bi++]
            if (b.gone) continue
            if (b.w != null || b.straight) { costaBolt(b, dt); continue }
            if (b.t == null || b.t!!.dead) { b.t = nearestTo(b.x, b.y, 400.0); if (b.t == null) { b.gone = true; continue } }
            val e = b.t!!; val dx = e.x - b.x; val dy = e.y - b.y; val d = hypot(dx, dy).let { if (it == 0.0) 1.0 else it }; val sp = b.speed * dt
            b.px = b.x; b.py = b.y
            if (d <= sp + e.r * 0.6) {
                b.gone = true
                val dealt = damage(e, b.d, false, if (b.kind == "light") "beam" else "turret")
                if (b.kind == "harpoon") { burst(e.x, e.y, "#c9a46a", 5, 70.0); continue }
                burst(e.x, e.y, if (b.crit) "#ffe27a" else "#fff6c8", if (b.crit) 6 else 2, 60.0)
                if (e.armor > 0 && dealt < b.d * 0.5) text(e.x, e.y - 12, t("coraza"), "#e8c39e", false, 0.5)
                if (bl["fuego"]!! > 0 && !e.dead) { e.burn = max(e.burn, dealt * 0.4 * bl["fuego"]!! / 2); e.burnT = 2.0 }
                val C = cb
                if (C.burn > 0 && !e.dead) { e.burn = max(e.burn, dealt * C.burn / 2); e.burnT = max(e.burnT, 2.0) }
                if (C.slow > 0 && !e.dead && rr < C.slow) e.slowT = max(e.slowT, 0.8)
                if (C.splash > 0 && !b.bounce) {
                    var i = 0
                    while (i < enemies.size) { val o = enemies[i++]; if (o !== e && !o.dead && hypot(o.x - e.x, o.y - e.y) < 38 + o.r) damage(o, b.d * C.splash, false, "area") }
                    fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.35, 0.35, "#fff1c8", 30.0))
                }
                if (b.crit) {
                    crits++
                    if (bl["hielo"]!! > 0) e.slowT = max(e.slowT, 1.5)
                    text(e.x, e.y - 10, Math.round(dealt).toString() + "!", "#ffe27a", true, 0.7)
                    emit(GEvent.CRIT, 0)
                }
                if (!b.bounce && rr < s.chain) nearestTo(e.x, e.y, 110.0, e)?.let { bolts.add(Bolt(e.x, e.y, e.x, e.y, it, b.d * 0.6, false, true, "light", 480.0)) }
            } else { b.x += dx / d * sp; b.y += dy / d * sp }
        }
        bolts.removeAll { it.gone }

        if (mode == Mode.ESCOLTA) { updateShip(dt); if (over) return }
        if (mode == Mode.TRAVESIA) { updateVoyage(dt); if (over) return }

        // Bombas en arco
        var si = 0
        while (si < shells.size) {
            val sh = shells[si++]
            sh.t += dt
            if (sh.t < sh.max || sh.gone) continue
            sh.gone = true
            fx.add(Fx("boom", sh.tx, sh.ty, 0.0, 0.0, 0.5, 0.5, "#ff8a3d", sh.R)); fx.add(Fx("splash", sh.tx, sh.ty, 0.0, 0.0, 0.6, 0.6, "#bfe8ff", sh.R * 0.6))
            burst(sh.tx, sh.ty, if (sh.kind == "volley") "#ffd27a" else "#ff9a52", if (sh.kind == "bomblet") 5 else 10, 110.0)
            shake = max(shake, if (sh.kind == "bomblet") 0.04 else 0.08)
            var i = 0
            while (i < enemies.size) {
                val e = enemies[i++]
                if (e.dead || (e.x - sh.tx).pow(2) + (e.y - sh.ty).pow(2) >= (sh.R + e.r).pow(2)) continue
                if (sh.kind == "volley" || sh.kind == "barrel") {
                    val d = damage(e, sh.d, true, "area"); if (d > 0.5) text(e.x, e.y - 12, Math.round(d).toString(), "#ffd27a", true, 0.6)
                    if (sh.kind == "barrel" && !e.dead && e.type != EType.BOSS) e.stun = max(e.stun, TOOLS["barril"]!!.stun)
                } else {
                    hitW(e, sh.d, Wpn.MORTERO, if (sh.burn) 1 else if (sh.cluster) 2 else 0, false, sh.kind != "bomblet")
                    if (sh.burn && !e.dead) { e.burn = max(e.burn, sh.d * (if (sh.fin) 0.45 else 0.3)); e.burnT = if (sh.fin) 6.0 else 3.0 }
                }
            }
            if (sh.cluster) { val nb = if (sh.fin) 6 else 4; for (k in 0 until nb) { val a = k * PI * 2 / nb + 0.4; val r = sh.R * 0.9; shells.add(Shell(sh.tx, sh.ty, sh.tx + cos(a) * r, sh.ty + sin(a) * r * 0.7, 0.0, 0.3, sh.R * 0.5, sh.d * 0.4, "bomblet")) } }
            emit(GEvent.BOOM, 0)
        }
        shells.removeAll { it.gone }

        // Bolas de fuego y cañonazos
        for (f in fireballs.toList()) {
            if (f.gone) continue
            f.t += dt
            if (f.t >= f.max) {
                f.gone = true
                fx.add(Fx("boom", f.tx, f.ty, 0.0, 0.0, 0.45, 0.45, if (f.ball) "#ffcf8a" else "#ff8a3d", if (f.ball) 26.0 else 30.0))
                burst(f.tx, f.ty, if (f.ball) "#555b66" else "#ff8a3d", 10, 110.0)
                if (f.ball) shake = max(shake, 0.15)
                val sp = ship
                if (f.toShip) { if (sp != null && hypot(sp.x - f.tx, sp.y - f.ty) < 34) hurtShip(f.d) } else hurt(f.d)
                if (over) return
            }
        }
        fireballs.removeAll { it.gone }

        // Criaturas
        var ei = 0
        while (ei < enemies.size) {
            val e = enemies[ei++]
            if (e.dead) continue
            e.age += dt; e.hitT = max(0.0, e.hitT - dt); e.slowT = max(0.0, e.slowT - dt)
            if (e.burnT > 0) {
                e.burnT -= dt
                damage(e, e.burn * dt, true, "area")
                if (rr < dt * 8) fx.add(Fx("p", e.x + (rr - 0.5) * e.r, e.y, 0.0, -30.0, 0.4, 0.4, "#ff9a3d"))
                if (e.dead) continue
            }
            e.phase += dt
            if (e.type == EType.MEGA) { megaUpdate(e, dt); continue }
            if (e.type == EType.MEGAGUN) { megaGunUpdate(e, dt); if (over) return; continue }
            if (e.type == EType.CAPGUN) { capGunUpdate(e); continue }
            if (e.type == EType.TENTACLE) { tentUpdate(e, dt); if (over) return; continue }
            if (e.type == EType.BPART) { partUpdate(e, dt); if (over) return; continue }
            if (e.type == EType.BOSS && e.kr != null) { epicUpdate(e, dt); if (over) return; continue }
            if (e.stun <= 0 && e.cap != null) { captainUpdate(e, dt); if (over) return; continue }
            if (e.stun <= 0 && e.route != null) { siegeShip(e, dt); if (over) return; continue }
            if (e.stun > 0) { e.stun -= dt; continue }
            if (e.type == EType.SEAHORSE) {
                e.atk -= dt
                if (e.atk <= 0) {
                    e.atk = e.atkRate
                    var n = 0
                    for (o in enemies) { if (o.dead || o === e || o.hp >= o.max || (o.x - e.x).pow(2) + (o.y - e.y).pow(2) > 85 * 85) continue; o.hp = min(o.max, o.hp + o.max * (if (o.type == EType.BOSS) 0.03 else 0.14)); n++ }
                    if (n > 0) { fx.add(Fx("heal", e.x, e.y, 0.0, 0.0, 0.7, 0.7, "#7ef0c0", 85.0)); emit(GEvent.HEAL, 0) }
                }
            }
            if (e.type == EType.BOSS) {
                e.summonT -= dt
                if (e.summonT <= 0) {
                    e.summonT = if (e.enraged) 3.5 else 6.0
                    repeat(3) { val a = rr * PI * 2; make(zone.minion, e.x + cos(a) * 30, e.y + sin(a) * 30); waveTotal++ }
                    fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.5, 0.5, zone.tint))
                }
                if (!e.enraged && e.age > BOSS_ENRAGE) {
                    e.enraged = true; e.dmg *= 1.6; e.atkRate *= 0.6; e.spd *= 1.5
                    text(e.x, e.y - 40, t("¡FURIA!"), "#ff5c7a", true, 1.4); emit(GEvent.ENRAGE, 0)
                }
            }
            val tg2 = goal(e)
            val rx = e.x - tg2.x; val ry = e.y - tg2.y; val d = hypot(rx, ry).let { if (it == 0.0) 1.0 else it }
            val stop = if (tg2.ship) (if (e.stop > 100) e.stop * 0.7 else e.r + 16) else e.stop
            val R = if (tg2.ship) 14.0 else 30.0
            val hitX = tg2.x + rx / d * R; val hitY = tg2.y + ry / d * R - 6
            e.hd = atan2(-ry, -rx)
            if (mode == Mode.TRAVESIA && d > stop + 20) e.y += MR.travSpeed * dt
            e.wakeT -= dt
            if (e.type == EType.SEAL) e.under = d > stop + 4 && e.phase % 3.8 < 2.2
            if (e.type == EType.NARWHAL) {
                if (e.mode == 0 && d < 140 && d > stop + 10) { e.mode = 1; e.chargeT = 1.0; emit(GEvent.CHARGE, 0) }
                if (e.mode == 1) { e.chargeT -= dt; if (e.chargeT <= 0) e.mode = 2; continue }
                if (e.mode == 2 && d <= stop) {
                    e.mode = 3
                    fx.add(Fx("bash", hitX, hitY, 0.0, 0.0, 0.45, 0.45, "", e.r * 2)); fx.add(Fx("splash", hitX, hitY, 0.0, 0.0, 0.6, 0.6, "#bfe8ff", 24.0))
                    shake = max(shake, 0.25); emit(GEvent.BITE, 0)
                    strike(tg2, e.dmg, e)
                    e.dmg *= 0.3; e.atk = e.atkRate
                    if (over) return
                }
            }
            if (d > stop) {
                val sp = e.spd * dt * (if (e.slowT > 0) 0.5 else 1.0) * (if (e.type == EType.SARDINE) 1 + 0.25 * sin(e.age * 6 + e.wob) else 1.0) * (if (e.type == EType.NARWHAL && e.mode == 2) 8.0 else 1.0)
                e.x -= rx / d * sp; e.y -= ry / d * sp
                if (e.wakeT <= 0) { e.wakeT = if (e.type == EType.SARDINE || e.type == EType.MINI) 0.6 else 0.35; fx.add(Fx("wake", e.x, e.y, 0.0, 0.0, 0.9, 0.9, "", e.r)) }
            } else if (e.type == EType.PUFFER) {
                fx.add(Fx("boom", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "#ffd166", 50.0)); fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.45, 0.45, "#fff1b8")); fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.7, 0.7, "#bfe8ff", 26.0))
                for (i in 0 until 16) { val a = i / 16.0 * PI * 2; val v = 150 + rr * 60; fx.add(Fx("spray", e.x, e.y, cos(a) * v, sin(a) * v, 0.35, 0.35, "#c4851a")) }
                burst(e.x, e.y, "#ffd166", 18, 140.0)
                kill(e, false); emit(GEvent.BOOM, 0)
                strike(tg2, e.dmg)
                if (over) return
            } else if (e.type == EType.SEAHORSE) {
                // se queda a distancia curando
            } else {
                e.atk -= dt * (if (e.slowT > 0) 0.6 else 1.0)
                e.lungeT = max(0.0, e.lungeT - dt)
                if (e.type == EType.FIREFISH || e.type == EType.PIRATE || e.type == EType.CAPTAIN) {
                    if (e.atk <= 0) {
                        e.atk = e.atkRate; e.lungeT = 0.24
                        val ball = e.type != EType.FIREFISH
                        val shots = if (e.type == EType.CAPTAIN) 3 else 1
                        for (i in 0 until shots) {
                            val sp = (i - (shots - 1) / 2.0) * 16
                            fireballs.add(Fireball(e.x, e.y, tg2.x + sp, (if (tg2.ship) tg2.y else tg2.y - 10) + abs(sp) * 0.3, -i * 0.12, if (ball) 1.6 else 1.4, e.dmg, ball, tg2.ship))
                        }
                        if (ball) fx.add(Fx("cannon", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "", e.r).also { it.h = e.hd })
                        emit(if (ball) GEvent.CANNON else GEvent.FIRE, 0)
                        if (e.type == EType.CAPTAIN && rr < 0.5) for (i in 0..1) { make(EType.RAIDER, e.x + (if (i == 1) 18 else -18), e.y); waveTotal++ }
                    }
                } else if (e.type == EType.EEL) {
                    if (e.chargeT > 0) { e.chargeT -= dt; if (e.chargeT <= 0) { zap(e, tg2); if (over) return } }
                    else if (e.atk <= 0) { e.atk = e.atkRate; e.chargeT = 0.5; emit(GEvent.CHARGE, 0) }
                } else if (e.atk <= 0) {
                    e.atk = e.atkRate; e.lungeT = 0.24
                    if (e.type == EType.BOSS) {
                        fx.add(Fx("ring", 0.0, 0.0, 0.0, 0.0, 0.5, 0.5, "#ff5ca8")); fx.add(Fx("splash", hitX, hitY, 0.0, 0.0, 0.7, 0.7, "#bfe8ff", 30.0))
                    } else {
                        val kind = if (e.type == EType.JELLY || e.type == EType.MINI) "sting" else if (e.type == EType.TURTLE) "bash" else "bite"
                        fx.add(Fx(kind, hitX, hitY, 0.0, 0.0, 0.3, 0.3, "", e.r).also { it.h = e.hd }); emit(GEvent.BITE, 0)
                    }
                    strike(tg2, e.dmg, e)
                    if (e.type == EType.LIONFISH && !tg2.ship) {
                        poisonT = 4.0; poisonDps = min(st.hp * 0.03, poisonDps + e.dmg * 0.45)
                        text(hitX, hitY - 12, t("VENENO"), "#b6f27a", false, 0.6); emit(GEvent.POISON, 0)
                    }
                    if (over) return
                }
            }
        }
        enemies.removeAll { it.dead }
        separate()

        stepFx(dt)
    }
    /** Las criaturas y los barcos no se atraviesan: si se tocan se empujan (el más pesado se mueve menos) y se rodean.
     *  Los cañones pegados a un barco, la foca bajo el agua y la medusa fantasma no chocan; el mega barco y el capitán no se dejan mover. */
    private fun separate() {
        val list = enemies.filter { !it.dead && it.type != EType.MEGAGUN && it.type != EType.CAPGUN && it.type != EType.TENTACLE && it.type != EType.BPART && !(it.type == EType.SEAL && it.under) && !phased(it) && !(it.cap?.let { c -> c.gap > 0 } ?: false) && !(it.kr?.let { k -> k.sub > 0 } ?: false) }
        val n = list.size
        if (n < 2) return
        fun fixed(e: Enemy) = e.type == EType.MEGA || e.kr != null || e.type == EType.CAPTAIN
        fun size(e: Enemy) = if (e.type == EType.MEGA) MEGA.L * 0.3 else e.r * (if (e.type in SHIP_TYPES) 1.0 else 0.8)
        for (i in 0 until n) {
            val a = list[i]; val ra = size(a); val fa = fixed(a)
            for (j in i + 1 until n) {
                val b = list[j]; val fb = fixed(b)
                if (fa && fb) continue
                val mn = ra + size(b); val dx = b.x - a.x; val dy = b.y - a.y
                if (abs(dx) >= mn || abs(dy) >= mn) continue
                val d2 = dx * dx + dy * dy
                if (d2 >= mn * mn) continue
                val d = sqrt(d2).let { if (it == 0.0) 0.01 else it }; val ov = (mn - d) * 0.5
                val ux = if (d > 0.02) dx / d else cos((a.id + b.id).toDouble()); val uy = if (d > 0.02) dy / d else sin((a.id + b.id).toDouble())
                val ma = if (fa) 1e9 else a.r * a.r; val mb = if (fb) 1e9 else b.r * b.r; val ka = mb / (ma + mb); val kb = ma / (ma + mb)
                val sg = if ((a.id + b.id) % 2 == 1) 0.35 else -0.35; val tx = -uy * sg * ov; val ty = ux * sg * ov
                a.x -= ux * ov * ka - tx * ka; a.y -= uy * ov * ka - ty * ka
                b.x += ux * ov * kb + tx * kb; b.y += uy * ov * kb + ty * kb
            }
        }
        // En la Costa nadie queda empujado detrás de la muralla
        if (mode == Mode.COSTA) for (e in list) if (e.y > -10 && e.kr == null && e.type != EType.MEGA) e.y = -10.0
    }

    private fun stepFx(dt: Double) {
        for (f in fx) {
            f.t -= dt
            when (f.kind) {
                "p" -> { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94 }
                "spray" -> { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * dt; f.vx *= 0.97 }
                "chip" -> { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt }
                "smoke" -> { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.96; f.vy = f.vy * 0.96 - 8 * dt }
            }
        }
        fx.removeAll { it.t <= 0 }
        for (x in texts) { x.t -= dt; x.y -= 20 * dt }
        texts.removeAll { it.t <= 0 }
    }

    val boss: Enemy? get() = enemies.firstOrNull { it.type == EType.BOSS || it.type == EType.CAPTAIN || it.type == EType.MEGA }
    fun bossFrac(b: Enemy): Double {
        val k = b.kr
        if (k != null && k.cut < epicTotal(b)) {
            // Jefe épico: lo que queda de sus piezas (las vivas cuentan por su vida)
            val total = epicTotal(b); var left = (total - k.cut).toDouble()
            for (o in enemies) if ((o.tn?.hull === b || o.bp?.hull === b) && !o.dead) left -= 1 - max(0.0, o.hp / o.max)
            return max(0.0, left / total)
        }
        if (b.type != EType.MEGA || megaOpen(b)) return max(0.0, b.hp / b.max)
        var h = 0.0; var mx = 0.0
        for (o in enemies) if (o.gun?.hull === b) { mx += o.max; if (!o.dead) h += max(0.0, o.hp) }
        return if (mx > 0) h / mx else 1.0
    }
    fun krakenLabel(b: Enemy): String {
        val k = b.kr!!; val total = epicTotal(b); val left = total - k.cut
        if (k.sub > 0) return L("SUMERGIDO", "SUBMERGED")
        if (k.kind == "titan" && left <= 0) return L("¡NÚCLEO AL DESCUBIERTO! ${ceil(k.cov).toInt()} s", "CORE EXPOSED! ${ceil(k.cov).toInt()} s")
        if (left <= 0) return L("¡CUERPO AL DESCUBIERTO!", "BODY EXPOSED")
        val (es, en) = when (k.kind) { "kraken" -> "TENTÁCULOS" to "TENTACLES"; "cangrejo" -> "PINZAS" to "CLAWS"; "serpiente" -> "ANILLOS" to "COILS"; "titan" -> "PLACAS" to "PLATES"; else -> "SEÑUELOS" to "LURES" }
        return L("$es $left/$total", "$en $left/$total")
    }
    fun megaLabel(b: Enemy): String {
        val ph = MEGA.phases[b.mega!!.ph]
        return if (ph.t == "flee") L("¡CASCO AL DESCUBIERTO!", "HULL EXPOSED") else when (ph.g) { 1 -> L("PROA", "BOW"); 2 -> L("BABOR", "PORT"); 3 -> L("ESTRIBOR", "STARBOARD"); 4 -> L("POPA", "STERN"); else -> L("LLEGANDO", "ARRIVING") }
    }
    val waveProgress get() = if (state == State.PAUSE || state == State.CARDS) 1.0 else min(1.0, waveDone.toDouble() / max(1, waveTotal))
}
