import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class DisponibilidadQueryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  canchaId: string;

  @ApiProperty({ example: '2026-10-25' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha debe tener formato YYYY-MM-DD',
  })
  fecha: string;
}
