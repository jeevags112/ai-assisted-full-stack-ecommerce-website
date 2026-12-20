import { setServers } from 'node:dns';
import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)) });
config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });

const required = (value: string | undefined, fallback: string): string => value?.trim() || fallback;
const mongoUri = required(process.env.MONGODB_URI, 'mongodb://127.0.0.1:27017/student_ecommerce');

if (mongoUri.startsWith('mongodb+srv://')) {
  setServers(['8.8.8.8', '8.8.4.4']);
}

export const env = {
  nodeEnv: required(process.env.NODE_ENV, 'development'),
  port: Number(required(process.env.PORT, '5000')),
  mongoUri,
  clientOrigin: required(process.env.CLIENT_ORIGIN, 'http://localhost:5173'),
  seedDatabase: process.env.SEED_DB === 'true',
};
