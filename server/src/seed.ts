import { config } from './config.js';
import { connect, seed } from './db.js';

if (!config.mongoUri) { console.error('Set MONGODB_URI in server/.env first.'); process.exit(1); }
const reset = process.argv.includes('--reset');
const close = await connect();
console.log(`${await seed(reset)} toys written${reset ? ' (existing ones reset to the demo catalogue)' : ' (existing ones left as they were)'}.`);
await close();
