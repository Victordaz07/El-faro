# Reglas de Firestore sugeridas (ranking sin puntajes falsos)

> **Desde el 5 dic hay un archivo completo listo para pegar: [`firestore.rules`](../firestore.rules)** (todas las secciones de abajo juntas + permiso para que cada jugador borre sus propios datos, que pide Google Play). Pega ese archivo entero; lo de abajo queda como explicación por partes. Pasos en [`docs/beta-lista.md`](beta-lista.md).

El juego ya descarta en pantalla los puntajes imposibles (`MAX_WAVE` = 2000 oleadas, `MAX_DAILY` = 50 000 000 puntos en `src/leaderboard.ts`), pero quien escriba directo a la base todavía puede subir uno. Para cerrarlo hay que poner estos topes también en las **reglas de Firestore** (consola de Firebase → Firestore → Reglas). Solo puede hacerlo Victor (cuenta seekergospel@gmail.com).

Reemplaza el bloque de `scores` por este (deja igual el de `saves`). **Desde el 5 dic incluye `av` y `fr`** (foto y marco del perfil) **y `wk`, `wkBest`, `stars`, `lv`** (ranking mejorado: semana, mejor oleada de la semana, estrellas de la campaña y nivel de farero): si ya habías pegado una versión anterior, vuelve a pegarla, o el ranking dejará de guardarse.

```
match /scores/{uid} {
  allow read: if true;
  allow delete: if false;
  allow create, update: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['name', 'best', 'zone', 'dailyDate', 'daily', 'dailyWave', 'av', 'fr', 'wk', 'wkBest', 'stars', 'lv', 'sd'])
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

## Gremios (`guilds`, `guilds/{id}/chat`, `guilds/{id}/gifts`, `guilds/{id}/kicked`, `members`) — 5 dic (+ expulsar y editar, + código del gremio `code` y juramento `oath`)

Agrega estos bloques dentro de `match /databases/{database}/documents { … }`. El juego no necesita índices compuestos: solo filtra por igualdad (`members.gid`, `gifts.to`) u ordena por un campo (`guilds.xp`, `chat.ts`).

```
function isMember(gid) {
  return request.auth != null && exists(/databases/$(database)/documents/members/$(request.auth.uid))
    && get(/databases/$(database)/documents/members/$(request.auth.uid)).data.gid == gid
    && !exists(/databases/$(database)/documents/guilds/$(gid)/kicked/$(request.auth.uid));
}
function isLead(gid) {
  return request.auth != null && get(/databases/$(database)/documents/guilds/$(gid)).data.lead == request.auth.uid;
}
// Reportes de compañeros (13 dic): ⚑ en Miembros o tocando su foto en el chat; motivo name | spam | cheat
match /reports/{id} { allow create: if request.auth != null && request.resource.data.uid == request.auth.uid && request.resource.data.why in ['name','spam','cheat']; allow read, delete: if request.auth != null && resource.data.uid == request.auth.uid; allow update: if false; }

