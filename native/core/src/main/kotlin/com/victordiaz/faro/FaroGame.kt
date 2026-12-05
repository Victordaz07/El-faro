package com.victordiaz.faro

import com.badlogic.gdx.ApplicationAdapter
import com.badlogic.gdx.Gdx
import com.badlogic.gdx.Input
import com.badlogic.gdx.InputAdapter
import com.badlogic.gdx.graphics.Color
import com.badlogic.gdx.graphics.GL20
import kotlin.math.*

/** La app completa: menú, campaña, modos, Arsenal, Colección, Logros, Bestiario, Mercado y la partida. */
open class FaroGame(private val platform: Platform? = null) : ApplicationAdapter() {
    private lateinit var assets: Assets
    private lateinit var scene: Scene
    private lateinit var hud: Hud
    private lateinit var save: Save
    private var game: Game? = null
    private var screen = Screen.MENU
    private var back = Screen.MENU
    private var now = 0f
    private var acc = 0.0
    private var w = 0; private var h = 0
    private var demo: Game? = null

    // Partida actual
    private var curLevel: Pair<Int, Int>? = null
    private var curZone = 0
    private var curMode = Mode.CAMPAIGN
    private var curTrial: Pair<String, Int>? = null
    private var resStars = 0; private var resCoral = 0; private var settled = false
    private var costaY = 0f

    // Toque
    private var downId: String? = null
    private var downX = 0f; private var downY = 0f; private var lastX = 0f; private var lastY = 0f
    private var dragged = false; private var downT = 0f; private var holdT = 0f; private var holdedBuy = false

    private val listScreens = setOf(Screen.STARS, Screen.TRIALS, Screen.SHOP, Screen.MARKET, Screen.MODES, Screen.ARSENAL, Screen.COLL, Screen.ACHS, Screen.BESTIARY, Screen.MARKET)

    override fun create() {
        Texts.load()
        assets = Assets(); assets.load()
        scene = Scene(assets); hud = Hud(assets, scene)
        save = SaveIO.load(); hud.save = save
        Lang.code = if (save.lang.isNotEmpty()) save.lang else if (java.util.Locale.getDefault().language == "en") "en" else "es"
        Audio.sound = save.sound; Audio.music = save.music; Audio.mood = save.mood
        Feedback.version = platform?.versionName ?: ""; Feedback.device = platform?.deviceName ?: ""
        Feedback.installCrashHandler(); Feedback.sendPendingCrash(); Feedback.event("app_open")
        Audio.warmup(); Audio.setMusic(0)
        applyLook()
        if (save.dailyPending()) screen = Screen.DAILY
        Gdx.input.inputProcessor = object : InputAdapter() {
            override fun touchDown(x: Int, y: Int, p: Int, b: Int): Boolean { if (p == 0) down(x.toFloat(), y.toFloat()); return true }
            override fun touchDragged(x: Int, y: Int, p: Int): Boolean { if (p == 0) drag(x.toFloat(), y.toFloat()); return true }
            override fun touchUp(x: Int, y: Int, p: Int, b: Int): Boolean { if (p == 0) up(x.toFloat(), y.toFloat()); return true }
            override fun keyDown(k: Int): Boolean { if (k == Input.Keys.BACK) { onBack(); return true }; return false }
        }
        Gdx.input.setCatchKey(Input.Keys.BACK, true)
        hud.mapWorld = save.nextLevel().first
        hud.platform = platform
        if (save.authProv.isNotEmpty() && Cloud.ready) checkCloud(false)
    }

    private fun applyLook() {
        scene.skin = if ((save.coll.faros[save.skin] ?: 0) > 0) save.skin else "clasico"
        val b = bulbDef(save.beam)?.takeIf { (save.coll.bulbs[it.id] ?: 0) > 0 } ?: bulbDef("calida")!!
        scene.beamRgb = b.rgb.split(",").map { it.trim().toFloat() / 255f }.toFloatArray()
    }
    private fun vib(ms: Int) { try { Gdx.input.vibrate(ms) } catch (_: Exception) {} }
    private fun go(s: Screen) { if (screen == Screen.ARSENAL && s != Screen.ARSENAL) { clearNew(save.gear, ARS_KINDS[hud.arsTab]); SaveIO.save(save) }; screen = s; hud.vscroll = 0f; Audio.play("click") }

    private fun onBack() {
        when {
            hud.helpScreen != null -> hud.helpScreen = null
            hud.beastSel >= 0 -> hud.beastSel = -1
            hud.wpick >= 0 || hud.bpick >= 0 -> { hud.wpick = -1; hud.bpick = -1 }
            hud.newBeast != null -> hud.newBeast = null
            screen == Screen.PLAY -> { hud.paused = !hud.paused; if (hud.paused) Audio.pause() else Audio.resume() }
            screen == Screen.OVER -> toMenu()
            screen == Screen.MENU -> Gdx.app.exit()
            else -> go(Screen.MENU)
        }
    }
    private fun toMenu() { if (screen == Screen.ARSENAL) { clearNew(save.gear, ARS_KINDS[hud.arsTab]); SaveIO.save(save) }; game = null; screen = Screen.MENU; hud.paused = false; Audio.setMusic(0) }

    /* ---------- Empezar una partida ---------- */
    private var curDaily = false
    fun begin(level: Pair<Int, Int>?, zi: Int, mode: Mode = if (level != null) Mode.CAMPAIGN else Mode.ENDLESS, trial: Pair<String, Int>? = null, daily: Boolean = false) {
        curLevel = level; curZone = zi; curMode = mode; curTrial = trial; curDaily = daily
        hud.tip = null
        val sc = worldScale(w, h).toDouble()
        val costa = mode == Mode.COSTA
        hud.showPanel = mode != Mode.AGUANTE && mode != Mode.TRAVESIA
        val spawn = { if (costa) max(260.0, (h - (h - hud.barTop) - 128 * hud.ui) / sc + 40) else hypot(w / 2.0, h / 2.0) / sc + 24 }
        val zone = if (trial != null) ZONES[faroDef(trial.first)!!.trial!!.zi] else if (mode == Mode.CAMPAIGN || mode == Mode.ENDLESS) ZONES[zi] else if (mode == Mode.COSTA) ZONES[hud.costaZi] else ZONES[0]
        hud.card = null; cardZone = null; apuroWave = -1
        val g = Game(save, zone, ::onEvent, spawn, if (mode == Mode.CAMPAIGN) level else null, seed = if (daily) challengeSeed() else null, daily = daily, mode = mode, trial = trial, gearOpt = if (UNLOCK_ALL && !daily) loadoutOf(save.gear, 99) else null)
        if (daily) { save.chDate = today(); save.chScore = 0; save.chWave = 0; SaveIO.save(save) }
        game = g
        // el Asedio usa el borde visible para que los barcos entren y salgan justo por la orilla de la pantalla
        g.viewHalf = { val ww = Gdx.graphics.width.toDouble(); val hh = Gdx.graphics.height.toDouble(); val k = worldScale(ww.toInt(), hh.toInt()).toDouble(); val off = abs((hud.barTop + 75f * hud.ui) / 2f - hh / 2); doubleArrayOf(ww / 2 / k, (hh / 2 + off) / k) }
        // La provisión puesta se gasta al empezar
        g.gear.prov?.let { pv -> save.gear.prov[pv] = max(0, (save.gear.prov[pv] ?: 0) - 1); if ((save.gear.prov[pv] ?: 0) == 0) save.gear.use = null; SaveIO.save(save); hud.say(gearDef(pv)!!.name) }
        screen = Screen.PLAY; acc = 0.0; hud.scroll = 0f; hud.tab = if (costa) 3 else 0; settled = false; hud.paused = false; hud.pendingTool = null; hud.wpick = -1; hud.bpick = -1; hud.newBeast = null; endT = -1f; endDone = false; scene.dim = 0f; scene.death = 0f; scene.win = 0f
        costaY = 0f
        Audio.base = when (g.mode) { Mode.COSTA, Mode.ASEDIO, Mode.TRAVESIA, Mode.ESCOLTA -> g.mode.key; else -> g.zone.id }; Audio.setMusic(1)
        Feedback.event("run_start", "mode" to g.mode.key, "zone" to g.zone.id, "level" to (g.level?.let { "${it.zi + 1}-${it.n}" } ?: ""))
        val title = when {
            trial != null -> L("PRUEBA", "TRIAL") + " · " + (faroDef(trial.first)?.name ?: "") + "\n" + g.trial!!.let { T -> L("Hunde ${T.n} ", "Sink ${T.n} ") + (TRIAL_NAMES[T.type]?.let { L(it.first, it.second) } ?: "") }
            level != null -> L("NIVEL", "LEVEL") + " ${level.first + 1}-${level.second}\n" + (if (level.second == 10) L("¡JEFE!", "BOSS!") else L("${g.totalWaves} oleadas", "${g.totalWaves} waves"))
            daily -> L("DESAFÍO DIARIO", "DAILY CHALLENGE") + "\n" + L(ZONES[zi].name, ZONES[zi].nameEn)
            mode == Mode.ENDLESS -> L(ZONES[zi].name, ZONES[zi].nameEn)
            else -> t(MODES.first { it.id == mode.key }.name).uppercase() + "\n" + when (mode) {
                Mode.AGUANTE -> t("Sin tienda: aguanta todo lo que puedas"); Mode.TRAVESIA -> t("Toca lo que flota para mejorar el barco")
                Mode.ESCOLTA -> t("Protege los barcos de suministros"); Mode.COSTA -> t("Arma tu muralla y resiste 15 oleadas"); else -> t("Resiste 12 oleadas") }
        }
        hud.showBanner(title, 2.4f)
    }

