# Versión para jest.com

Desde el 31 dic comparte código con la versión regular (tienda en [`tienda.md`](tienda.md)); solo cambia el build.

Build: `npm run build:jest` → `dist-jest/`. La web y Android no cambian.

## Qué cambia en este build
- SDK de Jest desde su CDN; `src/jestBoot.ts` lo inicia antes del juego.
- Partida guardada en la cuenta del jugador (`src/jest.ts`, claves `faro_*`).
- Registro: se ofrece a invitados tras 3 partidas y con el botón de Ajustes.
- Avisos diarios D0–D7 (ES/EN).
- Apagado: Firebase (ranking, gremios, bandos, analítica, nube), cuenta Google, comentarios,
  exportar/importar, `#beta`, `#dev` y los 7 toques.

## Probado
Solo con un SDK simulado en Chrome (390×693). Falta probar en el Simulator de Jest.

## Pendiente antes de enviar
- [ ] Probar en el Simulator de Jest, iPhone y Android (10+ minutos)
- [ ] Firmar acuerdos (Victor)
- [ ] Confirmar que la música de Suno permite uso comercial
- [ ] Logo cuadrado, imagen 4:5, correo de soporte
- [ ] Revisar textos de Ayuda, Perfil y Cacería que mencionan gremios, bandos o rankings
- [ ] Preguntar a Jest si permiten backend propio para volver a encender ranking y gremios
- [ ] Crear en la consola de Jest los productos de abajo, con estos SKU
- [ ] Probar compras y suscripción en el Simulator

## Tienda (`src/store.ts`, `src/shop.ts`, `src/pay.ts`)
Moneda nueva: doblones. Aceite del faro encendido solo en este build (la tienda existe en todos).

| SKU | Contenido | Precio (USD) |
|---|---|---|
| `welcome_pack` (una vez) | 200 doblones, 150 coral, 10 aceite, Faro coral | 1.99 |
| `captain_pack` | 300 coral, 40 fragmentos, 2 de cada provisión, 10 aceite | 4.99 |
| `gold_100` / `gold_550` / `gold_1200` | doblones | 0.99 / 4.99 / 9.99 |
| `alba_set` | Guardián del Alba (cosmético) | 2.99 |
| `keeper_club` (suscripción mensual) | 30 doblones al día, aceite sin límite, +25% coral, brillo dorado en la foto | 4.99 |

Doblones: continuar (30), aceite (20), vida extra (30), 150 coral (50), aspectos de faro (150–400).
El precio que se muestra es el de la consola; sin producto creado dice «Pronto».
Las compras se verifican solo en el cliente (no hay servidor).
Anuncios con recompensa: preparados y escondidos (`ADS_ON` en `shop.ts`).

## Probar en la PC (pagos simulados)
`npm run probar:jest` y abre la dirección que aparece (la de "Network" sirve en el celular con el mismo wifi). `#reiniciar` borra la partida de prueba.
