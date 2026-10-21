import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cancha, Horario } from '../database/entities';
import { CanchasController } from './canchas.controller';
import { CanchasService } from './canchas.service';

@Module({
  imports: [TypeOrmModule.forFeature([Cancha, Horario])],
  controllers: [CanchasController],
  providers: [CanchasService],
  exports: [CanchasService],
})
export class CanchasModule {}