    /* ---------- Eventos de la partida: sonido, vibración y avisos ---------- */
    private var cardZone: String? = null; private var apuroWave = -1
    /** Jefe con tarjeta animada: el de la zona o el Capitán del Asedio (sin tarjeta para el mega barco). */
    private fun cardKey(g: Game): String? {
        val b = g.enemies.firstOrNull { it.type == EType.BOSS || it.type == EType.CAPTAIN || it.type == EType.MEGA } ?: return null
        return when (b.type) { EType.CAPTAIN -> "asedio"; EType.BOSS -> g.zone.id; else -> "mega" }
    }
    private fun cardBg(g: Game): String? = if (g.mode == Mode.COSTA) "costa" else null
    private fun onEvent(e: GEvent, d: Int) {
        val g = game
        when (e) {
            GEvent.SHOT -> Audio.play("shot"); GEvent.CRIT -> Audio.play("crit"); GEvent.KILL -> Audio.play("kill")
            GEvent.HURT -> { Audio.play("hurt"); vib(15) }
            GEvent.WAVE -> { tutorialFor(d); Audio.play("wave"); if (g != null) hud.showBanner(L("OLEADA", "WAVE") + " " + (if (g.level != null || g.totalWaves > 0) "${g.shownWave}/${g.totalWaves}" else "$d") + (g.mod?.let { "\n" + L(it.name, it.nameEn) } ?: "")) }
            GEvent.BOSS -> { game?.let { gg -> cardKey(gg)?.let { k -> cardZone = k; apuroWave = -1; hud.showCard(k, 0, 2.6f, cardBg(gg)) } }; Audio.play("boss"); vib(150); Audio.setMusic(2); if (g != null) hud.showBanner(L("¡JEFE!", "BOSS!") + "\n" + (if (g.mode == Mode.ASEDIO) t("CAPITÁN PIRATA") else g.zone.boss)) }
            GEvent.BOSSDOWN -> { game?.let { gg -> cardZone?.let { k -> hud.showCard(k, 2, 2.8f, cardBg(gg)) } }; Audio.play("bossdown"); vib(80); Audio.setMusic(1); Feedback.event("boss_down", "zone" to (game?.zone?.id ?: "")); hud.showBanner(L("¡JEFE DERROTADO!", "BOSS DEFEATED!")) }
            GEvent.FLASH -> { Audio.play("flash"); vib(40) }; GEvent.BUY -> Audio.play("buy")
            GEvent.EARLY -> { Audio.play("coin"); Audio.play("wave"); vib(40) }
            GEvent.FLEET -> { Audio.play("wave"); hud.showBanner(t("¡Llega el buque de guerra!"), 1.6f) }
            GEvent.VOLLEY -> { Audio.play("boom"); vib(70) }; GEvent.BLIND -> Audio.play("flash")
            GEvent.THUNDER -> Audio.play("thunder"); GEvent.BOOM -> { Audio.play("boom"); vib(40) }
            GEvent.ENRAGE -> { Audio.play("enrage"); vib(200); hud.showBanner(L("¡FURIA!", "ENRAGED!")) }
            GEvent.DELIVERY -> if (d < 0) { hud.say(t("Se acerca un barco")); Audio.play("wave") } else { hud.say(L("Entrega $d/${MR.escoltaTotal}", "Delivery $d/${MR.escoltaTotal}")); Audio.play("coin"); vib(40) }
            GEvent.SUNK -> { Audio.play("boom"); vib(250) }; GEvent.PICKUP -> { Audio.play("card"); vib(20) }
            GEvent.CANNON -> Audio.play("slam")
            GEvent.CAPHORN -> { Audio.play("megahorn"); vib(120) }
            GEvent.EPIC -> {
                val m = d % 10
                Audio.play("epic$d"); vib(if (m == 0 || m == 5) 260 else if (m == 3) 200 else if (m == 2) 150 else 30)
                if (m == 0) see("epic-" + EPIC_KINDS[d / 10])
            }
            GEvent.SHIPHIT -> Audio.play("shiphit")
            GEvent.WRECK -> { Audio.play("wreck$d"); vib(if (d > 0) 220 else 60) }
            GEvent.ESCAPE -> { Audio.play("warn"); vib(60) }
            GEvent.MEGAHORN -> { see("mega"); game?.let { gg -> cardZone = "mega"; apuroWave = -1; hud.showCard("mega", 0, 2.6f, cardBg(gg)) }; Audio.play("megahorn"); vib(200); Audio.setMusic(2) }
            GEvent.MEGATURN -> { Audio.play("megaturn"); vib(40) }; GEvent.MEGASHOT -> { Audio.play("megashot$d"); vib(18) }
            GEvent.MEGABREAK -> { Audio.play("megabreak"); vib(35) }; GEvent.MEGAFLEE -> { Audio.play("megaflee"); vib(80); Audio.setMusic(1) }
            GEvent.MEGASUNK -> { Audio.play("megasunk"); Audio.play("bossdown"); vib(260); Audio.setMusic(1) }
            GEvent.ELITE -> Audio.play("elite"); GEvent.HARPOON -> Audio.play("harpoon"); GEvent.NET -> Audio.play("net"); GEvent.SLAM -> Audio.play("slam")
            GEvent.ZAP -> { Audio.play("zap"); vib(25) }; GEvent.CHARGE -> Audio.play("charge"); GEvent.BITE -> Audio.play("bite")
            GEvent.TAP -> { Audio.play("tap"); vib(8) }; GEvent.TAPMISS -> Audio.play("tapmiss"); GEvent.COMBO -> { Audio.play("coin"); vib(20) }
            GEvent.HEAL -> Audio.play("heal"); GEvent.CRACK -> { Audio.play("crack"); vib(30) }; GEvent.FIRE -> Audio.play("fire"); GEvent.POISON -> Audio.play("poison")
            GEvent.NEWTYPE -> { val k = CREATURES.getOrNull(d)?.key; if (k != null && k !in save.seen) { see(k); hud.newBeast = k; Audio.play("newtype") } }
            GEvent.FROSTWARN -> Audio.play("warn"); GEvent.FROST -> { Audio.play("frost"); vib(60) }; GEvent.ERUPT -> { Audio.play("erupt"); vib(30) }
            GEvent.REVIVE -> { Audio.play("revive"); vib(200); hud.showBanner(t("¡SEGUNDA LLAMA!")) }
            GEvent.CARDS -> { Audio.play("card"); if (!curDaily && save.tut < TUT.size && TUT[save.tut].at == 5) hud.tip = TUT[save.tut] }
            GEvent.ELEM -> Audio.play("coin")
            GEvent.OVER, GEvent.WIN -> {}
        }
    }
    /** Tutorial: un consejo por oleada mientras queden (no en el desafío diario ni en modos sin tienda). */
    private fun tutorialFor(wave: Int) {
        val g = game ?: return
        if (curDaily || save.tut >= TUT.size || g.mode == Mode.COSTA || !hud.showPanel) return
        val st = TUT[save.tut]
        if (st.at > wave || st.at == 5) return
        hud.tip = st
    }
    /** Sube la puntuación y recarga la lista (Firebase si hay claves; si no, local). */
    fun refreshRank() {
        Rank.uid = save.rankUid; Rank.refreshToken = save.rankRefresh
        Rank.refresh(save) { Gdx.app.postRunnable { if (Rank.uid != save.rankUid || Rank.refreshToken != save.rankRefresh) { save.rankUid = Rank.uid; save.rankRefresh = Rank.refreshToken; SaveIO.save(save) } } }
    }
    /* ---------- Cuenta y respaldo en la nube ---------- */
    private fun net(work: () -> Unit) = Thread { try { work() } catch (e: Exception) { Gdx.app.postRunnable { Cloud.busy = false; Cloud.status = L("Sin conexión con la nube", "Can't reach the cloud"); Gdx.app.log("faro", "nube: ${e.message}") } } }.start()
    private fun useAccount() { Rank.uid = save.rankUid; Rank.refreshToken = save.rankRefresh }
    private fun keepAccount() { save.rankUid = Rank.uid; save.rankRefresh = Rank.refreshToken; SaveIO.save(save) }

