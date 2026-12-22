// Escenas de ejemplo para capturar.mjs: fuerza especies concretas en cada mar.
const force = (types) => (g) => {
  if (g.state === 'prep') g.skipPrep();
  if (g.state === 'spawn' && g.queue.length < 3) g.queue.push(...types);
};
export default [
  { name: 'bahia', zone: 'bahia', at: 9, tick: force(['crab', 'jelly', 'eel', 'turtle', 'puffer']) },
  { name: 'arrecife', zone: 'arrecife', at: 9, tick: force(['lobster', 'lionfish', 'star']) },
];
