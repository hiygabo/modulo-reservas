import type {
  EstadoPago,
  EstadoReserva,
  Horario,
} from "./types";

const DIAS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

export function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function parseHora(hora: string): number {
  const [horas, minutos] = hora.split(":").map(Number);
  return horas * 60 + minutos;
}

export function formatearHora(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return `${String(horas).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

export function sumarMinutos(hora: string, minutos: number): string {
  return formatearHora(parseHora(hora) + minutos);
}

export function fechaLocalISO(fecha = new Date()): string {
  const ajustada = new Date(
    fecha.getTime() - fecha.getTimezoneOffset() * 60_000,
  );
  return ajustada.toISOString().slice(0, 10);
}

export function sumarDias(fechaISO: string, dias: number): string {
  const fecha = new Date(`${fechaISO}T12:00:00`);
  fecha.setDate(fecha.getDate() + dias);
  return fechaLocalISO(fecha);
}

export function formatearFechaLarga(fechaISO: string): string {
  const fecha = new Date(`${fechaISO}T12:00:00`);
  return capitalizar(
    new Intl.DateTimeFormat("es-CO", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(fecha),
  );
}

export function formatearFechaCorta(fechaISO: string): string {
  const fecha = new Date(`${fechaISO}T12:00:00`);
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(fecha);
}

export function formatearMoneda(valor: number): string {
  const monto = new Intl.NumberFormat("es-VE", {
    maximumFractionDigits: 0,
  }).format(valor);

  return `Bs. ${monto}`;
}

export function etiquetaDia(diaSemana: number): string {
  return DIAS[diaSemana - 1] ?? "Día inválido";
}

export function resumenHorarios(horarios: Horario[]): string {
  const activos = horarios.filter((horario) => horario.activo);

  if (activos.length === 0) {
    return "Sin horarios configurados";
  }

  const dias = [...new Set(activos.map((horario) => horario.diaSemana))].sort(
    (a, b) => a - b,
  );
  const rangos = [
    ...new Set(
      activos.map(
        (horario) => `${horario.horaInicio} - ${horario.horaFin}`,
      ),
    ),
  ];

  const textoDias =
    dias.length === 7
      ? "Todos los días"
      : dias.length === 1
        ? etiquetaDia(dias[0])
        : dias.map((dia) => etiquetaDia(dia).slice(0, 3)).join(", ");

  return `${textoDias} · ${rangos.join(" / ")}`;
}

export function etiquetaEstadoReserva(estado: EstadoReserva): string {
  const etiquetas: Record<EstadoReserva, string> = {
    PENDIENTE_PAGO: "Pendiente de pago",
    PENDIENTE: "En revisión",
    ACEPTADO: "Aceptada",
    RECHAZADO: "Rechazada",
    CANCELADO: "Cancelada",
  };

  return etiquetas[estado];
}

export function claseEstadoReserva(estado: EstadoReserva): string {
  const clases: Record<EstadoReserva, string> = {
    PENDIENTE_PAGO: "bg-amber-100 text-amber-800",
    PENDIENTE: "bg-sky-100 text-sky-800",
    ACEPTADO: "bg-emerald-100 text-emerald-800",
    RECHAZADO: "bg-rose-100 text-rose-800",
    CANCELADO: "bg-slate-200 text-slate-600",
  };

  return clases[estado];
}

export function etiquetaEstadoPago(estado: EstadoPago): string {
  const etiquetas: Record<EstadoPago, string> = {
    PENDIENTE: "Pendiente",
    APROBADO: "Aprobado",
    RECHAZADO: "Rechazado",
  };

  return etiquetas[estado];
}

export function claseEstadoPago(estado: EstadoPago): string {
  const clases: Record<EstadoPago, string> = {
    PENDIENTE: "bg-amber-100 text-amber-800",
    APROBADO: "bg-emerald-100 text-emerald-800",
    RECHAZADO: "bg-rose-100 text-rose-800",
  };

  return clases[estado];
}