    fun signInGoogle() {
        val p = platform
        if (p == null) { hud.say(L("Solo en el teléfono", "Phone only")); return }
        if (!Cloud.ready) { hud.say(L("Falta configurar Google en Firebase", "Google sign-in isn't configured yet")); return }
        if (Cloud.busy) return
        Cloud.busy = true; Cloud.status = L("Conectando…", "Connecting…")
        p.googleSignIn(Cloud.WEB_CLIENT_ID) { tok, err ->
            if (tok == null) { Gdx.app.postRunnable { Cloud.busy = false; Cloud.status = ""; if (err != null) hud.say(err) }; return@googleSignIn }
            useAccount()
            net {
                val r = Rank.signInGoogle(tok) ?: throw RuntimeException("signin")
                Gdx.app.postRunnable {
                    save.authProv = "google"; save.authEmail = r.second; save.authName = r.third
                    if (save.name.isBlank() && r.third.isNotBlank()) save.name = r.third.substringBefore(' ').take(16)
                    keepAccount(); Cloud.busy = false
                    hud.say(L("Sesión iniciada", "Signed in")); checkCloud(true)
                }
            }
        }
    }
    fun signOut() {
        platform?.googleSignOut(); Rank.signOut()
        save.authProv = ""; save.authEmail = ""; save.authName = ""; save.syncAt = 0L; save.rankUid = ""; save.rankRefresh = ""
        SaveIO.save(save); Cloud.status = ""; hud.say(L("Sesión cerrada. Tu progreso sigue en este teléfono.", "Signed out. Your progress stays on this phone."))
    }
    private fun localStars() = save.totalStars()
    /** Compara la nube con el teléfono. [login] = acaba de entrar (si la nube está vacía, sube lo de aquí). */
    private fun checkCloud(login: Boolean) {
        if (save.authProv.isEmpty() || !Cloud.ready || Cloud.busy) return
        useAccount(); Cloud.busy = true; Cloud.status = L("Revisando la nube…", "Checking the cloud…")
        net {
            val snap = Cloud.fetch()
            Gdx.app.postRunnable {
                Cloud.busy = false; keepAccount()
                val local = Cloud.export()
                when {
                    snap == null -> upload(true)
                    snap.data == local -> { save.syncAt = snap.updated; SaveIO.save(save); Cloud.status = L("Todo respaldado", "All backed up") }
                    login && save.stats.runs == 0 && save.xp == 0 -> applyCloud(snap)
                    login || snap.updated > save.syncAt + 2000 -> hud.syncChoice = SyncChoice(snap, levelOf(save.xp).lv, localStars(), levelOf(snap.xp).lv, snap.stars)
                    else -> upload(true)
                }
            }
        }
    }
    private fun applyCloud(snap: Cloud.Snap) {
        Cloud.import(snap.data)
        val keepLang = save.lang
        save = SaveIO.load(); hud.save = save; save.lang = keepLang
        save.syncAt = snap.updated; SaveIO.save(save); applyLook()
        hud.mapWorld = save.nextLevel().first
        Cloud.status = L("Progreso recuperado de la nube", "Progress restored from the cloud"); hud.say(Cloud.status)
    }
    /** Sube el guardado actual (al terminar partida, al salir y a mano). */
    fun upload(force: Boolean = false) {
        if (save.authProv.isEmpty() || !Cloud.ready || Cloud.busy || hud.syncChoice != null) return
        if (!force && System.currentTimeMillis() - save.syncAt < 20_000) return
        SaveIO.save(save)
        val data = Cloud.export(); val xp = save.xp; val st = localStars()
        useAccount(); Cloud.busy = true; Cloud.status = L("Respaldando…", "Backing up…")
        net {
            val t = Cloud.push(data, xp, st)
            Gdx.app.postRunnable { Cloud.busy = false; keepAccount(); save.syncAt = t; SaveIO.save(save); Cloud.status = L("Todo respaldado", "All backed up") }
        }
    }
    fun playGames() {
        val p = platform ?: return
        p.playGamesSignIn { name, err -> Gdx.app.postRunnable { if (name != null) { save.pgName = name; SaveIO.save(save); hud.say(L("Play Juegos: ", "Play Games: ") + name) } else if (err != null) hud.say(err) } }
    }

    private fun see(k: String) { if (save.seen.add(k)) SaveIO.save(save) }

