import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { access, unlink } from 'fs/promises';
import { join, resolve, sep } from 'path';
import { DataSource, Not, Repository } from 'typeorm';
import {
  EstadoPago,
  EstadoReserva,
  Rol,
} from '../common/enums';
import { JwtUser } from '../common/interfaces/jwt-user.interface';
import { generarCodigo } from '../common/utils/date-time.util';
import { obtenerDirectorioComprobantes as obtenerDirectorioArchivos } from '../common/multer.config';
import {
  DetalleReserva,
  Pago,
  Reserva,
} from '../database/entities';
import { SubirComprobanteDto } from './dto/subir-comprobante.dto';
import { VerificarPagoDto } from './dto/verificar-pago.dto';
import { serializarPago } from './pagos.serializer';
import { relacionesPago } from './pagos.types';

@Injectable()
export class PagosService {
  constructor(
    @InjectRepository(Pago)
    private readonly pagos: Repository<Pago>,
    private readonly dataSource: DataSource,
  ) {}

  async subirComprobante(
    reservaId: string,
    usuario: JwtUser,
    archivo: Express.Multer.File,
    dto: SubirComprobanteDto,
  ) {
    try {
      if (!archivo) {
        throw new BadRequestException(
          'Debe adjuntar el comprobante de pago',
        );
      }

      const pagoCreado = await this.dataSource.transaction(async (manager) => {
        const reserva = await manager.findOne(Reserva, {
          where: { id: reservaId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!reserva) {
          throw new NotFoundException('La reserva no existe');
        }

        if (reserva.clienteId !== usuario.id) {
          throw new ForbiddenException('No tiene acceso a esta reserva');
        }

        if (reserva.estado === EstadoReserva.PENDIENTE) {
          throw new ConflictException(
            'El comprobante ya se encuentra en revision',
          );
        }

        if (
          reserva.estado !== EstadoReserva.PENDIENTE_PAGO &&
          reserva.estado !== EstadoReserva.RECHAZADO
        ) {
          throw new ConflictException(
            'La reserva no admite un nuevo comprobante en su estado actual',
          );
        }

        await manager.update(Reserva, reserva.id, {
          estado: EstadoReserva.PENDIENTE,
        });

        const pago = manager.create(Pago, {
          reservaId,
          monto: reserva.total,
          comprobante: archivo.filename,
          referencia: dto.referencia?.trim() ?? null,
        });

        await manager.save(pago);

        return manager.findOne(Pago, {
          where: { id: pago.id },
          relations: relacionesPago,
        });
      });

      if (!pagoCreado) {
        throw new NotFoundException('El pago no existe');
      }

      return serializarPago(pagoCreado);
    } catch (error) {
      await this.eliminarArchivo(archivo);
      throw error;
    }
  }

  async listarPendientes() {
    const pagos = await this.pagos.find({
      where: { estado: EstadoPago.PENDIENTE },
      relations: relacionesPago,
      order: { createdAt: 'ASC' },
    });

    return pagos.map((pago) => serializarPago(pago));
  }

  async verificarPago(
    pagoId: string,
    empleadoId: string,
    dto: VerificarPagoDto,
  ) {
    const observacion = dto.observacion?.trim();

    await this.dataSource.transaction(async (manager) => {
      const pago = await manager.findOne(Pago, {
        where: { id: pagoId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!pago) {
        throw new NotFoundException('El pago no existe');
      }

      const reserva = await manager.findOne(Reserva, {
        where: { id: pago.reservaId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!reserva) {
        throw new NotFoundException('La reserva no existe');
      }

      if (pago.estado !== EstadoPago.PENDIENTE) {
        throw new ConflictException('Este pago ya fue verificado');
      }

      if (reserva.estado !== EstadoReserva.PENDIENTE) {
        throw new ConflictException(
          'La reserva no se encuentra pendiente de verificacion',
        );
      }

      const pagoActualizado = await manager.update(
        Pago,
        {
          id: pagoId,
          estado: EstadoPago.PENDIENTE,
        },
        dto.aprobado
          ? {
              estado: EstadoPago.APROBADO,
              observacion: observacion || null,
              verificadoPorId: empleadoId,
              verificadoEn: new Date(),
            }
          : {
              estado: EstadoPago.RECHAZADO,
              observacion:
                observacion || 'Comprobante rechazado por el empleado',
              verificadoPorId: empleadoId,
              verificadoEn: new Date(),
            },
      );

      if (!pagoActualizado.affected) {
        throw new ConflictException('Este pago ya fue verificado');
      }

      const nuevoEstadoReserva = dto.aprobado
        ? EstadoReserva.ACEPTADO
        : EstadoReserva.RECHAZADO;

      const reservaActualizada = await manager.update(
        Reserva,
        {
          id: pago.reservaId,
          estado: EstadoReserva.PENDIENTE,
        },
        { estado: nuevoEstadoReserva },
      );

      if (!reservaActualizada.affected) {
        throw new ConflictException(
          'La reserva ya no se encuentra pendiente de verificacion',
        );
      }

      if (dto.aprobado) {
        await manager.update(
          Pago,
          {
            reservaId: pago.reservaId,
            estado: EstadoPago.PENDIENTE,
            id: Not(pagoId),
          },
          {
            estado: EstadoPago.RECHAZADO,
            observacion: 'Cerrado al aprobarse otro comprobante',
            verificadoPorId: empleadoId,
            verificadoEn: new Date(),
          },
        );

        const reservaConRelaciones = await manager.findOne(Reserva, {
          where: { id: pago.reservaId },
          relations: { cliente: true, cancha: true },
        });

        if (!reservaConRelaciones) {
          throw new NotFoundException('La reserva no existe');
        }

        const detalle = manager.create(DetalleReserva, {
          codigo: generarCodigo('DET'),
          reservaId: pago.reservaId,
          clienteNombre: reservaConRelaciones.cliente.nombre,
          clienteEmail: reservaConRelaciones.cliente.email,
          canchaNombre: reservaConRelaciones.cancha.nombre,
          fecha: reservaConRelaciones.fecha,
          horaInicio: reservaConRelaciones.horaInicio,
          horaFin: reservaConRelaciones.horaFin,
          duracionMinutos: reservaConRelaciones.duracionMinutos,
          precioHora: reservaConRelaciones.precioHora,
          total: reservaConRelaciones.total,
        });

        await manager.save(detalle);
      }
    });

    const pagoVerificado = await this.pagos.findOne({
      where: { id: pagoId },
      relations: relacionesPago,
    });

    if (!pagoVerificado) {
      throw new NotFoundException('El pago no existe');
    }

    return serializarPago(pagoVerificado);
  }

  async obtenerComprobante(pagoId: string, usuario: JwtUser) {
    const pago = await this.pagos.findOne({
      where: { id: pagoId },
      relations: { reserva: true },
    });

    if (!pago) {
      throw new NotFoundException('El pago no existe');
    }

    if (
      usuario.rol !== Rol.EMPLEADO &&
      usuario.id !== pago.reserva.clienteId
    ) {
      throw new ForbiddenException('No tiene acceso a este comprobante');
    }

    const directorio = obtenerDirectorioArchivos();
    const ruta = resolve(directorio, pago.comprobante);

    if (!ruta.startsWith(`${directorio}${sep}`)) {
      throw new NotFoundException('El comprobante no existe');
    }

    try {
      await access(ruta);
    } catch {
      throw new NotFoundException('El archivo del comprobante no existe');
    }

    return {
      ruta,
      nombre: pago.comprobante,
    };
  }

  private async eliminarArchivo(
    archivo?: Express.Multer.File,
  ): Promise<void> {
    if (!archivo) {
      return;
    }

    const ruta = join(obtenerDirectorioArchivos(), archivo.filename);

    try {
      await unlink(ruta);
    } catch {
      return;
    }
  }
}
