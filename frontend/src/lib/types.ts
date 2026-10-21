export type Rol = "CLIENTE" | "EMPLEADO";

export type EstadoReserva =
  | "PENDIENTE_PAGO"
  | "PENDIENTE"
  | "ACEPTADO"
  | "RECHAZADO"
  | "CANCELADO";

export type EstadoPago = "PENDIENTE" | "APROBADO" | "RECHAZADO";

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  usuario: Usuario;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegistroPayload {
  nombre: string;
  email: string;
  password: string;
}

export interface Horario {
  id: string;
  canchaId: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Cancha {
  id: string;
  nombre: string;
  descripcion: string | null;
  precioHora: number;
  activa: boolean;
  horarios: Horario[];
  createdAt: string;
  updatedAt: string;
}

export interface DetalleReserva {
  id: string;
  codigo: string;
  reservaId: string;
  clienteNombre: string;
  clienteEmail: string;
  canchaNombre: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  duracionMinutos: number;
  horas: number;
  precioHora: number;
  total: number;
  generadoEn: string;
}

export interface Pago {
  id: string;
  monto: number;
  referencia: string | null;
  estado: EstadoPago;
  observacion: string | null;
  comprobanteUrl: string;
  verificadoPor: { id: string; nombre: string } | null;
  verificadoEn: string | null;
  createdAt: string;
}

export interface PagoReserva {
  id: string;
  codigo: string;
  estado: EstadoReserva;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  duracionMinutos: number;
  horas: number;
  precioHora: number;
  total: number;
  cancha: { id: string; nombre: string };
  cliente: { id: string; nombre: string; email: string };
  detalle: DetalleReserva | null;
}

export interface PagoEmpleado extends Pago {
  updatedAt: string;
  reserva: PagoReserva;
}

export interface Reserva {
  id: string;
  codigo: string;
  estado: EstadoReserva;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  duracionMinutos: number;
  horas: number;
  precioHora: number;
  total: number;
  cancha: { id: string; nombre: string };
  cliente: { id: string; nombre: string; email: string };
  pagoActual: Pago | null;
  pagos: Pago[];
  detalle: DetalleReserva | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReservaOcupada {
  codigo: string;
  horaInicio: string;
  horaFin: string;
  estado: EstadoReserva;
}

export interface Disponibilidad {
  fecha: string;
  diaSemana: number;
  cancha: {
    id: string;
    nombre: string;
    precioHora: number;
    activa: boolean;
  };
  horarios: Horario[];
  reservasOcupadas: ReservaOcupada[];
}

export interface CrearReservaPayload {
  canchaId: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
}

export interface CrearCanchaPayload {
  nombre: string;
  descripcion?: string;
  precioHora: number;
  activa?: boolean;
}

export type ActualizarCanchaPayload = Partial<CrearCanchaPayload>;

export interface CrearHorarioPayload {
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
}

export interface VerificarPagoPayload {
  aprobado: boolean;
  observacion?: string;
}

export interface ListarReservasParams {
  estado?: EstadoReserva;
  fecha?: string;
  canchaId?: string;
}

export interface MensajeRespuesta {
  message: string;
}
