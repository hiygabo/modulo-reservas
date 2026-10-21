import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class VerificarPagoDto {
  @ApiProperty({
    example: true,
    description: 'true para aprobar, false para rechazar',
  })
  @IsBoolean()
  aprobado: boolean;

  @ApiPropertyOptional({
    example: 'El comprobante no coincide con el valor de la reserva',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacion?: string;
}
