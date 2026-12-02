package com.victordiaz.faro

import com.badlogic.gdx.Gdx

/** Guardado local en el teléfono (Preferences de libGDX = SharedPreferences). */
object SaveIO {
    private fun map(m: Map<String, Int>) = m.entries.joinToString(",") { "${it.key}=${it.value}" }
    private fun parse(s: String, into: MutableMap<String, Int>) { into.clear(); for (p in s.split(",")) { val i = p.indexOf('='); if (i > 0) p.substring(i + 1).toIntOrNull()?.let { into[p.substring(0, i)] = it } } }
    private fun list(l: Collection<String>) = l.joinToString(";")
    private fun parseL(s: String) = s.split(";").filter { it.isNotBlank() }

    fun load(): Save {
        val sv = Save(); val pr = Gdx.app.getPreferences("faro")
        parse(pr.getString("perm", ""), sv.perm); parse(pr.getString("camp", ""), sv.camp); parse(pr.getString("best", ""), sv.zoneBest); parse(pr.getString("modes", ""), sv.modes)
        sv.coral = pr.getInteger("coral", 0); sv.xp = pr.getInteger("xp", 0); sv.bestWave = pr.getInteger("bestWave", 0)
        sv.streakDay = pr.getInteger("streakDay", 0); sv.streakLast = pr.getString("streakLast", "")
        sv.chestFrom = pr.getLong("chestFrom", System.currentTimeMillis())
        sv.dailyDate = pr.getString("dailyDate", ""); sv.dailyBonus = pr.getBoolean("dailyBonus", false)
        sv.missions = parseL(pr.getString("missions", "")).mapNotNull {
            val p = it.split(":"); if (p.size < 5) null else Mission(p[0], p[1].toInt(), p[2].toInt(), p[3].toInt(), p[4] == "1")
        }.toMutableList()
        sv.lang = pr.getString("lang", ""); sv.music = pr.getBoolean("music", true); sv.sound = pr.getBoolean("sound", true); sv.mood = pr.getInteger("mood", 0)
        // Arsenal
        val g = sv.gear
        parse(pr.getString("g.own", ""), g.own); parse(pr.getString("g.prov", ""), g.prov)
        g.relics.addAll(parseL(pr.getString("g.relics", ""))); g.tools.addAll(parseL(pr.getString("g.tools", ""))); g.cards.addAll(parseL(pr.getString("g.cards", "")))
        g.use = pr.getString("g.use", "").ifEmpty { null }; g.frag = pr.getInteger("g.frag", 0); g.nuevo.addAll(parseL(pr.getString("g.nuevo", "")))
        // Colección
        val c = sv.coll
        parse(pr.getString("c.faros", "clasico=1"), c.faros); parse(pr.getString("c.bulbs", "calida=1"), c.bulbs); parse(pr.getString("c.el", ""), c.el); parse(pr.getString("c.trials", ""), c.trials)
        if (c.faros.isEmpty()) c.faros["clasico"] = 1; if (c.bulbs.isEmpty()) c.bulbs["calida"] = 1
        c.rares = pr.getInteger("c.rares", 0); c.pf = pr.getInteger("c.pf", 0); c.titles.addAll(parseL(pr.getString("c.titles", ""))); c.title = pr.getString("c.title", "")
        sv.skin = pr.getString("skin", "clasico"); sv.beam = pr.getString("beam", "calida")
        sv.ach.addAll(parseL(pr.getString("ach", ""))); sv.achClaim.addAll(parseL(pr.getString("achClaim", ""))); sv.seen.addAll(parseL(pr.getString("seen", "")))
        val S = sv.stats
        S.kills = pr.getInteger("s.kills", 0); S.bosses = pr.getInteger("s.bosses", 0); S.elites = pr.getInteger("s.elites", 0); S.puffers = pr.getInteger("s.puffers", 0)
        S.crits = pr.getInteger("s.crits", 0); S.runs = pr.getInteger("s.runs", 0); S.cards = pr.getInteger("s.cards", 0); S.flashes = pr.getInteger("s.flashes", 0)
        S.dailyDone = pr.getInteger("s.daily", 0); S.time = pr.getFloat("s.time", 0f).toDouble()
        S.noScratch10 = pr.getBoolean("s.clean", false); S.allTurrets = pr.getBoolean("s.tur", false); parse(pr.getString("s.by", ""), S.by)
        sv.market.date = pr.getString("m.date", ""); sv.market.bought.addAll(parseL(pr.getString("m.bought", "")))
        sv.tut = pr.getInteger("tut", 0); sv.chDate = pr.getString("chDate", ""); sv.chScore = pr.getInteger("chScore", 0); sv.chWave = pr.getInteger("chWave", 0)
        sv.name = pr.getString("name", ""); sv.rankUid = pr.getString("rankUid", ""); sv.rankRefresh = pr.getString("rankRefresh", "")
        sv.authEmail = pr.getString("auth.email", ""); sv.authName = pr.getString("auth.name", ""); sv.authProv = pr.getString("auth.prov", ""); sv.syncAt = pr.getLong("syncAt", 0L); sv.pgName = pr.getString("pg.name", "")
        if (sv.stats.runs > 0 && sv.tut == 0) sv.tut = 99
        sv.ensureDaily()
        sv.achFx = achFxOf(sv.ach - sv.achClaim)
        return sv
    }
    fun save(sv: Save) {
        val pr = Gdx.app.getPreferences("faro")
        pr.putString("perm", map(sv.perm)); pr.putString("camp", map(sv.camp)); pr.putString("best", map(sv.zoneBest)); pr.putString("modes", map(sv.modes))
        pr.putInteger("coral", sv.coral); pr.putInteger("xp", sv.xp); pr.putInteger("bestWave", sv.bestWave)
        pr.putInteger("streakDay", sv.streakDay); pr.putString("streakLast", sv.streakLast); pr.putLong("chestFrom", sv.chestFrom)
        pr.putString("dailyDate", sv.dailyDate); pr.putBoolean("dailyBonus", sv.dailyBonus)
        pr.putString("missions", sv.missions.joinToString(";") { "${it.kind}:${it.goal}:${it.reward}:${it.prog}:${if (it.claimed) 1 else 0}" })
        pr.putString("lang", sv.lang); pr.putBoolean("music", sv.music); pr.putBoolean("sound", sv.sound); pr.putInteger("mood", sv.mood)
        val g = sv.gear
        pr.putString("g.own", map(g.own)); pr.putString("g.prov", map(g.prov)); pr.putString("g.relics", list(g.relics)); pr.putString("g.tools", list(g.tools)); pr.putString("g.cards", list(g.cards))
        pr.putString("g.use", g.use ?: ""); pr.putInteger("g.frag", g.frag); pr.putString("g.nuevo", list(g.nuevo))
        val c = sv.coll
        pr.putString("c.faros", map(c.faros)); pr.putString("c.bulbs", map(c.bulbs)); pr.putString("c.el", map(c.el)); pr.putString("c.trials", map(c.trials))
        pr.putInteger("c.rares", c.rares); pr.putInteger("c.pf", c.pf); pr.putString("c.titles", list(c.titles)); pr.putString("c.title", c.title)
        pr.putString("skin", sv.skin); pr.putString("beam", sv.beam); pr.putString("ach", list(sv.ach)); pr.putString("achClaim", list(sv.achClaim)); pr.putString("seen", list(sv.seen))
        val S = sv.stats
        pr.putInteger("s.kills", S.kills); pr.putInteger("s.bosses", S.bosses); pr.putInteger("s.elites", S.elites); pr.putInteger("s.puffers", S.puffers)
        pr.putInteger("s.crits", S.crits); pr.putInteger("s.runs", S.runs); pr.putInteger("s.cards", S.cards); pr.putInteger("s.flashes", S.flashes)
        pr.putInteger("s.daily", S.dailyDone); pr.putFloat("s.time", S.time.toFloat()); pr.putBoolean("s.clean", S.noScratch10); pr.putBoolean("s.tur", S.allTurrets); pr.putString("s.by", map(S.by))
        pr.putString("m.date", sv.market.date); pr.putString("m.bought", list(sv.market.bought))
        pr.putInteger("tut", sv.tut); pr.putString("chDate", sv.chDate); pr.putInteger("chScore", sv.chScore); pr.putInteger("chWave", sv.chWave)
        pr.putString("name", sv.name); pr.putString("rankUid", sv.rankUid); pr.putString("rankRefresh", sv.rankRefresh)
        pr.putString("auth.email", sv.authEmail); pr.putString("auth.name", sv.authName); pr.putString("auth.prov", sv.authProv); pr.putLong("syncAt", sv.syncAt); pr.putString("pg.name", sv.pgName)
        pr.flush()
    }
}