    /* ---------- Fin de partida: recompensas (igual que endRun de la web) ---------- */
    private fun settle(g: Game) {
        if (settled) return; settled = true
        Feedback.event("run_end", "mode" to g.mode.key, "zone" to g.zone.id, "level" to (g.level?.let { "${it.zi + 1}-${it.n}" } ?: ""), "wave" to g.wave, "won" to (if (g.won) 1 else 0))
        hud.newBeast = null; hud.wpick = -1; hud.bpick = -1; hud.pendingTool = null
        val lines = ArrayList<Pair<String, Color>>()
        val WHITE = Color.WHITE; val TEAL = Color(0.5f, 0.95f, 0.88f, 1f); val GOLD = Color(1f, 0.86f, 0.45f, 1f); val VIO = Color(0.78f, 0.6f, 1f, 1f)
        resStars = 0; resCoral = g.earned
        var lvBonus = 0; var firstClear = false
        hud.overNext = false; hud.overAgain = if (g.won) L("REPETIR", "REPLAY") else L("REINTENTAR", "RETRY")
        val z = g.zone
        val lv = curLevel
        if (g.mode == Mode.CAMPAIGN && lv != null) {
            val key = "${lv.first}-${lv.second}"; val prev = save.camp[key] ?: 0
            if (g.won) {
                resStars = starsFor(max(0.0, g.hp) / g.st.hp)
                firstClear = prev == 0
                if (firstClear) lvBonus += Math.round((6 + 3 * (lv.first * 10 + lv.second)) * z.reward).toInt()
                if (resStars > prev) { lvBonus += 5 * (resStars - prev); save.camp[key] = resStars }
            }
        }
        val S = save.stats
        S.runs++; S.kills += g.kills; S.bosses += g.bosses; S.elites += g.elites; S.puffers += g.puffers; S.crits += g.crits; S.cards += g.cards; S.flashes += g.flashes; S.time += g.t
        if (g.mode == Mode.ENDLESS && !curDaily) { save.bestWave = max(save.bestWave, g.wave); if (g.wave > 10 && g.hpLost10 == 0.0) S.noScratch10 = true }
        if (g.allTurrets) S.allTurrets = true
        for ((k, v) in g.killsBy) S.by[k.key] = (S.by[k.key] ?: 0) + v
        save.track("kills", g.kills); save.track("boss", g.bosses); save.track("buys", g.buys); save.track("crits", g.crits); save.track("flash", g.flashes); save.track("runs", 1); save.track("wave", g.wave, true)
        if (g.drops.isNotEmpty()) addElems(save.coll, g.drops)
        var trialNew = false
        val T = g.trial
        if (T != null && g.won) trialNew = winTrial(save.coll, T.id, T.tier)
        val drops = gearRewards(save.gear, g.mode.key, g.won, g.wave, g.missionProgress, g.deliveries, g.chests, if (g.mode == Mode.CAMPAIGN && g.level?.boss == true) g.level!!.zi else -1, firstClear)
        var frag = 0
        if (g.mode == Mode.ENDLESS && !curDaily) { frag = fragReward(g.wave); save.gear.frag += frag }

        // Texto de la pantalla final
        when {
            T != null -> {
                val nm = faroDef(T.id)?.name ?: ""; val cr = TRIAL_NAMES[T.type]?.let { L(it.first, it.second) } ?: ""
                if (g.won) {
                    hud.overTitle = t("¡PRUEBA SUPERADA!")
                    lines.add("$nm · " + L("nivel ${T.tier}", "level ${T.tier}") to WHITE)
                    if (trialNew) lines.add((if (T.tier == 1) L("¡Conseguiste este faro!", "You earned this lighthouse!") else L("¡Tu faro subió al nivel ${T.tier}!", "Your lighthouse reached level ${T.tier}!")) to GOLD)
                    lines.add(L("Equípalo en COLECCIÓN", "Equip it in COLLECTION") to TEAL)
                    hud.overAgain = if (T.tier < 3) t("SIGUIENTE PRUEBA") else t("REPETIR")
                    if (T.tier < 3) curTrial = T.id to T.tier + 1
                } else {
                    hud.overTitle = if (T.failed) t("NO CUMPLISTE LA META") else t("EL FARO SE APAGÓ")
                    lines.add("$nm · " + L("nivel ${T.tier}", "level ${T.tier}") to WHITE)
                    lines.add("$cr: ${T.kills}/${T.n}" + (if (T.hpMin > 0) L(" · vida mínima ${Math.round(T.hpMin * 100)}%", " · min health ${Math.round(T.hpMin * 100)}%") else "") to GOLD)
                }
            }
            g.mode != Mode.CAMPAIGN && g.mode != Mode.ENDLESS -> {
                val info = MODES.first { it.id == g.mode.key }
                val m = if (g.mode == Mode.COSTA) costaKey(g.zoneIndex) else g.mode.key
                val v = when (g.mode) { Mode.AGUANTE -> g.wave; Mode.ESCOLTA -> g.deliveries; Mode.TRAVESIA -> (g.missionProgress * 100).toInt(); else -> g.wave }
                val rec = save.modes[m] ?: 0; val wonBefore = (save.modes["$m*"] ?: 0) > 0
                save.modes[m] = max(rec, v)
                if (g.won) { resStars = starsFor(max(0.0, g.hp) / g.st.hp); save.modes["$m*"] = max(save.modes["$m*"] ?: 0, resStars); if (!wonBefore) lvBonus += 40 }
                hud.overTitle = if (g.won) t("¡MISIÓN CUMPLIDA!") else if (g.mode == Mode.ESCOLTA && (g.ship?.hp ?: 1.0) <= 0) t("¡HUNDIERON EL BARCO!") else if (g.mode == Mode.COSTA) t("¡LA MURALLA CAYÓ!") else t("EL FARO SE APAGÓ")
                lines.add(t(info.name) + " · " + when (g.mode) {
                    Mode.AGUANTE -> L("aguantaste ${g.wave} oleadas", "you held ${g.wave} waves")
                    Mode.ESCOLTA -> L("entregas ${g.deliveries}/${MR.escoltaTotal}", "deliveries ${g.deliveries}/${MR.escoltaTotal}")
                    Mode.TRAVESIA -> L("recorriste $v% · ${g.found} mejoras recogidas", "you sailed $v% · ${g.found} upgrades found")
                    Mode.COSTA -> L("oleada ${g.wave}/${MR.costaWaves}", "wave ${g.wave}/${MR.costaWaves}")
                    else -> L("oleada ${g.wave}/${MR.asedioWaves}", "wave ${g.wave}/${MR.asedioWaves}")
                } to WHITE)
                if (v > rec && rec > 0 && !g.won) lines.add(L("¡nuevo récord!", "new best!") to TEAL)
                if (lvBonus > 0) lines.add(L("Premio de la misión: +$lvBonus coral", "Mission reward: +$lvBonus coral") to GOLD)
            }
            g.mode == Mode.CAMPAIGN && lv != null -> {
                val nm = L("NIVEL", "LEVEL") + " ${lv.first + 1}-${lv.second}"
                if (g.won) {
                    hud.overTitle = t("¡NIVEL SUPERADO!")
                    lines.add(L(z.name, z.nameEn) + " · " + nm to WHITE)
                    if (lvBonus > 0) lines.add(L("Premio del nivel: +$lvBonus coral", "Level reward: +$lvBonus coral") to GOLD)
                    if (resStars < 3) lines.add(L("Termina con más vida para ganar más estrellas", "Finish with more health to earn more stars") to Color(0.7f, 0.82f, 0.9f, 1f))
                    val nx = save.nextLevel(); hud.overNext = save.levelUnlocked(nx.first, nx.second) && nx != lv && save.stars(nx.first, nx.second) == 0
                    for (mi in MODES) if (mi.unlock == "${lv.first}-${lv.second}" && firstClear) lines.add(L("¡Nuevo modo: ", "New mode: ") + t(mi.name) + "!" to GOLD)
                } else {
                    hud.overTitle = t("EL FARO SE APAGÓ")
                    lines.add(L(z.name, z.nameEn) + " · " + nm + " · " + L("oleada ${g.shownWave}/${g.totalWaves}", "wave ${g.shownWave}/${g.totalWaves}") to WHITE)
                    lines.add(L("Usa tu coral en INVESTIGAR para volver más fuerte", "Spend your coral in RESEARCH to come back stronger") to TEAL)
                }
            }
            curDaily -> {
                save.chScore = g.score; save.chWave = g.wave; S.dailyDone++
                if (Rank.online) refreshRank()
                hud.overTitle = L("DESAFÍO TERMINADO", "CHALLENGE OVER")
                lines.add(L(z.name, z.nameEn) + " · " + L("oleada ${g.wave} · ${g.kills} criaturas", "wave ${g.wave} · ${g.kills} creatures") to WHITE)
                lines.add(L("Puntuación: ${g.score}", "Score: ${g.score}") to GOLD)
                lines.add(L("Mañana hay un desafío nuevo.", "A new challenge comes tomorrow.") to TEAL)
                hud.overAgain = L("MENÚ", "MENU")
            }
            else -> {
                val prev = save.zoneBest[z.id] ?: 0
                save.zoneBest[z.id] = max(prev, g.wave)
                hud.overTitle = t("EL FARO SE APAGÓ")
                lines.add(L(z.name, z.nameEn) + " · " + L("llegaste a la oleada ${g.wave}", "you reached wave ${g.wave}") + (if (g.wave > prev) L(" · ¡nuevo récord!", " · new best!") else L(" · récord $prev", " · best $prev")) to WHITE)
                if (g.wave <= prev && prev - g.wave <= 3) lines.add(L("¡Te faltaron ${prev - g.wave + 1} oleadas para tu récord!", "Just ${prev - g.wave + 1} more waves to beat your best!") to TEAL)
            }
        }
        lines.add(L("${g.kills} criaturas · ${g.bosses} jefes · ${g.elites} élites · combo ×${g.bestCombo}", "${g.kills} creatures · ${g.bosses} bosses · ${g.elites} elites · combo ×${g.bestCombo}") to Color(0.7f, 0.82f, 0.9f, 1f))
        if (drops.isNotEmpty()) lines.add(L("Equipo: ", "Gear: ") + drops.joinToString(" · ") { d -> gearDef(d.id)!!.name + (if (gearDef(d.id)!!.kind == GKind.PROV) " ×${d.n}" else if (d.isNew) L(" ¡NUEVO!", " NEW!") else L(" Nv ${d.lv}", " Lv ${d.lv}")) } to VIO)
        else if (g.mode == Mode.CAMPAIGN && !g.won) lines.add(L("¿Atascado? Los modos de juego te dan equipo para el ARSENAL", "Stuck? Game modes give you gear for the ARSENAL") to Color(0.7f, 0.82f, 0.9f, 1f))
        if (frag > 0) lines.add(L("+$frag fragmentos ✦ (mejora tu equipo en ARSENAL)", "+$frag shards ✦ (upgrade your gear in ARSENAL)") to VIO)
        if (g.drops.isNotEmpty()) lines.add(L("Elementos: ", "Elements: ") + g.drops.groupingBy { it }.eachCount().entries.joinToString(" · ") { (id, n) -> "${elemDef(id)!!.name} ×$n" } to GOLD)

        resCoral += lvBonus
        // Farero
        val before = levelOf(save.xp).lv
        hud.resXp = runXp(g.wave, g.kills, g.bosses); save.xp += hud.resXp
        val after = levelOf(save.xp).lv
        hud.resLevelUp = if (after > before) after else 0
        for (l in before + 1..after) resCoral += levelCoral(l)
        save.coral += resCoral
        val got = checkAchs(save)
        for (a in got) lines.add(L("¡Logro completado! ", "Achievement unlocked! ") + a.name + L(" · reclámalo en Logros", " · claim it in Awards") to GOLD)
        if (save.readyMissions() > 0) lines.add(L("Hay misiones listas para cobrar", "Missions are ready to claim") to TEAL)
        hud.overLines = lines
        SaveIO.save(save)
        upload(true)
        if (g.won) { Audio.play("bossdown"); vib(80) } else Audio.play("over")
        if (got.isNotEmpty()) Audio.play("ach")
        Audio.setMusic(0)
    }

