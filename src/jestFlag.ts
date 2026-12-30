// true solo en el build para jest.com (`npm run build:jest`). En web, Android y los bots es false.
declare const __JEST__: boolean;
export const JEST = typeof __JEST__ === 'boolean' && __JEST__;
