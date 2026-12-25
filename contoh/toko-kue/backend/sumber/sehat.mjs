// Database masih menjawab atau tidak. Hanya untuk pemantau.
import { satu } from './data.mjs';

export const periksa = (db) => satu(db, 'SELECT 1');
