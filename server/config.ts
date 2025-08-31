import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Obtener la ruta del directorio actual
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Cargar variables de entorno desde el archivo .env en el directorio raíz
dotenv.config({ path: resolve(__dirname, '../../.env') });

// Verificar que DATABASE_URL esté definida
const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!databaseUrl) {
    console.error('Error: No se encontró la URL de la base de datos en las variables de entorno');
    console.log('Variables de entorno disponibles:', Object.keys(process.env));
    throw new Error('No se encontró la URL de la base de datos. Asegúrate de configurar DATABASE_URL o POSTGRES_URL en el archivo .env');
}

export const config = {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    databaseUrl,
};
