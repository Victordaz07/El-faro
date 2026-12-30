# Versión para jest.com (rama `jest`)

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
- [ ] Más adelante: compras con `JestSDK.payments`
