import { FindOptionsRelations } from 'typeorm';
import { Pago } from '../database/entities';

export const relacionesPago: FindOptionsRelations<Pago> = {
  verificadoPor: true,
  reserva: {
    cancha: true,
    cliente: true,
    detalle: true,
  },
};
