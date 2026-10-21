import { join } from 'path';
import { DataSourceOptions } from 'typeorm';
import { entidades } from './entities';

export interface ConfiguracionBaseDatos {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  ssl?: boolean;
}

export function crearOpcionesTypeOrm(
  config: ConfiguracionBaseDatos,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: config.host,
    port: config.port,
    username: config.username,
    password: config.password,
    database: config.database,
    ssl: config.ssl ? { rejectUnauthorized: false } : false,
    entities: entidades,
    migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
    synchronize: false,
    migrationsRun: false,
    logging: false,
  };
}

export function opcionesTypeOrmDesdeEntorno(): DataSourceOptions {
  return crearOpcionesTypeOrm({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USERNAME || 'reservas',
    password: process.env.DB_PASSWORD || 'reservas',
    database: process.env.DB_DATABASE || 'reservas',
    ssl: process.env.DB_SSL === 'true',
  });
}
