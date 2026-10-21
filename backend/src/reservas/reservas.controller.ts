import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Rol } from '../common/enums';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtUser } from '../common/interfaces/jwt-user.interface';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { DisponibilidadQueryDto } from './dto/disponibilidad-query.dto';
import { ListarReservasQueryDto } from './dto/listar-reservas-query.dto';
import { ReservasService } from './reservas.service';

@ApiTags('Reservas')
@ApiBearerAuth()
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Get('disponibilidad')
  disponibilidad(@Query() query: DisponibilidadQueryDto) {
    return this.reservasService.disponibilidad(query);
  }

  @Roles(Rol.CLIENTE)
  @Get('mis-reservas')
  misReservas(@CurrentUser() usuario: JwtUser) {
    return this.reservasService.misReservas(usuario.id);
  }

  @Roles(Rol.EMPLEADO)
  @Get()
  listarTodas(@Query() query: ListarReservasQueryDto) {
    return this.reservasService.listarTodas(query);
  }

  @Roles(Rol.CLIENTE)
  @Post()
  crear(
    @CurrentUser() usuario: JwtUser,
    @Body() dto: CreateReservaDto,
  ) {
    return this.reservasService.crear(usuario.id, dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() usuario: JwtUser) {
    return this.reservasService.findOne(id, usuario);
  }

  @Roles(Rol.CLIENTE)
  @Patch(':id/cancelar')
  cancelar(@Param('id') id: string, @CurrentUser() usuario: JwtUser) {
    return this.reservasService.cancelar(id, usuario);
  }

  @Get(':id/detalle')
  obtenerDetalle(@Param('id') id: string, @CurrentUser() usuario: JwtUser) {
    return this.reservasService.obtenerDetalle(id, usuario);
  }

  @Get(':id/detalle/pdf')
  async obtenerDetallePdf(
    @Param('id') id: string,
    @CurrentUser() usuario: JwtUser,
    @Res() response: Response,
  ) {
    const { contenido, nombre } = await this.reservasService.generarDetallePdf(
      id,
      usuario,
    );

    response.setHeader('Content-Type', 'application/pdf');
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${nombre}"`,
    );
    response.setHeader('Content-Length', contenido.length.toString());
    response.send(contenido);
  }
}
