import { resetState, transaction } from '../server/store.js';
if (process.env.DEMO_MODE === '0') throw new Error('Demo reset disabled by DEMO_MODE.');
await transaction(resetState);
console.log('Demo records restored in the configured store.');
process.exit(0);
