import { DetalleReserva, Pago, Reserva } from '../database/entities';
import { numero } from '../common/utils/date-time.util';

export function serializarDetalle(detalle: DetalleReserva) {
  return {
    id: detalle.id,
    codigo: detalle.codigo,
    reservaId: detalle.reservaId,
    clienteNombre: detalle.clienteNombre,
    clienteEmail: detalle.clienteEmail,
    canchaNombre: detalle.canchaNombre,
    fecha: detalle.fecha,
    horaInicio: detalle.horaInicio,
    horaFin: detalle.horaFin,
    duracionMinutos: detalle.duracionMinutos,
    horas: Number((detalle.duracionMinutos / 60).toFixed(2)),
    precioHora: numero(detalle.precioHora),
    total: numero(detalle.total),
    generadoEn: detalle.generadoEn,
  };
}

function serializarPago(pago: Pago) {
  return {
    id: pago.id,
    monto: numero(pago.monto),
    referencia: pago.referencia,
    estado: pago.estado,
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
  };
}

export function serializarReserva(reserva: Reserva) {
  const pagos = [...(reserva.pagos ?? [])].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );

  return {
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
    pagoActual: pagos[0] ? serializarPago(pagos[0]) : null,
    pagos: pagos.map((pago) => serializarPago(pago)),
    detalle: reserva.detalle
      ? serializarDetalle(reserva.detalle)
      : null,
    createdAt: reserva.createdAt,
    updatedAt: reserva.updatedAt,
  };
}
