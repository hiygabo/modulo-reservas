import { numero } from '../common/utils/date-time.util';
import { serializarDetalle } from '../reservas/reservas.serializer';
import { Pago } from '../database/entities';

export function serializarPago(pago: Pago) {
  const reserva = pago.reserva;

  return {
    id: pago.id,
    monto: numero(pago.monto),
    estado: pago.estado,
    referencia: pago.referencia,
    observacion: pago.observacion,
    comprobanteUrl: `/api/v1/pagos/${pago.id}/comprobante`,
    verificadoPor: pago.verificadoPor
      ? {
          id: pago.verificadoPor.id,
          nombre: pago.verificadoPor.nombre,
        }
      : null,
    verificadoEn: pago.verificadoEn,
    createdAt: pago.createdAt,
    updatedAt: pago.updatedAt,
    reserva: {
      id: reserva.id,
      codigo: reserva.codigo,
      estado: reserva.estado,
      fecha: reserva.fecha,
      horaInicio: reserva.horaInicio,
      horaFin: reserva.horaFin,
      duracionMinutos: reserva.duracionMinutos,
      horas: Number((reserva.duracionMinutos / 60).toFixed(2)),
      precioHora: numero(reserva.precioHora),
      total: numero(reserva.total),
      cancha: {
        id: reserva.cancha.id,
        nombre: reserva.cancha.nombre,
      },
      cliente: {
        id: reserva.cliente.id,
        nombre: reserva.cliente.nombre,
        email: reserva.cliente.email,
      },
      detalle: reserva.detalle
        ? serializarDetalle(reserva.detalle)
        : null,
    },
  };
}