    /* ---------- Toque ---------- */
    private fun down(x: Float, y: Float) {
        downX = x; downY = y; lastX = x; lastY = y; dragged = false; downT = 0f; holdT = 0f; holdedBuy = false
        downId = hud.hit(x, y)
        if (downId == null && screen == Screen.PLAY) {
            val g = game!!
            if (g.state != State.CARDS && !hud.paused && hud.newBeast == null && y < hud.panelTop) {
                val (wx, wy) = scene.toWorld(x, y)
                val pt = hud.pendingTool
                if (pt == "volley") { if (g.volley(wx, wy)) hud.pendingTool = null }
                else if (pt != null) { if (g.useTool(pt, wx, wy)) hud.pendingTool = null }
                else g.tapAt(wx, wy)
            }
        }
    }
    private fun drag(x: Float, y: Float) {
        if (abs(x - downX) > 12 * hud.ui || abs(y - downY) > 12 * hud.ui) dragged = true
        val id = downId
        if (screen == Screen.PLAY && id != null && (id.startsWith("buy:") || id.startsWith("upslot") || id.startsWith("wpick") || id.startsWith("branch")) && dragged) hud.scroll -= (x - lastX)
        if ((screen in listScreens || hud.helpScreen != null) && dragged) hud.vscroll -= (y - lastY)
        lastX = x; lastY = y
    }
    private fun up(x: Float, y: Float) {
        val id = downId; downId = null
        if (id == null) return
        if (id.startsWith("buy:")) { if (!dragged && !holdedBuy && hud.hit(x, y) == id) game?.buy(id.substring(4)); holdedBuy = false; return }
        if (dragged || hud.hit(x, y) != id) return
        press(id)
    }

