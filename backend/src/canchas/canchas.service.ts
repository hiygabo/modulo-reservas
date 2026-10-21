import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { parseHora } from '../common/utils/date-time.util';
import { Cancha, Horario } from '../database/entities';
import { CreateCanchaDto } from './dto/create-cancha.dto';
import { CreateHorarioDto } from './dto/create-horario.dto';
import { UpdateCanchaDto } from './dto/update-cancha.dto';

@Injectable()
export class CanchasService {
  constructor(
    @InjectRepository(Cancha)
    private readonly canchas: Repository<Cancha>,
    @InjectRepository(Horario)
    private readonly horarios: Repository<Horario>,
  ) {}

  async findAll() {
    const canchas = await this.canchas.find({
      relations: { horarios: true },
      order: { nombre: 'ASC' },
    });

    return canchas.map((cancha) => this.serializarCancha(cancha));
  }

  async findOne(id: string) {
    const cancha = await this.buscarCancha(id);
    return this.serializarCancha(cancha);
  }

  async create(dto: CreateCanchaDto) {
    const nombre = dto.nombre.trim();
    const existe = await this.canchas.existsBy({ nombre });

    if (existe) {
      throw new BadRequestException('Ya existe una cancha con ese nombre');
    }

    const cancha = this.canchas.create({
      nombre,
      descripcion: dto.descripcion?.trim() ?? null,
      precioHora: dto.precioHora,
      activa: dto.activa ?? true,
    });

    await this.canchas.save(cancha);

    return this.findOne(cancha.id);
  }

  async update(id: string, dto: UpdateCanchaDto) {
    const cancha = await this.buscarCancha(id);
    const cambios: Partial<Cancha> = {};

    if (dto.nombre !== undefined) {
      cambios.nombre = dto.nombre.trim();
    }

    if (dto.descripcion !== undefined) {
      cambios.descripcion = dto.descripcion.trim();
    }

    if (dto.precioHora !== undefined) {
      cambios.precioHora = dto.precioHora;
    }

    if (dto.activa !== undefined) {
      cambios.activa = dto.activa;
    }

    this.canchas.merge(cancha, cambios);
    await this.canchas.save(cancha);

    return this.findOne(id);
  }

  async obtenerHorarios(canchaId: string) {
    await this.buscarCancha(canchaId, false);

    return this.horarios.find({
      where: { canchaId },
      order: { diaSemana: 'ASC', horaInicio: 'ASC' },
    });
  }

  async crearHorario(canchaId: string, dto: CreateHorarioDto) {
    await this.buscarCancha(canchaId, false);

    if (parseHora(dto.horaInicio) >= parseHora(dto.horaFin)) {
      throw new BadRequestException(
        'La hora de inicio debe ser menor que la hora de fin',
      );
    }

    const horario = this.horarios.create({
      canchaId,
      diaSemana: dto.diaSemana,
      horaInicio: dto.horaInicio,
      horaFin: dto.horaFin,
    });

    return this.horarios.save(horario);
  }

  async eliminarHorario(canchaId: string, horarioId: string) {
    const horario = await this.horarios.findOneBy({
      id: horarioId,
      canchaId,
    });

    if (!horario) {
      throw new NotFoundException('El horario no existe para esta cancha');
    }

    await this.horarios.delete(horarioId);

    return { message: 'Horario eliminado correctamente' };
  }

  private async buscarCancha(
    id: string,
    incluirHorarios = true,
  ): Promise<Cancha> {
    const cancha = await this.canchas.findOne({
      where: { id },
      relations: incluirHorarios ? { horarios: true } : undefined,
    });

    if (!cancha) {
      throw new NotFoundException('La cancha no existe');
    }

    return cancha;
  }

  private serializarCancha(cancha: Cancha) {
    const horarios = [...(cancha.horarios ?? [])].sort(
      (a, b) =>
        a.diaSemana - b.diaSemana ||
        a.horaInicio.localeCompare(b.horaInicio),
    );

    return {
      id: cancha.id,
      nombre: cancha.nombre,
      descripcion: cancha.descripcion,
      precioHora: cancha.precioHora,
      activa: cancha.activa,
      horarios,
      createdAt: cancha.createdAt,
      updatedAt: cancha.updatedAt,
    };
  }
}
