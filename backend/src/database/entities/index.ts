import { Cancha } from './cancha.entity';
import { DetalleReserva } from './detalle-reserva.entity';
import { Horario } from './horario.entity';
import { Pago } from './pago.entity';
import { Reserva } from './reserva.entity';
import { Usuario } from './usuario.entity';

export const entidades = [
  Usuario,
  Cancha,
  Horario,
  Reserva,
  Pago,
  DetalleReserva,
];

export { Cancha, DetalleReserva, Horario, Pago, Reserva, Usuario };
