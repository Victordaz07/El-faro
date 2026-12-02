package com.victordiaz.faro

import com.badlogic.gdx.Gdx

/**
 * Seguimiento de la beta: comentarios de testers, eventos de juego y fallos, todo a Firestore por REST
 * (misma cuenta anónima que el ranking). Colecciones `feedback`, `events` y `crashes`: las reglas deben
 * permitir `create` y negar `read`. Si no hay red, se descarta sin molestar.
 */
object Feedback {
    var version = ""; var device = ""
    private fun esc(s: String) = s.replace("\\", "\\\\").replace("\"", "'").replace("\n", " ").replace("\r", "").take(1500)
    private fun base() = "https://firestore.googleapis.com/v1/projects/${Rank.FIREBASE_PROJECT}/databases/(default)/documents"
    private fun s(v: String) = "{\"stringValue\":\"${esc(v)}\"}"
    private fun n(v: Long) = "{\"integerValue\":\"$v\"}"

    private fun post(col: String, fields: Map<String, String>, done: (Boolean) -> Unit = {}) {
        if (!Rank.online) { done(false); return }
        Thread {
            val ok = try {
                if (!Rank.auth()) false else {
                    val all = fields + mapOf("version" to s(version), "device" to s(device), "uid" to s(Rank.uid), "ts" to n(System.currentTimeMillis()), "lang" to s(Lang.code))
                    Rank.http("${base()}/$col", "POST", "{\"fields\":{" + all.entries.joinToString(",") { "\"${it.key}\":${it.value}" } + "}}", Rank.idToken()); true
                }
            } catch (e: Exception) { false }
            done(ok)
        }.start()
    }

    /** Comentario escrito por el tester; [screen] = pantalla desde la que lo mandó. */
    fun send(text: String, screen: String, done: (Boolean) -> Unit) = post("feedback", mapOf("text" to s(text), "screen" to s(screen)), done)

    /** Evento suelto (≈10 en total: empezar/terminar partida, jefe, nivel, etc.). */
    fun event(name: String, vararg kv: Pair<String, Any>) {
        val f = HashMap<String, String>(); f["name"] = s(name)
        for ((k, v) in kv) f[k] = if (v is Number) n(v.toLong()) else s(v.toString())
        post("events", f)
    }

    /** Guarda el fallo para mandarlo en el próximo arranque (la app ya no puede hacer red al morir). */
    fun installCrashHandler() {
        val prev = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { t, e ->
            try {
                val sw = java.io.StringWriter(); e.printStackTrace(java.io.PrintWriter(sw))
                val pr = Gdx.app.getPreferences("faro-crash"); pr.putString("crash", sw.toString().take(1400)); pr.flush()
            } catch (_: Throwable) {}
            prev?.uncaughtException(t, e)
        }
    }
    fun sendPendingCrash() {
        val pr = Gdx.app.getPreferences("faro-crash"); val c = pr.getString("crash", "")
        if (c.isEmpty()) return
        post("crashes", mapOf("trace" to s(c))) { ok -> if (ok) { pr.remove("crash"); pr.flush() } }
    }
}
