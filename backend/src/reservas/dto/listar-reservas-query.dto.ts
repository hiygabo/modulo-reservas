import { ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoReserva } from '../../common/enums';
import {
  IsEnum,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

export class ListarReservasQueryDto {
  @ApiPropertyOptional({ enum: EstadoReserva })
  @IsOptional()
  @IsEnum(EstadoReserva)
  estado?: EstadoReserva;

  @ApiPropertyOptional({ example: '2026-10-25' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha debe tener formato YYYY-MM-DD',
  })
  fecha?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  canchaId?: string;
}
