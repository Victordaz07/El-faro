# Reglas de Firestore sugeridas (ranking sin puntajes falsos)

El juego ya descarta en pantalla los puntajes imposibles (`MAX_WAVE` = 2000 oleadas, `MAX_DAILY` = 50 000 000 puntos en `src/leaderboard.ts`), pero quien escriba directo a la base todavía puede subir uno. Para cerrarlo hay que poner estos topes también en las **reglas de Firestore** (consola de Firebase → Firestore → Reglas). Solo puede hacerlo Victor (cuenta seekergospel@gmail.com).

Reemplaza el bloque de `scores` por este (deja igual el de `saves`):

```
match /scores/{uid} {
  allow read: if true;
  allow delete: if false;
  allow create, update: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['name', 'best', 'zone', 'dailyDate', 'daily', 'dailyWave'])
    && request.resource.data.best is int && request.resource.data.best >= 0 && request.resource.data.best <= 2000
    && request.resource.data.daily is int && request.resource.data.daily >= 0 && request.resource.data.daily <= 50000000
    && request.resource.data.dailyWave is int && request.resource.data.dailyWave >= 0 && request.resource.data.dailyWave <= 2000
    && request.resource.data.name is string && request.resource.data.name.size() <= 20
    && request.resource.data.zone is string && request.resource.data.zone.size() <= 20
    && request.resource.data.dailyDate is string && request.resource.data.dailyDate.size() <= 12;
}
```

Si la app nativa (`Rank.kt`) manda algún campo más, agrégalo a `hasOnly`. Después de publicar las reglas, abre el ranking en la web y en la app para comprobar que se sigue guardando.
