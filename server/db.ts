import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool } from '@neondatabase/serverless';
import * as schema from '../shared/schema';
import { config } from './config';

console.log('Conectando a la base de datos...');

// Crear el pool de conexiones
const pool = new Pool({ 
  connectionString: config.databaseUrl,
  ssl: {
    rejectUnauthorized: false
  }
});

// Probar la conexión
async function testConnection() {
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    console.log('Conexión exitosa a la base de datos');
  } catch (error) {
    console.error('Error al conectar a la base de datos:', error);
    throw error;
  }
}

// Iniciar la conexión
testConnection().catch(console.error);

export const db = drizzle(pool, { schema });

export async function closeConnection() {
  await pool.end();
}
