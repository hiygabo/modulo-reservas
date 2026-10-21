import 'dotenv/config';
import { DataSource } from 'typeorm';
import { opcionesTypeOrmDesdeEntorno } from './typeorm.options';

export default new DataSource(opcionesTypeOrmDesdeEntorno());
