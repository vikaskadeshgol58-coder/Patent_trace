import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const BASE_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(BASE_DIR, 'data');
export const INDEX_DIR = path.join(DATA_DIR, 'index');
export const FRONTEND_DIR = path.join(BASE_DIR, 'frontend');
export const FRONTEND_DIST = path.join(FRONTEND_DIR, 'dist');
export const FALLBACK_DB_FILE = path.join(DATA_DIR, 'local_db_fallback.json');
export const INVERTED_INDEX_FILE = path.join(INDEX_DIR, 'inverted_index.json');
export const CHECKPOINT_FILE = path.join(INDEX_DIR, 'index_checkpoint.json');

export const PORT = process.env.PORT || 5000;
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
export const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'patent_trace_db';
export const MONGODB_COLLECTION = process.env.MONGODB_COLLECTION || 'patents';