    /** Solo para pruebas: progreso de ejemplo (mundos, equipo y colección). */
    fun testTut() { save.tut = 0 }
    fun testProgress() {
        for (zi in 0..1) for (n in 1..10) save.camp["$zi-$n"] = 3
        for (n in 1..4) save.camp["2-$n"] = 2
        save.coral = 900; save.xp = 4000
        for (id in listOf("brujula", "lente", "ojo-kraken", "buque", "barril", "cofre", "p-canon", "c-furia")) grant(save.gear, id)
        save.gear.frag = 30; addElems(save.coll, List(8) { "espuma" } + List(3) { "chispa" } + listOf("nacar"))
        save.coll.faros["marino"] = 1; save.seen.addAll(listOf("seahorse", "star", "lobster"))
        checkAchs(save); SaveIO.save(save)
    }
    val current get() = game
    /** Solo para pruebas: investigación y equipo de un jugador avanzado. */
    fun testRich(perm: Int) {
        testProgress()
        for (k in listOf("dmg", "spd", "hull", "flash", "pearl", "coral", "start", "pcrit", "prep", "pbar")) save.perm[k] = perm * 2
        save.perm["turret"] = 1
        for (id in listOf("lente", "caracola", "buque", "andanada", "barril", "p-canon", "p-ballesta", "p-luz")) { grant(save.gear, id); grant(save.gear, id) }
        save.gear.relics.clear(); save.gear.relics.addAll(listOf("lente", "caracola")); save.gear.tools.clear(); save.gear.tools.addAll(listOf("buque", "barril"))
        SaveIO.save(save)
    }
    /** Solo para pruebas: juega como el bot (compra, abre huecos, usa el Destello y las herramientas, cierra fichas). */
    fun testBot() {
        val g = game ?: return
        hud.newBeast = null
        if (hud.tip != null) press("tipok")
        if (g.state == State.CARDS && g.cardOpts.isNotEmpty()) g.pickCard(g.cardOpts[0].id)
        g.skipPrep(); g.useFlash(); if (g.enemies.size > 4) g.callFleet()
        val near = g.enemies.filter { !it.dead && !g.hidden(it) }.minByOrNull { if (g.mode == Mode.COSTA) -it.y else hypot(it.x, it.y) }
        if (near != null) { for (id in g.toolList) if (id != "buque") g.useTool(id, near.x, near.y); if (g.mode == Mode.COSTA) g.volley(near.x, near.y) }
        val order = listOf(Wpn.CANON, Wpn.BALLESTA, Wpn.MORTERO, Wpn.LUZ, Wpn.CANON, Wpn.BALLESTA, Wpn.MORTERO)
        repeat(10) {
            for (i in g.slots.indices) if (g.slotAvail(i)) g.openSlot(i, order[i])
            for (i in g.slots.indices) if (g.slots[i].open) g.upSlot(i, if (g.needsBranch(i)) 1 + i % 2 else 0)
            val ids = g.lv.keys.filter { it != "tap" && g.isOpen(it) && g.cost(it) <= g.pearls }
            ids.minByOrNull { g.cost(it).toDouble() / (mapOf("dmg" to 3.0, "spd" to 3.0, "hp" to 2.0, "tA" to 1.5, "tN" to 1.2, "pk" to 2.0)[it] ?: 1.0) }?.let { g.buy(it) }
        }
        for (p in g.pickups) { g.tapAt(p.x, p.y); break }
    }
    /** Capturas: mata el faro para ver la animación de derrota. */
    fun testLose() { game?.forceLose() }
    /** Capturas: salta a la oleada del jefe del nivel. */
    fun testCards(tip: Boolean) { game?.testCards(); if (tip) hud.tip = TUT.firstOrNull { it.at == 5 } }
    fun testSlots(lv: Int) { val g = game ?: return; g.testGain(3000); for (s in g.slots) if (s.open && s.w != null) s.lv = lv }
    fun testScroll(v: Float) { hud.vscroll = v }
    fun testCosta(z: Int) { hud.costaZi = z; begin(null, 0, Mode.COSTA) }
    fun testBoss() { val g = game ?: return; g.wave = g.lastWave - 1; g.pauseT = 0.2 }
    fun inCostaPause() = game?.let { it.wave >= 1 && it.costaPreviewFull() != null } ?: false
    fun testHold() { game?.let { it.pauseT = 30.0 } }
    fun testSkipTo(w: Int) { val g = game ?: return; g.wave = w - 1; g.pauseT = 0.2; for (s in g.slots) { s.open = true; s.w = Wpn.entries[s.x.toInt().mod(4)]; s.lv = 3 } }

