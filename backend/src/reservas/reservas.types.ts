import { FindOptionsRelations } from 'typeorm';
import { EstadoReserva } from '../common/enums';
import { Reserva } from '../database/entities';

export const ESTADOS_QUE_OCUPAN: EstadoReserva[] = [
  EstadoReserva.PENDIENTE_PAGO,
  EstadoReserva.PENDIENTE,
  EstadoReserva.ACEPTADO,
];

export const relacionesReserva: FindOptionsRelations<Reserva> = {
  cancha: true,
  cliente: true,
  pagos: {
    verificadoPor: true,
  },
  detalle: true,
};
