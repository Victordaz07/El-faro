# Reglas de Firestore sugeridas (ranking sin puntajes falsos)

El juego ya descarta en pantalla los puntajes imposibles (`MAX_WAVE` = 2000 oleadas, `MAX_DAILY` = 50 000 000 puntos en `src/leaderboard.ts`), pero quien escriba directo a la base todavía puede subir uno. Para cerrarlo hay que poner estos topes también en las **reglas de Firestore** (consola de Firebase → Firestore → Reglas). Solo puede hacerlo Victor (cuenta seekergospel@gmail.com).

Reemplaza el bloque de `scores` por este (deja igual el de `saves`). **Desde el 5 dic incluye `av` y `fr`** (foto y marco del perfil) **y `wk`, `wkBest`, `stars`, `lv`** (ranking mejorado: semana, mejor oleada de la semana, estrellas de la campaña y nivel de farero): si ya habías pegado una versión anterior, vuelve a pegarla, o el ranking dejará de guardarse.

```
match /scores/{uid} {
  allow read: if true;
  allow delete: if false;
  allow create, update: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['name', 'best', 'zone', 'dailyDate', 'daily', 'dailyWave', 'av', 'fr', 'wk', 'wkBest', 'stars', 'lv'])
    && request.resource.data.best is int && request.resource.data.best >= 0 && request.resource.data.best <= 2000
    && request.resource.data.daily is int && request.resource.data.daily >= 0 && request.resource.data.daily <= 50000000
    && request.resource.data.dailyWave is int && request.resource.data.dailyWave >= 0 && request.resource.data.dailyWave <= 2000
    && request.resource.data.name is string && request.resource.data.name.size() <= 20
    && request.resource.data.zone is string && request.resource.data.zone.size() <= 20
    && request.resource.data.dailyDate is string && request.resource.data.dailyDate.size() <= 12
    && (!('av' in request.resource.data) || request.resource.data.av is string && request.resource.data.av.size() <= 16)
    && (!('fr' in request.resource.data) || request.resource.data.fr is string && request.resource.data.fr.size() <= 16)
    && (!('wk' in request.resource.data) || request.resource.data.wk is string && request.resource.data.wk.size() <= 10)
    && (!('wkBest' in request.resource.data) || request.resource.data.wkBest is int && request.resource.data.wkBest >= 0 && request.resource.data.wkBest <= 2000)
    && (!('stars' in request.resource.data) || request.resource.data.stars is int && request.resource.data.stars >= 0 && request.resource.data.stars <= 150)
    && (!('lv' in request.resource.data) || request.resource.data.lv is int && request.resource.data.lv >= 0 && request.resource.data.lv <= 999);
}
```

**Tu puesto fuera del top:** en RÉCORD y ESTRELLAS el juego cuenta cuántos tienen más que tú (`:runAggregationQuery` con `count`, un solo campo: no pide índice). En SEMANA filtra por `wk` y ordena en el teléfono (hasta 300 por semana), así que tampoco pide índice compuesto.

Si la app nativa (`Rank.kt`) manda algún campo más, agrégalo a `hasOnly`. Después de publicar las reglas, abre el ranking en la web y en la app para comprobar que se sigue guardando.

## Eventos de la beta (`events`, `feedback`, `crashes`)

Desde la Fase 3 (5 dic) la **web** también manda eventos a `events`, igual que la app nativa (`Feedback.kt`): `app_open` (con `day` = días desde la primera vez, para la retención del día 1), `intro`/`intro_go`/`intro_skip`, `run_start`, `run_end` (modo, nivel, ganó, oleada, estrellas, duración en segundos, se rindió), `level_clear` (primera vez), `screen` (pantalla abierta desde el menú), `menu_new` (ficha nueva del menú) y `tv_card` (carta elegida en la Travesía). Todos llevan `uid` anónimo, `version` (`web-…`), `lang`, `beta` y `ts`. Si no existen ya, agrega:

```
match /events/{id}   { allow create: if request.auth != null; allow read, update, delete: if false; }
match /feedback/{id} { allow create: if request.auth != null; allow read, update, delete: if false; }
match /crashes/{id}  { allow create: if request.auth != null; allow read, update, delete: if false; }
```

Para leerlos: consola de Firebase → Firestore → colección `events` (o exportarlos). Retención del día 1 = de los `uid` con `app_open` y `day` 0, cuántos tienen también un `app_open` con `day` 1.
