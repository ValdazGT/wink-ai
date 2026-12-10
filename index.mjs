// Compatibility entry. The package itself is ESM, so import from 'wink-hd' (or
// './src/index.js') directly; this file only keeps older relative imports working.

export * from './src/index.js';
export { default } from './src/index.js';
