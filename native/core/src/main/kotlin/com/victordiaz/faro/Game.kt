package com.victordiaz.faro

import kotlin.math.*

// Lógica pura de una partida (puerto de src/game.ts). Sin gráficos: se puede simular en la JVM.
// Fase N1: Bahía y mundos (infinito y campaña). Gear/colección/modos especiales llegan en fases siguientes.

enum class Aim(val es: String, val en: String) { CERCA("CERCANO", "NEAREST"), PELIGRO("PELIGRO", "DANGER"), FUERTE("FUERTE", "STRONGEST"), DEBIL("DÉBIL", "WEAKEST") }
enum class GEvent { SHOT, ELEM, CRIT, KILL, HURT, WAVE, BOSS, BOSSDOWN, OVER, FLASH, BUY, THUNDER, BOOM, ENRAGE, ELITE, CARDS, REVIVE, FROSTWARN, FROST, ERUPT, HARPOON, NET, SLAM, ZAP, CHARGE, BITE, COMBO, WIN, TAP, TAPMISS, HEAL, CRACK, FIRE, POISON, NEWTYPE }
enum class State { SPAWN, CLEAR, PAUSE, CARDS }
enum class Mode { CAMPAIGN, ENDLESS }

class Stats(
    val dmg: Double, val spd: Double, val cc: Double, val cf: Double, val rng: Double, val chain: Double, val twin: Double,
    val hp: Double, val rep: Double, val arm: Double, val bar: Double, val thorn: Double, val vamp: Double,
    val pk: Double, val pw: Double, val int: Double, val ck: Double, val cw: Double, val fcd: Double,
    val tA: Double, val tR: Double, val tN: Double, val tap: Double, val tapCd: Double,
)

/** Bonos de equipo y colección (llegan en la fase del Arsenal; por ahora todo en 0). */
class Bonus {
    var dmg = 0.0; var tur = 0.0; var spd = 0.0; var cc = 0.0; var rng = 0.0; var hp = 0.0; var rep = 0.0; var arm = 0.0
    var pk = 0.0; var tap = 0.0; var fcd = 0.0; var cf = 0.0; var chain = 0.0; var ck = 0.0
    var burn = 0.0; var slow = 0.0; var splash = 0.0
}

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
    var hd = 0.0
    var mini = false
}

class Fireball(val sx: Double, val sy: Double, val tx: Double, val ty: Double, var t: Double, val max: Double, val d: Double, val ball: Boolean = false) { var gone = false }
class Bolt(var x: Double, var y: Double, var px: Double, var py: Double, var t: Enemy?, val d: Double, val crit: Boolean, val bounce: Boolean, val kind: String, val speed: Double) { var gone = false }
class Net(val x: Double, val y: Double, val R: Double, var t: Double)
class Fx(val kind: String, var x: Double, var y: Double, var vx: Double, var vy: Double, var t: Double, val max: Double, val c: String, val r: Double = 0.0) {
    var tx = 0.0; var ty = 0.0; var et: EType? = null; var h = 0.0
}
class Txt(val x: Double, var y: Double, val s: String, val c: String, var t: Double, val max: Double, val big: Boolean)
class Hazard(val x: Double, val y: Double, var t: Double, val r: Double)

