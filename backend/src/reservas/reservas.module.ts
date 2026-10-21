import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Cancha,
  Horario,
  Pago,
  Reserva,
} from '../database/entities';
import { ReservasController } from './reservas.controller';
import { ReservasService } from './reservas.service';

@Module({
  imports: [TypeOrmModule.forFeature([Reserva, Cancha, Horario, Pago])],
  controllers: [ReservasController],
  providers: [ReservasService],
})
export class ReservasModule {}