    fun press(id: String) {
        val g = game
        val parts = id.split(":")
        when {
            // superposiciones
            id == "closehelp" -> hud.helpScreen = null
            id == "rank" -> { go(Screen.RANK); refreshRank() }
            id.startsWith("rtab") -> hud.rankTab = id.substring(4).toInt()
            id == "rname" -> Gdx.input.getTextInput(object : com.badlogic.gdx.Input.TextInputListener {
                override fun input(text: String) { Gdx.app.postRunnable { save.name = text.trim().take(16); SaveIO.save(save); refreshRank() } }
                override fun canceled() {}
            }, L("Tu nombre en el ranking", "Your leaderboard name"), save.name, L("Farero", "Keeper"))
            id == "acc-google" -> signInGoogle()
            id == "acc-out" -> signOut()
            id == "acc-up" -> upload(true)
            id == "acc-check" -> checkCloud(true)
            id == "acc-pg" -> playGames()
            id == "sync-cloud" -> { val c = hud.syncChoice; hud.syncChoice = null; if (c != null) applyCloud(c.snap) }
            id == "sync-local" -> { hud.syncChoice = null; upload(true) }
            id == "tipok" -> { hud.tip = null; save.tut++; SaveIO.save(save) }
            id == "daily-ch" -> if (save.chDate != today()) begin(null, challengeZone(), Mode.ENDLESS, daily = true)
            id.startsWith("title:") -> { save.coll.title = if (save.coll.title == parts[1]) "" else parts[1]; SaveIO.save(save) }
            id.startsWith("help:") -> { hud.helpScreen = id.substring(5); hud.vscroll = 0f; Audio.play("click") }
            id == "closebeast" -> hud.beastSel = -1
            id.startsWith("beast:") -> hud.beastSel = parts[1].toInt()
            id == "closebeastnew" -> hud.newBeast = null
            id == "closepick" -> { hud.wpick = -1; hud.bpick = -1 }
            // menú
            id == "campaign" -> { val n = save.nextLevel(); begin(n, n.first) }
            id == "map" -> { hud.mapWorld = save.nextLevel().first; hud.mapSel = 0; go(Screen.MAP) }
            id == "shop" -> go(Screen.SHOP)
            id == "modes" -> go(Screen.MODES)
            id == "endless" -> if (save.endlessUnlocked()) go(Screen.ENDLESS)
            id == "arsenal" -> { game = null; listOf(GKind.RELIC, GKind.TOOL, GKind.PROV, GKind.PLAN, GKind.CARD).indexOfFirst { newCount(save.gear, it) > 0 }.let { if (it >= 0) hud.arsTab = it }; go(Screen.ARSENAL); Audio.setMusic(0) }
            id == "coll" -> go(Screen.COLL)
            id == "achs" -> go(Screen.ACHS)
            id == "market" -> go(Screen.MARKET)
            id == "trials" -> go(Screen.TRIALS)
            id == "lvl" -> { }
            id == "bestiary" -> go(Screen.BESTIARY)
            id == "missions" -> go(Screen.MISSIONS)
            id == "settings" -> go(Screen.SETTINGS)
            id == "daily" -> go(Screen.DAILY)
            id == "back" -> go(if (screen == Screen.RANK) Screen.ENDLESS else Screen.MENU)
            id == "dailyclaim" -> {
                if (save.dailyPending()) { val v = STREAK[save.streakDay]; save.coral += v; hud.say(L("Premio del día ${save.streakDay + 1}: +$v coral", "Day ${save.streakDay + 1} reward: +$v coral")); save.streakDay = (save.streakDay + 1) % STREAK.size; save.streakLast = today(); SaveIO.save(save); Audio.play("ach") }
                go(Screen.MENU)
            }
            id == "chest" -> {
                val (c, _) = save.chest()
                if (c > 0) { save.coral += c; save.chestFrom = System.currentTimeMillis(); SaveIO.save(save); hud.say(L("El faro juntó +$c coral", "The lighthouse gathered +$c coral")); Audio.play("coin") }
                else hud.say(L("El cofre se llena solo (hasta 8 h)", "The chest fills on its own (up to 8 h)"))
            }
            id.startsWith("claim") -> { val m = save.missions[id.substring(5).toInt()]; if (m.done && !m.claimed) { m.claimed = true; save.coral += m.reward; SaveIO.save(save); hud.say("+${m.reward} coral"); Audio.play("coin") } }
            id == "bonus" -> { if (!save.dailyBonus && save.missions.all { it.claimed }) { save.dailyBonus = true; save.coral += DAILY_BONUS; SaveIO.save(save); hud.say("+$DAILY_BONUS coral"); Audio.play("bossdown") } }
            id == "lang" -> { Lang.code = if (Lang.code == "en") "es" else "en"; save.lang = Lang.code; SaveIO.save(save) }
            id == "music" -> { save.music = !save.music; Audio.music = save.music; Audio.applySettings(); SaveIO.save(save) }
            id.startsWith("mood") -> { save.mood = id.substring(4).toInt(); Audio.changeMood(save.mood); SaveIO.save(save) }
            id == "feedback" -> Gdx.input.getTextInput(object : com.badlogic.gdx.Input.TextInputListener {
                override fun input(text: String) {
                    if (text.isBlank()) return
                    Feedback.send(text.trim(), screen.name, { ok -> Gdx.app.postRunnable { hud.say(if (ok) L("¡Gracias! Comentario enviado", "Thanks! Feedback sent") else L("No se pudo enviar (¿sin internet?)", "Couldn't send (offline?)")) } })
                }
                override fun canceled() {}
            }, L("Enviar comentario", "Send feedback"), "", L("Cuéntanos qué pasó o qué mejorarías", "Tell us what happened or what to improve"))
            id == "sound" -> { save.sound = !save.sound; Audio.sound = save.sound; Audio.applySettings(); SaveIO.save(save) }
            id == "stars" -> go(Screen.STARS)
            id.startsWith("lvjump:") -> { hud.mapWorld = parts[1].toInt(); hud.mapSel = parts[2].toInt(); go(Screen.MAP) }
            id == "coral" -> go(Screen.SHOP)
            id.startsWith("world") -> { hud.mapWorld = id.substring(5).toInt(); hud.mapSel = 0 }
            id.startsWith("lvl") -> { val n = id.substring(3).toInt(); if (save.levelUnlocked(hud.mapWorld, n)) { if (hud.mapSel == n) begin(hud.mapWorld to n, hud.mapWorld) else hud.mapSel = n } }
            id == "play-lvl" -> if (save.levelUnlocked(hud.mapWorld, hud.mapSel)) begin(hud.mapWorld to hud.mapSel, hud.mapWorld)
            id.startsWith("branch") && !id.startsWith("branch:") -> hud.shopBranch = id.substring(6).toInt()
            id.startsWith("rsel:") -> hud.rsel = id.substring(5)
            id.startsWith("perm:") -> {
                val d = PERM.first { it.id == parts[1] }; val lvl = save.perm[d.id] ?: 0; val c = permCost(d, lvl)
                if (lvl < d.max && save.coral >= c && (d.req == null || (save.perm[d.req] ?: 0) > 0)) { save.coral -= c; save.perm[d.id] = lvl + 1; SaveIO.save(save); Audio.play("buy"); checkAchs(save).forEach { hud.say(L("Logro: ", "Achievement: ") + it.name) } }
            }
            id.startsWith("ezone") -> begin(null, id.substring(5).toInt())
            id.startsWith("cw:") -> { val zi = parts[1].toInt(); if (hud.costaOpen(save, zi)) { hud.costaZi = zi; Audio.play("click") } else hud.say(if (zi > 0 && (save.modes[costaKey(zi - 1) + "*"] ?: 0) == 0) L("Gana la Costa de ${ZONES[zi - 1].name}", "Win the Coast of ${ZONES[zi - 1].nameEn}") else L("Llega a ${ZONES[zi].name} en la campaña", "Reach ${ZONES[zi].nameEn} in the campaign")) }
            id.startsWith("mode:") -> { if (parts[1] == "endless") { if (save.endlessUnlocked()) go(Screen.ENDLESS) } else begin(null, 0, Mode.of(parts[1])) }
            // Arsenal
            id.startsWith("ars") && !id.startsWith("arsenal") -> { clearNew(save.gear, ARS_KINDS[hud.arsTab]); SaveIO.save(save); hud.arsTab = id.substring(3).toInt(); hud.vscroll = 0f }
            id.startsWith("achclaim:") -> claimAch(save, id.substring(9))?.let { a -> SaveIO.save(save); Audio.play("ach"); Audio.play("coin"); vib(30); hud.say("+${a.reward} coral · " + a.name) }
            id.startsWith("equip:") -> {
                val d = gearDef(parts[1])!!; val gs = save.gear; val far = fareroFor(save.xp)
                fun toggle(l: ArrayList<String>, max: Int) { if (d.id in l) l.remove(d.id) else { while (l.size >= max) l.removeAt(l.size - 1); l.add(d.id) } }
                when (d.kind) { GKind.RELIC -> toggle(gs.relics, relicSlots(far)); GKind.TOOL -> toggle(gs.tools, TOOL_SLOTS); GKind.CARD -> toggle(gs.cards, cardSlots(far)); GKind.PROV -> gs.use = if (gs.use == d.id) null else d.id; else -> {} }
                SaveIO.save(save); Audio.play("buy")
            }
            id.startsWith("forge:") -> if (forge(save.gear, parts[1])) { SaveIO.save(save); Audio.play("ach") }
            // Colección
            id.startsWith("coll") -> { hud.collTab = id.substring(4).toInt(); hud.vscroll = 0f }
            id == "achdone" -> hud.achShowDone = !hud.achShowDone
            id == "titlecycle" -> { val ts = Achs.list.filter { it.id in save.ach && it.titleEs != null }.map { it.id }; val i = ts.indexOf(save.coll.title); save.coll.title = if (i + 1 < ts.size) ts[i + 1] else ""; SaveIO.save(save) }
            id.startsWith("csel:") -> hud.csel = id.substring(5)
            id.startsWith("skin:") -> { save.skin = parts[1]; applyLook(); SaveIO.save(save); Audio.play("buy") }
            id.startsWith("beam:") -> { save.beam = parts[1]; applyLook(); SaveIO.save(save); Audio.play("buy") }
            id.startsWith("craft:") -> if (craftBulb(save.coll, parts[1])) { SaveIO.save(save); Audio.play("ach"); checkAchs(save); SaveIO.save(save) }
            id.startsWith("trial:") -> begin(null, 0, Mode.PRUEBA, parts[1] to parts[2].toInt())
            // Mercado
            id.startsWith("mkt") -> { hud.mktTab = id.substring(3).toInt(); hud.vscroll = 0f }
            id.startsWith("offer:") -> {
                val o = dailyOffers(today(), (0 until 5).count { it == 0 || save.levelUnlocked(it, 1) }).first { it.id == parts[1] }
                val c = buyOffer(save.market, o, save.coral, save.coll, save.gear); if (c > 0) { save.coral -= c; SaveIO.save(save); Audio.play("coin") }
            }
            id.startsWith("sell:") -> { val c = sellElem(save.coll, parts[1]); if (c > 0) { save.coral += c; SaveIO.save(save); Audio.play("coin") } }
            id.startsWith("trade:") -> if (trade(save.coll, parts[1], parts[2])) { SaveIO.save(save); Audio.play("card") }
            // partida
            id == "again" -> if (curDaily) toMenu() else if (curTrial != null && curMode == Mode.PRUEBA) begin(null, 0, Mode.PRUEBA, curTrial) else begin(curLevel, curZone, curMode)
            id == "next" -> { val n = save.nextLevel(); begin(n, n.first) }
            id == "menu" -> toMenu()
            id == "pause" -> { hud.paused = true; Audio.pause() }
            id == "resume" -> { hud.paused = false; Audio.resume() }
            id == "abandon" -> { hud.paused = false; Audio.resume(); g?.abandon() }
            id == "ready" -> g?.skipPrep()
            id == "flash" -> g?.useFlash()
            id == "aim" -> { g?.cycleAim(); Audio.play("click") }
            id == "reroll" -> g?.reroll()
            id == "early" -> g?.callEarly()
            id == "volley" -> hud.pendingTool = if (hud.pendingTool == "volley") null else "volley"
            id.startsWith("tool:") -> { val t2 = parts[1]; if (t2 == "buque") g?.callFleet() else hud.pendingTool = if (hud.pendingTool == t2) null else t2 }
            id.startsWith("tab") -> { hud.tab = id.substring(3).toInt(); hud.scroll = 0f }
            id.startsWith("card:") -> g?.pickCard(id.substring(5))
            id.startsWith("wpick:") -> hud.wpick = parts[1].toInt()
            id.startsWith("pickw:") -> { if (g?.openSlot(parts[1].toInt(), Wpn.entries.first { it.key == parts[2] }) == true) hud.wpick = -1 }
            id.startsWith("upslot:") -> g?.upSlot(parts[1].toInt())
            id.startsWith("branch:") -> hud.bpick = parts[1].toInt()
            id.startsWith("pickb:") -> { if (g?.upSlot(parts[1].toInt(), parts[2].toInt()) == true) hud.bpick = -1 }
        }
    }