/** Guardado mínimo que necesita la partida (investigación y nivel de farero). */
class Save {
    var perm: MutableMap<String, Int> = HashMap()
    var xp = 0
    var coral = 0
    var bestWave = 0
    var streakDay = 0; var streakLast = ""
    var chestFrom = 0L
    var dailyDate = ""; var missions: MutableList<Mission> = ArrayList(); var dailyBonus = false
    var lang = ""; var music = true; var sound = true
    /** Estrellas por nivel de campaña: 'mundo-nivel' → 1..3. */
    val camp: MutableMap<String, Int> = HashMap()
    /** Mejor oleada del modo infinito por zona. */
    val zoneBest: MutableMap<String, Int> = HashMap()
    fun stars(zi: Int, n: Int) = camp["$zi-$n"] ?: 0
    fun levelUnlocked(zi: Int, n: Int) = (zi == 0 && n == 1) || (if (n == 1) stars(zi - 1, 10) > 0 else stars(zi, n - 1) > 0)
    fun totalStars() = camp.values.sum()
    fun endlessUnlocked() = stars(0, 10) > 0
    fun nextLevel(): Pair<Int, Int> { for (zi in 0 until 5) for (n in 1..10) if (levelUnlocked(zi, n) && stars(zi, n) == 0) return zi to n; return 4 to 10 }
}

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
    // estadísticas de la partida
    var tapsUsed = 0; var combo = 0; var comboT = 0.0; var bestCombo = 0
    var kills = 0; var crits = 0; var buys = 0; var bosses = 0; var flashes = 0; var earned = 0; var elites = 0; var puffers = 0; var cards = 0
    var hpLost10 = 0.0
    var pearlsEarned = 0; var pearlsSpent = 0
    val pearlsStart: Int
    val seed: Long = seed ?: (Math.random() * 1e9).toLong()
    var level: LevelInfo? = null
    var won = false
    val mode: Mode = if (level != null) Mode.CAMPAIGN else Mode.ENDLESS
    var gb = Bonus()
    var cb = Bonus()
    val killsBy = HashMap<EType, Int>()
    private var nid = 1
    private var wr = Mulberry(0)
    private var rerollCount = 0
    private val rr get() = rnd.nextDouble()

    init {
        for (d in DEFS) lv[d.id] = 0
        for (b in BLESSINGS) bl[b.id] = 0
        if ((perm["turret"] ?: 0) > 0) lv["tA"] = 1
        rerolls = perm["reroll"] ?: 0
        st = stats()
        hp = st.hp
        pearls = 20 + Math.round(25 * (perm["start"] ?: 0) * RESEARCH_W).toInt()
        if (level != null) {
            val (zi, n) = level
            this.level = LevelInfo(zi, n, LEVEL_START[n - 1], LEVEL_WAVES[n - 1], n == LEVEL_WAVES.size, zi * 10 + n)
            wave = LEVEL_START[n - 1] - 1
            pearls += levelPearls(n)
            pauseT = if (pearls > 60) 6.0 else 1.2
        }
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
            bar = 10 * v("bar") + 15 * Q("pbar") + 30 * B("escudo"),
            thorn = 0.4 * v("thorn"),
            vamp = 0.5 * v("vamp") + 1.5 * B("vampiro"),
            pk = (1 + 0.12 * v("pk")) * (1 + 0.1 * Q("pearl")) * (1 + 0.35 * B("avaricia")) * (1 + G.pk) * (1 + C.pk),
            pw = 3 * v("pw") * (1 + 0.1 * Q("pearl")),
            int = min(0.25, 0.02 * v("int") + 0.01 * Q("interest")),
            ck = (1 + 0.15 * v("ck")) * (1 + 0.1 * Q("coral")) * (1 + C.ck),
            cw = 0.3 * v("cw") * (1 + 0.1 * Q("coral")),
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
        return Math.ceil(d.base * (if (d.tab == 3) 1.6 else 1.3).pow(lv[id]!!.toDouble())).toInt()
    }
    fun preview(id: String): Stats = stats(lv + (id to (lv[id]!! + 1)))

    /** La mejora ya apareció en el panel (por nivel de campaña). */
    fun isOpen(id: String): Boolean {
        val d = DEFS.firstOrNull { it.id == id } ?: return false
        val lvl = level
        return lvl == null || d.at <= lvl.g || lv[id]!! > 0
    }
    val shownWave get() = level?.let { max(1, wave - it.start + 1) } ?: wave
    val lastWave get() = level?.let { it.start + it.waves - 1 } ?: Int.MAX_VALUE
    val totalWaves get() = level?.waves ?: 0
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

    /** Las perlas solo salen por aquí. */
    private fun pay(c: Int): Boolean {
        if (pearls < c) return false
        pearls -= c
        pearlsSpent += c
        return true
    }

    private fun gain(n: Int) { val k = max(0, n); pearls += k; pearlsEarned += k }

    fun cycleAim() { aim = Aim.entries[(aim.ordinal + 1) % Aim.entries.size] }
    val allTurrets get() = lv["tA"]!! > 0 && lv["tR"]!! > 0 && lv["tN"]!! > 0

    /* ---------- Cartas ---------- */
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
        rerolls--; rerollCount++
        dealCards()
        return true
    }
    fun pickCard(id: String) {
        if (state != State.CARDS) return
        val b = BLESSINGS.firstOrNull { it.id == id } ?: return
        bl[id] = bl[id]!! + 1
        cards++
        if (id == "cofre") {
            val p = 40 + wave * 14
            gain(p)
            text(0.0, -95.0, "+$p" + L(" perlas", " pearls"), "#8fe9ff", true, 1.4)
        }
        refresh()
        if (id == "escudo") shield = st.bar
        cardOpts = emptyList()
        state = State.PAUSE
        pauseT = 0.8
        @Suppress("UNUSED_VARIABLE") val unused = b
    }

    fun useFlash(): Boolean {
        if (over || flashCd > 0 || state == State.CARDS) return false
        flashCd = st.fcd
        flashes++
        frozen = 0.0
        for (e in enemies.toList()) {
            if (e.dead) continue
            val d = hypot(e.x, e.y)
            if (d > 240) continue
            damage(e, st.dmg * 4 * (if (e.type == EType.BOSS) 0.4 else 1.0), true, "area")
            if (e.type == EType.SEAL) e.under = false
            e.stun = if (e.type == EType.BOSS) 0.6 else 1.6
            if (d > 1 && e.type != EType.BOSS) { e.x += e.x / d * 28; e.y += e.y / d * 28 }
        }
        fx.add(Fx("nova", 0.0, 0.0, 0.0, 0.0, 0.6, 0.6, "#fff3b0"))
        shake = max(shake, 0.18)
        emit(GEvent.FLASH, 0)
        return true
    }

    fun fireballPos(f: Fireball): Triple<Double, Double, Double> {
        val k = f.t / f.max
        return Triple(f.sx + (f.tx - f.sx) * k, f.sy + (f.ty - f.sy) * k, sin(k * PI) * 55)
    }

    /** El jugador toca el mar en (x, y): apaga bolas de fuego o golpea a la criatura más cercana. */
    fun tapAt(x: Double, y: Double): String {
        if (over || state == State.CARDS) return "miss"
        for (f in fireballs) {
            val (px, py, h) = fireballPos(f)
            if ((px - x).pow(2) + (py - h - y).pow(2) < 22 * 22) {
                f.gone = true
                burst(px, py - h, "#ffb35c", 10, 90.0)
                text(px, py - h - 8, if (f.ball) L("¡DESVIADO!", "DEFLECTED!") else L("¡APAGADA!", "PUT OUT!"), "#ffd2a0", false, 0.7)
                emit(GEvent.TAP, 0)
                return "ball"
            }
        }
        var best: Enemy? = null; var bd = Double.POSITIVE_INFINITY
        for (e in enemies) {
            if (e.dead) continue
            val d = hypot(e.x - x, e.y - y)
            if (d < e.r + (if (e.type == EType.BOSS) 8 else 16) && d < bd) { bd = d; best = e }
        }
        if (best == null) {
            fx.add(Fx("tap", x, y, 0.0, 0.0, 0.3, 0.3, "rgba(220,240,255,.5)", 6.0))
            emit(GEvent.TAPMISS, 0)
            return "miss"
        }
        if (taps < 1) {
            fx.add(Fx("tap", x, y, 0.0, 0.0, 0.3, 0.3, "rgba(255,120,120,.6)", 6.0))
            emit(GEvent.TAPMISS, 0)
            return "empty"
        }
        taps -= 1; tapsUsed++
        val e = best
        if (e.type == EType.NARWHAL && e.mode == 1) {
            e.mode = 0; e.chargeT = 0.0; e.stun = 1.6
            text(e.x, e.y - 16, L("¡ATURDIDO!", "STUNNED!"), "#fff3b0", true, 0.8)
        }
        if (e.type == EType.SEAL && e.under) { e.under = false; e.phase = 2.2; e.stun = max(e.stun, 0.8) }
        val dealt = damage(e, st.tap, true, "tap")
        fx.add(Fx("tap", e.x, e.y, 0.0, 0.0, 0.35, 0.35, "#ffffff", e.r))
        burst(e.x, e.y, "#e6fbff", 5, 70.0)
        if (dealt > 0 && !e.dead) text(e.x + 8, e.y - 12, Math.round(dealt).toString(), "#e6fbff", false, 0.5)
        emit(GEvent.TAP, 0)
        return "hit"
    }

    /* ---------- Oleadas ---------- */
    private fun startWave() {
        val w = wave
        val lvl = level
        val boss = if (lvl != null) lvl.boss && w == lastWave else w % 10 == 0
        wr = Mulberry(seed + w * 7919L)
        mod = null
        if (!boss && w >= 6 && (w >= 15 || wr.next() < 0.45)) {
            val pool = MODS.filter { (!it.good || wr.next() < 0.35) && (w >= 11 || it.id != "marea") }
            mod = pool[floor(wr.next() * pool.size).toInt()]
        }
        var n = floor((5 + w * 1.5) * (1 + 0.1 * zoneIndex)).toInt()
        if (mod?.id == "marea") n = floor(n * 1.4).toInt()
        val q = ArrayList<EType>()
        if (boss) { q.add(EType.BOSS); for (i in 0 until n / 3) q.add(pick()) }
        else for (i in 0 until n) q.add(pick())
        current = wr.next() * PI * 2
        queue = ArrayDeque(q)
        var wt = 0; for (x in q) wt += if (x == EType.SARDINE) 4 else 1; waveTotal = wt
        waveDone = 0
        spawnT = 0.4
        state = State.SPAWN
        shield = st.bar
        emit(if (boss) GEvent.BOSS else GEvent.WAVE, w)
    }

    private fun pick(): EType {
        val zi = zoneIndex
        val opts = ArrayList<Pair<EType, Double>>()
        for (row in TABLE) {
            if (row.home > zi) continue
            val from = if (row.home == zi || row.home == 0) row.minW else max(2, row.minW - 3)
            if (wave >= from) opts.add(row.type to (if (row.home == zi && row.home > 0) row.wt * 1.3 else row.wt))
        }
        var r = wr.next() * opts.sumOf { it.second }
        for (o in opts) { r -= o.second; if (r <= 0) return o.first }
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
        return (hs * DIFFICULTY.hp) to (1.05.pow(w - 1.0) * zone.dmg * DIFFICULTY.dmg)
    }

    private fun make(type: EType, x: Double, y: Double, elite: Boolean = false): Enemy {
        val p = P[type]!!
        val (hs, ds) = scale()
        val w = wave
        val hpMul = if (type == EType.BOSS) 1.15.pow(w.toDouble()) * zone.hp * DIFFICULTY.hp else hs
        val em = if (elite) 3.0 else 1.0
        val e = Enemy(
            nid++, x, y, type, p.hp * hpMul * em, p.hp * hpMul * em,
            p.spd * (if (mod?.id == "frenesi") 1.3 else 1.0) * (0.92 + rr * 0.16),
            p.r * (if (elite) 1.3 else 1.0), p.dmg * ds * (if (elite) 1.5 else 1.0), p.rew * (if (elite) 3 else 1),
            p.stop, p.atk, rr * 0.5, p.armor * (1 + w * 0.12),
        )
        e.elite = elite; e.wob = rr * 6; e.phase = rr * 3
        e.hd = atan2(-y, -x)
        if (type == EType.LOBSTER) { e.shell = e.max * 0.7; e.shellMax = e.shell }
        enemies.add(e)
        fx.add(Fx("splash", x, y, 0.0, 0.0, 0.45, 0.45, "#bfe8ff", e.r * 0.8))
        return e
    }

    private fun spawn(type: EType) {
        val R = spawnR()
        val a = if (mod?.id == "corriente") current + (wr.next() - 0.5) * 1.4 else wr.next() * PI * 2
        val x = cos(a) * R; val y = sin(a) * R
        if (type == EType.SARDINE) {
            for (i in 0 until 4) make(EType.SARDINE, x + (rr - 0.5) * 30, y + (rr - 0.5) * 30)
            return
        }
        if (seenRun.add(type)) emit(GEvent.NEWTYPE, type.ordinal)
        val elite = type != EType.BOSS && wave >= 12 && wr.next() < 0.06 + (wave - 12) * 0.004
        if (elite) emit(GEvent.ELITE, 0)
        make(type, x, y, elite)
    }

    private fun burst(x: Double, y: Double, c: String, n: Int, sp: Double = 90.0) {
        for (i in 0 until n) {
            val a = rr * PI * 2; val v = sp * (0.4 + rr)
            fx.add(Fx("p", x, y, cos(a) * v, sin(a) * v, 0.55, 0.55, c))
        }
    }
    private fun text(x: Double, y: Double, s: String, c: String, big: Boolean = false, t: Double = 0.8) { texts.add(Txt(x, y, s, c, t, t, big)) }

    fun phased(e: Enemy) = e.type == EType.GHOST && e.phase % 3 > 1.8
    fun hidden(e: Enemy) = (e.type == EType.SEAL && e.under) || phased(e)

    /** Aplica daño teniendo en cuenta coraza, caparazón y fase de la medusa fantasma. */
    private fun damage(e: Enemy, dIn: Double, pierce: Boolean = false, src: String = "beam"): Double {
        var d = dIn
        if (e.dead) return 0.0
        if (phased(e) && src != "tap" && src != "area") return 0.0
        if (e.shell > 0) {
            val k = if (src == "beam") 0.25 else if (src == "tap") 2.0 else 1.0
            val used = min(e.shell, d * k)
            e.shell -= used; e.hitT = 0.12
            d -= used / k
            if (e.shell <= 0.01) {
                e.shell = 0.0
                text(e.x, e.y - 16, L("¡CAPARAZÓN ROTO!", "SHELL BROKEN!"), "#ffb08a", true, 0.9)
                burst(e.x, e.y, "#e0442e", 14, 120.0)
                fx.add(Fx("crack", e.x, e.y, 0.0, 0.0, 0.45, 0.45, "#ffd2c2", e.r))
                emit(GEvent.CRACK, 0)
            }
            if (d <= 0.001) return used
        }
        val dealt = if (pierce || e.armor == 0.0) d else max(d * 0.15, d - e.armor)
        e.hp -= dealt
        e.hitT = 0.12
        if ((bl["verdugo"] ?: 0) > 0 && e.type != EType.BOSS && e.hp > 0 && e.hp < e.max * 0.12) {
            e.hp = 0.0
            text(e.x, e.y - 14, "💀", "#fff", false, 0.6)
        }
        if (e.hp <= 0) kill(e)
        return dealt
    }

    private fun kill(e: Enemy, reward: Boolean = true) {
        if (e.dead) return
        e.dead = true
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
        var pr = max(1, Math.round(e.rew * st.pk * (1 + 0.06 * (wave - 1))).toInt())
        if (mod?.id == "tregua") pr = Math.round(pr * 1.6).toInt()
        gain(pr)
        coral += 0.03 * e.rew * st.ck * zone.reward
        if (st.vamp > 0) hp = min(st.hp, hp + st.vamp)
        if ((bl["voraz"] ?: 0) > 0) flashCd = max(0.0, flashCd - 0.25 * bl["voraz"]!!)
        text(e.x, e.y, "+$pr", "#8fe9ff")
        burst(e.x, e.y, COLORS[e.type] ?: "#ffffff", if (e.type == EType.BOSS) 46 else if (e.elite) 20 else 9, if (e.type == EType.BOSS) 170.0 else 90.0)
        fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "#bfe8ff", e.r))
        if (e.type != EType.BOSS) fx.add(Fx("sink", e.x, e.y, 0.0, 0.0, 0.55, 0.55, "", e.r).also { it.et = e.type; it.h = e.hd })
        if (e.type == EType.STAR) for (i in 0 until 2) { make(EType.STARLET, e.x + (if (i == 1) 9 else -9), e.y + (if (i == 1) 4 else -4)); waveTotal++ }
        if (e.type == EType.VOLTURTLE) {
            for (i in 0 until 4) { val a = i / 4.0 * PI * 2; make(EType.LAVACRAB, e.x + cos(a) * 12, e.y + sin(a) * 12); waveTotal++ }
            fx.add(Fx("boom", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "#ff8a3d", 34.0))
        }
        if (e.type == EType.JELLY && wave >= 6) for (i in 0 until 2) { make(EType.MINI, e.x + (if (i == 1) 8 else -8), e.y); waveTotal++ }
        if (e.type == EType.BOSS) {
            bosses++; shake = 0.6
            fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.9, 0.9, "#ffd27a"))
            emit(GEvent.BOSSDOWN, 0)
        } else emit(GEvent.KILL, 0)
    }

    private fun hurt(dIn: Double, attacker: Enemy? = null, quiet: Boolean = false) {
        var d = dIn * (1 - st.arm)
        if (!quiet && shield > 0) { val a = min(shield, d); shield -= a; d -= a }
        if (quiet) { hp -= d; if (wave <= 10) hpLost10 += d }
        else if (d > 0) {
            hp -= d
            if (wave <= 10) hpLost10 += d
            hurtT = min(0.5, 0.25 + d * 0.01)
            shake = min(0.5, shake + 0.08 + d * 0.006)
            emit(GEvent.HURT, 0)
        }
        if (attacker != null && st.thorn > 0 && !attacker.dead) {
            damage(attacker, st.dmg * st.thorn, true, "area")
            burst(attacker.x, attacker.y, "#7dd3fc", 3, 50.0)
        }
        if (hp <= 0 && !over) {
            if ((perm["revive"] ?: 0) > 0 && !revived) {
                revived = true
                hp = st.hp * 0.4
                for (e in enemies) { e.stun = 2.0; val dd = hypot(e.x, e.y).let { if (it == 0.0) 1.0 else it }; if (e.type != EType.BOSS) { e.x += e.x / dd * 40; e.y += e.y / dd * 40 } }
                fx.add(Fx("nova", 0.0, 0.0, 0.0, 0.0, 0.9, 0.9, "#ffb35c"))
                text(0.0, -100.0, L("¡SEGUNDA LLAMA!", "SECOND FLAME!"), "#ffb35c", true, 1.6)
                emit(GEvent.REVIVE, 0)
            } else gameOver()
        }
    }

    private fun zap(e: Enemy) {
        val rx = e.x; val ry = e.y; val d = hypot(rx, ry).let { if (it == 0.0) 1.0 else it }; val R = 28.0
        val tx = rx / d * R; val ty = ry / d * R - 14
        fx.add(Fx("zap", e.x, e.y, 0.0, 0.0, 0.28, 0.28, "#b8ffe0").also { it.tx = tx; it.ty = ty })
        burst(tx, ty, "#b8ffe0", 8, 80.0)
        emit(GEvent.ZAP, 0)
        hurt(e.dmg)
    }

    private fun landNets(dt: Double) {
        for (n in nets) {
            n.t -= dt
            if (n.t > 0) continue
            fx.add(Fx("net", n.x, n.y, 0.0, 0.0, 2.5, 2.5, "#e8d9b0", n.R))
            fx.add(Fx("splash", n.x, n.y, 0.0, 0.0, 0.5, 0.5, "#bfe8ff", n.R * 0.6))
            for (e in enemies.toList()) {
                if (e.dead || (e.x - n.x).pow(2) + (e.y - n.y).pow(2) > n.R * n.R) continue
                e.slowT = 2.5 + 0.3 * (lv["tR"]!! - 1)
                damage(e, st.tR, true, "turret")
            }
        }
        nets.removeAll { it.t <= 0 }
    }

    private fun gameOver() {
        over = true
        hp = max(0.0, hp)
        earned = floor(coral + wave * 1.5 * zone.reward).toInt()
        emit(GEvent.OVER, 0)
    }

    fun winLevel() {
        if (over) return
        won = true; over = true
        earned = floor(coral + wave * 1.5 * zone.reward).toInt()
        emit(GEvent.WIN, 0)
    }

    val score get() = wave * 1000 + kills

    private fun threat(e: Enemy): Double {
        val T = mapOf(EType.PUFFER to 60.0, EType.SEAHORSE to 55.0, EType.BOSS to 45.0, EType.CAPTAIN to 45.0, EType.PIRATE to 40.0, EType.ANGLER to 42.0, EType.EEL to 35.0, EType.FIREFISH to 35.0, EType.NARWHAL to 30.0)
        return (T[e.type] ?: 0.0) + (if (e.elite) 25 else 0)
    }

    private fun target(): Enemy? {
        val R = range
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
            tcd[0] -= dt
            tFire[0] = max(0.0, tFire[0] - dt)
            val (px, py) = TURRET_POS["tA"]!!
            var best: Enemy? = null
            for (e in enemies) if (!e.dead && !hidden(e) && hypot(e.x - px, e.y - py) < 250 && (best == null || e.hp + e.shell > best.hp + best.shell)) best = e
            if (best != null) {
                tAim[0] = atan2(best.y - py, best.x - px)
                if (tcd[0] <= 0) {
                    tcd[0] = 1 / (0.6 * (1 + 0.08 * (lv["tA"]!! - 1)))
                    tFire[0] = 0.3
                    bolts.add(Bolt(px, py, px, py, best, s.tA, false, true, "harpoon", 380.0))
                    emit(GEvent.HARPOON, 0)
                }
            }
        }
        if (s.tR > 0) {
            tcd[1] -= dt
            tFire[1] = max(0.0, tFire[1] - dt)
            if (tcd[1] <= 0) {
                val R = 45 + 5 * (lv["tR"]!! - 1)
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
                    tAim[1] = atan2(best.y - py, best.x - px)
                    tFire[1] = 0.36
                    val fly = 0.38
                    fx.add(Fx("netfly", px, py - 6, 0.0, 0.0, fly, fly, "#e8d9b0", R.toDouble()).also { it.tx = best.x; it.ty = best.y })
                    nets.add(Net(best.x, best.y, R.toDouble(), fly))
                    emit(GEvent.NET, 0)
                } else tcd[1] = 0.5
            }
        }
        if (s.tN > 0) {
            tcd[2] -= dt
            slamT = max(0.0, slamT - dt)
            val R = 80 + 6 * (lv["tN"]!! - 1)
            if (tcd[2] <= 0 && enemies.any { !it.dead && hypot(it.x, it.y) < R }) {
                tcd[2] = max(1.5, 3 - 0.15 * (lv["tN"]!! - 1))
                slamT = 0.5
                fx.add(Fx("slam", 0.0, 10.0, 0.0, 0.0, 0.5, 0.5, "#c9a46a", R.toDouble()))
                for (i in 0 until 22) {
                    val a = rr * PI * 2; val v = 25 + rr * 90; val rr2 = R * (0.6 + rr * 0.4); val life = 0.4 + rr * 0.35
                    fx.add(Fx("spray", cos(a) * rr2, 10 + sin(a) * rr2 * 0.8, cos(a) * v, sin(a) * v * 0.6 - 40 - rr * 70, life, life, "#d8f0ff"))
                }
                for (e in enemies.toList()) if (!e.dead && hypot(e.x, e.y) < R + e.r) damage(e, s.tN, true, "turret")
                shake = max(shake, 0.1)
                emit(GEvent.SLAM, 0)
            }
        }
    }

    private fun mechanics(dt: Double) {
        val m = zone.mech
        if (m == Mech.ICE && wave > 0) {
            frozen = max(0.0, frozen - dt)
            frostT -= dt
            if (frostT <= 3 && !frostWarned) { frostWarned = true; emit(GEvent.FROSTWARN, 0) }
            if (frostT <= 0) {
                frostT = 16 + rr * 6
                frostWarned = false
                frozen = 4.5
                text(0.0, -100.0, L("¡ESCARCHA!", "FROST!"), "#bfe8ff", true, 1.2)
                emit(GEvent.FROST, 0)
            }
        }
        if (m == Mech.LAVA && wave > 0) {
            eruptT -= dt
            if (eruptT <= 0) {
                eruptT = 9 + rr * 5
                val n = 2 + wave / 12
                for (i in 0 until n) { val a = rr * PI * 2; val d = 70 + rr * 150; hazards.add(Hazard(cos(a) * d, sin(a) * d, 1.3, 42.0)) }
            }
            for (h in hazards) {
                h.t -= dt
                if (h.t <= 0) {
                    fx.add(Fx("boom", h.x, h.y, 0.0, 0.0, 0.7, 0.7, "#ff8a3d", h.r * 1.6))
                    burst(h.x, h.y, "#ff8a3d", 16, 150.0)
                    for (e in enemies.toList()) {
                        if (e.dead || (e.x - h.x).pow(2) + (e.y - h.y).pow(2) > (h.r + e.r).pow(2)) continue
                        damage(e, st.dmg * 3 + (if (e.type == EType.BOSS) 0.0 else e.max * 0.25), true, "area")
                    }
                    hurt(st.hp * 0.02)
                    emit(GEvent.ERUPT, 0)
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
        hurtT = max(0.0, hurtT - dt)
        shake = max(0.0, shake - dt * 1.4)
        flashCd = max(0.0, flashCd - dt)
        lightning = max(0.0, lightning - dt)
        nextLightning -= dt
        if (nextLightning <= 0) {
            lightning = 0.4
            nextLightning = if ((bl["tormenta"] ?: 0) > 0) 3 + rr * 4 else 7 + rr * 11
            val alive = enemies.filter { !it.dead && hypot(it.x, it.y) < 260 }.shuffled(kotlin.random.Random(rnd.nextLong()))
            if ((bl["tormenta"] ?: 0) > 0 && alive.isNotEmpty()) {
                val hits = alive.take(2 + 2 * bl["tormenta"]!!)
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
        if ((bl["escudo"] ?: 0) > 0 && state != State.PAUSE) shield = min(s.bar, shield + 3 * bl["escudo"]!! * dt)

        // Oleadas
        when (state) {
            State.SPAWN -> {
                spawnT -= dt
                if (spawnT <= 0 && queue.isNotEmpty()) { spawn(queue.removeFirst()); spawnT = max(0.18, 0.95 - wave * 0.025) }
                if (queue.isEmpty()) state = State.CLEAR
            }
            State.CLEAR -> if (enemies.none { !it.dead }) {
                state = State.PAUSE
                pauseT = 1.6
                var pw = Math.round(s.pw).toInt() + 3 + wave
                val it0 = min(floor(pearls * s.int).toInt(), ((6 + wave) * max(1, lv["int"]!! + (perm["interest"] ?: 0))))
                if (it0 > 0) pw += it0
                gain(pw)
                text(0.0, -95.0, "+$pw" + L(" perlas", " pearls") + (if (it0 > 0) " (+$it0" + L(" interés)", " interest)") else ""), "#8fe9ff", true, 1.4)
                coral += s.cw * zone.reward
                if ((bl["marea"] ?: 0) > 0) hp = min(s.hp, hp + s.hp * 0.2 * bl["marea"]!!)
                if (level != null && wave >= lastWave) { winLevel(); return }
                if ((if (level != null) shownWave else wave) % 5 == 0) {
                    dealCards()
                    if (cardOpts.isNotEmpty()) { state = State.CARDS; emit(GEvent.CARDS, 0); return }
                }
            }
            else -> { pauseT -= dt; if (pauseT <= 0) { wave++; startWave() } }
        }

        mechanics(dt)
        if (over) return
        turrets(dt); landNets(dt)

        // Apuntar y disparar desde la linterna
        val tg = target()
        if (tg != null) {
            val want = atan2(tg.y - LAMP_Y, tg.x)
            val diff = atan2(sin(want - lamp), cos(want - lamp))
            lamp += diff * min(1.0, dt * 18)
        } else lamp += dt * 0.7
        cd -= dt * (if (frozen > 0) 0.45 else 1.0) * max(0.5, 0.72.pow(dim.toDouble()))
        if (tg != null && cd <= 0) {
            cd = max(0.0, cd + 1 / s.spd)
            fun fire(t: Enemy) {
                val crit = rr < s.cc
                bolts.add(Bolt(0.0, LAMP_Y, 0.0, LAMP_Y, t, s.dmg * (if (crit) s.cf else 1.0), crit, false, "light", 480.0))
            }
            fire(tg)
            if (s.twin > 0 && rr < s.twin) fire(nearestTo(tg.x, tg.y, 160.0, tg) ?: tg)
            emit(GEvent.SHOT, 0)
        }

        // Proyectiles del faro y arpones
        val newBolts = ArrayList<Bolt>()
        for (b in bolts) {
            if (b.t == null || b.t!!.dead) { b.t = nearestTo(b.x, b.y, 400.0); if (b.t == null) { b.gone = true; continue } }
            val e = b.t!!; val dx = e.x - b.x; val dy = e.y - b.y; val d = hypot(dx, dy).let { if (it == 0.0) 1.0 else it }; val sp = b.speed * dt
            b.px = b.x; b.py = b.y
            if (d <= sp + e.r * 0.6) {
                b.gone = true
                val dealt = damage(e, b.d, false, if (b.kind == "light") "beam" else "turret")
                if (b.kind == "harpoon") { burst(e.x, e.y, "#c9a46a", 5, 70.0); continue }
                burst(e.x, e.y, if (b.crit) "#ffe27a" else "#fff6c8", if (b.crit) 6 else 2, 60.0)
                if (e.armor > 0 && dealt < b.d * 0.5) text(e.x, e.y - 12, L("coraza", "armor"), "#e8c39e", false, 0.5)
                if ((bl["fuego"] ?: 0) > 0 && !e.dead) { e.burn = max(e.burn, dealt * 0.4 * bl["fuego"]!! / 2); e.burnT = 2.0 }
                val C = cb
                if (C.burn > 0 && !e.dead) { e.burn = max(e.burn, dealt * C.burn / 2); e.burnT = max(e.burnT, 2.0) }
                if (C.slow > 0 && !e.dead && rr < C.slow) e.slowT = max(e.slowT, 0.8)
                if (C.splash > 0 && !b.bounce) {
                    for (o in enemies.toList()) if (o !== e && !o.dead && hypot(o.x - e.x, o.y - e.y) < 38 + o.r) damage(o, b.d * C.splash, false, "area")
                    fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.35, 0.35, "#fff1c8", 30.0))
                }
                if (b.crit) {
                    crits++
                    if ((bl["hielo"] ?: 0) > 0) e.slowT = max(e.slowT, 1.5)
                    text(e.x, e.y - 10, Math.round(dealt).toString() + "!", "#ffe27a", true, 0.7)
                    emit(GEvent.CRIT, 0)
                }
                if (!b.bounce && rr < s.chain) {
                    val n = nearestTo(e.x, e.y, 110.0, e)
                    if (n != null) newBolts.add(Bolt(e.x, e.y, e.x, e.y, n, b.d * 0.6, false, true, "light", 480.0))
                }
            } else { b.x += dx / d * sp; b.y += dy / d * sp }
        }
        bolts.removeAll { it.gone }
        bolts.addAll(newBolts)

        // Bolas de fuego del pez ígneo
        for (f in fireballs) {
            if (f.gone) continue
            f.t += dt
            if (f.t >= f.max) {
                f.gone = true
                fx.add(Fx("boom", f.tx, f.ty, 0.0, 0.0, 0.45, 0.45, "#ff8a3d", 30.0))
                burst(f.tx, f.ty, "#ff8a3d", 10, 110.0)
                hurt(f.d)
                if (over) return
            }
        }
        fireballs.removeAll { it.gone }

        // Criaturas
        for (e in ArrayList(enemies)) {
            if (e.dead) continue
            e.age += dt
            e.hitT = max(0.0, e.hitT - dt)
            e.slowT = max(0.0, e.slowT - dt)
            if (e.burnT > 0) {
                e.burnT -= dt
                damage(e, e.burn * dt, true, "area")
                if (rr < dt * 8) fx.add(Fx("p", e.x + (rr - 0.5) * e.r, e.y, 0.0, -30.0, 0.4, 0.4, "#ff9a3d"))
                if (e.dead) continue
            }
            e.phase += dt
            if (e.stun > 0) { e.stun -= dt; continue }
            if (e.type == EType.SEAHORSE) {
                e.atk -= dt
                if (e.atk <= 0) {
                    e.atk = e.atkRate
                    var n = 0
                    for (o in enemies) {
                        if (o.dead || o === e || o.hp >= o.max || (o.x - e.x).pow(2) + (o.y - e.y).pow(2) > 85 * 85) continue
                        o.hp = min(o.max, o.hp + o.max * (if (o.type == EType.BOSS) 0.03 else 0.14)); n++
                    }
                    if (n > 0) { fx.add(Fx("heal", e.x, e.y, 0.0, 0.0, 0.7, 0.7, "#7ef0c0", 85.0)); emit(GEvent.HEAL, 0) }
                }
            }
            if (e.type == EType.BOSS) {
                e.summonT -= dt
                if (e.summonT <= 0) {
                    e.summonT = if (e.enraged) 3.5 else 6.0
                    for (i in 0 until 3) { val a = rr * PI * 2; make(zone.minion, e.x + cos(a) * 30, e.y + sin(a) * 30); waveTotal++ }
                    fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.5, 0.5, zone.tint))
                }
                if (!e.enraged && e.age > BOSS_ENRAGE) {
                    e.enraged = true; e.dmg *= 1.6; e.atkRate *= 0.6; e.spd *= 1.5
                    text(e.x, e.y - 40, L("¡FURIA!", "FURY!"), "#ff5c7a", true, 1.4)
                    emit(GEvent.ENRAGE, 0)
                }
            }
            val rx = e.x; val ry = e.y; val d = hypot(rx, ry).let { if (it == 0.0) 1.0 else it }
            val stop = e.stop
            val R = 30.0
            val hitX = rx / d * R; val hitY = ry / d * R - 6
            e.hd = atan2(-ry, -rx)
            e.wakeT -= dt
            if (e.type == EType.SEAL) e.under = d > stop + 4 && e.phase % 3.8 < 2.2
            if (e.type == EType.NARWHAL) {
                if (e.mode == 0 && d < 140 && d > stop + 10) { e.mode = 1; e.chargeT = 1.0; emit(GEvent.CHARGE, 0) }
                if (e.mode == 1) { e.chargeT -= dt; if (e.chargeT <= 0) e.mode = 2; continue }
                if (e.mode == 2 && d <= stop) {
                    e.mode = 3
                    fx.add(Fx("bash", hitX, hitY, 0.0, 0.0, 0.45, 0.45, "", e.r * 2))
                    fx.add(Fx("splash", hitX, hitY, 0.0, 0.0, 0.6, 0.6, "#bfe8ff", 24.0))
                    shake = max(shake, 0.25)
                    emit(GEvent.BITE, 0)
                    hurt(e.dmg, e)
                    e.dmg *= 0.3; e.atk = e.atkRate
                    if (over) return
                }
            }
            if (d > stop) {
                val sp = e.spd * dt * (if (e.slowT > 0) 0.5 else 1.0) * (if (e.type == EType.SARDINE) 1 + 0.25 * sin(e.age * 6 + e.wob) else 1.0) * (if (e.type == EType.NARWHAL && e.mode == 2) 8.0 else 1.0)
                e.x -= rx / d * sp
                e.y -= ry / d * sp
                if (e.wakeT <= 0) {
                    e.wakeT = if (e.type == EType.SARDINE || e.type == EType.MINI) 0.6 else 0.35
                    fx.add(Fx("wake", e.x, e.y, 0.0, 0.0, 0.9, 0.9, "", e.r))
                }
            } else if (e.type == EType.PUFFER) {
                fx.add(Fx("boom", e.x, e.y, 0.0, 0.0, 0.5, 0.5, "#ffd166", 50.0))
                fx.add(Fx("ring", e.x, e.y, 0.0, 0.0, 0.45, 0.45, "#fff1b8"))
                fx.add(Fx("splash", e.x, e.y, 0.0, 0.0, 0.7, 0.7, "#bfe8ff", 26.0))
                for (i in 0 until 16) { val a = i / 16.0 * PI * 2; val v = 150 + rr * 60; fx.add(Fx("spray", e.x, e.y, cos(a) * v, sin(a) * v, 0.35, 0.35, "#c4851a")) }
                burst(e.x, e.y, "#ffd166", 18, 140.0)
                kill(e, false)
                emit(GEvent.BOOM, 0)
                hurt(e.dmg)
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
                            fireballs.add(Fireball(e.x, e.y, sp, -10 + abs(sp) * 0.3, -i * 0.12, if (ball) 1.6 else 1.4, e.dmg, ball))
                        }
                        emit(if (ball) GEvent.FIRE else GEvent.FIRE, 0)
                    }
                } else if (e.type == EType.EEL) {
                    if (e.chargeT > 0) {
                        e.chargeT -= dt
                        if (e.chargeT <= 0) { zap(e); if (over) return }
                    } else if (e.atk <= 0) {
                        e.atk = e.atkRate
                        e.chargeT = 0.5
                        emit(GEvent.CHARGE, 0)
                    }
                } else if (e.atk <= 0) {
                    e.atk = e.atkRate
                    e.lungeT = 0.24
                    if (e.type == EType.BOSS) {
                        fx.add(Fx("ring", 0.0, 0.0, 0.0, 0.0, 0.5, 0.5, "#ff5ca8"))
                        fx.add(Fx("splash", hitX, hitY, 0.0, 0.0, 0.7, 0.7, "#bfe8ff", 30.0))
                    } else {
                        val kind = if (e.type == EType.JELLY || e.type == EType.MINI) "sting" else if (e.type == EType.TURTLE) "bash" else "bite"
                        fx.add(Fx(kind, hitX, hitY, 0.0, 0.0, 0.3, 0.3, "", e.r).also { it.h = e.hd })
                        emit(GEvent.BITE, 0)
                    }
                    hurt(e.dmg, e)
                    if (e.type == EType.LIONFISH) {
                        poisonT = 4.0
                        poisonDps = min(st.hp * 0.03, poisonDps + e.dmg * 0.45)
                        text(hitX, hitY - 12, L("VENENO", "POISON"), "#b6f27a", false, 0.6)
                        emit(GEvent.POISON, 0)
                    }
                    if (over) return
                }
            }
        }
        enemies.removeAll { it.dead }

        for (f in fx) {
            f.t -= dt
            when (f.kind) {
                "p" -> { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94 }
                "spray" -> { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * dt; f.vx *= 0.97 }
            }
        }
        fx.removeAll { it.t <= 0 }
        for (tx in texts) { tx.t -= dt; tx.y -= 20 * dt }
        texts.removeAll { it.t <= 0 }
    }

    val boss get() = enemies.firstOrNull { it.type == EType.BOSS || it.type == EType.CAPTAIN }
    fun bossFrac(b: Enemy) = max(0.0, b.hp / b.max)
    val waveProgress get() = if (state == State.PAUSE || state == State.CARDS) 1.0 else min(1.0, waveDone.toDouble() / max(1, waveTotal))
}
