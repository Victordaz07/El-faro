# Tienda para todas las versiones

Una sola tienda (31 dic). Lo que cambia por versión es quién cobra (`src/pay.ts`).

| Build | Comando | Quién cobra | Aceite | Partida |
|---|---|---|---|---|
| Web regular | `npm run build` | Nadie: los productos dicen «Pronto» | apagado | `faro_tormenta_v2` |
| Android (Capacitor) | `npm run build:android` | Nadie todavía (falta Google Play) | apagado | `faro_tormenta_v2` |
| Prueba de la tienda | `npm run build:tienda` → `dist-tienda/` | Pago **simulado**, no cobra | apagado | aparte: `faro_tormenta_prueba`, sin Firebase |
| jest.com | `npm run build:jest` | SDK de Jest | encendido | cuenta de Jest |

## Archivos
- `src/store.ts`: catálogo, precios y entregas. Lógica pura (`tests/store.ts`).
- `src/pay.ts`: cada forma de cobrar (`Pay`). Agregar Google Play = escribir otra aquí.
- `src/shop.ts`: pantalla `#jshop`, Club del Farero y «continuar partida» (`#jcont`).
- `src/jestFlag.ts`: `JEST` y `SHOP_SIM`, fijados al construir.
- SKU y precios: tabla en [`jest.md`](jest.md). Son los mismos en todas las tiendas.

## Reglas
- Una compra (`token`) se entrega una sola vez, y se confirma después de guardar.
- **Rankings limpios:** si continúas una partida, récord, ranking semanal, gremio y bandos cuentan solo lo logrado antes de continuar (`g.clean`). Las estrellas ganadas así se ven en el mapa, pero no suman en el ranking hasta ganar el nivel limpio (`noteStars`, `rankStars`).
- Sin «continuar» en el desafío diario ni en la Cacería.
- Con el aceite apagado (`OIL_ON`) no se vende ni se entrega.
- Las lecciones del dedito y del Destello siguen saliendo solo en Jest.

## Para cobrar de verdad en Android
- [ ] Play Console: crear los productos con los mismos SKU y la suscripción `keeper_club` (Victor)
- [ ] Ampliar `AlbaPlugin.java` (hoy solo conoce `guardian_del_alba`) a productos consumibles y suscripción
- [ ] Ampliar `billing/server.mjs` para verificar cada compra y desplegarlo (ver `billing/README.md`)
- [ ] Decidir si Alba queda como `guardian_del_alba` (el actual) o `alba_set`, para no venderlo dos veces
- [ ] Guardar los doblones donde el jugador no pueda editarlos: hoy viven en el teléfono
- [ ] Actualizar la política de privacidad y la ficha de Play (compras dentro de la app)
- [ ] Probar en la pista interna: cancelar, pago pendiente, reinstalar, reembolso
