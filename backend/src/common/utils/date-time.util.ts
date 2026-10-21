import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';

export function parseHora(hora: string): number {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

export function parseFecha(fecha: string): Date {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const resultado = new Date(Date.UTC(anio, mes - 1, dia));

  if (
    resultado.getUTCFullYear() !== anio ||
    resultado.getUTCMonth() !== mes - 1 ||
    resultado.getUTCDate() !== dia
  ) {
    throw new BadRequestException('La fecha no es valida');
  }

  return resultado;
}

export function formatFecha(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

export function fechaHoyLocal(): string {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function obtenerDiaSemana(fecha: Date): number {
  const dia = fecha.getUTCDay();
  return dia === 0 ? 7 : dia;
}

export function calcularTotal(
  precioHora: number | string,
  duracionMinutos: number,
): number {
  return Number(
    ((Number(precioHora) * duracionMinutos) / 60).toFixed(2),
  );
}

export function numero(value: number | string): number {
  return Number(value);
}

export function generarCodigo(prefijo: string): string {
  const fecha = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const aleatorio = randomUUID().slice(0, 6).toUpperCase();
  return `${prefijo}-${fecha}-${aleatorio}`;
}
