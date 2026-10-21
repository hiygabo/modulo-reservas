import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class SubirComprobanteDto {
  @ApiPropertyOptional({
    example: 'TRX-123456',
    description: 'Numero o referencia de la transaccion',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  referencia?: string;
}
