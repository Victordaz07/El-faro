package com.victordiaz.faro

import com.badlogic.gdx.Gdx

/** Guardado local en el teléfono (Preferences de libGDX = SharedPreferences). */
object SaveIO {
    private fun map(m: Map<String, Int>) = m.entries.joinToString(",") { "${it.key}=${it.value}" }
    private fun parse(s: String, into: MutableMap<String, Int>) { into.clear(); for (p in s.split(",")) { val i = p.indexOf('='); if (i > 0) p.substring(i + 1).toIntOrNull()?.let { into[p.substring(0, i)] = it } } }

    fun load(): Save {
        val sv = Save(); val pr = Gdx.app.getPreferences("faro")
        parse(pr.getString("perm", ""), sv.perm); parse(pr.getString("camp", ""), sv.camp); parse(pr.getString("best", ""), sv.zoneBest)
        sv.coral = pr.getInteger("coral", 0); sv.xp = pr.getInteger("xp", 0)
        return sv
    }
    fun save(sv: Save) {
        val pr = Gdx.app.getPreferences("faro")
        pr.putString("perm", map(sv.perm)); pr.putString("camp", map(sv.camp)); pr.putString("best", map(sv.zoneBest))
        pr.putInteger("coral", sv.coral); pr.putInteger("xp", sv.xp); pr.flush()
    }
}
