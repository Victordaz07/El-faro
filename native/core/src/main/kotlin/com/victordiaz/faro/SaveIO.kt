package com.victordiaz.faro

import com.badlogic.gdx.Gdx

/** Guardado local en el teléfono (Preferences de libGDX = SharedPreferences). */
object SaveIO {
    private fun map(m: Map<String, Int>) = m.entries.joinToString(",") { "${it.key}=${it.value}" }
    private fun parse(s: String, into: MutableMap<String, Int>) { into.clear(); for (p in s.split(",")) { val i = p.indexOf('='); if (i > 0) p.substring(i + 1).toIntOrNull()?.let { into[p.substring(0, i)] = it } } }

    fun load(): Save {
        val sv = Save(); val pr = Gdx.app.getPreferences("faro")
        parse(pr.getString("perm", ""), sv.perm); parse(pr.getString("camp", ""), sv.camp); parse(pr.getString("best", ""), sv.zoneBest)
        sv.coral = pr.getInteger("coral", 0); sv.xp = pr.getInteger("xp", 0); sv.bestWave = pr.getInteger("bestWave", 0)
        sv.streakDay = pr.getInteger("streakDay", 0); sv.streakLast = pr.getString("streakLast", "")
        sv.chestFrom = pr.getLong("chestFrom", System.currentTimeMillis())
        sv.dailyDate = pr.getString("dailyDate", ""); sv.dailyBonus = pr.getBoolean("dailyBonus", false)
        sv.missions = pr.getString("missions", "").split(";").filter { it.isNotBlank() }.mapNotNull {
            val p = it.split(":"); if (p.size < 5) null else Mission(p[0], p[1].toInt(), p[2].toInt(), p[3].toInt(), p[4] == "1")
        }.toMutableList()
        sv.lang = pr.getString("lang", ""); sv.music = pr.getBoolean("music", true); sv.sound = pr.getBoolean("sound", true)
        sv.ensureDaily()
        return sv
    }
    fun save(sv: Save) {
        val pr = Gdx.app.getPreferences("faro")
        pr.putString("perm", map(sv.perm)); pr.putString("camp", map(sv.camp)); pr.putString("best", map(sv.zoneBest))
        pr.putInteger("coral", sv.coral); pr.putInteger("xp", sv.xp); pr.putInteger("bestWave", sv.bestWave)
        pr.putInteger("streakDay", sv.streakDay); pr.putString("streakLast", sv.streakLast); pr.putLong("chestFrom", sv.chestFrom)
        pr.putString("dailyDate", sv.dailyDate); pr.putBoolean("dailyBonus", sv.dailyBonus)
        pr.putString("missions", sv.missions.joinToString(";") { "${it.kind}:${it.goal}:${it.reward}:${it.prog}:${if (it.claimed) 1 else 0}" })
        pr.putString("lang", sv.lang); pr.putBoolean("music", sv.music); pr.putBoolean("sound", sv.sound)
        pr.flush()
    }
}
