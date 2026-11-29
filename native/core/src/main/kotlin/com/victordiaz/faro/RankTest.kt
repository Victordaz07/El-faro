package com.victordiaz.faro

/** Prueba del ranking en línea: `./gradlew :core:rankTest` sube una puntuación de prueba, la lee y la borra del guardado. */
fun main() {
    val sv = Save(); sv.name = "Prueba"; sv.bestWave = 7; sv.zoneBest["bahia"] = 7
    val lock = Object()
    var ok = false
    Rank.refresh(sv) { synchronized(lock) { ok = true; lock.notify() } }
    synchronized(lock) { if (!ok) lock.wait(20000) }
    println("estado: ${Rank.status} · uid=${Rank.uid.take(6)}… · filas=${Rank.rows.size}")
    Rank.rows.forEach { println("  ${it.name} oleada ${it.best} ${it.zone} me=${it.me}") }
    // segunda vuelta con el token de refresco (como al reabrir la app)
    val ref = Rank.refreshToken; val u = Rank.uid
    println("token guardado: ${ref.isNotEmpty()}")
    Rank.refreshToken = ref; ok = false; sv.bestWave = 8; sv.zoneBest["bahia"] = 8
    Rank.refresh(sv) { synchronized(lock) { ok = true; lock.notify() } }
    synchronized(lock) { if (!ok) lock.wait(20000) }
    // limpiar: la fila de prueba queda con récord 0 y un desafío viejo, así no sale en ninguna lista
    ok = false; sv.bestWave = 0; sv.zoneBest.clear(); sv.chDate = "2000-01-01"; sv.chScore = 1
    Rank.refresh(sv) { synchronized(lock) { ok = true; lock.notify() } }
    synchronized(lock) { if (!ok) lock.wait(20000) }
    println("limpieza: visibles=${Rank.rows.count { it.best > 0 }}")
    println("2.ª: ${Rank.status} · mismo uid=${Rank.uid == u} · mía=${Rank.rows.firstOrNull { it.me }?.best}")
    // respaldo en la nube (misma cuenta): subir, bajar y comparar
    val data = "{\"xp\":\"i:123\",\"name\":\"s:Prueba \\\"faro\\\"\"}"
    val t0 = Cloud.push(data, 123, 9)
    val snap = Cloud.fetch()
    println("nube: igual=${snap?.data == data} xp=${snap?.xp} estrellas=${snap?.stars} fecha=${snap?.updated == t0}")
    // otra cuenta no puede leerla
    val mine = Rank.uid; Rank.signOut(); Rank.auth()
    val other = try { Rank.http("https://firestore.googleapis.com/v1/projects/${Rank.FIREBASE_PROJECT}/databases/(default)/documents/saves/$mine", "GET", null, Rank.idToken()); "LEYÓ (mal)" } catch (e: Exception) { "bloqueado (${e.message?.take(8)})" }
    println("otra cuenta: $other")
}
