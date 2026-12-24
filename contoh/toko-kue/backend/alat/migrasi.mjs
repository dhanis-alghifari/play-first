// Menyesuaikan bentuk database: npm run migrasi
import { bukaData, migrasi } from '../sumber/data.mjs';

const pool = bukaData(process.env.DATABASE_URL);
await migrasi(pool);
await pool.end();
console.log('Bentuk database sudah yang terbaru.');
