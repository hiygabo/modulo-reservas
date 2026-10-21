import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateReservaDto {
  @ApiProperty({ example: 'cm3cancha123' })
  @IsString()
  @IsNotEmpty()
  canchaId: string;

  @ApiProperty({ example: '2026-10-25' })
  @Matches(PATRON_FECHA, { message: 'fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @ApiProperty({ example: '18:00' })
  @Matches(PATRON_HORA, { message: 'horaInicio debe tener formato HH:mm' })
  horaInicio: string;

  @ApiProperty({ example: '20:00' })
  @Matches(PATRON_HORA, { message: 'horaFin debe tener formato HH:mm' })
  horaFin: string;
}
