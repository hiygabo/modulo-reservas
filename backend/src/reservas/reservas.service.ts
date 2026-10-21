import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  FindOptionsWhere,
  In,
  LessThan,
  MoreThan,
  Repository,
} from 'typeorm';
import {
  EstadoPago,
  EstadoReserva,
  Rol,
} from '../common/enums';
import { JwtUser } from '../common/interfaces/jwt-user.interface';
import {
  calcularTotal,
  fechaHoyLocal,
  generarCodigo,
  numero,
  obtenerDiaSemana,
  parseFecha,
  parseHora,
} from '../common/utils/date-time.util';
import {
  Cancha,
  Horario,
  Pago,
  Reserva,
} from '../database/entities';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { DisponibilidadQueryDto } from './dto/disponibilidad-query.dto';
import { ListarReservasQueryDto } from './dto/listar-reservas-query.dto';
import { generarPdfDetalle, nombreArchivoDetalle } from './reservas-pdf';
import { serializarDetalle, serializarReserva } from './reservas.serializer';
import {
  ESTADOS_QUE_OCUPAN,
  relacionesReserva,
} from './reservas.types';

@Injectable()
export class ReservasService {
  constructor(
    @InjectRepository(Reserva)
    private readonly reservas: Repository<Reserva>,
    @InjectRepository(Cancha)
    private readonly canchas: Repository<Cancha>,
    @InjectRepository(Horario)
    private readonly horarios: Repository<Horario>,
    private readonly dataSource: DataSource,
  ) {}

  async crear(clienteId: string, dto: CreateReservaDto) {
    const fecha = parseFecha(dto.fecha);

    if (dto.fecha < fechaHoyLocal()) {
      throw new BadRequestException('No se puede reservar en una fecha pasada');
    }

    const horaInicio = parseHora(dto.horaInicio);
    const horaFin = parseHora(dto.horaFin);

    if (horaInicio >= horaFin) {
      throw new BadRequestException(
        'La hora de inicio debe ser menor que la hora de fin',
      );
    }

    if (dto.fecha === fechaHoyLocal()) {
      const ahora = new Date();
      const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();

      if (horaInicio <= minutosActuales) {
        throw new BadRequestException(
          'La hora de inicio debe ser posterior a la hora actual',
        );
      }
    }

    const cancha = await this.canchas.findOne({
      where: { id: dto.canchaId },
      relations: { horarios: true },
    });

    if (!cancha) {
      throw new NotFoundException('La cancha no existe');
    }

    if (!cancha.activa) {
      throw new BadRequestException('La cancha no esta disponible');
    }

    const diaSemana = obtenerDiaSemana(fecha);
    const horariosDelDia = (cancha.horarios ?? []).filter(
      (horario) => horario.activo && horario.diaSemana === diaSemana,
    );

    const estaDentroDeUnHorario = horariosDelDia.some(
      (horario) =>
        horaInicio >= parseHora(horario.horaInicio) &&
        horaFin <= parseHora(horario.horaFin),
    );

    if (!estaDentroDeUnHorario) {
      throw new BadRequestException(
        'La cancha no tiene disponibilidad en el horario seleccionado',
      );
    }

    const reservaExistente = await this.reservas.findOne({
      where: {
        canchaId: dto.canchaId,
        fecha: dto.fecha,
        estado: In(ESTADOS_QUE_OCUPAN),
        horaInicio: LessThan(dto.horaFin),
        horaFin: MoreThan(dto.horaInicio),
      },
    });

    if (reservaExistente) {
      throw new ConflictException(
        'Ya existe una reserva para ese horario en la cancha',
      );
    }

    const duracionMinutos = horaFin - horaInicio;
    const total = calcularTotal(cancha.precioHora, duracionMinutos);

    const reserva = this.reservas.create({
      codigo: generarCodigo('RES'),
      clienteId,
      canchaId: dto.canchaId,
      fecha: dto.fecha,
      horaInicio: dto.horaInicio,
      horaFin: dto.horaFin,
      duracionMinutos,
      precioHora: cancha.precioHora,
      total,
      estado: EstadoReserva.PENDIENTE_PAGO,
    });

    await this.reservas.save(reserva);

    return serializarReserva(await this.buscarConRelaciones(reserva.id));
  }

  async misReservas(clienteId: string) {
    const reservas = await this.reservas.find({
      where: { clienteId },
      relations: relacionesReserva,
      order: { createdAt: 'DESC' },
    });

    return reservas.map((reserva) => serializarReserva(reserva));
  }

