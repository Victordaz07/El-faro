package com.victordiaz.faro

import com.badlogic.gdx.Gdx
import com.badlogic.gdx.utils.JsonReader

/** Lo que el teléfono sabe hacer y el núcleo no (inicio de sesión de Google y de Play Juegos). En escritorio es null. */
interface Platform {
    /** Pide la cuenta de Google y devuelve su ID token (o null + motivo). */
    fun googleSignIn(webClientId: String, cb: (token: String?, err: String?) -> Unit)
    fun googleSignOut() {}
    /** Play Juegos: true si la app tiene configurado su id de Play Games Services. */
    val playGamesReady: Boolean get() = false
    /** Versión de la app y modelo del teléfono (para los comentarios de los testers). */
    val versionName: String get() = ""
    val deviceName: String get() = ""
    fun playGamesSignIn(cb: (player: String?, err: String?) -> Unit) { cb(null, "no") }
}

/**
 * Respaldo del progreso en la nube: Firestore `saves/{uid}` con todo el guardado (Preferences "faro") como texto.
 * Se sube al terminar una partida y al salir de la app; al entrar se compara con lo del teléfono.
 */
object Cloud {
    // OAuth "Web client" del proyecto de Firebase (Authentication > Google > Configuración del SDK web).
    const val WEB_CLIENT_ID = "668200451767-70in3sdnphvkr9d0e5cvda7tcbte276e.apps.googleusercontent.com"
    val ready get() = Rank.online && WEB_CLIENT_ID.isNotEmpty()

    /** Claves que se quedan en cada teléfono (ajustes del aparato y la sesión). */
    private val LOCAL = setOf("lang", "music", "sound", "mood", "rankUid", "rankRefresh", "auth.email", "auth.name", "auth.prov", "syncAt", "pg.name")

    class Snap(val data: String, val xp: Int, val stars: Int, val updated: Long)

    @Volatile var busy = false
    @Volatile var status = ""

    private fun esc(s: String) = buildString { for (c in s) when (c) { '"' -> append("\\\""); '\\' -> append("\\\\"); '\n' -> append("\\n"); '\r' -> {}; '\t' -> append("\\t"); else -> if (c < ' ') append(String.format("\\u%04x", c.code)) else append(c) } }

    /** Todo el guardado como JSON con tipo: {"clave":"i:12", "otra":"s:texto"...}. */
    fun export(): String {
        val pr = Gdx.app.getPreferences("faro")
        return pr.get().entries.filter { it.key !in LOCAL }.joinToString(",", "{", "}") { (k, v) ->
            val tv = when (v) { is Int -> "i:$v"; is Long -> "l:$v"; is Boolean -> "b:${if (v) 1 else 0}"; is Float -> "f:$v"; is Double -> "f:$v"; else -> "s:$v" }
            "\"${esc(k)}\":\"${esc(tv)}\""
        }
    }
    /** Reemplaza el guardado del teléfono por [data] (conserva los ajustes y la sesión de este aparato). */
    fun import(data: String) {
        val pr = Gdx.app.getPreferences("faro")
        val keep = pr.get().filterKeys { it in LOCAL }
        pr.clear()
        JsonReader().parse(data).forEach { e ->
            val s = e.asString(); val v = s.substring(2)
            when (s.take(2)) { "i:" -> pr.putInteger(e.name, v.toInt()); "l:" -> pr.putLong(e.name, v.toLong()); "b:" -> pr.putBoolean(e.name, v == "1"); "f:" -> pr.putFloat(e.name, v.toFloat()); else -> pr.putString(e.name, v) }
        }
        for ((k, v) in keep) when (v) { is Int -> pr.putInteger(k, v); is Long -> pr.putLong(k, v); is Boolean -> pr.putBoolean(k, v); is Float -> pr.putFloat(k, v); else -> pr.putString(k, v.toString()) }
        pr.flush()
    }

    private fun url() = "https://firestore.googleapis.com/v1/projects/${Rank.FIREBASE_PROJECT}/databases/(default)/documents/saves/${Rank.uid}"

    /** Baja el respaldo (null si no hay). Corre en el hilo de red. */
    fun fetch(): Snap? {
        if (!Rank.auth()) throw RuntimeException("auth")
        val j = try { Rank.http(url(), "GET", null, Rank.idToken()) } catch (e: RuntimeException) { if (e.message?.contains("404") == true) return null else throw e } ?: return null
        val f = j.get("fields") ?: return null
        fun n(k: String) = f.get(k)?.getString("integerValue", "0")?.toLongOrNull() ?: 0L
        return Snap(f.get("data")?.getString("stringValue", "") ?: "", n("xp").toInt(), n("stars").toInt(), n("updated"))
    }
    /** Sube [data]. Corre en el hilo de red. */
    fun push(data: String, xp: Int, stars: Int): Long {
        if (!Rank.auth()) throw RuntimeException("auth")
        val now = System.currentTimeMillis()
        val body = "{\"fields\":{\"data\":{\"stringValue\":\"${esc(data)}\"},\"xp\":{\"integerValue\":\"$xp\"},\"stars\":{\"integerValue\":\"$stars\"},\"updated\":{\"integerValue\":\"$now\"}}}"
        Rank.http(url(), "PATCH", body, Rank.idToken())
        return now
    }
}
