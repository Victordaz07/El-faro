// Interruptores que se fijan al construir. En la web normal, Android y los bots los dos son false.
declare const __JEST__: boolean;
declare const __TIENDA_SIM__: boolean;
/** Build para jest.com (`npm run build:jest`). */
export const JEST = typeof __JEST__ === 'boolean' && __JEST__;
/** Build de prueba con pagos simulados (`npm run build:tienda`): no cobra, guarda aparte y no toca Firebase. */
export const SHOP_SIM = typeof __TIENDA_SIM__ === 'boolean' && __TIENDA_SIM__;
