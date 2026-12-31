// Entrada del build de jest.com: primero el SDK y la partida del jugador, después el juego.
import { jestStart, jestLoaded } from './jest';

void (async () => {
  try { await jestStart(); } catch { /* sin SDK: el juego abre igual */ }
  await import('./main');
  const { onPersist } = await import('./save');
  jestLoaded(onPersist);
})();