match /guilds/{gid} {
  allow read: if true;
  // Fundar: el que lo crea queda de líder, empieza con 0 de experiencia y 1 miembro
  allow create: if request.auth != null && gid.size() == 6
    && request.resource.data.keys().hasOnly(['name', 'emb', 'lead', 'xp', 'n', 'motto', 'code', 'ts'])
    && request.resource.data.lead == request.auth.uid
    && request.resource.data.name is string && request.resource.data.name.size() >= 3 && request.resource.data.name.size() <= 18
    && request.resource.data.emb is string && request.resource.data.emb.size() <= 16
    && request.resource.data.motto is string && request.resource.data.motto.size() <= 16
    && (!('code' in request.resource.data) || request.resource.data.code is string && request.resource.data.code.size() <= 16)
    && request.resource.data.xp == 0 && request.resource.data.n == 1;
  // El líder puede cambiar el líder, el lema y el emblema
  allow update: if request.auth != null && resource.data.lead == request.auth.uid
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['lead', 'motto', 'emb', 'code', 'xp', 'n'])
    && request.resource.data.xp - resource.data.xp >= 0 && request.resource.data.xp - resource.data.xp <= 300
    && request.resource.data.n - resource.data.n >= -1 && request.resource.data.n - resource.data.n <= 1
  // Cualquiera con cuenta: solo sumar experiencia (máx. 300 por partida) y ±1 miembro al entrar o salir
    || request.auth != null
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['xp', 'n'])
    && request.resource.data.xp - resource.data.xp >= 0 && request.resource.data.xp - resource.data.xp <= 300
    && request.resource.data.n - resource.data.n >= -1 && request.resource.data.n - resource.data.n <= 1
    && request.resource.data.n <= 20;
  allow delete: if request.auth != null && resource.data.lead == request.auth.uid;

  // Chat: solo frases y stickers por id (sin texto libre) y avisos automáticos; solo miembros
  match /chat/{m} {
    allow read: if true;
    allow create: if isMember(gid)
      && request.resource.data.keys().hasOnly(['uid', 'name', 'av', 'fr', 'k', 'v', 'ts'])
      && request.resource.data.uid == request.auth.uid
      && request.resource.data.k in ['f', 's', 'e']
      && request.resource.data.v is string && request.resource.data.v.size() <= 24
      && request.resource.data.name is string && request.resource.data.name.size() <= 20;
    allow update, delete: if false;
  }
  // Expulsados: solo el líder los pone o los quita; no pueden volver a entrar ni escribir en el chat
  match /kicked/{u} {
    allow read: if true;
    allow create, update: if isLead(gid) && u != request.auth.uid
      && request.resource.data.keys().hasOnly(['by', 'ts']) && request.resource.data.by == request.auth.uid;
    allow delete: if isLead(gid);
  }
  // Regalos: un miembro le manda a otro; el que lo recibe lo cobra y lo borra
  match /gifts/{x} {
    allow read: if request.auth != null && (resource.data.to == request.auth.uid || resource.data.from == request.auth.uid);
    allow create: if isMember(gid)
      && request.resource.data.keys().hasOnly(['from', 'name', 'to', 'v', 'ts'])
      && request.resource.data.from == request.auth.uid && request.resource.data.to != request.auth.uid
      && request.resource.data.v is int && request.resource.data.v >= 1 && request.resource.data.v <= 10;
    allow delete: if request.auth != null && resource.data.to == request.auth.uid;
    allow update: if false;
  }
}
// En qué gremio está cada jugador y cuánto aporta (cada uno escribe solo la suya)
match /members/{uid} {
  allow read: if true;
  allow delete: if request.auth != null && request.auth.uid == uid;
  allow create, update: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['gid', 'name', 'av', 'fr', 'lv', 'wk', 'pts', 'tot', 'seen', 'oath', 'sd'])
    && request.resource.data.gid is string && request.resource.data.gid.size() == 6
    && request.resource.data.pts is int && request.resource.data.pts >= 0 && request.resource.data.pts <= 100000
    && request.resource.data.tot is int && request.resource.data.tot >= 0
    && request.resource.data.name is string && request.resource.data.name.size() <= 20;
}
```

Notas: los regalos: 1 por día lo controla el juego (no las reglas).


## Bandos: La Guerra de las Mareas (`war/{semana}/players/{uid}`) — 5 dic

Un documento por jugador y semana. No hay contador global: el juego lee los documentos de la semana y calcula la barra. Las reglas limitan el ritmo: como máximo +80 por escritura, una escritura por minuto y 1000 por semana; el bando no cambia dentro de la semana. `scores` y `members` también llevan ahora `sd` (bando y rango, como `m3`): ya está agregado en sus `hasOnly` de arriba.

```
match /war/{wk}/players/{uid} {
  allow read: if true;
  allow create: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['side', 'pts', 'day', 'dayPts', 'last', 'rep', 'name', 'av', 'fr', 'lv'])
    && request.resource.data.side in ['mercader', 'pirata']
    && request.resource.data.pts is int && request.resource.data.pts >= 0 && request.resource.data.pts <= 80
    && request.resource.data.dayPts is int && request.resource.data.dayPts <= 200
    && request.resource.data.name is string && request.resource.data.name.size() <= 20;
  allow update: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['side', 'pts', 'day', 'dayPts', 'last', 'rep', 'name', 'av', 'fr', 'lv'])
    && request.resource.data.side == resource.data.side
    && request.resource.data.pts >= resource.data.pts
    && request.resource.data.pts - resource.data.pts <= 80
    && request.resource.data.pts <= 1000
    && request.resource.data.dayPts is int && request.resource.data.dayPts <= 200
    && request.time.toMillis() - resource.data.last >= 55000
    && request.resource.data.name is string && request.resource.data.name.size() <= 20;
  allow delete: if false;
}
```

Límite conocido: alguien puede crear varias cuentas anónimas. Los premios son chicos a propósito; más adelante se puede agregar App Check.

## Cacería semanal (`hunt/{semana}/players/{uid}`) — 5 dic

Un documento por jugador y semana con su mejor caza. El ranking de gremios se calcula en el juego sumando `best` por `gid` (sin contador global). El puntaje va de 0 a 1500 y solo puede subir; una escritura cada 30 s como mucho.

```
match /hunt/{wk}/players/{uid} {
  allow read: if true;
  allow create: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['best', 'name', 'av', 'fr', 'sd', 'gid', 'gname', 'last'])
    && request.resource.data.best is int && request.resource.data.best >= 0 && request.resource.data.best <= 1500
    && request.resource.data.name is string && request.resource.data.name.size() <= 20
    && request.resource.data.gname is string && request.resource.data.gname.size() <= 18;
  allow update: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['best', 'name', 'av', 'fr', 'sd', 'gid', 'gname', 'last'])
    && request.resource.data.best is int && request.resource.data.best >= resource.data.best && request.resource.data.best <= 1500
    && request.time.toMillis() - resource.data.last >= 25000
    && request.resource.data.name is string && request.resource.data.name.size() <= 20
    && request.resource.data.gname is string && request.resource.data.gname.size() <= 18;
  allow delete: if false;
}
```
