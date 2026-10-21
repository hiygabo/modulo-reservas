import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  DetalleReserva,
  Pago,
  Reserva,
} from '../database/entities';
import { PagosController } from './pagos.controller';
import { PagosService } from './pagos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pago, Reserva, DetalleReserva])],
  controllers: [PagosController],
  providers: [PagosService],
})
export class PagosModule {}
