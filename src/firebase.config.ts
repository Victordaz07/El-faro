// Ranking online con Firebase (opcional). Déjalo vacío para usar el ranking local.
// Pasos en el README: crea un proyecto, activa Authentication > Anónimo y Firestore,
// copia aquí apiKey y projectId desde Configuración del proyecto > Tus apps > Web.
import { JEST, SHOP_SIM } from './jestFlag';
// En jest.com y en la prueba de la tienda no se usa Firebase: sin claves quedan apagados ranking, gremios, bandos, nube y analítica.
export const FIREBASE = JEST || SHOP_SIM ? { apiKey: '', projectId: '' } : {
  apiKey: 'AIzaSyDiv7wN2vx1aF8bOZrOkCKBpV2oJvoGm_Y',
  projectId: 'faro-tormenta-4427b',
};
