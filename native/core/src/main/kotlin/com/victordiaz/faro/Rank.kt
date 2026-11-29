package com.victordiaz.faro

import com.badlogic.gdx.utils.JsonReader
import com.badlogic.gdx.utils.JsonValue
import java.net.HttpURLConnection
import java.net.URL

/**
 * Ranking, igual que src/leaderboard.ts:
 * - Firebase (Firestore por REST + cuenta anónima) cuando FIREBASE_API_KEY y FIREBASE_PROJECT tienen valor.
 * - Si no, ranking local (solo este teléfono).
 * Todo lo de red corre en un hilo aparte; el resultado queda en [rows]/[status].
 */
object Rank {
    // Copiar aquí los mismos valores de src/firebase.config.ts (Configuración del proyecto > Tus apps > Web).
    const val FIREBASE_API_KEY = "AIzaSyDiv7wN2vx1aF8bOZrOkCKBpV2oJvoGm_Y"
    const val FIREBASE_PROJECT = "faro-tormenta-4427b"
    val online get() = FIREBASE_API_KEY.isNotEmpty() && FIREBASE_PROJECT.isNotEmpty()

    class Row(val id: String, val name: String, val best: Int, val zone: String, val dailyDate: String, val daily: Int, val dailyWave: Int, val me: Boolean)

    @Volatile var rows: List<Row> = emptyList()
    @Volatile var loading = false
    @Volatile var status = ""

    // Cuenta anónima (se guarda en el guardado)
    var uid = ""; var refreshToken = ""; private var token = ""; private var tokenUntil = 0L

    private fun http(url: String, method: String, body: String?, auth: String? = null): JsonValue? {
        val c = URL(url).openConnection() as HttpURLConnection
        c.requestMethod = if (method == "PATCH") "POST" else method
        if (method == "PATCH") c.setRequestProperty("X-HTTP-Method-Override", "PATCH")
        c.connectTimeout = 8000; c.readTimeout = 8000
        c.setRequestProperty("Content-Type", "application/json")
        if (auth != null) c.setRequestProperty("Authorization", "Bearer $auth")
        if (body != null) { c.doOutput = true; c.outputStream.use { it.write(body.toByteArray()) } }
        val code = c.responseCode
        val txt = (if (code < 400) c.inputStream else c.errorStream)?.bufferedReader()?.use { it.readText() } ?: ""
        if (code >= 400) throw RuntimeException("HTTP $code")
        return if (txt.isBlank()) null else JsonReader().parse(txt)
    }

    private fun auth(): Boolean {
        if (token.isNotEmpty() && System.currentTimeMillis() < tokenUntil) return true
        val j = if (refreshToken.isNotEmpty())
            http("https://securetoken.googleapis.com/v1/token?key=$FIREBASE_API_KEY", "POST", "{\"grant_type\":\"refresh_token\",\"refresh_token\":\"$refreshToken\"}")
                ?.let { uid = it.getString("user_id", uid); refreshToken = it.getString("refresh_token", refreshToken); token = it.getString("id_token", ""); it }
        else
            http("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=$FIREBASE_API_KEY", "POST", "{\"returnSecureToken\":true}")
                ?.let { uid = it.getString("localId", ""); refreshToken = it.getString("refreshToken", ""); token = it.getString("idToken", ""); it }
        if (j == null || token.isEmpty()) return false
        tokenUntil = System.currentTimeMillis() + 50 * 60 * 1000L
        return true
    }

    private fun esc(s: String) = s.replace("\\", "").replace("\"", "'")

    private fun mine(sv: Save) = Row("me", sv.name.ifBlank { t("Tú") }, sv.bestWave, sv.bestZone, sv.chDate, sv.chScore, sv.chWave, true)

    /** Sube la puntuación propia y baja la lista. [done] corre en el hilo de red al terminar. */
    fun refresh(sv: Save, done: () -> Unit = {}) {
        if (loading) return
        loading = true; status = t("Cargando…")
        val me = mine(sv)
        if (!online) { rows = if (me.best > 0 || me.daily > 0) listOf(me) else emptyList(); status = t("Solo en este dispositivo"); loading = false; done(); return }
        Thread {
            try {
                if (!auth()) throw RuntimeException("auth")
                val base = "https://firestore.googleapis.com/v1/projects/$FIREBASE_PROJECT/databases/(default)/documents/scores"
                if (me.best > 0 || me.daily > 0) {
                    val f = "{\"fields\":{\"name\":{\"stringValue\":\"${esc(sv.name.take(20).ifBlank { "Farero" })}\"},\"best\":{\"integerValue\":\"${me.best}\"},\"zone\":{\"stringValue\":\"${me.zone}\"}," +
                        "\"dailyDate\":{\"stringValue\":\"${me.dailyDate}\"},\"daily\":{\"integerValue\":\"${me.daily}\"},\"dailyWave\":{\"integerValue\":\"${me.dailyWave}\"}}}"
                    http("$base/$uid", "PATCH", f, token)
                }
                val j = http("$base?pageSize=300", "GET", null, token)
                val out = ArrayList<Row>()
                j?.get("documents")?.forEach { d ->
                    val id = d.getString("name").substringAfterLast('/'); val f = d.get("fields") ?: return@forEach
                    fun s(k: String) = f.get(k)?.getString("stringValue", "") ?: ""
                    fun n(k: String) = f.get(k)?.let { it.getString("integerValue", null)?.toIntOrNull() ?: it.getDouble("doubleValue", 0.0).toInt() } ?: 0
                    out.add(Row(id, s("name").take(20).ifBlank { "Farero" }, n("best"), s("zone"), s("dailyDate"), n("daily"), n("dailyWave"), id == uid))
                }
                rows = out; status = L("Ranking en línea", "Online ranking")
            } catch (e: Exception) {
                rows = listOf(me); status = t("No se pudo cargar el ranking ahora. Inténtalo más tarde.")
            }
            loading = false; done()
        }.start()
    }
}
