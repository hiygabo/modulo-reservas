import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, Matches, Max, Min } from 'class-validator';

const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateHorarioDto {
  @ApiProperty({
    example: 1,
    description: 'Dia de la semana: 1 lunes, 7 domingo',
  })
  @IsInt()
  @Min(1)
  @Max(7)
  diaSemana: number;

  @ApiProperty({ example: '08:00' })
  @IsNotEmpty()
  @Matches(PATRON_HORA, { message: 'horaInicio debe tener formato HH:mm' })
  horaInicio: string;

  @ApiProperty({ example: '22:00' })
  @IsNotEmpty()
  @Matches(PATRON_HORA, { message: 'horaFin debe tener formato HH:mm' })
  horaFin: string;
}