  async listarTodas(query: ListarReservasQueryDto) {
    const where: FindOptionsWhere<Reserva> = {};

    if (query.estado) {
      where.estado = query.estado;
    }

    if (query.canchaId) {
      where.canchaId = query.canchaId;
    }

    if (query.fecha) {
      parseFecha(query.fecha);
      where.fecha = query.fecha;
    }

    const reservas = await this.reservas.find({
      where,
      relations: relacionesReserva,
      order: { createdAt: 'DESC' },
    });

    return reservas.map((reserva) => serializarReserva(reserva));
  }

  async findOne(id: string, usuario: JwtUser) {
    const reserva = await this.buscarConRelaciones(id);

    this.verificarAcceso(reserva.clienteId, usuario);

    return serializarReserva(reserva);
  }

  async obtenerDetalle(id: string, usuario: JwtUser) {
    const reserva = await this.reservas.findOne({
      where: { id },
      relations: { detalle: true },
    });

    if (!reserva) {
      throw new NotFoundException('La reserva no existe');
    }

    this.verificarAcceso(reserva.clienteId, usuario);

    if (!reserva.detalle) {
      throw new NotFoundException(
        'El detalle estara disponible cuando el pago sea aprobado',
      );
    }

    return serializarDetalle(reserva.detalle);
  }

  async generarDetallePdf(id: string, usuario: JwtUser) {
    const reserva = await this.buscarConRelaciones(id);

    this.verificarAcceso(reserva.clienteId, usuario);

    if (!reserva.detalle) {
      throw new NotFoundException(
        'El detalle estara disponible cuando el pago sea aprobado',
      );
    }

    const contenido = await generarPdfDetalle(reserva.detalle);

    return {
      contenido,
      nombre: nombreArchivoDetalle(reserva.detalle),
    };
  }

  async cancelar(id: string, usuario: JwtUser) {
    await this.dataSource.transaction(async (manager) => {
      const reserva = await manager.findOne(Reserva, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!reserva) {
        throw new NotFoundException('La reserva no existe');
      }

      this.verificarAcceso(reserva.clienteId, usuario);

      if (
        reserva.estado !== EstadoReserva.PENDIENTE_PAGO &&
        reserva.estado !== EstadoReserva.PENDIENTE &&
        reserva.estado !== EstadoReserva.RECHAZADO
      ) {
        throw new BadRequestException(
          'La reserva ya no se puede cancelar en su estado actual',
        );
      }

      await manager.update(
        Pago,
        {
          reservaId: id,
          estado: EstadoPago.PENDIENTE,
        },
        {
          estado: EstadoPago.RECHAZADO,
          observacion: 'Reserva cancelada por el cliente',
        },
      );

      await manager.update(Reserva, id, {
        estado: EstadoReserva.CANCELADO,
      });
    });

    return this.findOne(id, usuario);
  }

  async disponibilidad(dto: DisponibilidadQueryDto) {
    const fecha = parseFecha(dto.fecha);

    if (dto.fecha < fechaHoyLocal()) {
      throw new BadRequestException(
        'No se puede consultar disponibilidad de una fecha pasada',
      );
    }

    const cancha = await this.canchas.findOneBy({ id: dto.canchaId });

    if (!cancha) {
      throw new NotFoundException('La cancha no existe');
    }

    const diaSemana = obtenerDiaSemana(fecha);

    const [horarios, reservasOcupadas] = await Promise.all([
      this.horarios.find({
        where: {
          canchaId: dto.canchaId,
          diaSemana,
          activo: true,
        },
        order: { horaInicio: 'ASC' },
      }),
      this.reservas.find({
        where: {
          canchaId: dto.canchaId,
          fecha: dto.fecha,
          estado: In(ESTADOS_QUE_OCUPAN),
        },
        select: {
          codigo: true,
          horaInicio: true,
          horaFin: true,
          estado: true,
        },
        order: { horaInicio: 'ASC' },
      }),
    ]);

    return {
      fecha: dto.fecha,
      diaSemana,
      cancha: {
        id: cancha.id,
        nombre: cancha.nombre,
        precioHora: numero(cancha.precioHora),
        activa: cancha.activa,
      },
      horarios,
      reservasOcupadas,
    };
  }

  private async buscarConRelaciones(id: string): Promise<Reserva> {
    const reserva = await this.reservas.findOne({
      where: { id },
      relations: relacionesReserva,
    });

    if (!reserva) {
      throw new NotFoundException('La reserva no existe');
    }

    return reserva;
  }

  private verificarAcceso(clienteId: string, usuario: JwtUser): void {
    if (usuario.rol !== Rol.EMPLEADO && usuario.id !== clienteId) {
      throw new ForbiddenException('No tiene acceso a esta reserva');
    }
  }
}