    override fun resize(width: Int, height: Int) { w = width; h = height; hud.layout(width, height); scene.resize(width, height) }
    override fun pause() { Audio.pause(); if (game != null && screen == Screen.PLAY) hud.paused = true; SaveIO.save(save); upload() }
    override fun resume() { if (!hud.paused) Audio.resume() }

    /* ---------- Final de la partida: animación antes de la pantalla de resultados ---------- */
    private var endT = -1f; private var endWin = false; private var endBlasts = 0; private var endDone = false
    private val END_LOSE = 2.6f; private val END_WIN = 1.1f; private val BLASTS = floatArrayOf(0f, 0.28f, 0.55f, 0.85f, 1.15f)
    private fun tickEnding(g: Game, dt: Float) {
        endT += dt
        g.tickFx(dt.toDouble())
        if (endWin) { scene.win = endT / END_WIN; if (endT >= END_WIN) endDone = true; return }
        while (endBlasts < BLASTS.size && endT >= BLASTS[endBlasts]) { g.deathBlast(endBlasts); Audio.play("boom"); vib(if (endBlasts > 0) 70 else 180); endBlasts++ }
        scene.dim = min(1f, endT / 1.3f)
        scene.death = ((endT - 0.9f) / 1.5f).coerceIn(0f, 1f)
        if (endT >= END_LOSE) endDone = true
    }
    /** Mientras se apaga el faro, la interfaz de la partida se desvanece. */
    val endingFade get() = if (endT >= 0 && !endWin) (1f - ((endT - 0.25f) / 0.8f).coerceIn(0f, 1f)) else 1f

    override fun render() {
        val dt = min(0.05f, Gdx.graphics.deltaTime)
        now += dt
        val g = game
        if (screen == Screen.PLAY && g != null) {
            val id = downId
            if (id != null && id.startsWith("buy:") && !dragged) {
                downT += dt
                if (downT > 0.38f) { holdT += dt; if (holdT > 0.09f) { holdT = 0f; if (!g.buy(id.substring(4))) downId = null else holdedBuy = true } }
            }
            if (!hud.paused && hud.newBeast == null && hud.tip == null) {
                acc += dt
                var steps = 0
                while (acc > 1.0 / 120 && steps < 8) { val s = min(acc, 1.0 / 60); g.update(s); acc -= s; steps++ }
                if (steps >= 8) acc = 0.0
                // Apuro: una vez por oleada, cuando al jefe le queda el 25 % de su barra
                val bs = g.enemies.firstOrNull { it.type == EType.BOSS || it.type == EType.CAPTAIN || it.type == EType.MEGA }
                if (bs != null && bs.hp > 0 && g.wave != apuroWave && hud.card?.moment != 0 && g.bossFrac(bs) <= 0.25) { apuroWave = g.wave; cardKey(g)?.let { k -> cardZone = k; hud.showCard(k, 1, 2f, cardBg(g)) } }
            }
            if (g.over) {
                // animación final antes de los resultados (rendirse la salta)
                if (endT < 0 && !endDone) { if (g.quit) endDone = true else { endT = 0f; endWin = g.won; endBlasts = 0; downId = null; if (!endWin) { Audio.play("lightout"); Audio.setMusic(0) } } }
                if (endT >= 0) tickEnding(g, dt)
                if (endDone) { endDone = false; endT = -1f; scene.dim = 0f; scene.death = 0f; scene.win = 0f; settle(g); screen = Screen.OVER }
            }
        }
        Gdx.gl.glClearColor(0.02f, 0.08f, 0.12f, 1f)
        Gdx.gl.glClear(GL20.GL_COLOR_BUFFER_BIT)
        val gg = game
        val b = scene.batch
        val menuLike = screen in setOf(Screen.MENU, Screen.DAILY, Screen.SETTINGS, Screen.MISSIONS) || screen in listScreens
        if (gg != null && (screen == Screen.PLAY || screen == Screen.OVER)) {
            val sc = worldScale(w, h)
            val offY = if (gg.mode == Mode.COSTA) { val tgt = max(hud.barTop - 136 * hud.ui, 70 * hud.ui + 320 * sc); costaY = if (costaY == 0f) tgt else costaY + (tgt - costaY) * min(1f, dt * 8); costaY } else (hud.barTop + 75f * hud.ui) / 2f
            scene.draw(gg, gg.zone, w, h, now, offY, screen != Screen.PLAY || hud.paused)
        } else if (!menuLike) {
            val zi = if (screen == Screen.MAP) hud.mapWorld else 0
            if (demo == null || demo!!.zone.id != ZONES[zi].id) demo = Game(save, ZONES[zi], { _, _ -> }, { 260.0 })
            demo!!.lamp += dt * 0.6; demo!!.t += dt
            scene.draw(demo!!, demo!!.zone, w, h, now, (h - 150 * hud.ui) / 2f, true)
        }
        b.projectionMatrix = scene.camera.combined
        b.begin()
        b.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA)
        if (menuLike && screen != Screen.MENU) hud.fx.draw(b, w.toFloat(), h.toFloat(), now, dt)
        when (screen) {
            Screen.MENU -> hud.drawMenu(save, now, dt)
            Screen.MISSIONS -> hud.drawMissions(save)
            Screen.SETTINGS -> hud.drawSettings(save)
            Screen.DAILY -> hud.drawDaily(save)
            Screen.MAP -> hud.drawMap(save)
            Screen.SHOP -> hud.drawShop(save)
            Screen.ENDLESS -> hud.drawEndless(save)
            Screen.RANK -> hud.drawRank(save)
            Screen.STARS -> hud.drawStars(save)
            Screen.TRIALS -> hud.drawTrials(save)
            Screen.MODES -> hud.drawModes(save)
            Screen.ARSENAL -> hud.drawArsenal(save)
            Screen.COLL -> hud.drawColl(save)
            Screen.ACHS -> hud.drawAchs(save)
            Screen.BESTIARY -> { hud.drawBestiary(save); if (hud.beastSel >= 0) { hud.btns.clear(); hud.drawBeastCard(hud.beastSel) } }
            Screen.MARKET -> hud.drawMarket(save)
            Screen.PLAY -> if (endingFade > 0.5f) { hud.drawPlay(game!!, now); hud.drawCard(dt) }
            Screen.OVER -> { hud.drawPlay(game!!, now); hud.drawOver(game!!, now, resStars, resCoral, curLevel != null) }
        }
        if (screen != Screen.PLAY && screen != Screen.OVER && hud.beastSel < 0 && hud.syncChoice == null) hud.backBar()
        hud.helpScreen?.let { hs -> hud.btns.clear(); hud.drawHelp(hs) }
        if (hud.syncChoice != null) hud.drawSyncChoice()
        hud.drawToast(now)
        b.end()
    }

    override fun dispose() { SaveIO.save(save); scene.dispose(); assets.dispose() }
}
